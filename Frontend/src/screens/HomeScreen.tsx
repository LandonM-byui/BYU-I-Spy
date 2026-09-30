import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type HomeScreenProps = {
  onOpenLanding?: () => void;
};

export default function HomeScreen({ onOpenLanding }: HomeScreenProps) {
  return (
    <View style={styles.screen}>
      <View testID="logo-space" style={styles.logoSpace} />

      <View style={styles.formArea}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            accessibilityLabel="Username"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            secureTextEntry
            style={styles.input}
          />
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel="Log In" style={styles.button}>
          <Text style={styles.buttonLabel}>Log In</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go to Landing Screen"
          onPress={onOpenLanding}
          style={styles.button}
        >
          <Text style={styles.buttonLabel}>Go to Landing Screen</Text>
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
});
