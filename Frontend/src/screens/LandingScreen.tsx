import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import { theme } from '../theme/theme';

type LandingScreenProps = NavigationCallbacks & {
  onOpenDailyFind?: () => void;
  onOpenFindingJourney?: () => void;
};

export default function LandingScreen({
  onOpenDailyFind,
  onOpenFindingJourney,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: LandingScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, theme.layout.xl) }]} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>BYU–IDAHO iSPY</Text>
          <Text accessibilityRole="header" style={styles.title}>Explore your campus.</Text>
          <Text style={styles.subtitle}>Discover places, build points, and make campus feel like home.</Text>
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel="Daily Find" onPress={onOpenDailyFind} style={styles.primaryCard}>
          <View style={styles.cardIcon}><Ionicons name="compass" size={30} color={theme.colors.button.primary.text} /></View>
          <View style={styles.cardCopy}>
            <Text style={styles.primaryCardTitle}>Daily Find</Text>
            <Text style={styles.primaryCardText}>Follow today’s clue and earn points for your discovery.</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={theme.colors.button.primary.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Finding Journey" onPress={onOpenFindingJourney} style={styles.secondaryCard}>
          <View style={styles.secondaryIcon}><Ionicons name="map-outline" size={26} color={theme.colors.brand.darkBlue} /></View>
          <View style={styles.cardCopy}>
            <Text style={styles.secondaryCardTitle}>Finding Journey</Text>
            <Text style={styles.secondaryCardText}>Take a guided campus adventure at your own pace.</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={theme.colors.text.secondary} />
        </Pressable>

        <View style={styles.resourcesSection}>
          <Text style={styles.sectionTitle}>Campus resources</Text>
          <Text style={styles.sectionText}>Find support, services, and helpful places around BYU–Idaho.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Browse campus resources" onPress={onNavigateLogbook} style={styles.resourceButton}>
            <Ionicons name="school-outline" size={20} color={theme.colors.text.link} />
            <Text style={styles.resourceButtonText}>Browse campus resources</Text>
            <Ionicons name="arrow-forward" size={18} color={theme.colors.text.link} />
          </Pressable>
        </View>
      </ScrollView>
      <View style={styles.bottomNavigation}>
        <NavigationBar activeTab="home" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.canvas,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.layout.screenPadding,
    paddingBottom: theme.layout.xl,
    gap: theme.layout.lg,
  },
  hero: {
    paddingBottom: theme.layout.sm,
  },
  eyebrow: {
    marginBottom: theme.layout.sm,
    color: theme.colors.text.link,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: theme.colors.text.primary,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: theme.layout.sm,
    color: theme.colors.text.secondary,
    fontSize: 16,
    lineHeight: 23,
  },
  primaryCard: {
    minHeight: 142,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.md,
    padding: theme.layout.lg,
    borderRadius: theme.layout.cardRadius,
    backgroundColor: theme.colors.button.primary.background,
  },
  cardIcon: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
    backgroundColor: theme.colors.brand.darkBlue,
  },
  cardCopy: { flex: 1 },
  primaryCardTitle: {
    color: theme.colors.button.primary.text,
    fontSize: 21,
    fontWeight: '700',
  },
  primaryCardText: {
    marginTop: theme.layout.xs,
    color: theme.colors.button.primary.text,
    fontSize: 14,
    lineHeight: 20,
  },
  secondaryCard: {
    minHeight: 108,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.md,
    padding: theme.layout.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.divider,
    borderRadius: theme.layout.cardRadius,
    backgroundColor: theme.colors.surface.default,
  },
  secondaryIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: theme.colors.background.subtle,
  },
  secondaryCardTitle: { color: theme.colors.text.primary, fontSize: 18, fontWeight: '700' },
  secondaryCardText: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 14, lineHeight: 20 },
  resourcesSection: {
    marginTop: theme.layout.sm,
    padding: theme.layout.lg,
    borderRadius: theme.layout.cardRadius,
    backgroundColor: theme.colors.surface.muted,
  },
  sectionTitle: { color: theme.colors.text.primary, fontSize: 18, fontWeight: '700' },
  sectionText: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 14, lineHeight: 20 },
  resourceButton: {
    minHeight: theme.layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.sm,
    marginTop: theme.layout.md,
  },
  resourceButtonText: { flex: 1, color: theme.colors.text.link, fontSize: 15, fontWeight: '700' },
  bottomNavigation: {
    marginTop: 'auto',
  },
});
