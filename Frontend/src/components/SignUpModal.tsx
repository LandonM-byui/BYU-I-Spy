import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import type { SignUpDetails } from '../domain/AuthRepository';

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

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View accessibilityLabel="Create account" style={styles.card}>
          <Text style={styles.title}>Create Account</Text>

          <Text style={styles.label}>Display name</Text>
          <TextInput accessibilityLabel="Display name" onChangeText={setDisplayName} value={displayName} style={styles.input} />

          <Text style={styles.label}>Username</Text>
          <TextInput accessibilityLabel="Username" autoCapitalize="none" onChangeText={setUsername} value={username} style={styles.input} />

          <Text style={styles.label}>Email</Text>
          <TextInput accessibilityLabel="Email" autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} value={email} style={styles.input} />

          <Text style={styles.label}>Password</Text>
          <TextInput accessibilityLabel="Password" secureTextEntry onChangeText={setPassword} value={password} style={styles.input} />

          {errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text> : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create Account"
            disabled={isSigningUp}
            onPress={() => onSignUp({
              displayName: displayName.trim(),
              username: username.trim(),
              email: email.trim(),
              password,
            })}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>{isSigningUp ? 'Creating Account…' : 'Create Account'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel sign up" disabled={isSigningUp} onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  card: {
    gap: 10,
    padding: 20,
    borderRadius: 10,
    backgroundColor: '#f2f2f2',
  },
  title: {
    marginBottom: 4,
    color: '#333333',
    fontSize: 22,
    fontWeight: '700',
  },
  label: {
    color: '#333333',
    fontSize: 15,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#888888',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
  },
  error: {
    color: '#9b1c1c',
  },
  primaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    borderRadius: 4,
    backgroundColor: '#777777',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#333333',
    fontSize: 16,
  },
});
