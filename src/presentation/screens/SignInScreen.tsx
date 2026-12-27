import React, {useState} from 'react';
import {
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
  onLogin: (username: string) => void;
  onGoToSignUp: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({
  onLogin,
  onGoToSignUp,
}) => {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = () => {
    const trimmed = username.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your user name or email');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your password');
      return;
    }
    setErrorMsg('');
    onLogin(trimmed);
  };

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
          <Text style={styles.label}>User Name</Text>
          <TextInput
            style={styles.input}
            placeholder="enter your name"
            placeholderTextColor={Colors.inputPlaceholder}
            value={username}
            onChangeText={val => {
              setUsername(val);
              if (errorMsg) {
                setErrorMsg('');
              }
            }}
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
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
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

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <Pressable
          accessibilityRole="button"
          onPress={handleSubmit}
          style={({pressed}) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
          ]}>
          <Text style={styles.primaryBtnText}>Login</Text>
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
