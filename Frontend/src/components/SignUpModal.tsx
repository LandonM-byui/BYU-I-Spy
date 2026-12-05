import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SignUpDetails } from '../domain/AuthRepository';
import { theme } from '../theme/theme';

type SignUpModalProps = {
  visible: boolean;
  onClose: () => void;
  onSignUp: (details: SignUpDetails) => void;
  errorMessage?: string | null;
  isSigningUp?: boolean;
};

export default function SignUpModal({
  visible,
  onClose,
  onSignUp,
  errorMessage,
  isSigningUp,
}: SignUpModalProps) {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <KeyboardAvoidingView
        testID="sign-up-keyboard-avoiding"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalRoot}
      >
        <ScrollView
          testID="sign-up-scroll-content"
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.backdrop}>
            <View accessibilityLabel="Create account" style={styles.card}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.description}>Start exploring BYU–Idaho with iSpy.</Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Display name</Text>
                <TextInput
                  accessibilityLabel="Display name"
                  autoCapitalize="words"
                  onChangeText={setDisplayName}
                  textContentType="name"
                  value={displayName}
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Username</Text>
                <TextInput
                  accessibilityLabel="Username"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setUsername}
                  value={username}
                  style={styles.input}
                />
              </View>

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
                    textContentType="newPassword"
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
                accessibilityLabel="Create Account"
                accessibilityState={{ disabled: isSigningUp }}
                disabled={isSigningUp}
                onPress={() => onSignUp({
                  displayName: displayName.trim(),
                  username: username.trim(),
                  email: email.trim(),
                  password,
                })}
                style={[styles.primaryButton, isSigningUp && styles.disabledButton]}
              >
                <Text style={styles.primaryButtonText}>{isSigningUp ? 'Creating Account…' : 'Create Account'}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel sign up"
                disabled={isSigningUp}
                onPress={onClose}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 440,
    gap: 14,
    padding: 22,
    borderRadius: 16,
    backgroundColor: theme.colors.surface.default,
  },
  title: {
    color: theme.colors.text.primary,
    fontSize: 24,
    fontWeight: '700',
  },
  description: {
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
    minHeight: 50,
    borderWidth: 1,
    borderColor: theme.colors.input.border,
    borderRadius: 8,
    backgroundColor: theme.colors.input.background,
    color: theme.colors.input.text,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  passwordField: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.input.border,
    borderRadius: 8,
    backgroundColor: theme.colors.input.background,
  },
  passwordInput: {
    flex: 1,
    minHeight: 48,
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
  primaryButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    borderRadius: 8,
    backgroundColor: theme.colors.button.primary.background,
  },
  disabledButton: {
    opacity: 0.55,
  },
  primaryButtonText: {
    color: theme.colors.button.primary.text,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: theme.colors.text.link,
    fontSize: 16,
    fontWeight: '600',
  },
});
