import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EmergencyContact } from '../types';
import { cardShadow, colors, radii, spacing, typography } from '../theme';

interface ContactsCardProps {
  contacts: EmergencyContact[];
  onAddContact: () => void;
  onEditContact: (contact: EmergencyContact) => void;
  onQuickCall: (contact: EmergencyContact) => void;
}

export function ContactsCard({
  contacts,
  onAddContact,
  onEditContact,
  onQuickCall,
}: ContactsCardProps) {
  return (
    <View style={[styles.card, cardShadow]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={typography.titleMd}>Emergency contacts</Text>
          <View style={styles.countBadge}>
            <Text style={[typography.monoSm, styles.countText]}>
              {contacts.length} saved
            </Text>
          </View>
        </View>
        <Pressable
          onPress={onAddContact}
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Add emergency contact"
        >
          <MaterialCommunityIcons
            name="account-plus-outline"
            size={16}
            color={colors.onSecondaryContainer}
          />
          <Text style={[typography.labelMd, styles.addBtnText]}>Add</Text>
        </Pressable>
      </View>

      {contacts.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={typography.bodySm}>
            No emergency contacts yet. Add at least one trusted number.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {contacts.map((contact) => {
            const isPrimary = contact.role === 'Primary';
            const iconName =
              contact.channel === 'call'
                ? 'phone-outline'
                : contact.channel === 'sms'
                  ? 'message-text-outline'
                  : 'home-outline';

            return (
              <Pressable
                key={contact.id}
                onPress={() => onEditContact(contact)}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${contact.name}`}
              >
                <View style={styles.rowLeft}>
                  <MaterialCommunityIcons
                    name={iconName}
                    size={18}
                    color={isPrimary ? colors.primary : colors.onSurfaceVariant}
                  />
                  <View style={styles.rowText}>
                    <Text style={typography.bodyMd} numberOfLines={1}>
                      {contact.name}
                    </Text>
                    <Text style={[typography.monoSm, styles.phoneText]} numberOfLines={1}>
                      {contact.phone}
                    </Text>
                  </View>
                </View>

                <View style={styles.rowRight}>
                  <Text
                    style={[
                      typography.labelMd,
                      { color: isPrimary ? colors.primary : colors.onSurfaceVariant },
                    ]}
                  >
                    {contact.role}
                  </Text>
                  <Pressable
                    onPress={() => onQuickCall(contact)}
                    hitSlop={8}
                    style={styles.callIconBtn}
                    accessibilityLabel={`Call ${contact.name}`}
                  >
                    <MaterialCommunityIcons
                      name="phone"
                      size={16}
                      color={colors.primary}
                    />
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    flex: 1,
  },
  countBadge: {
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  countText: {
    color: colors.onSecondaryContainer,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: spacing.s12,
    minHeight: 36,
    borderRadius: radii.default,
  },
  addBtnText: {
    color: colors.onSecondaryContainer,
  },
  pressed: {
    opacity: 0.78,
  },
  emptyBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.default,
    padding: spacing.s12,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.default,
    paddingHorizontal: spacing.s12,
    paddingVertical: spacing.sm + 2,
  },
  rowPressed: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 0,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  phoneText: {
    color: colors.onSurfaceVariant,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  callIconBtn: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
