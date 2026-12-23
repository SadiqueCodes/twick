import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AlertLogEntry } from '../types';
import { colors, radii, spacing, typography } from '../theme';

interface HistoryModalProps {
  visible: boolean;
  history: AlertLogEntry[];
  onClose: () => void;
  onClear: () => void;
}

export function HistoryModal({
  visible,
  history,
  onClose,
  onClear,
}: HistoryModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={typography.headlineMd}>Alert log</Text>
            <View style={styles.headerActions}>
              {history.length > 0 && (
                <Pressable onPress={onClear} hitSlop={8}>
                  <Text style={[typography.labelMd, { color: colors.sos }]}>Clear</Text>
                </Pressable>
              )}
              <Pressable onPress={onClose} hitSlop={8}>
                <MaterialCommunityIcons name="close" size={22} color={colors.onSurfaceVariant} />
              </Pressable>
            </View>
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={typography.bodySm}>
                No alerts recorded yet. Test scream detection or Manual SOS to log events.
              </Text>
            </View>
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
              {history.map((item) => {
                const outcomeColor =
                  item.outcome === 'sent'
                    ? colors.sos
                    : item.outcome === 'simulated'
                      ? colors.primary
                      : colors.onSurfaceVariant;
                return (
                  <View key={item.id} style={styles.item}>
                    <View style={styles.itemTop}>
                      <Text style={[typography.labelMd, { color: outcomeColor }]}>
                        {item.outcome.toUpperCase()}
                      </Text>
                      <Text style={[typography.monoSm, { color: colors.onSurfaceVariant }]}>
                        {item.timestamp}
                      </Text>
                    </View>
                    <Text style={typography.bodyMd}>{item.reason}</Text>
                    <Text style={typography.bodySm}>
                      {item.contactsCount} contact{item.contactsCount === 1 ? '' : 's'}
                      {item.locationText ? ` • ${item.locationText}` : ''}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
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
    maxHeight: '72%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  scroll: {
    maxHeight: 360,
  },
  list: {
    gap: spacing.sm,
  },
  item: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.default,
    padding: spacing.s12,
    gap: 3,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
