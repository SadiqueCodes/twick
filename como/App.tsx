import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as Location from 'expo-location';
import * as Battery from 'expo-battery';
import * as SMS from 'expo-sms';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

import {
  ActiveAlertInfo,
  AlertLogEntry,
  DetectionSettings,
  EmergencyContact,
  ReadinessStatus,
  SampleSound,
  ScheduleSettings,
} from './src/types';
import {
  formatTime,
  formatTimeUntilWindow,
  getCurrentMinutesOfDay,
  isMinutesWithinSchedule,
} from './src/utils/schedule';
import {
  analyzeAudioFrame,
  createDetectorState,
  formatDb,
} from './src/utils/audioAnalyzer';
import {
  DEFAULT_CONTACTS,
  DEFAULT_DETECTION,
  DEFAULT_SCHEDULE,
  loadContacts,
  loadDetection,
  loadHistory,
  loadSchedule,
  saveContacts,
  saveDetection,
  saveHistory,
  saveSchedule,
} from './src/utils/storage';
import { colors, radii, spacing, typography } from './src/theme';

import { ReadinessStrip } from './src/components/ReadinessStrip';
import { HeroCard } from './src/components/HeroCard';
import { ScheduleCard } from './src/components/ScheduleCard';
import { ContactsCard } from './src/components/ContactsCard';
import { TestAICard } from './src/components/TestAICard';
import { ContactModal } from './src/components/ContactModal';
import { SOSModal } from './src/components/SOSModal';
import { HistoryModal } from './src/components/HistoryModal';

const KEEP_AWAKE_TAG = 'como-night-protection';

function ComoApp() {
  // Persisted configuration
  const [contacts, setContacts] = useState<EmergencyContact[]>(DEFAULT_CONTACTS);
  const [schedule, setSchedule] = useState<ScheduleSettings>(DEFAULT_SCHEDULE);
  const [detection, setDetection] = useState<DetectionSettings>(DEFAULT_DETECTION);
  const [history, setHistory] = useState<AlertLogEntry[]>([]);

  // Protection & clock state
  const [protectionActive, setProtectionActive] = useState(false);
  const [currentMinutes, setCurrentMinutes] = useState<number>(() =>
    getCurrentMinutesOfDay()
  );

  // Device readiness
  const [readiness, setReadiness] = useState<ReadinessStatus>({
    mic: 'checking',
    gps: 'checking',
    batteryLevel: null,
    isCharging: false,
    coords: null,
  });

  // Live audio detector telemetry
  const detectorRef = useRef(createDetectorState());
  const [currentDb, setCurrentDb] = useState<number>(-60);
  const [sustainProgress, setSustainProgress] = useState<number>(0);
  const [meterHistory, setMeterHistory] = useState<number[]>(() =>
    new Array(20).fill(0.05)
  );
  const [detectorStatusLabel, setDetectorStatusLabel] = useState<string>(
    'Room quiet — monitoring'
  );

  // Modals
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(
    null
  );
  const [historyModalVisible, setHistoryModalVisible] = useState(false);

  // SOS Alert state
  const [activeAlert, setActiveAlert] = useState<ActiveAlertInfo | null>(null);
  const [sosSecondsLeft, setSosSecondsLeft] = useState<number>(5);
  const [sosDispatched, setSosDispatched] = useState<boolean>(false);
  const [smsStatusText, setSmsStatusText] = useState<string | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Configure expo-audio recorder with metering enabled
  const audioRecorder = useAudioRecorder({
    ...RecordingPresets.LOW_QUALITY,
    isMeteringEnabled: true,
  });
  const recorderState = useAudioRecorderState(audioRecorder, 100);

  const withinSchedule = isMinutesWithinSchedule(
    currentMinutes,
    schedule.startMinutes,
    schedule.endMinutes
  );

  const shouldListenNow =
    protectionActive &&
    schedule.screamEnabled &&
    (withinSchedule || schedule.ignoreScheduleForDemo);

  const shouldListenRef = useRef(shouldListenNow);
  shouldListenRef.current = shouldListenNow;

  const isAlertOpenRef = useRef(false);
  isAlertOpenRef.current = activeAlert !== null;

  // Load persisted data once
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [c, s, d, h] = await Promise.all([
        loadContacts(),
        loadSchedule(),
        loadDetection(),
        loadHistory(),
      ]);
      if (!mounted) return;
      setContacts(c);
      setSchedule(s);
      setDetection(d);
      setHistory(h);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Update clock every 15s for schedule gating
  useEffect(() => {
    const id = setInterval(() => {
      setCurrentMinutes(getCurrentMinutesOfDay());
    }, 15000);
    return () => clearInterval(id);
  }, []);

  // Inspect initial permissions & live battery status
  const refreshBattery = useCallback(async () => {
    try {
      const [lvl, state] = await Promise.all([
        Battery.getBatteryLevelAsync(),
        Battery.getBatteryStateAsync(),
      ]);
      setReadiness((prev) => ({
        ...prev,
        batteryLevel: lvl >= 0 ? lvl : prev.batteryLevel,
        isCharging:
          state === Battery.BatteryState.CHARGING ||
          state === Battery.BatteryState.FULL,
      }));
    } catch {
      // Simulator / web fallback
    }
  }, []);

  const checkMicPermission = useCallback(async (request: boolean) => {
    try {
      const res = request
        ? await requestRecordingPermissionsAsync()
        : await getRecordingPermissionsAsync();
      setReadiness((prev) => ({
        ...prev,
        mic: res.granted ? 'granted' : 'denied',
      }));
      return res.granted;
    } catch {
      setReadiness((prev) => ({ ...prev, mic: 'denied' }));
      return false;
    }
  }, []);

  const checkGpsPermission = useCallback(async (request: boolean) => {
    try {
      const res = request
        ? await Location.requestForegroundPermissionsAsync()
        : await Location.getForegroundPermissionsAsync();
      if (!res.granted) {
        setReadiness((prev) => ({ ...prev, gps: 'denied', coords: null }));
        return false;
      }
      setReadiness((prev) => ({ ...prev, gps: 'granted' }));
      try {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setReadiness((prev) => ({
          ...prev,
          gps: 'granted',
          coords: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        }));
      } catch {
        // Location permission granted even if fix is still acquiring
      }
      return true;
    } catch {
      setReadiness((prev) => ({ ...prev, gps: 'denied' }));
      return false;
    }
  }, []);

  useEffect(() => {
    checkMicPermission(false);
    checkGpsPermission(false);
    refreshBattery();

    const levelSub = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      if (batteryLevel >= 0) {
        setReadiness((prev) => ({ ...prev, batteryLevel }));
      }
    });
    const stateSub = Battery.addBatteryStateListener(({ batteryState }) => {
      setReadiness((prev) => ({
        ...prev,
        isCharging:
          batteryState === Battery.BatteryState.CHARGING ||
          batteryState === Battery.BatteryState.FULL,
      }));
    });
    return () => {
      levelSub.remove();
      stateSub.remove();
    };
  }, [checkGpsPermission, checkMicPermission, refreshBattery]);

  // Keep screen awake while protection is armed so Expo Go keeps monitoring
  useEffect(() => {
    if (protectionActive) {
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    } else {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    }
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [protectionActive]);

  // Start / stop real microphone metering strictly based on schedule + armed state
  useEffect(() => {
    let cancelled = false;

    const startMic = async () => {
      const granted = await checkMicPermission(true);
      if (!granted || cancelled) return;

      try {
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
          interruptionMode: 'mixWithOthers',
        });
        await audioRecorder.prepareToRecordAsync();
        if (!cancelled) {
          audioRecorder.record();
        }
      } catch (err) {
        console.warn('Could not start audio monitor:', err);
      }
    };

    const stopMic = async () => {
      try {
        if (audioRecorder.isRecording) {
          await audioRecorder.stop();
        }
      } catch {
        // Already stopped
      }
      setCurrentDb(-60);
      setSustainProgress(0);
    };

    if (shouldListenNow && !activeAlert) {
      startMic();
    } else {
      stopMic();
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldListenNow, activeAlert]);

  // Clean up recorder on unmount
  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
      try {
        if (audioRecorder.isRecording) {
          audioRecorder.stop();
        }
      } catch {
        // ignore
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper to log alert events
  const appendLog = useCallback(
    (entry: Omit<AlertLogEntry, 'id' | 'timestamp'>) => {
      const now = new Date();
      const newEntry: AlertLogEntry = {
        ...entry,
        id: `log_${Date.now()}`,
        timestamp: now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
      setHistory((prev) => {
        const updated = [newEntry, ...prev].slice(0, 30);
        saveHistory(updated);
        return updated;
      });
    },
    []
  );

  // Build Google Maps location string
  const buildLocationText = useCallback((): string => {
    if (readiness.coords) {
      const { latitude, longitude } = readiness.coords;
      return `https://maps.google.com/?q=${latitude.toFixed(5)},${longitude.toFixed(5)}`;
    }
    return 'GPS unavailable';
  }, [readiness.coords]);

  // Dispatch SMS + initiate primary call when countdown completes
  const callNumber = useCallback(async (contact: EmergencyContact) => {
    const cleaned = contact.phone.replace(/[^\d+]/g, '');
    const url = `tel:${cleaned}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Cannot dial', `Dialer unavailable on this device for ${contact.name}.`);
      }
    } catch {
      Alert.alert('Dial error', `Unable to open dialer for ${contact.name}.`);
    }
  }, []);

  const sendEmergencySms = useCallback(
    async (reason: string) => {
      const phones = contacts.map((c) => c.phone.replace(/[^\d+]/g, '')).filter(Boolean);
      const locText = buildLocationText();
      const message = `EMERGENCY (como Night Guard): ${reason}. I may be in danger and need help immediately. Location: ${locText}`;

      if (phones.length === 0) {
        setSmsStatusText('No phone numbers saved to text.');
        return;
      }

      try {
        const available = await SMS.isAvailableAsync();
        if (!available) {
          setSmsStatusText(
            'SMS is unavailable on this device/simulator. Use the call buttons below.'
          );
          return;
        }
        const { result } = await SMS.sendSMSAsync(phones, message);
        setSmsStatusText(
          result === 'sent'
            ? `GPS SMS sent to ${phones.length} contacts.`
            : `SMS composer opened for ${phones.length} contacts (${result}).`
        );
      } catch {
        setSmsStatusText('Could not open SMS composer. Use call buttons below.');
      }
    },
    [buildLocationText, contacts]
  );

  // Trigger emergency countdown modal
  const triggerAlert = useCallback(
    (info: ActiveAlertInfo) => {
      if (isAlertOpenRef.current) return;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setActiveAlert(info);
      setSosDispatched(false);
      setSmsStatusText(null);
      setSosSecondsLeft(detection.countdownSeconds);

      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }

      let remaining = detection.countdownSeconds;
      countdownTimerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          setSosSecondsLeft(remaining);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        } else {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          setSosSecondsLeft(0);
          setSosDispatched(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});

          const locLabel = readiness.coords
            ? `${readiness.coords.latitude.toFixed(4)}, ${readiness.coords.longitude.toFixed(4)}`
            : undefined;

          if (detection.testMode) {
            setSmsStatusText(
              `Safe simulation complete: would SMS GPS link to ${contacts.length} contacts and call ${contacts[0]?.name ?? 'Primary'}.`
            );
            appendLog({
              reason: info.reason,
              simulated: true,
              outcome: 'simulated',
              peakDb: info.peakDb,
              contactsCount: contacts.length,
              locationText: locLabel,
            });
          } else {
            appendLog({
              reason: info.reason,
              simulated: false,
              outcome: 'sent',
              peakDb: info.peakDb,
              contactsCount: contacts.length,
              locationText: locLabel,
            });
            // Send SMS composer with GPS to all saved contacts
            sendEmergencySms(info.reason);
          }
        }
      }, 1000);
    },
    [
      appendLog,
      contacts,
      detection.countdownSeconds,
      detection.testMode,
      readiness.coords,
      sendEmergencySms,
    ]
  );

  // Analyze each real-time microphone metering update
  useEffect(() => {
    if (!shouldListenNow || activeAlert) return;
    if (typeof recorderState.metering !== 'number') return;

    const db = recorderState.metering;
    setCurrentDb(db);

    const result = analyzeAudioFrame(
      detectorRef.current,
      db,
      detection.thresholdDb,
      detection.sustainMs
    );

    setSustainProgress(result.sustainProgress);
    setDetectorStatusLabel(result.statusLabel);
    setMeterHistory([...detectorRef.current.history]);

    if (result.triggered && shouldListenRef.current && !isAlertOpenRef.current) {
      triggerAlert({
        reason: `Scream / loud spike (${result.confidence}% conf, ${formatDb(db)})`,
        source: 'scream',
        peakDb: db,
      });
    }
  }, [
    recorderState.metering,
    shouldListenNow,
    activeAlert,
    detection.thresholdDb,
    detection.sustainMs,
    triggerAlert,
  ]);

  const handleCancelSos = () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (activeAlert && !sosDispatched) {
      appendLog({
        reason: activeAlert.reason,
        simulated: detection.testMode,
        outcome: 'cancelled',
        peakDb: activeAlert.peakDb,
        contactsCount: contacts.length,
      });
    }
    setActiveAlert(null);
    setSosDispatched(false);
    setSmsStatusText(null);
  };

  const handleToggleProtection = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!protectionActive) {
      const granted = await checkMicPermission(true);
      if (!granted) {
        Alert.alert(
          'Microphone needed',
          'Enable microphone access so como can detect screams during your scheduled window.'
        );
        return;
      }
      // Refresh GPS silently for emergency alerts
      checkGpsPermission(false);
      refreshBattery();
      setProtectionActive(true);
    } else {
      setProtectionActive(false);
    }
  };

  const handleUpdateSchedule = (patch: Partial<ScheduleSettings>) => {
    setSchedule((prev) => {
      const next = { ...prev, ...patch };
      saveSchedule(next);
      return next;
    });
  };

  const handleUpdateDetection = (patch: Partial<DetectionSettings>) => {
    setDetection((prev) => {
      const next = { ...prev, ...patch };
      saveDetection(next);
      return next;
    });
  };

  const handleSaveContact = (contact: EmergencyContact) => {
    setContacts((prev) => {
      const exists = prev.some((c) => c.id === contact.id);
      const next = exists
        ? prev.map((c) => (c.id === contact.id ? contact : c))
        : [...prev, contact];
      saveContacts(next);
      return next;
    });
  };

  const handleDeleteContact = (id: string) => {
    setContacts((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveContacts(next);
      return next;
    });
  };

  const handleSimulatedScream = (sample: SampleSound) => {
    triggerAlert({
      reason: `Test AI: ${sample.soundName} (${sample.confidence}% conf)`,
      source: 'test',
      peakDb: sample.peakDb,
    });
  };

  const scheduleSummary = `${formatTime(schedule.startMinutes)} – ${formatTime(schedule.endMinutes)}`;
  const timeUntilLabel = formatTimeUntilWindow(currentMinutes, schedule.startMinutes);

  // Mic status pill text
  let micBadgeLabel = 'Mic ready';
  let micBadgeBg: string = colors.secondaryContainer;
  let micBadgeFg: string = colors.onSecondaryContainer;
  let micDotColor: string = colors.primary;

  if (shouldListenNow) {
    micBadgeLabel = 'Mic active';
    micBadgeBg = colors.successContainer;
    micBadgeFg = colors.onSuccessContainer;
    micDotColor = colors.success;
  } else if (readiness.mic === 'denied') {
    micBadgeLabel = 'Mic blocked';
    micBadgeBg = colors.warningContainer;
    micBadgeFg = colors.onWarningContainer;
    micDotColor = colors.warning;
  } else if (protectionActive && !withinSchedule) {
    micBadgeLabel = 'Standby';
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={styles.brandRow}>
            <View style={styles.logoTile}>
              <MaterialCommunityIcons
                name="shield-moon-outline"
                size={22}
                color={colors.onPrimary}
              />
            </View>
            <View>
              <Text style={[typography.titleLg, styles.brandName]}>como</Text>
              <Text style={typography.bodySm}>Night safety</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              onPress={() => setHistoryModalVisible(true)}
              style={styles.logBtn}
              hitSlop={6}
              accessibilityLabel="Open alert log"
            >
              <MaterialCommunityIcons
                name="history"
                size={18}
                color={colors.primary}
              />
            </Pressable>

            <View style={[styles.micBadge, { backgroundColor: micBadgeBg }]}>
              <View style={[styles.micDot, { backgroundColor: micDotColor }]} />
              <Text style={[typography.labelMd, { color: micBadgeFg }]}>
                {micBadgeLabel}
              </Text>
            </View>
          </View>
        </View>

        {/* Compact Safety Readiness Strip */}
        <ReadinessStrip
          readiness={readiness}
          micActive={shouldListenNow}
          onPressMic={() => checkMicPermission(true)}
          onPressGps={() => checkGpsPermission(true)}
        />

        {/* Hero Card */}
        <HeroCard
          protectionActive={protectionActive}
          isMonitoringNow={shouldListenNow}
          screamEnabled={schedule.screamEnabled}
          scheduleSummary={scheduleSummary}
          withinSchedule={withinSchedule}
          ignoreScheduleForDemo={schedule.ignoreScheduleForDemo}
          timeUntilLabel={timeUntilLabel}
          currentDb={currentDb}
          thresholdDb={detection.thresholdDb}
          sustainProgress={sustainProgress}
          meterHistory={meterHistory}
          detectorStatusLabel={detectorStatusLabel}
          onToggleProtection={handleToggleProtection}
        />

        {/* Schedule Card */}
        <ScheduleCard
          schedule={schedule}
          currentMinutes={currentMinutes}
          withinSchedule={withinSchedule}
          onUpdateSchedule={handleUpdateSchedule}
        />

        {/* Emergency Contacts Card */}
        <ContactsCard
          contacts={contacts}
          onAddContact={() => {
            setEditingContact(null);
            setContactModalVisible(true);
          }}
          onEditContact={(c) => {
            setEditingContact(c);
            setContactModalVisible(true);
          }}
          onQuickCall={(c) => {
            if (detection.testMode) {
              Alert.alert(
                'Test mode active',
                `Would call ${c.name} (${c.phone}). Turn off "Test mode" below to place real calls.`
              );
            } else {
              callNumber(c);
            }
          }}
        />

        {/* Test Scream Detection & AI Calibration Card */}
        <TestAICard
          settings={detection}
          onUpdateSettings={handleUpdateDetection}
          onTriggerSimulatedScream={handleSimulatedScream}
        />

        {/* Prototype disclaimer */}
        <Text style={[typography.bodySm, styles.footnote]}>
          Expo Go prototype: uses live mic dB &amp; spike-duration monitoring while the app is open. Production builds add on-device YAMNet scream ML, voice enrollment, and Android background foreground-service listening.
        </Text>
      </ScrollView>

      {/* Bottom Docked Manual SOS Control */}
      <SafeAreaView edges={['bottom']} style={styles.bottomDock}>
        <Pressable
          onPress={() =>
            triggerAlert({
              reason: 'Manual SOS pressed',
              source: 'manual',
            })
          }
          style={({ pressed }) => [styles.sosBtn, pressed && styles.sosPressed]}
          accessibilityRole="button"
          accessibilityLabel="Manual SOS emergency button"
        >
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={22}
            color={colors.onSos}
          />
          <Text style={[typography.labelLg, styles.sosText]}>Manual SOS</Text>
        </Pressable>
      </SafeAreaView>

      {/* Modals */}
      <ContactModal
        visible={contactModalVisible}
        editingContact={editingContact}
        onClose={() => setContactModalVisible(false)}
        onSave={handleSaveContact}
        onDelete={handleDeleteContact}
      />

      <SOSModal
        visible={activeAlert !== null}
        alertInfo={activeAlert}
        secondsLeft={sosSecondsLeft}
        dispatched={sosDispatched}
        testMode={detection.testMode}
        contacts={contacts}
        smsStatusText={smsStatusText}
        onCancel={handleCancelSos}
        onCallContact={(c) => {
          if (detection.testMode) {
            Alert.alert('Test mode', `Simulated ping to ${c.name} (${c.phone}).`);
          } else {
            callNumber(c);
          }
        }}
        onSendSmsNow={() =>
          sendEmergencySms(activeAlert?.reason ?? 'Manual SOS')
        }
      />

      <HistoryModal
        visible={historyModalVisible}
        history={history}
        onClose={() => setHistoryModalVisible(false)}
        onClear={() => {
          setHistory([]);
          saveHistory([]);
        }}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ComoApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.s12,
    paddingBottom: spacing.xl,
    gap: spacing.s12,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  logoTile: {
    width: 38,
    height: 38,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    lineHeight: 20,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.s12,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  micDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footnote: {
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    color: colors.outline,
  },
  bottomDock: {
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === 'android' ? spacing.s12 : spacing.sm,
  },
  sosBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 50,
    borderRadius: radii.full,
    backgroundColor: colors.sos,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  sosPressed: {
    backgroundColor: colors.sosDark,
    transform: [{ scale: 0.99 }],
  },
  sosText: {
    color: colors.onSos,
    fontWeight: '700',
  },
});
