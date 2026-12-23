import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActiveAlertInfo, EmergencyContact } from '../types';
import { colors, radii, spacing, typography } from '../theme';

interface SOSModalProps {
  visible: boolean;
  alertInfo: ActiveAlertInfo | null;
  secondsLeft: number;
  dispatched: boolean;
  testMode: boolean;
  contacts: EmergencyContact[];
  smsStatusText: string | null;
  onCancel: () => void;
  onCallContact: (contact: EmergencyContact) => void;
  onSendSmsNow: () => void;
}

export function SOSModal({
  visible,
  alertInfo,
  secondsLeft,
  dispatched,
  testMode,
  contacts,
  smsStatusText,
  onCancel,
  onCallContact,
  onSendSmsNow,
}: SOSModalProps) {
  const primaryContact = contacts.find((c) => c.role === 'Primary') ?? contacts[0];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.titleRow}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name={dispatched ? (testMode ? 'shield-check' : 'alarm-light') : 'alert-octagon'}
                size={24}
                color={colors.onSos}
              />
            </View>
            <View style={styles.titleText}>
              <Text style={typography.headlineMd}>
                {dispatched
                  ? testMode
                    ? 'Alert simulated safely'
                    : 'Emergency alert dispatched'
                  : 'Emergency alert triggered'}
              </Text>
              {alertInfo && (
                <Text style={[typography.monoSm, styles.reasonText]}>
                  {alertInfo.reason}
                </Text>
              )}
            </View>
          </View>

          {!dispatched ? (
            <>
              <View style={styles.countdownBox}>
                <Text style={[typography.monoLg, styles.countdownNum]}>
                  {secondsLeft}s
                </Text>
                <Text style={[typography.bodyMd, styles.countdownDesc]}>
                  {testMode
                    ? `Simulating COMO alert to ${contacts.length} contact${contacts.length === 1 ? '' : 's'} (no real calls/SMS).`
                    : `Sending GPS SMS to ${contacts.length} contact${contacts.length === 1 ? '' : 's'} and calling ${primaryContact ? primaryContact.name : 'your contact'}.`}
                </Text>
              </View>

              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}
              >
                <Text style={[typography.labelLg, { color: colors.onSurface }]}>
                  Cancel accidental alert
                </Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.dispatchSection}>
              {smsStatusText && (
                <View style={styles.statusBanner}>
                  <MaterialCommunityIcons
                    name={testMode ? 'information-outline' : 'message-check-outline'}
                    size={16}
                    color={testMode ? colors.onSecondaryContainer : colors.onSuccessContainer}
                  />
                  <Text
                    style={[
                      typography.bodySm,
                      {
                        flex: 1,
                        color: testMode
                          ? colors.onSecondaryContainer
                          : colors.onSuccessContainer,
                      },
                    ]}
                  >
                    {smsStatusText}
                  </Text>
                </View>
              )}

              <Text style={[typography.labelMd, styles.queueLabel]}>
                {testMode ? 'Simulated contact sequence:' : 'Tap to call each contact:'}
              </Text>

              <View style={styles.contactList}>
                {contacts.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => onCallContact(c)}
                    style={({ pressed }) => [styles.contactRow, pressed && styles.pressed]}
                  >
                    <View style={styles.contactInfo}>
                      <Text style={typography.bodyMd}>{c.name}</Text>
                      <Text style={[typography.monoSm, { color: colors.onSurfaceVariant }]}>
                        {c.phone} • {c.role}
                      </Text>
                    </View>
                    <View style={styles.callBadge}>
                      <MaterialCommunityIcons
                        name={testMode ? 'check' : 'phone'}
                        size={16}
                        color={colors.onPrimary}
                      />
                      <Text style={[typography.labelSm, { color: colors.onPrimary }]}>
                        {testMode ? 'Pinged' : 'Call'}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>

              {!testMode && (
                <Pressable onPress={onSendSmsNow} style={styles.smsBtn}>
                  <MaterialCommunityIcons
                    name="message-text-outline"
                    size={18}
                    color={colors.onSecondaryContainer}
                  />
                  <Text style={[typography.labelMd, { color: colors.onSecondaryContainer }]}>
                    Re-open SMS composer with GPS
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}
              >
                <Text style={[typography.labelLg, { color: colors.onSurface }]}>
                  I&apos;m safe — Close
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  sheet: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.sos,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    flex: 1,
  },
  reasonText: {
    color: colors.sos,
    marginTop: 2,
  },
  countdownBox: {
    backgroundColor: colors.errorContainer,
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  countdownNum: {
    color: colors.sos,
    fontSize: 32,
    lineHeight: 36,
    minWidth: 54,
    textAlign: 'center',
  },
  countdownDesc: {
    flex: 1,
    color: colors.onErrorContainer,
  },
  dispatchSection: {
    gap: spacing.s12,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.secondaryContainer,
    borderRadius: radii.default,
    paddingHorizontal: spacing.s12,
    paddingVertical: spacing.sm,
  },
  queueLabel: {
    color: colors.onSurfaceVariant,
  },
  contactList: {
    gap: spacing.sm,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.default,
    paddingHorizontal: spacing.s12,
    paddingVertical: spacing.sm + 2,
  },
  contactInfo: {
    flex: 1,
  },
  callBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.s12,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  smsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 42,
    borderRadius: radii.default,
    backgroundColor: colors.secondaryContainer,
  },
  cancelBtn: {
    minHeight: 48,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
