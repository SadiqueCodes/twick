import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ReadinessStatus } from '../types';
import { colors, radii, spacing, typography } from '../theme';

interface ReadinessStripProps {
  readiness: ReadinessStatus;
  micActive: boolean;
  onPressMic: () => void;
  onPressGps: () => void;
}

export function ReadinessStrip({
  readiness,
  micActive,
  onPressMic,
  onPressGps,
}: ReadinessStripProps) {
  const batteryPct =
    readiness.batteryLevel !== null
      ? Math.round(readiness.batteryLevel * 100)
      : null;
  const batteryLow =
    batteryPct !== null && batteryPct < 30 && !readiness.isCharging;

  const micGranted = readiness.mic === 'granted';
  const gpsGranted = readiness.gps === 'granted';

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        <Pressable
          onPress={onPressMic}
          style={({ pressed }) => [
            styles.tile,
            !micGranted && styles.tileWarning,
            pressed && styles.tilePressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Microphone permission status"
        >
          <MaterialCommunityIcons
            name={micActive ? 'microphone' : micGranted ? 'microphone-outline' : 'microphone-off'}
            size={18}
            color={micGranted ? colors.success : colors.onWarningContainer}
          />
          <View style={styles.tileText}>
            <Text style={[typography.labelMd, styles.tileTitle, !micGranted && styles.textWarning]} numberOfLines={1}>
              Mic
            </Text>
            <Text style={[typography.bodySm, styles.tileSub, !micGranted && styles.textWarning]} numberOfLines={1}>
              {micActive ? 'Live' : micGranted ? 'Granted' : readiness.mic === 'checking' ? 'Check...' : 'Tap allow'}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onPressGps}
          style={({ pressed }) => [
            styles.tile,
            readiness.gps === 'denied' && styles.tileWarning,
            pressed && styles.tilePressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="GPS permission status"
        >
          <MaterialCommunityIcons
            name={gpsGranted ? 'map-marker-outline' : 'map-marker-off-outline'}
            size={18}
            color={gpsGranted ? colors.success : colors.onWarningContainer}
          />
          <View style={styles.tileText}>
            <Text style={[typography.labelMd, styles.tileTitle, readiness.gps === 'denied' && styles.textWarning]} numberOfLines={1}>
              GPS
            </Text>
            <Text style={[typography.bodySm, styles.tileSub, readiness.gps === 'denied' && styles.textWarning]} numberOfLines={1}>
              {gpsGranted
                ? readiness.coords
                  ? 'Locked'
                  : 'Online'
                : readiness.gps === 'checking'
                  ? 'Check...'
                  : 'Tap allow'}
            </Text>
          </View>
        </Pressable>

        <View style={[styles.tile, batteryLow && styles.tileWarning]}>
          <MaterialCommunityIcons
            name={
              readiness.isCharging
                ? 'battery-charging'
                : batteryLow
                  ? 'battery-alert'
                  : 'battery-80'
            }
            size={18}
            color={batteryLow ? colors.onWarningContainer : colors.success}
          />
          <View style={styles.tileText}>
            <Text
              style={[
                typography.labelMd,
                styles.tileTitle,
                styles.tabular,
                batteryLow && styles.textWarning,
              ]}
              numberOfLines={1}
            >
              {batteryPct !== null ? `${batteryPct}%` : '--%'}
            </Text>
            <Text
              style={[typography.bodySm, styles.tileSub, batteryLow && styles.textWarning]}
              numberOfLines={1}
            >
              {readiness.isCharging ? 'Charging' : batteryLow ? 'Plug in' : 'Ready'}
            </Text>
          </View>
        </View>
      </View>

      {batteryLow && batteryPct !== null && (
        <View style={styles.banner}>
          <MaterialCommunityIcons
            name="lightning-bolt"
            size={18}
            color={colors.onWarningContainer}
          />
          <Text style={[typography.bodySm, styles.bannerText]}>
            Battery at {batteryPct}%. Connect a charger before starting overnight protection.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.s12,
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.default,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm + 1,
  },
  tileWarning: {
    backgroundColor: colors.warningContainer,
  },
  tilePressed: {
    opacity: 0.75,
  },
  tileText: {
    flex: 1,
    minWidth: 0,
  },
  tileTitle: {
    color: colors.onSurface,
  },
  tileSub: {
    color: colors.onSurfaceVariant,
  },
  textWarning: {
    color: colors.onWarningContainer,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.s12,
    paddingVertical: spacing.sm,
  },
  bannerText: {
    flex: 1,
    color: colors.onWarningContainer,
  },
});
