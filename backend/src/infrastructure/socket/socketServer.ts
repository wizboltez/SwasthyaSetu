import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { CalibrationSession, ContractionReading, MonitoringSession } from '../../infrastructure/database/models';
import { SignalProcessorService } from '../../application/services/SignalProcessorService';
import { env } from '../../config/env';

// Shared alert threshold constants (single source of truth)
export const ALERT_THRESHOLDS = {
  HIGH_INTENSITY: 80,
  HIGH_FREQUENCY: 12,
  LOW_BATTERY: 15,
} as const;

/**
 * Evaluates a reading and returns any alerts that should be triggered.
 * This is the single canonical place for alert logic — used by both
 * socketServer and MonitoringController.
 */
export function evaluateAlerts(reading: {
  isContraction: boolean;
  intensity?: number;
  frequency?: number;
  batteryLevel?: number;
}): Array<{ type: string; message: string; [key: string]: unknown }> {
  const alerts: Array<{ type: string; message: string; [key: string]: unknown }> = [];

  if (reading.isContraction) {
    if ((reading.intensity ?? 0) >= ALERT_THRESHOLDS.HIGH_INTENSITY) {
      alerts.push({
        type: 'high_intensity',
        message: 'High contraction intensity detected. Take deep, slow breaths.',
        intensity: reading.intensity,
      });
    }
    if ((reading.frequency ?? 0) >= ALERT_THRESHOLDS.HIGH_FREQUENCY) {
      alerts.push({
        type: 'frequent_contractions',
        message: 'Contractions are very frequent. Consider calling your care provider.',
        frequency: reading.frequency,
      });
    }
  }

  if (reading.batteryLevel !== undefined && reading.batteryLevel < ALERT_THRESHOLDS.LOW_BATTERY) {
    alerts.push({
      type: 'low_battery',
      message: 'Wearable belt battery level is below 15%. Please plug in the charger.',
      batteryLevel: reading.batteryLevel,
    });
  }

  return alerts;
}

interface CachedSession {
  session: InstanceType<typeof MonitoringSession>;
  calibration: InstanceType<typeof CalibrationSession>;
  clientCount: number;
}

export class SocketServer {
  private static io: Server | null = null;

  // In-memory cache for high-frequency telemetry lookups
  private static sessionCache: Map<string, CachedSession> = new Map();

  /**
   * Initializes the Socket.IO Server and binds events
   */
  public static init(server: HttpServer): Server {
    this.io = new Server(server, {
      cors: {
        origin: env.CORS_ORIGIN,
        methods: ['GET', 'POST'],
      },
    });

    // --- JWT Authentication Middleware for Socket.IO ---
    this.io.use((socket, next) => {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) {
        return next(new Error('Authentication error: No token provided.'));
      }
      try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as {
          userId: string;
          role: string;
        };
        // Attach user to socket data for downstream use
        socket.data.userId = decoded.userId;
        socket.data.role = decoded.role;
        next();
      } catch {
        return next(new Error('Authentication error: Invalid or expired token.'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      console.log(`🔌 Client connected to Socket.IO: ${socket.id} (user: ${socket.data.userId})`);

      // User joins a room specific to their monitoring session
      socket.on('join_session', async (sessionId: string) => {
        socket.join(sessionId);
        console.log(`👤 Client ${socket.id} joined session room: ${sessionId}`);

        // Cache session and calibration for fast hardware telemetry ingestion
        if (!this.sessionCache.has(sessionId)) {
          const session = await MonitoringSession.findById(sessionId);
          if (session && session.status === 'active') {
            const calibration = await CalibrationSession.findById(session.calibrationSessionId);
            if (calibration) {
              this.sessionCache.set(sessionId, { session, calibration, clientCount: 1 });
            }
          }
        } else {
          // Increment client count
          const cached = this.sessionCache.get(sessionId)!;
          cached.clientCount += 1;
        }
      });

      // User leaves the session room
      socket.on('leave_session', (sessionId: string) => {
        socket.leave(sessionId);
        // Only clear cache when the last client has left the room
        const cached = this.sessionCache.get(sessionId);
        if (cached) {
          cached.clientCount -= 1;
          if (cached.clientCount <= 0) {
            this.sessionCache.delete(sessionId);
            console.log(`🗑️  Session cache cleared for: ${sessionId}`);
          }
        }
        console.log(`👤 Client ${socket.id} left session room: ${sessionId}`);
      });

      // Real-Time Hardware telemetry stream ingestion
      socket.on('hardware_reading', async (data: {
        sessionId: string;
        rawAdc?: number;
        flexPercent?: number;
        intensity?: number;
        duration?: number;
        interval?: number;
        frequency?: number;
        batteryLevel?: number;
      }) => {
        try {
          const { sessionId } = data;
          if (!sessionId) return;

          // Lookup active session from fast in-memory cache
          if (!this.sessionCache.has(sessionId)) {
            const session = await MonitoringSession.findById(sessionId);
            if (!session || session.status !== 'active') {
              socket.emit('error', 'Session is not active or does not exist.');
              return;
            }
            const calibration = await CalibrationSession.findById(session.calibrationSessionId);
            if (!calibration) {
              socket.emit('error', 'No calibration profile associated with this session.');
              return;
            }
            this.sessionCache.set(sessionId, { session, calibration, clientCount: 1 });
          }

          const { calibration } = this.sessionCache.get(sessionId)!;

          // Process reading dynamically based on hardware variations
          const readingData = await SignalProcessorService.processIncomingReading(
            sessionId,
            data,
            calibration
          );

          const reading = new ContractionReading(readingData);

          // Only save actual contraction events to DB to prevent DB bloat
          if (reading.isContraction) {
            await reading.save();
          }

          // Broadcast real-time reading data
          this.broadcastToSession(sessionId, 'reading_received', reading);

          // Evaluate alerts using shared helper
          const alerts = evaluateAlerts({
            isContraction: reading.isContraction,
            intensity: reading.intensity ?? undefined,
            frequency: reading.frequency ?? undefined,
            batteryLevel: data.batteryLevel,
          });
          for (const alert of alerts) {
            this.broadcastToSession(sessionId, 'alert_triggered', alert);
          }

          // Sync battery status if present
          if (data.batteryLevel !== undefined) {
            this.broadcastToSession(sessionId, 'battery_status', {
              batteryLevel: data.batteryLevel,
            });
          }

        } catch (error: unknown) {
          console.error('❌ Error handling hardware_reading:', error);
          socket.emit('error', 'Failed to process hardware reading.');
        }
      });

      socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
      });
    });

    return this.io;
  }

  /**
   * Broadcasts an event to all sockets connected to a session room
   */
  public static broadcastToSession(sessionId: string, event: string, payload: unknown): void {
    if (this.io) {
      this.io.to(sessionId).emit(event, payload);
    }
  }
}
