import { SampleSound } from '../types';

/**
 * Converts expo-audio metering dBFS (typically -160..0) to a 0..1 UI meter value.
 * Room silence is usually -60 to -45 dBFS; talking -35 to -20; loud shout/scream -14 to 0.
 */
export function dbToNormalized(db: number): number {
  if (!Number.isFinite(db)) return 0;
  const minDb = -60;
  const maxDb = 0;
  const clamped = Math.max(minDb, Math.min(maxDb, db));
  return (clamped - minDb) / (maxDb - minDb);
}

/**
 * Formats a dBFS reading cleanly for display.
 */
export function formatDb(db: number): string {
  if (!Number.isFinite(db) || db <= -100) return '-- dB';
  return `${Math.round(db)} dB`;
}

/**
 * Lightweight heuristic used for the real-time Expo Go prototype.
 * Tracks rolling ambient noise floor and evaluates whether a sound exceeds
 * BOTH the absolute threshold and rises clearly above room noise, sustained
 * across multiple frames (~450ms–1000ms) to filter out brief door clicks or coughs.
 *
 * Production upgrade path: swap this module with an on-device TFLite YAMNet /
 * custom scream + speaker-verification model (no backend cost).
 */
export interface ScreamDetectorState {
  ambientDb: number;
  spikeStartMs: number | null;
  lastTriggerMs: number;
  peakDbInWindow: number;
  history: number[]; // recent normalized levels for live visualizer
}

export function createDetectorState(): ScreamDetectorState {
  return {
    ambientDb: -50,
    spikeStartMs: null,
    lastTriggerMs: 0,
    peakDbInWindow: -100,
    history: new Array(20).fill(0.05),
  };
}

export interface AnalyzeFrameResult {
  triggered: boolean;
  isAboveThreshold: boolean;
  confidence: number;
  sustainProgress: number; // 0..1
  snrDb: number;
  statusLabel: string;
}

const COOLDOWN_MS = 8000;
const MIN_SNR_DB = 10; // must be at least 10 dB louder than rolling room floor

export function analyzeAudioFrame(
  state: ScreamDetectorState,
  db: number,
  thresholdDb: number,
  sustainMs: number,
  nowMs: number = Date.now()
): AnalyzeFrameResult {
  const safeDb = Number.isFinite(db) ? Math.max(-100, Math.min(0, db)) : -100;

  // Update visual waveform history
  state.history.push(dbToNormalized(safeDb));
  if (state.history.length > 20) {
    state.history.shift();
  }

  // Slowly adapt ambient noise floor when below threshold so loud spikes don't raise it
  if (safeDb < thresholdDb - 4 && safeDb > -80) {
    state.ambientDb = state.ambientDb * 0.94 + safeDb * 0.06;
  }

  const snrDb = Math.max(0, safeDb - state.ambientDb);
  const isAboveThreshold = safeDb >= thresholdDb && snrDb >= MIN_SNR_DB;

  if (nowMs - state.lastTriggerMs < COOLDOWN_MS) {
    state.spikeStartMs = null;
    state.peakDbInWindow = -100;
    return {
      triggered: false,
      isAboveThreshold,
      confidence: 0,
      sustainProgress: 0,
      snrDb,
      statusLabel: 'Cooldown active',
    };
  }

  if (isAboveThreshold) {
    if (state.spikeStartMs === null) {
      state.spikeStartMs = nowMs;
      state.peakDbInWindow = safeDb;
    } else {
      state.peakDbInWindow = Math.max(state.peakDbInWindow, safeDb);
    }

    const elapsed = nowMs - state.spikeStartMs;
    const sustainProgress = Math.min(1, elapsed / Math.max(200, sustainMs));
    const marginBoost = Math.min(20, Math.max(0, safeDb - thresholdDb));
    const confidence = Math.round(
      Math.min(99, 58 + sustainProgress * 24 + marginBoost * 1.1)
    );

    if (elapsed >= sustainMs) {
      state.lastTriggerMs = nowMs;
      state.spikeStartMs = null;
      return {
        triggered: true,
        isAboveThreshold: true,
        confidence,
        sustainProgress: 1,
        snrDb,
        statusLabel: 'High-energy distress spike detected',
      };
    }

    return {
      triggered: false,
      isAboveThreshold: true,
      confidence,
      sustainProgress,
      snrDb,
      statusLabel: 'Verifying scream duration...',
    };
  }

  // Decay brief dropouts gently (reset immediately if quiet)
  state.spikeStartMs = null;
  state.peakDbInWindow = -100;
  return {
    triggered: false,
    isAboveThreshold: false,
    confidence: Math.round(Math.min(35, dbToNormalized(safeDb) * 40)),
    sustainProgress: 0,
    snrDb,
    statusLabel: safeDb > -32 ? 'Ambient speech / noise filtered' : 'Room quiet — monitoring',
  };
}

export const SAMPLE_SOUNDS: SampleSound[] = [
  {
    id: 'talking',
    label: 'Talking',
    soundName: 'Normal talking',
    isDistress: false,
    confidence: 14,
    peakDb: -31,
    durationMs: 1400,
  },
  {
    id: 'laughing',
    label: 'Laughing',
    soundName: 'Laughing',
    isDistress: false,
    confidence: 29,
    peakDb: -22,
    durationMs: 900,
  },
  {
    id: 'tv',
    label: 'TV / Music',
    soundName: 'TV sounds',
    isDistress: false,
    confidence: 18,
    peakDb: -26,
    durationMs: 3200,
  },
  {
    id: 'scream',
    label: 'Distress scream',
    soundName: 'Distress scream',
    isDistress: true,
    confidence: 96,
    peakDb: -5,
    durationMs: 950,
  },
];
