import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cardShadow, colors, radii, spacing, typography } from '../theme';
import { dbToNormalized, formatDb } from '../utils/audioAnalyzer';

interface HeroCardProps {
  protectionActive: boolean;
  isMonitoringNow: boolean;
  screamEnabled: boolean;
  scheduleSummary: string;
  withinSchedule: boolean;
  ignoreScheduleForDemo: boolean;
  timeUntilLabel: string;
  currentDb: number;
  thresholdDb: number;
  sustainProgress: number;
  meterHistory: number[];
  detectorStatusLabel: string;
  onToggleProtection: () => void;
}

export function HeroCard({
  protectionActive,
  isMonitoringNow,
  screamEnabled,
  scheduleSummary,
  withinSchedule,
  ignoreScheduleForDemo,
  timeUntilLabel,
  currentDb,
  thresholdDb,
  sustainProgress,
  meterHistory,
  detectorStatusLabel,
  onToggleProtection,
}: HeroCardProps) {
  let pillText = 'Scheduled';
  let pillBg: string = colors.secondaryContainer;
  let pillFg: string = colors.onSecondaryContainer;

  if (protectionActive) {
    if (!screamEnabled) {
      pillText = 'Scream paused';
      pillBg = colors.warningContainer;
      pillFg = colors.onWarningContainer;
    } else if (withinSchedule || ignoreScheduleForDemo) {
      pillText = ignoreScheduleForDemo && !withinSchedule ? 'Active (demo)' : 'Active now';
      pillBg = colors.successContainer;
      pillFg = colors.onSuccessContainer;
    } else {
      pillText = 'Standby • Outside window';
      pillBg = colors.secondaryContainer;
      pillFg = colors.onSecondaryContainer;
    }
  }

  const thresholdNorm = dbToNormalized(thresholdDb);
  const currentNorm = dbToNormalized(currentDb);
  const isHot = currentDb >= thresholdDb;

  return (
    <View style={[styles.card, cardShadow]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.pill, { backgroundColor: pillBg }]}>
            <View
              style={[
                styles.pillDot,
                {
                  backgroundColor: isMonitoringNow
                    ? colors.success
                    : protectionActive
                      ? colors.warning
                      : colors.primary,
                },
              ]}
            />
            <Text style={[typography.labelMd, { color: pillFg }]}>{pillText}</Text>
          </View>
          <Text style={typography.displayMobile}>Night protection</Text>
          <Text style={[typography.monoMd, styles.scheduleText]}>{scheduleSummary}</Text>
        </View>
        <View
          style={[
            styles.iconBox,
            isMonitoringNow && styles.iconBoxActive,
          ]}
        >
          <MaterialCommunityIcons
            name={isMonitoringNow ? 'shield-check' : 'weather-night'}
            size={26}
            color={isMonitoringNow ? colors.success : colors.primary}
          />
        </View>
      </View>

      {/* Live Mic Listening & Metering Panel */}
      {protectionActive && (
        <View
          style={[
            styles.livePanel,
            isMonitoringNow ? styles.livePanelActive : styles.livePanelStandby,
          ]}
        >
          <View style={styles.liveTopRow}>
            <View style={styles.liveTitleRow}>
              <MaterialCommunityIcons
                name={isMonitoringNow ? 'waveform' : 'clock-outline'}
                size={20}
                color={isMonitoringNow ? colors.onSuccessContainer : colors.onSecondaryContainer}
              />
              <View style={styles.liveTitleText}>
                <Text
                  style={[
                    typography.labelLg,
                    {
                      color: isMonitoringNow
                        ? colors.onSuccessContainer
                        : colors.onSecondaryContainer,
                    },
                  ]}
                >
                  {isMonitoringNow
                    ? 'Live scream detection active'
                    : !screamEnabled
                      ? 'Mic monitoring paused'
                      : `Armed • ${timeUntilLabel}`}
                </Text>
                <Text
                  style={[
                    typography.bodySm,
                    {
                      color: isMonitoringNow
                        ? colors.onSuccessContainer
                        : colors.onSecondaryContainer,
                    },
                  ]}
                >
                  {isMonitoringNow
                    ? detectorStatusLabel
                    : !screamEnabled
                      ? 'Turn on scream detection below to listen'
                      : 'Alerts trigger only inside your set schedule'}
                </Text>
              </View>
            </View>
            <Text
              style={[
                typography.monoSm,
                styles.liveTag,
                {
                  color: isMonitoringNow
                    ? colors.onSuccessContainer
                    : colors.onSecondaryContainer,
                },
              ]}
            >
              {isMonitoringNow ? 'LIVE' : 'WAIT'}
            </Text>
          </View>

          {isMonitoringNow && (
            <View style={styles.meterSection}>
              {/* Real-time bar waveform */}
              <View style={styles.waveformRow}>
                {meterHistory.map((lvl, idx) => {
                  const above = lvl >= thresholdNorm;
                  return (
                    <View
                      key={idx}
                      style={[
                        styles.waveBar,
                        {
                          height: Math.max(4, Math.round(lvl * 28)),
                          backgroundColor: above ? colors.sos : colors.success,
                        },
                      ]}
                    />
                  );
                })}
              </View>

              {/* Level progress bar with threshold marker */}
              <View style={styles.levelTrack}>
                <View
                  style={[
                    styles.levelFill,
                    {
                      width: `${Math.round(currentNorm * 100)}%`,
                      backgroundColor: isHot ? colors.sos : colors.success,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.thresholdMarker,
                    { left: `${Math.round(thresholdNorm * 100)}%` },
                  ]}
                />
              </View>

              <View style={styles.meterMeta}>
                <Text style={[typography.monoSm, styles.meterMetaText]}>
                  Level: {formatDb(currentDb)}
                </Text>
                <Text style={[typography.monoSm, styles.meterMetaText]}>
                  Trigger: {formatDb(thresholdDb)}
                </Text>
              </View>

              {sustainProgress > 0 && (
                <View style={styles.sustainWrap}>
                  <View style={styles.sustainTrack}>
                    <View
                      style={[
                        styles.sustainFill,
                        { width: `${Math.round(sustainProgress * 100)}%` },
                      ]}
                    />
                  </View>
                  <Text style={[typography.labelSm, { color: colors.sos }]}>
                    Sustained spike detected — verifying...
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      <Pressable
        onPress={onToggleProtection}
        style={({ pressed }) => [
          styles.primaryBtn,
          protectionActive && styles.primaryBtnStop,
          pressed && styles.btnPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={protectionActive ? 'Stop protection' : 'Start protection'}
      >
        <MaterialCommunityIcons
          name={protectionActive ? 'stop' : 'play'}
          size={22}
          color={colors.onPrimary}
        />
        <Text style={[typography.labelLg, styles.primaryBtnText]}>
          {protectionActive ? 'Stop protection' : 'Start protection'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerLeft: {
    flex: 1,
    gap: spacing.xs,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  pillDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  scheduleText: {
    color: colors.primary,
    marginTop: 2,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: colors.successContainer,
  },
  livePanel: {
    borderRadius: radii.default,
    padding: spacing.s12,
    gap: spacing.s12,
  },
  livePanelActive: {
    backgroundColor: colors.successContainer,
  },
  livePanelStandby: {
    backgroundColor: colors.secondaryContainer,
  },
  liveTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  liveTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  liveTitleText: {
    flex: 1,
  },
  liveTag: {
    fontWeight: '700',
  },
  meterSection: {
    gap: spacing.xs + 2,
  },
  waveformRow: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 3,
    paddingHorizontal: 2,
  },
  waveBar: {
    flex: 1,
    borderRadius: 3,
    opacity: 0.9,
  },
  levelTrack: {
    height: 8,
    borderRadius: radii.full,
    backgroundColor: 'rgba(6, 61, 43, 0.14)',
    overflow: 'hidden',
    position: 'relative',
  },
  levelFill: {
    height: '100%',
    borderRadius: radii.full,
  },
  thresholdMarker: {
    position: 'absolute',
    top: -1,
    bottom: -1,
    width: 2.5,
    backgroundColor: colors.sos,
  },
  meterMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meterMetaText: {
    color: colors.onSuccessContainer,
  },
  sustainWrap: {
    gap: 4,
    marginTop: 2,
  },
  sustainTrack: {
    height: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(190, 35, 42, 0.2)',
    overflow: 'hidden',
  },
  sustainFill: {
    height: '100%',
    backgroundColor: colors.sos,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 50,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
  },
  primaryBtnStop: {
    backgroundColor: colors.primaryContainer,
  },
  primaryBtnText: {
    color: colors.onPrimary,
  },
  btnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
});
