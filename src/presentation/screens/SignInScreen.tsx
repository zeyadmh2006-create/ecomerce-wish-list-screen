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
import {Colors} from '../theme/colors';
import {EyeIcon, EyeOffIcon, RouteLogoIcon} from '../components/icons';

interface SignInScreenProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
  onGoToSignUp: () => void;
  isSubmitting?: boolean;
  authError?: string | null;
  onClearError?: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({
  onLogin,
  onGoToSignUp,
  isSubmitting = false,
  authError,
  onClearError,
}) => {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your email address');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your password');
      return;
    }
    setErrorMsg('');
    await onLogin(trimmed, password);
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
          {paddingTop: insets.top + 36, paddingBottom: insets.bottom + 28},
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.logoWrap}>
          <RouteLogoIcon width={175} height={62} color={Colors.white} />
        </View>

        <View style={styles.headingBlock}>
          <Text style={styles.title}>Welcome Back To Route</Text>
          <Text style={styles.subtitle}>Please sign in with your mail</Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="enter your email"
            placeholderTextColor={Colors.inputPlaceholder}
            value={email}
            onChangeText={val => {
              setEmail(val);
              if (errorMsg) {
                setErrorMsg('');
              }
              if (authError && onClearError) {
                onClearError();
              }
            }}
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
              onChangeText={val => {
                setPassword(val);
                if (errorMsg) {
                  setErrorMsg('');
                }
                if (authError && onClearError) {
                  onClearError();
                }
              }}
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
          <Pressable
            accessibilityRole="button"
            onPress={() => setForgotSent(true)}
            style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot password</Text>
          </Pressable>
        </View>

        {forgotSent ? (
          <Text style={styles.infoBanner}>
            Password reset instructions sent if an account matches your email.
          </Text>
        ) : null}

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
            <Text style={styles.primaryBtnText}>Login</Text>
          )}
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don’t have an account? </Text>
          <Pressable accessibilityRole="button" onPress={onGoToSignUp}>
            <Text style={styles.footerLink}>Create Account</Text>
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
    marginBottom: 42,
  },
  headingBlock: {
    marginBottom: 30,
  },
  title: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 6,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 15,
    fontWeight: '300',
  },
  fieldGroup: {
    marginBottom: 22,
  },
  label: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
  },
  input: {
    height: 54,
    borderRadius: 14,
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    fontSize: 15,
    color: Colors.text,
  },
  passwordWrap: {
    height: 54,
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
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  forgotText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '400',
  },
  errorText: {
    color: '#FECACA',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
    textAlign: 'center',
  },
  infoBanner: {
    color: '#BAE6FD',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },
  primaryBtn: {
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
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
    marginTop: 22,
  },
  footerText: {
    color: Colors.white,
    fontSize: 15,
  },
  footerLink: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
