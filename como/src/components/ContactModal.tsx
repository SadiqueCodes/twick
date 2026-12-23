import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ContactRole, EmergencyContact } from '../types';
import { colors, radii, spacing, typography } from '../theme';

interface ContactModalProps {
  visible: boolean;
  editingContact: EmergencyContact | null;
  onClose: () => void;
  onSave: (contact: EmergencyContact) => void;
  onDelete: (id: string) => void;
}

const ROLES: ContactRole[] = ['Primary', 'Secondary', 'Third', 'Backup'];

export function ContactModal({
  visible,
  editingContact,
  onClose,
  onSave,
  onDelete,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<ContactRole>('Secondary');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (editingContact) {
        setName(editingContact.name);
        setPhone(editingContact.phone);
        setRole(editingContact.role);
      } else {
        setName('');
        setPhone('');
        setRole('Secondary');
      }
      setError(null);
    }
  }, [visible, editingContact]);

  const handleSave = () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName) {
      setError('Please enter a name.');
      return;
    }
    if (trimmedPhone.length < 5) {
      setError('Please enter a valid phone number.');
      return;
    }
    const channel: EmergencyContact['channel'] =
      role === 'Primary' ? 'call' : role === 'Third' ? 'home' : 'sms';
    onSave({
      id: editingContact ? editingContact.id : `c_${Date.now()}`,
      name: trimmedName,
      phone: trimmedPhone,
      role,
      channel,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={typography.headlineMd}>
              {editingContact ? 'Edit contact' : 'Add emergency contact'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={22} color={colors.onSurfaceVariant} />
            </Pressable>
          </View>

          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.label]}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Mom, Roommate, Security"
              placeholderTextColor={colors.outline}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.label]}>Phone number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 555 010 2000"
              placeholderTextColor={colors.outline}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.label]}>Priority role</Text>
            <View style={styles.roleRow}>
              {ROLES.map((r) => {
                const selected = role === r;
                return (
                  <Pressable
                    key={r}
                    onPress={() => setRole(r)}
                    style={[styles.roleChip, selected && styles.roleChipActive]}
                  >
                    <Text
                      style={[
                        typography.labelMd,
                        { color: selected ? colors.onPrimary : colors.onSurfaceVariant },
                      ]}
                    >
                      {r}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {error && (
            <Text style={[typography.bodySm, { color: colors.sos }]}>{error}</Text>
          )}

          <View style={styles.actions}>
            {editingContact && (
              <Pressable
                onPress={() => {
                  onDelete(editingContact.id);
                  onClose();
                }}
                style={styles.deleteBtn}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.sos} />
              </Pressable>
            )}
            <Pressable onPress={handleSave} style={styles.saveBtn}>
              <Text style={[typography.labelLg, { color: colors.onPrimary }]}>
                Save contact
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  field: {
    gap: 6,
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  input: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.default,
    paddingHorizontal: spacing.s12,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.onSurface,
  },
  roleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  roleChip: {
    paddingHorizontal: spacing.s12,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLow,
  },
  roleChipActive: {
    backgroundColor: colors.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  deleteBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.default,
    backgroundColor: colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
