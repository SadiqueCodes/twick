import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScheduleSettings } from '../types';
import {
  formatTime,
  formatTimeUntilWindow,
  getScheduleDurationInfo,
} from '../utils/schedule';
import { cardShadow, colors, radii, spacing, typography } from '../theme';

interface ScheduleCardProps {
  schedule: ScheduleSettings;
  currentMinutes: number;
  withinSchedule: boolean;
  onUpdateSchedule: (patch: Partial<ScheduleSettings>) => void;
}

export function ScheduleCard({
  schedule,
  currentMinutes,
  withinSchedule,
  onUpdateSchedule,
}: ScheduleCardProps) {
  const durationInfo = getScheduleDurationInfo(
    schedule.startMinutes,
    schedule.endMinutes
  );

  const stepStart = (delta: number) => {
    onUpdateSchedule({
      startMinutes: (schedule.startMinutes + delta + 1440) % 1440,
    });
  };

  const stepEnd = (delta: number) => {
    onUpdateSchedule({
      endMinutes: (schedule.endMinutes + delta + 1440) % 1440,
    });
  };

  const nowStatus = withinSchedule
    ? 'Now inside active window'
    : `Outside window • ${formatTimeUntilWindow(currentMinutes, schedule.startMinutes)}`;

  return (
    <View style={[styles.card, cardShadow]}>
      <View style={styles.header}>
        <Text style={typography.titleMd}>Protection schedule</Text>
        <Text style={[typography.monoSm, styles.durationBadge]}>
          {durationInfo.label}
        </Text>
      </View>

      <View
        style={[
          styles.windowStatus,
          withinSchedule ? styles.windowStatusInside : styles.windowStatusOutside,
        ]}
      >
        <MaterialCommunityIcons
          name={withinSchedule ? 'check-circle-outline' : 'clock-time-four-outline'}
          size={15}
          color={withinSchedule ? colors.onSuccessContainer : colors.onSecondaryContainer}
        />
        <Text
          style={[
            typography.labelSm,
            {
              color: withinSchedule
                ? colors.onSuccessContainer
                : colors.onSecondaryContainer,
            },
          ]}
        >
          {nowStatus} ({formatTime(currentMinutes)})
        </Text>
      </View>

      <View style={styles.stepperGrid}>
        {/* Start time */}
        <View style={styles.stepperBox}>
          <Text style={[typography.labelMd, styles.stepperLabel]}>Start time</Text>
          <Text style={[typography.monoMd, styles.timeValue]}>
            {formatTime(schedule.startMinutes)}
          </Text>
          <View style={styles.stepperBtns}>
            <Pressable
              onPress={() => stepStart(-30)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityLabel="Move start time earlier by 30 minutes"
            >
              <MaterialCommunityIcons name="minus" size={18} color={colors.onSurface} />
            </Pressable>
            <Pressable
              onPress={() => stepStart(30)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityLabel="Move start time later by 30 minutes"
            >
              <MaterialCommunityIcons name="plus" size={18} color={colors.onSurface} />
            </Pressable>
          </View>
        </View>

        {/* End time */}
        <View style={styles.stepperBox}>
          <Text style={[typography.labelMd, styles.stepperLabel]}>End time</Text>
          <Text style={[typography.monoMd, styles.timeValue]}>
            {formatTime(schedule.endMinutes)}
          </Text>
          <View style={styles.stepperBtns}>
            <Pressable
              onPress={() => stepEnd(-30)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityLabel="Move end time earlier by 30 minutes"
            >
              <MaterialCommunityIcons name="minus" size={18} color={colors.onSurface} />
            </Pressable>
            <Pressable
              onPress={() => stepEnd(30)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityLabel="Move end time later by 30 minutes"
            >
              <MaterialCommunityIcons name="plus" size={18} color={colors.onSurface} />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Quick presets */}
      <View style={styles.presetRow}>
        <Pressable
          onPress={() => onUpdateSchedule({ startMinutes: 0, endMinutes: 360 })}
          style={styles.presetChip}
        >
          <Text style={[typography.labelSm, styles.presetText]}>12–6 AM</Text>
        </Pressable>
        <Pressable
          onPress={() => onUpdateSchedule({ startMinutes: 1380, endMinutes: 420 })}
          style={styles.presetChip}
        >
          <Text style={[typography.labelSm, styles.presetText]}>11 PM–7 AM</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            onUpdateSchedule({
              startMinutes: (currentMinutes - 5 + 1440) % 1440,
              endMinutes: (currentMinutes + 60) % 1440,
            })
          }
          style={[styles.presetChip, styles.presetChipHighlight]}
        >
          <Text style={[typography.labelSm, { color: colors.primary }]}>Next 1h (now)</Text>
        </Pressable>
      </View>

      {/* Toggle 1: Scream detection */}
      <View style={styles.toggleRow}>
        <View style={styles.toggleText}>
          <Text style={typography.titleMd}>Scream detection</Text>
          <Text style={typography.bodySm}>
            {schedule.screamEnabled ? 'Enabled during schedule' : 'Paused'}
          </Text>
        </View>
        <Switch
          value={schedule.screamEnabled}
          onValueChange={(val) => onUpdateSchedule({ screamEnabled: val })}
          trackColor={{ false: colors.outlineVariant, true: colors.primary }}
          thumbColor={colors.onPrimary}
        />
      </View>

      {/* Toggle 2: Demo override */}
      <View style={[styles.toggleRow, styles.dividerTop]}>
        <View style={styles.toggleText}>
          <Text style={typography.bodyMd}>Demo: allow triggers anytime</Text>
          <Text style={typography.bodySm}>
            Bypass timer gate so you can test scream detection now
          </Text>
        </View>
        <Switch
          value={schedule.ignoreScheduleForDemo}
          onValueChange={(val) => onUpdateSchedule({ ignoreScheduleForDemo: val })}
          trackColor={{ false: colors.outlineVariant, true: colors.primary }}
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
  durationBadge: {
    color: colors.primary,
    fontWeight: '700',
  },
  windowStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radii.sm,
  },
  windowStatusInside: {
    backgroundColor: colors.successContainer,
  },
  windowStatusOutside: {
    backgroundColor: colors.secondaryContainer,
  },
  stepperGrid: {
    flexDirection: 'row',
    gap: spacing.s12,
  },
  stepperBox: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.s12,
    gap: spacing.sm,
  },
  stepperLabel: {
    color: colors.onSurfaceVariant,
  },
  timeValue: {
    color: colors.onSurface,
    fontSize: 15,
  },
  stepperBtns: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  stepBtn: {
    flex: 1,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPressed: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetChip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLow,
  },
  presetChipHighlight: {
    backgroundColor: colors.secondaryContainer,
  },
  presetText: {
    color: colors.onSurfaceVariant,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  dividerTop: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    paddingTop: spacing.s12,
  },
  toggleText: {
    flex: 1,
  },
});
