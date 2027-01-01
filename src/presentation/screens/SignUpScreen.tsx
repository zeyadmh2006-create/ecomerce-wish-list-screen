import React, {useState} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {SignUpPayload} from '../hooks/useAuth';
import {Colors} from '../theme/colors';
import {EyeIcon, EyeOffIcon, RouteLogoIcon} from '../components/icons';

interface SignUpScreenProps {
  onSignUp: (payload: SignUpPayload) => Promise<boolean>;
  onGoToSignIn: () => void;
  isSubmitting?: boolean;
  authError?: string | null;
  onClearError?: () => void;
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({
  onSignUp,
  onGoToSignIn,
  isSubmitting = false,
  authError,
  onClearError,
}) => {
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async () => {
    if (!fullName.trim() || !mobileNumber.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Please fill in all required fields');
      return;
    }
    setErrorMsg('');
    if (onClearError) {
      onClearError();
    }
    await onSignUp({
      fullName: fullName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: email.trim(),
      password,
    });
  };

  const displayedError = errorMsg || authError || '';

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28},
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.logoWrap}>
          <RouteLogoIcon width={175} height={62} color={Colors.white} />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="enter your full name"
            placeholderTextColor={Colors.inputPlaceholder}
            value={fullName}
            onChangeText={setFullName}
            returnKeyType="next"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            placeholder="enter your mobile no."
            placeholderTextColor={Colors.inputPlaceholder}
            value={mobileNumber}
            onChangeText={setMobileNumber}
            keyboardType="phone-pad"
            returnKeyType="next"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>E-mail address</Text>
          <TextInput
            style={styles.input}
            placeholder="enter your email address"
            placeholderTextColor={Colors.inputPlaceholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              style={styles.passwordInput}
              placeholder="enter your password"
              placeholderTextColor={Colors.inputPlaceholder}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={() => void handleSubmit()}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              onPress={() => setShowPassword(v => !v)}
              hitSlop={8}>
              {showPassword ? (
                <EyeIcon size={20} color="#64748B" />
              ) : (
                <EyeOffIcon size={20} color="#64748B" />
              )}
            </Pressable>
          </View>
        </View>

        {displayedError ? (
          <Text style={styles.errorText}>{displayedError}</Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => void handleSubmit()}
          style={({pressed}) => [
            styles.primaryBtn,
            (pressed || isSubmitting) && styles.primaryBtnPressed,
          ]}>
          {isSubmitting ? (
            <ActivityIndicator color={Colors.main} />
          ) : (
            <Text style={styles.primaryBtnText}>Sign up</Text>
          )}
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable accessibilityRole="button" onPress={onGoToSignIn}>
            <Text style={styles.footerLink}>Sign in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.main,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 28,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    fontSize: 15,
    color: Colors.text,
  },
  passwordWrap: {
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    paddingVertical: 0,
  },
  errorText: {
    color: '#FECACA',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 10,
    textAlign: 'center',
  },
  primaryBtn: {
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  primaryBtnPressed: {
    opacity: 0.9,
  },
  primaryBtnText: {
    color: Colors.main,
    fontSize: 19,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  footerText: {
    color: Colors.white,
    fontSize: 14,
  },
  footerLink: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
