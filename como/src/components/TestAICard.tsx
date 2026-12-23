import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DetectionSettings, SampleSound } from '../types';
import { formatDb, SAMPLE_SOUNDS } from '../utils/audioAnalyzer';
import { cardShadow, colors, radii, spacing, typography } from '../theme';

interface TestAICardProps {
  settings: DetectionSettings;
  onUpdateSettings: (patch: Partial<DetectionSettings>) => void;
  onTriggerSimulatedScream: (sample: SampleSound) => void;
}

export function TestAICard({
  settings,
  onUpdateSettings,
  onTriggerSimulatedScream,
}: TestAICardProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastResult, setLastResult] = useState<{
    text: string;
    isDistress: boolean;
  } | null>(null);

  const handleSample = (sample: SampleSound) => {
    if (sample.isDistress) {
      setLastResult({
        text: `Detected: ${sample.soundName} (${sample.confidence}% conf, ${formatDb(sample.peakDb)}) — Triggering alert preview.`,
        isDistress: true,
      });
      onTriggerSimulatedScream(sample);
    } else {
      setLastResult({
        text: `Ignored: ${sample.soundName} (${sample.confidence}% conf, ${formatDb(sample.peakDb)}) — No emergency triggered.`,
        isDistress: false,
      });
    }
  };

  const adjustThreshold = (delta: number) => {
    const next = Math.max(-35, Math.min(-3, settings.thresholdDb + delta));
    onUpdateSettings({ thresholdDb: next });
  };

  const adjustSustain = (delta: number) => {
    const next = Math.max(300, Math.min(1500, settings.sustainMs + delta));
    onUpdateSettings({ sustainMs: next });
  };

  return (
    <View style={[styles.card, cardShadow]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={typography.titleMd}>Test scream detection</Text>
          <Text style={typography.bodySm}>
            {settings.testMode
              ? 'Safe mode ON — never contacts real numbers'
              : 'LIVE mode — real SMS & dialer enabled'}
          </Text>
        </View>

        <Pressable
          onPress={() => setDrawerOpen((prev) => !prev)}
          style={({ pressed }) => [styles.testBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Toggle AI test drawer"
        >
          <MaterialCommunityIcons
            name="waveform"
            size={18}
            color={colors.onSecondaryContainer}
          />
          <Text style={[typography.labelMd, styles.testBtnText]}>
            {drawerOpen ? 'Hide' : 'Test AI'}
          </Text>
        </Pressable>
      </View>

      {drawerOpen && (
        <View style={styles.drawer}>
          <Text style={[typography.labelMd, styles.drawerTitle]}>
            Tap a sound sample to test classification:
          </Text>
          <View style={styles.chipsRow}>
            {SAMPLE_SOUNDS.map((sample) => (
              <Pressable
                key={sample.id}
                onPress={() => handleSample(sample)}
                style={({ pressed }) => [
                  styles.chip,
                  sample.isDistress && styles.chipDistress,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    typography.labelMd,
                    {
                      color: sample.isDistress
                        ? colors.onErrorContainer
                        : colors.onSurface,
                    },
                  ]}
                >
                  {sample.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text
            style={[
              typography.monoSm,
              {
                color: lastResult
                  ? lastResult.isDistress
                    ? colors.sos
                    : colors.success
                  : colors.primary,
              },
            ]}
          >
            {lastResult
              ? lastResult.text
              : 'Test mode ready — select a sample above.'}
          </Text>

          {/* Live Microphone Threshold Calibration */}
          <View style={styles.calibrationBox}>
            <Text style={[typography.labelMd, styles.calHeader]}>
              Live mic calibration
            </Text>

            <View style={styles.calRow}>
              <View style={styles.calText}>
                <Text style={typography.bodySm}>Trigger loudness</Text>
                <Text style={[typography.monoMd, styles.calValue]}>
                  {formatDb(settings.thresholdDb)}
                </Text>
              </View>
              <View style={styles.calBtns}>
                <Pressable
                  onPress={() => adjustThreshold(-2)}
                  style={styles.calBtn}
                  accessibilityLabel="Make mic more sensitive"
                >
                  <MaterialCommunityIcons name="minus" size={16} color={colors.onSurface} />
                </Pressable>
                <Pressable
                  onPress={() => adjustThreshold(2)}
                  style={styles.calBtn}
                  accessibilityLabel="Make mic less sensitive"
                >
                  <MaterialCommunityIcons name="plus" size={16} color={colors.onSurface} />
                </Pressable>
              </View>
            </View>

            <View style={styles.calRow}>
              <View style={styles.calText}>
                <Text style={typography.bodySm}>Hold duration</Text>
                <Text style={[typography.monoMd, styles.calValue]}>
                  {(settings.sustainMs / 1000).toFixed(2)}s
                </Text>
              </View>
              <View style={styles.calBtns}>
                <Pressable
                  onPress={() => adjustSustain(-150)}
                  style={styles.calBtn}
                  accessibilityLabel="Shorter trigger window"
                >
                  <MaterialCommunityIcons name="minus" size={16} color={colors.onSurface} />
                </Pressable>
                <Pressable
                  onPress={() => adjustSustain(150)}
                  style={styles.calBtn}
                  accessibilityLabel="Longer trigger window"
                >
                  <MaterialCommunityIcons name="plus" size={16} color={colors.onSurface} />
                </Pressable>
              </View>
            </View>

            <Text style={typography.bodySm}>
              Tip: Lower dB (e.g. -22 dB) is more sensitive so a loud clap or yell triggers easily in a demo.
            </Text>
          </View>
        </View>
      )}

      <View style={styles.toggleRow}>
        <Text style={[typography.bodyMd, styles.toggleLabel]}>
          Test mode (safe simulation)
        </Text>
        <Switch
          value={settings.testMode}
          onValueChange={(val) => onUpdateSettings({ testMode: val })}
          trackColor={{ false: colors.sos, true: colors.primary }}
          thumbColor={colors.onPrimary}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.s12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: spacing.s12,
    borderRadius: radii.default,
    backgroundColor: colors.secondaryContainer,
  },
  testBtnText: {
    color: colors.onSecondaryContainer,
  },
  pressed: {
    opacity: 0.8,
  },
  drawer: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.s12,
    gap: spacing.sm + 2,
  },
  drawerTitle: {
    color: colors.onSurfaceVariant,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.s12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
  },
  chipDistress: {
    backgroundColor: colors.errorContainer,
  },
  calibrationBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    paddingTop: spacing.sm + 2,
    gap: spacing.sm,
  },
  calHeader: {
    color: colors.primary,
  },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  calText: {
    flex: 1,
  },
  calValue: {
    color: colors.onSurface,
  },
  calBtns: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  calBtn: {
    width: 38,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  toggleLabel: {
    flex: 1,
  },
});
