import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import { FoundLocation } from '../data/SupabaseFoundLocations';
import { studentServiceCategories } from '../data/studentServices';
import { theme } from '../theme/theme';

type LogbookScreenProps = NavigationCallbacks & { loadFoundLocations?: () => Promise<FoundLocation[]> };

export default function LogbookScreen({ onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook, loadFoundLocations }: LogbookScreenProps) {
  const insets = useSafeAreaInsets();
  const [activePage, setActivePage] = useState<'services' | 'locations'>('services');
  const [searchText, setSearchText] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [foundLocations, setFoundLocations] = useState<FoundLocation[]>([]);
  const [locationsError, setLocationsError] = useState(false);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const normalizedSearch = searchText.trim().toLocaleLowerCase();
  const categories = useMemo(() => studentServiceCategories.map((category) => ({ ...category, services: category.services.filter((service) => `${service.name} ${service.description} ${category.name}`.toLocaleLowerCase().includes(normalizedSearch)) })).filter((category) => category.services.length > 0), [normalizedSearch]);
  const toggleCategory = (name: string) => setExpandedCategories((current) => current.includes(name) ? current.filter((category) => category !== name) : [...current, name]);

  useEffect(() => {
    if (activePage !== 'locations' || !loadFoundLocations) return;
    let active = true;
    setLocationsLoading(true); setLocationsError(false);
    loadFoundLocations().then((locations) => { if (active) setFoundLocations(locations); }).catch(() => { if (active) setLocationsError(true); }).finally(() => { if (active) setLocationsLoading(false); });
    return () => { active = false; };
  }, [activePage, loadFoundLocations]);

  return <View style={styles.screen}>
    <View style={[styles.header, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>
      <Text accessibilityRole="header" style={styles.title}>Explore</Text>
      <Text style={styles.subtitle}>{activePage === 'services' ? 'Campus support, all in one place.' : 'Every Daily Find location, in one place.'}</Text>
    </View>
    <View style={styles.tabs}>
      <Pressable accessibilityRole="button" accessibilityLabel="Student resources" accessibilityState={{ selected: activePage === 'services' }} onPress={() => setActivePage('services')} style={[styles.tab, activePage === 'services' && styles.activeTab]}><Ionicons name="school-outline" size={17} color={activePage === 'services' ? theme.colors.text.link : theme.colors.text.secondary} /><Text style={[styles.tabText, activePage === 'services' && styles.activeTabText]}>Student Resources</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Past daily finds" accessibilityState={{ selected: activePage === 'locations' }} onPress={() => setActivePage('locations')} style={[styles.tab, activePage === 'locations' && styles.activeTab]}><Ionicons name="compass-outline" size={17} color={activePage === 'locations' ? theme.colors.text.link : theme.colors.text.secondary} /><Text style={[styles.tabText, activePage === 'locations' && styles.activeTabText]}>Past Daily Finds</Text></Pressable>
    </View>
    {activePage === 'services' ? <>
      <View style={styles.searchWrap}><Ionicons name="search" size={19} color={theme.colors.text.secondary} /><TextInput accessibilityLabel="Search student services" placeholder="Search student services" placeholderTextColor={theme.colors.input.placeholder} value={searchText} onChangeText={setSearchText} style={styles.search} returnKeyType="search" clearButtonMode="while-editing" /></View>
      <ScrollView style={styles.entries} contentContainerStyle={styles.entriesContent} keyboardShouldPersistTaps="handled">
        {categories.length === 0 ? <Text key="no-matching-services" style={styles.emptyMessage}>No student services match your search.</Text> : categories.map((category) => {
          const expanded = normalizedSearch.length > 0 || expandedCategories.includes(category.name);
          return <View key={category.name} style={styles.category}><Pressable accessibilityRole="button" accessibilityLabel={category.name} accessibilityState={{ expanded }} onPress={() => toggleCategory(category.name)} style={styles.categoryHeader}><Text style={styles.categoryTitle}>{category.name}</Text><Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={theme.colors.text.link} /></Pressable>{expanded && category.services.map((service) => <Pressable key={service.name} accessibilityRole="link" onPress={() => Linking.openURL(service.url)} style={styles.service}><Text style={styles.serviceName}>{service.name}</Text><Text style={styles.description}>{service.description}</Text><Text style={styles.visitLink}>Visit website <Ionicons name="open-outline" size={13} /></Text></Pressable>)}</View>;
        })}
        <Text key="student-services-note" style={styles.note}>Department names, availability, and URLs can change. Confirm current details and eligibility on the linked university pages.</Text>
      </ScrollView>
    </> : <ScrollView style={styles.entries} contentContainerStyle={styles.entriesContent}>
      {locationsLoading ? <Text key="loading-locations" style={styles.emptyMessage}>Loading past Daily Finds…</Text>
        : locationsError ? <Text key="locations-error" style={styles.emptyMessage}>Could not load past Daily Finds.</Text>
          : foundLocations.length === 0 ? <Text key="no-found-locations" style={styles.emptyMessage}>No past Daily Finds are available yet.</Text>
            : foundLocations.map((location) => <View key={location.id} style={styles.locationCard}>{location.photoUrl ? <Image accessibilityLabel={`${location.name} photo`} source={{ uri: location.photoUrl }} style={styles.locationPhoto} /> : <View style={styles.photoPlaceholder}><Ionicons name="image-outline" size={30} color={theme.colors.brand.lightBlue} /></View>}<View style={styles.locationCopy}><Text style={styles.serviceName}>{location.name}</Text>{location.description ? <Text style={styles.description}>{location.description}</Text> : null}</View></View>)}
    </ScrollView>}
    <View style={styles.bottomNavigation}><NavigationBar activeTab="explore" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} /></View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background.canvas },
  header: { paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.lg },
  title: { color: theme.colors.text.primary, fontSize: 28, fontWeight: '700' },
  subtitle: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 15 },
  tabs: { flexDirection: 'row', gap: theme.layout.sm, paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.md },
  tab: { minHeight: theme.layout.controlHeight, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: 10, backgroundColor: theme.colors.surface.default },
  activeTab: { borderColor: theme.colors.brand.paleBlue, backgroundColor: theme.colors.background.subtle },
  tabText: { color: theme.colors.text.secondary, fontSize: 12, fontWeight: '600' },
  activeTabText: { color: theme.colors.text.link },
  searchWrap: { minHeight: theme.layout.controlHeight, flexDirection: 'row', alignItems: 'center', gap: theme.layout.sm, marginHorizontal: theme.layout.screenPadding, marginBottom: theme.layout.md, paddingHorizontal: theme.layout.md, borderWidth: 1, borderColor: theme.colors.input.border, borderRadius: 10, backgroundColor: theme.colors.input.background },
  search: { flex: 1, color: theme.colors.input.text, fontSize: 16 },
  entries: { flex: 1 },
  entriesContent: { gap: theme.layout.sm, paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.lg },
  category: { overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  categoryHeader: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: theme.layout.lg, backgroundColor: theme.colors.surface.muted },
  categoryTitle: { flex: 1, color: theme.colors.text.primary, fontSize: 16, fontWeight: '700' },
  service: { paddingHorizontal: theme.layout.lg, paddingVertical: theme.layout.md, borderTopWidth: 1, borderTopColor: theme.colors.border.divider },
  serviceName: { color: theme.colors.text.primary, fontSize: 16, fontWeight: '700' },
  description: { marginTop: 3, color: theme.colors.text.secondary, fontSize: 14, lineHeight: 19 },
  visitLink: { marginTop: theme.layout.sm, color: theme.colors.text.link, fontSize: 14, fontWeight: '700' },
  emptyMessage: { padding: theme.layout.lg, color: theme.colors.text.secondary, fontSize: 16, textAlign: 'center' },
  note: { padding: theme.layout.sm, color: theme.colors.text.secondary, fontSize: 12, lineHeight: 17 },
  locationCard: { overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  locationPhoto: { width: '100%', height: 180 },
  photoPlaceholder: { height: 130, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background.subtle },
  locationCopy: { padding: theme.layout.lg },
  bottomNavigation: { marginTop: theme.layout.sm },
});
