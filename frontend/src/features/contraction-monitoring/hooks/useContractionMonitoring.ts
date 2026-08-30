import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import voiceSpeechEngine from '../services/voiceSpeechEngine';
import contractionApi from '../api/contractionApi';
import bluetoothService from '../../../core/services/bluetoothService';
import { SOCKET_URL } from '../../../core/config/api';

export interface ContractionEvent {
  timestamp: string;
  duration: number;
  intensity: number;
  interval?: number;
  isConfirmed: boolean;
}

interface AlertPayload {
  type: string;
  message: string;
}

interface ActiveAlert extends AlertPayload {
  id: string;
}

interface ReadingPayload {
  rawAdc?: number;
  flexPercent?: number;
  intensity?: number;
  phase: 'none' | 'rise' | 'peak' | 'fall';
  isContraction?: boolean;
  duration?: number;
  interval?: number;
  timestamp: number | string;
}

const MAX_CHART_POINTS = 40;
const MAX_CONTRACTIONS = 200;
const ALERT_AUTO_DISMISS_MS = 7000;

const TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
};

export const useContractionMonitoring = (
  sessionId: string | null,
  deviceId: string | null,
  initialCalibrationConfidence = 100
) => {
  const [isConnected, setIsConnected] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [currentReading, setCurrentReading] = useState<{
    rawAdc?: number;
    flexPercent: number;
    intensity: number;
    phase: 'none' | 'rise' | 'peak' | 'fall';
  } | null>(null);

  // Time-series buffers for graphs (clamped to last MAX_CHART_POINTS points)
  const [adcBuffer, setAdcBuffer] = useState<number[]>([]);
  const [flexBuffer, setFlexBuffer] = useState<number[]>([]);
  const [intensityBuffer, setIntensityBuffer] = useState<number[]>([]);
  const [timeLabels, setTimeLabels] = useState<string[]>([]);

  // Detected contractions (clamped to last MAX_CONTRACTIONS entries)
  const [contractions, setContractions] = useState<ContractionEvent[]>([]);
  const [activeAlert, setActiveAlert] = useState<ActiveAlert | null>(null);

  // Voice States
  const [isMuted, setIsMuted] = useState(voiceSpeechEngine.getMutedState());
  const [voiceVolume, setVoiceVolume] = useState(
    voiceSpeechEngine.getVolumeState()
  );

  // Manual Confirmation Mode triggers
  const [showManualRecommendation, setShowManualRecommendation] =
    useState(false);
  const [manualStartTime, setManualStartTime] = useState<Date | null>(null);
  const [isManualRecordingActive, setIsManualRecordingActive] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const lastPhaseRef = useRef<'none' | 'rise' | 'peak' | 'fall'>('none');
  const alertTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Recommend manual confirmation if calibration confidence is weak.
  // Kept separate from the socket effect below so recalculating confidence
  // mid-session doesn't tear down and reconnect the socket.
  useEffect(() => {
    if (sessionId && initialCalibrationConfidence < 65) {
      setShowManualRecommendation(true);
    }
  }, [sessionId, initialCalibrationConfidence]);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    // Connect to WebSocket Server
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Connected to monitoring socket channel.');
      socket.emit('join_session', sessionId);
      voiceSpeechEngine.speak('monitoring_started');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ Disconnected from monitoring socket.');
    });

    socket.on('connect_error', (err) => {
      setIsConnected(false);
      console.log('⚠️ Monitoring socket connect_error:', err.message);
    });

    // Ingest live reading update
    socket.on('reading_received', (reading: ReadingPayload) => {
      const {
        rawAdc,
        flexPercent,
        intensity,
        phase,
        isContraction,
        duration,
        interval,
        timestamp,
      } = reading;

      const readingIntensity = intensity ?? 0;

      setCurrentReading({
        rawAdc,
        flexPercent: flexPercent ?? 0,
        intensity: readingIntensity,
        phase,
      });

      const parsedDate = new Date(timestamp);
      const dateStr = parsedDate.toLocaleTimeString([], TIME_FORMAT_OPTIONS);

      // Update Chart Data Buffers
      setAdcBuffer((prev) => [...prev, rawAdc ?? 0].slice(-MAX_CHART_POINTS));
      setFlexBuffer((prev) =>
        [...prev, flexPercent ?? 0].slice(-MAX_CHART_POINTS)
      );
      setIntensityBuffer((prev) =>
        [...prev, readingIntensity].slice(-MAX_CHART_POINTS)
      );
      setTimeLabels((prev) => [...prev, dateStr].slice(-MAX_CHART_POINTS));

      // Voice guidance based on phase shifts
      if (phase === 'rise' && lastPhaseRef.current === 'none') {
        voiceSpeechEngine.speak('contraction_detected');
      } else if (
        phase === 'none' &&
        lastPhaseRef.current === 'fall' &&
        isContraction
      ) {
        voiceSpeechEngine.speak('contraction_ended');
      }
      lastPhaseRef.current = phase;

      // Log verified contractions list
      if (isContraction && duration) {
        const event: ContractionEvent = {
          timestamp: dateStr,
          duration,
          intensity: readingIntensity,
          interval,
          isConfirmed: false,
        };
        setContractions((prev) => [event, ...prev].slice(0, MAX_CONTRACTIONS));

        // Triggers confirmation overlay request
        voiceSpeechEngine.speak('please_confirm_contraction');
      }
    });

    // Handle Alerts Broadcasters
    socket.on('alert_triggered', (alert: AlertPayload) => {
      const alertWithId: ActiveAlert = {
        ...alert,
        id: `${alert.type}-${Date.now()}`,
      };
      setActiveAlert(alertWithId);

      // Play vocal warnings based on alert type
      if (alert.type === 'high_intensity') {
        voiceSpeechEngine.speak('please_remain_still');
      } else if (alert.type === 'frequent_contractions') {
        voiceSpeechEngine.speak('please_confirm_contraction');
      }

      // Auto dismiss after ALERT_AUTO_DISMISS_MS — only clears if this
      // exact alert is still the one showing, so a fast-following alert of
      // the same type can't get dismissed early by the previous timer.
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
      }
      alertTimeoutRef.current = setTimeout(() => {
        setActiveAlert((prev) => (prev?.id === alertWithId.id ? null : prev));
        alertTimeoutRef.current = null;
      }, ALERT_AUTO_DISMISS_MS);
    });

    socket.on('battery_status', (data: { batteryLevel: number }) => {
      setBatteryLevel(data.batteryLevel);
    });

    socket.on('session_stopped', () => {
      voiceSpeechEngine.speak('monitoring_completed');
    });

    // Forward BLE belt telemetry to backend when hardware is connected
    bluetoothService.setTelemetryCallback((telemetry) => {
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit('hardware_reading', {
          sessionId,
          rawAdc: telemetry.rawAdc,
          flexPercent: telemetry.flexPercent,
          intensity: telemetry.intensity,
          batteryLevel: telemetry.batteryLevel,
        });
      }
    });

    return () => {
      bluetoothService.setTelemetryCallback(null);
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }
      if (socketRef.current) {
        socketRef.current.emit('leave_session', sessionId);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [sessionId]);

  // Voice controls
  const toggleMute = () => {
    const nextState = !isMuted;
    voiceSpeechEngine.setMute(nextState);
    setIsMuted(nextState);
  };

  const changeVolume = (vol: number) => {
    voiceSpeechEngine.setVolume(vol);
    setVoiceVolume(vol);
  };

  // --- Manual Confirmation Mode ---
  const startManualContraction = () => {
    setManualStartTime(new Date());
    setIsManualRecordingActive(true);
    voiceSpeechEngine.speak('recording_in_progress');
  };

  const endManualContraction = async (confirmSave: boolean) => {
    if (!sessionId || !manualStartTime) {
      return;
    }

    setIsManualRecordingActive(false);

    if (confirmSave) {
      const now = new Date();
      const durationSeconds = Math.round(
        (now.getTime() - manualStartTime.getTime()) / 1000
      );

      // Save manual contraction reading to the backend
      try {
        const response = await contractionApi.postReading(sessionId, {
          source: 'manual',
          isContraction: true,
          isConfirmed: true,
          duration: durationSeconds,
          intensity: 60, // manual average mapping
          timestamp: now.getTime(),
        });

        // Add to local list immediately
        const event: ContractionEvent = {
          timestamp: now.toLocaleTimeString([], TIME_FORMAT_OPTIONS),
          duration: durationSeconds,
          intensity: 60,
          isConfirmed: true,
        };
        setContractions((prev) => [event, ...prev].slice(0, MAX_CONTRACTIONS));

        console.log('✅ Manual contraction saved:', response);
      } catch (err) {
        console.error('❌ Failed to save manual contraction reading:', err);
      }
    }

    setManualStartTime(null);
  };

  return {
    isConnected,
    batteryLevel,
    currentReading,
    adcBuffer,
    flexBuffer,
    intensityBuffer,
    timeLabels,
    contractions,
    activeAlert,
    isMuted,
    voiceVolume,
    toggleMute,
    changeVolume,
    // Manual Recording flows
    showManualRecommendation,
    dismissManualRecommendation: () => setShowManualRecommendation(false),
    isManualRecordingActive,
    startManualContraction,
    endManualContraction,
  };
};
