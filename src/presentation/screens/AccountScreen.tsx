import React, {useState} from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {UserProfile} from '../../domain/entities/User';
import {Colors} from '../theme/colors';
import {BottomNavBar, NavTab} from '../components/BottomNavBar';
import {CheckIcon, EditPencilIcon, RouteLogoIcon} from '../components/icons';

interface AccountScreenProps {
  user: UserProfile;
  onUpdateUser: (next: UserProfile) => void;
  onOpenApiSettings: () => void;
  onSignOut: () => void;
  onSelectTab: (tab: NavTab) => void;
}

type FieldKey = keyof UserProfile;

const FIELD_CONFIG: Array<{
  key: FieldKey;
  label: string;
  secure?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}> = [
  {key: 'fullName', label: 'Your full name'},
  {key: 'email', label: 'Your E-mail', keyboardType: 'email-address'},
  {key: 'password', label: 'Your password', secure: true},
  {key: 'mobileNumber', label: 'Your mobile number', keyboardType: 'phone-pad'},
  {key: 'address', label: 'Your Address'},
];

export const AccountScreen: React.FC<AccountScreenProps> = ({
  user,
  onUpdateUser,
  onOpenApiSettings,
  onSignOut,
  onSelectTab,
}) => {
  const insets = useSafeAreaInsets();
  const [editingField, setEditingField] = useState<FieldKey | null>(null);
  const [draftValue, setDraftValue] = useState('');

  const firstName = user.fullName.split(' ')[0] || 'User';

  const startEdit = (field: FieldKey) => {
    setEditingField(field);
    setDraftValue(field === 'password' ? '' : user[field]);
  };

  const commitEdit = (field: FieldKey) => {
    const trimmed = draftValue.trim();
    if (trimmed) {
      onUpdateUser({
        ...user,
        [field]: field === 'password' ? trimmed : trimmed,
      });
    }
    setEditingField(null);
    setDraftValue('');
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <RouteLogoIcon width={66} height={23} />
        </View>

        <View style={styles.welcomeBlock}>
          <Text style={styles.welcomeText}>Welcome, {firstName}</Text>
          <Text style={styles.emailText}>{user.email}</Text>
        </View>

        {FIELD_CONFIG.map(field => {
          const isEditing = editingField === field.key;
          const displayValue = field.secure
            ? '**********************'
            : user[field.key];

          return (
            <View key={field.key} style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              <View style={styles.fieldBox}>
                {isEditing ? (
                  <TextInput
                    style={styles.fieldInput}
                    value={draftValue}
                    onChangeText={setDraftValue}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={field.secure}
                    keyboardType={field.keyboardType}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={() => commitEdit(field.key)}
                  />
                ) : (
                  <Text style={styles.fieldValue} numberOfLines={1}>
                    {displayValue}
                  </Text>
                )}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isEditing ? `Save ${field.label}` : `Edit ${field.label}`
                  }
                  onPress={() =>
                    isEditing ? commitEdit(field.key) : startEdit(field.key)
                  }
                  hitSlop={8}>
                  {isEditing ? (
                    <View style={styles.saveBadge}>
                      <CheckIcon size={14} color={Colors.white} />
                    </View>
                  ) : (
                    <EditPencilIcon size={18} color={Colors.text} />
                  )}
                </Pressable>
              </View>
            </View>
          );
        })}

        <View style={styles.actionsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={onOpenApiSettings}
            style={styles.secondaryBtn}>
            <Text style={styles.secondaryBtnText}>API Settings</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onSignOut}
            style={styles.signOutBtn}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </View>
      </ScrollView>

      <BottomNavBar activeTab="account" onSelectTab={onSelectTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  logoRow: {
    marginBottom: 18,
  },
  welcomeBlock: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 19,
    fontWeight: '600',
    color: Colors.text,
  },
  emailText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 10,
  },
  fieldBox: {
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fieldValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  fieldInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    paddingVertical: 0,
  },
  saveBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  secondaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.pillDemoBg,
  },
  secondaryBtnText: {
    color: Colors.main,
    fontSize: 14,
    fontWeight: '600',
  },
  signOutBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.errorBg,
  },
  signOutText: {
    color: Colors.error,
    fontSize: 14,
    fontWeight: '600',
  },
});
