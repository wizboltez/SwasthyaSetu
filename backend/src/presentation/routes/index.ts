import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { DeviceController } from '../controllers/DeviceController';
import { CalibrationController } from '../controllers/CalibrationController';
import { MonitoringController } from '../controllers/MonitoringController';
import { PregnancyProfileController } from '../controllers/PregnancyProfileController';
import { GuidanceController } from '../controllers/GuidanceController';
import { authMiddleware, validate } from '../../infrastructure/web/middlewares';

import {
  registerSchema,
  loginSchema,
  syncDeviceSchema,
  updateDeviceStatusSchema,
  processRelaxationSchema,
  saveCalibrationSchema,
  startSessionSchema,
  postReadingSchema,
  createProfileSchema,
  updateProfileSchema,
} from './schemas';

const router = Router();

// --- Auth Routes ---
router.post('/auth/register', validate(registerSchema), AuthController.register);
router.post('/auth/login', validate(loginSchema), AuthController.login);
router.get('/auth/profile', authMiddleware, AuthController.getProfile);

// --- Pregnancy Profile Routes ---
router.post('/profile', authMiddleware, validate(createProfileSchema), PregnancyProfileController.createProfile);
router.put('/profile/:id', authMiddleware, validate(updateProfileSchema), PregnancyProfileController.updateProfile);

// --- Guidance Routes ---
router.get('/guidance', authMiddleware, GuidanceController.getGuidance);
router.get('/guidance/:userId', authMiddleware, GuidanceController.getGuidance);

// --- Device Routes ---
router.post('/device/sync', authMiddleware, validate(syncDeviceSchema), DeviceController.registerDevice);
router.get('/device/list', authMiddleware, DeviceController.getDevices);
router.put('/device/:id/status', authMiddleware, validate(updateDeviceStatusSchema), DeviceController.updateDeviceStatus);

// --- Calibration Routes ---
router.post('/calibration/relaxation', authMiddleware, validate(processRelaxationSchema), CalibrationController.processRelaxation);
router.post('/calibration/save', authMiddleware, validate(saveCalibrationSchema), CalibrationController.saveCalibration);
router.get('/calibration/latest/:deviceId', authMiddleware, CalibrationController.getLatestCalibration);

// --- Monitoring Session Routes ---
router.post('/monitoring/start', authMiddleware, validate(startSessionSchema), MonitoringController.startSession);
router.post('/monitoring/stop/:sessionId', authMiddleware, MonitoringController.stopSession);
router.post('/monitoring/reading/:sessionId', authMiddleware, validate(postReadingSchema), MonitoringController.postReading);
router.get('/monitoring/sessions', authMiddleware, MonitoringController.getSessions);
router.get('/monitoring/session/:sessionId', authMiddleware, MonitoringController.getSessionDetails);

// --- Reports & Export Routes ---
router.get('/monitoring/export/pdf/:sessionId', authMiddleware, MonitoringController.exportPdf);
router.get('/monitoring/export/csv/:sessionId', authMiddleware, MonitoringController.exportCsv);

export default router;
