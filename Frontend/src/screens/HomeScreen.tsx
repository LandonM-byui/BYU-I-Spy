import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';

type HomeScreenProps = {
  onSignIn?: (email: string, password: string) => void;
  onOpenSignUp?: () => void;
  errorMessage?: string | null;
  isSigningIn?: boolean;
};

export default function HomeScreen({ onSignIn, onOpenSignUp, errorMessage, isSigningIn }: HomeScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return (
    <View style={styles.screen}>
      <View testID="logo-space" style={styles.logoSpace} />

      <View style={styles.formArea}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={setEmail}
            value={email}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            secureTextEntry
            onChangeText={setPassword}
            value={password}
            style={styles.input}
          />
        </View>

        {errorMessage ? <Text accessibilityRole="alert">{errorMessage}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Log In" disabled={isSigningIn} onPress={() => onSignIn?.(email.trim(), password)} style={styles.button}>
          <Text style={styles.buttonLabel}>{isSigningIn ? 'Signing In…' : 'Log In'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Create Account" disabled={isSigningIn} onPress={onOpenSignUp} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonLabel}>Create Account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  logoSpace: {
    flex: 1,
  },
  formArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    color: '#333333',
    fontSize: 16,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#888888',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    backgroundColor: '#777777',
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonLabel: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '600',
  },
});
