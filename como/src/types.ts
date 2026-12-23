export type ContactRole = 'Primary' | 'Secondary' | 'Third' | 'Backup';

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  role: ContactRole;
  channel: 'call' | 'sms' | 'home';
}

export interface ScheduleSettings {
  startMinutes: number; // 0..1439 (e.g. 0 = 12:00 AM)
  endMinutes: number;   // 0..1439 (e.g. 360 = 06:00 AM)
  screamEnabled: boolean;
  ignoreScheduleForDemo: boolean;
}

export interface DetectionSettings {
  thresholdDb: number;    // -35 to -3 dBFS (higher = louder required)
  sustainMs: number;      // e.g. 450ms..1200ms sustained spike
  countdownSeconds: number; // e.g. 5s cancel window
  testMode: boolean;      // safe simulation mode
}

export interface AlertLogEntry {
  id: string;
  timestamp: string;
  reason: string;
  simulated: boolean;
  outcome: 'sent' | 'simulated' | 'cancelled';
  peakDb?: number;
  contactsCount: number;
  locationText?: string;
}

export interface SampleSound {
  id: string;
  label: string;
  soundName: string;
  isDistress: boolean;
  confidence: number;
  peakDb: number;
  durationMs: number;
}

export type PermissionState = 'checking' | 'granted' | 'denied';

export interface ReadinessStatus {
  mic: PermissionState;
  gps: PermissionState;
  batteryLevel: number | null; // 0..1
  isCharging: boolean;
  coords: { latitude: number; longitude: number } | null;
}

export interface ActiveAlertInfo {
  reason: string;
  source: 'scream' | 'manual' | 'test';
  peakDb?: number;
}
