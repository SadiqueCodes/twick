import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AlertLogEntry,
  DetectionSettings,
  EmergencyContact,
  ScheduleSettings,
} from '../types';

const KEYS = {
  contacts: 'como_contacts_v1',
  schedule: 'como_schedule_v1',
  detection: 'como_detection_v1',
  history: 'como_history_v1',
};

export const DEFAULT_CONTACTS: EmergencyContact[] = [
  { id: 'c1', name: 'Father', phone: '+1 555 010 1001', role: 'Primary', channel: 'call' },
  { id: 'c2', name: 'Brother', phone: '+1 555 010 1002', role: 'Secondary', channel: 'sms' },
  { id: 'c3', name: 'Neighbour', phone: '+1 555 010 1003', role: 'Third', channel: 'home' },
];

export const DEFAULT_SCHEDULE: ScheduleSettings = {
  startMinutes: 0,    // 12:00 AM
  endMinutes: 360,    // 06:00 AM
  screamEnabled: true,
  ignoreScheduleForDemo: false,
};

export const DEFAULT_DETECTION: DetectionSettings = {
  thresholdDb: -16,
  sustainMs: 650,
  countdownSeconds: 5,
  testMode: true,
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Non-fatal persistence failure in prototype
  }
}

export const loadContacts = () => readJson<EmergencyContact[]>(KEYS.contacts, DEFAULT_CONTACTS);
export const saveContacts = (contacts: EmergencyContact[]) => writeJson(KEYS.contacts, contacts);

export const loadSchedule = () => readJson<ScheduleSettings>(KEYS.schedule, DEFAULT_SCHEDULE);
export const saveSchedule = (schedule: ScheduleSettings) => writeJson(KEYS.schedule, schedule);

export const loadDetection = () => readJson<DetectionSettings>(KEYS.detection, DEFAULT_DETECTION);
export const saveDetection = (detection: DetectionSettings) => writeJson(KEYS.detection, detection);

export const loadHistory = () => readJson<AlertLogEntry[]>(KEYS.history, []);
export const saveHistory = (history: AlertLogEntry[]) =>
  writeJson(KEYS.history, history.slice(0, 30));
