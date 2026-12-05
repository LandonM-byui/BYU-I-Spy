import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';

type HomeScreenProps = {
  onSignIn?: (email: string, password: string) => void;
  onOpenSignUp?: () => void;
  errorMessage?: string | null;
  isSigningIn?: boolean;
};

export default function HomeScreen({ onSignIn, onOpenSignUp, errorMessage, isSigningIn }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <KeyboardAvoidingView
      testID="login-keyboard-avoiding"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.screen}
    >
      <ScrollView
        testID="login-scroll-content"
        contentContainerStyle={[styles.scrollContent, { paddingTop: Math.max(insets.top, 24) }]}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>BYU–IDAHO iSPY</Text>
          <Text style={styles.headline}>Your campus adventure starts here.</Text>
          <Text style={styles.description}>Explore campus, discover resources, and take part in scavenger hunts.</Text>
        </View>

        <View accessibilityLabel="Sign in" style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardDescription}>Sign in to continue your campus adventure.</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              accessibilityLabel="Email"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              onChangeText={setEmail}
              textContentType="emailAddress"
              value={email}
              style={styles.input}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordField}>
              <TextInput
                accessibilityLabel="Password"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry={!isPasswordVisible}
                onChangeText={setPassword}
                textContentType="password"
                value={password}
                style={styles.passwordInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
                onPress={() => setIsPasswordVisible((visible) => !visible)}
                hitSlop={8}
                style={styles.visibilityButton}
              >
                <Ionicons name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'} size={22} color={theme.colors.input.placeholder} />
              </Pressable>
            </View>
          </View>

          {errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text> : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log In"
            accessibilityState={{ disabled: isSigningIn }}
            disabled={isSigningIn}
            onPress={() => onSignIn?.(email.trim(), password)}
            style={[styles.button, isSigningIn && styles.disabledButton]}
          >
            <Text style={styles.buttonLabel}>{isSigningIn ? 'Signing In…' : 'Log In'}</Text>
          </Pressable>

          <View style={styles.createAccountPrompt}>
            <Text style={styles.promptText}>New to iSpy?</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create Account"
              disabled={isSigningIn}
              onPress={onOpenSignUp}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonLabel}>Create Account</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.canvas,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  hero: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
    paddingTop: 34,
    paddingBottom: 38,
    backgroundColor: theme.colors.brand.blue,
  },
  eyebrow: {
    color: theme.colors.text.inverse,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  headline: {
    marginTop: 10,
    color: theme.colors.text.inverse,
    fontSize: 31,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  description: {
    marginTop: 12,
    maxWidth: 330,
    color: theme.colors.text.inverse,
    fontSize: 16,
    lineHeight: 23,
  },
  card: {
    marginTop: -18,
    gap: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: theme.colors.border.divider,
    borderRadius: 16,
    backgroundColor: theme.colors.surface.default,
    shadowColor: theme.colors.brand.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: {
    color: theme.colors.text.primary,
    fontSize: 23,
    fontWeight: '700',
  },
  cardDescription: {
    marginTop: -8,
    color: theme.colors.text.secondary,
    fontSize: 15,
    lineHeight: 21,
  },
  fieldGroup: {
    gap: 7,
  },
  label: {
    color: theme.colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: theme.colors.input.border,
    borderRadius: 8,
    backgroundColor: theme.colors.input.background,
    color: theme.colors.input.text,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  passwordField: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.input.border,
    borderRadius: 8,
    backgroundColor: theme.colors.input.background,
  },
  passwordInput: {
    flex: 1,
    minHeight: 50,
    color: theme.colors.input.text,
    paddingLeft: 14,
    paddingRight: 4,
    fontSize: 16,
  },
  visibilityButton: {
    width: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.status.error,
    backgroundColor: theme.colors.status.errorBackground,
    color: theme.colors.status.error,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: theme.colors.button.primary.background,
  },
  disabledButton: {
    opacity: 0.55,
  },
  buttonLabel: {
    color: theme.colors.button.primary.text,
    fontSize: 16,
    fontWeight: '700',
  },
  createAccountPrompt: {
    alignItems: 'center',
    marginTop: 2,
  },
  promptText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
  },
  secondaryButton: {
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonLabel: {
    color: theme.colors.text.link,
    fontSize: 16,
    fontWeight: '700',
  },
});
