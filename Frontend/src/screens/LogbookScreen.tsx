import { useEffect, useMemo, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import { studentServiceCategories } from '../data/studentServices';
import { FoundLocation } from '../data/SupabaseFoundLocations';

type LogbookScreenProps = NavigationCallbacks & {
  loadFoundLocations?: () => Promise<FoundLocation[]>;
};

export default function LogbookScreen({ onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook, loadFoundLocations }: LogbookScreenProps) {
  const [activePage, setActivePage] = useState<'services' | 'locations'>('services');
  const [searchText, setSearchText] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [foundLocations, setFoundLocations] = useState<FoundLocation[]>([]);
  const [locationsError, setLocationsError] = useState(false);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const normalizedSearch = searchText.trim().toLocaleLowerCase();
  const categories = useMemo(() => studentServiceCategories.map((category) => ({
    ...category,
    services: category.services.filter((service) => `${service.name} ${service.description} ${category.name}`.toLocaleLowerCase().includes(normalizedSearch)),
  })).filter((category) => category.services.length > 0), [normalizedSearch]);

  const toggleCategory = (name: string) => {
    setExpandedCategories((current) => current.includes(name) ? current.filter((category) => category !== name) : [...current, name]);
  };

  useEffect(() => {
    if (activePage !== 'locations' || !loadFoundLocations) return;
    let active = true;
    setLocationsLoading(true);
    setLocationsError(false);
    loadFoundLocations().then((locations) => { if (active) setFoundLocations(locations); })
      .catch(() => { if (active) setLocationsError(true); })
      .finally(() => { if (active) setLocationsLoading(false); });
    return () => { active = false; };
  }, [activePage, loadFoundLocations]);

  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>Explore</Text>
      <View style={styles.tabs}>
        <Pressable accessibilityRole="button" accessibilityLabel="Student resources" accessibilityState={{ selected: activePage === 'services' }} onPress={() => setActivePage('services')} style={[styles.tab, activePage === 'services' && styles.activeTab]}><Text style={styles.tabText}>Student Resources</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Past daily finds" accessibilityState={{ selected: activePage === 'locations' }} onPress={() => setActivePage('locations')} style={[styles.tab, activePage === 'locations' && styles.activeTab]}><Text style={styles.tabText}>Past Daily Finds</Text></Pressable>
      </View>
      {activePage === 'services' ? <>
        <TextInput accessibilityLabel="Search student services" placeholder="Search student services" placeholderTextColor="#666666" value={searchText} onChangeText={setSearchText} style={styles.search} returnKeyType="search" clearButtonMode="while-editing" />
        <ScrollView style={styles.entries}>
          <View style={styles.categoryList}>
            {categories.length === 0 ? <Text key="no-matching-services" style={styles.emptyMessage}>No student services match your search.</Text> : categories.map((category) => {
            const expanded = normalizedSearch.length > 0 || expandedCategories.includes(category.name);
            return <View key={category.name} style={styles.category}>
              <Pressable accessibilityRole="button" accessibilityLabel={category.name} accessibilityState={{ expanded }} onPress={() => toggleCategory(category.name)} style={styles.categoryHeader}>
                <Text style={styles.categoryTitle}>{category.name}</Text><Text style={styles.chevron}>{expanded ? '−' : '+'}</Text>
              </Pressable>
              {expanded && category.services.map((service) => <Pressable key={service.name} accessibilityRole="link" onPress={() => Linking.openURL(service.url)} style={styles.service}>
                <Text style={styles.serviceName}>{service.name}</Text><Text style={styles.description}>{service.description}</Text><Text style={styles.visitLink}>Visit website ↗</Text>
              </Pressable>)}
            </View>;
          })}
          <Text key="student-services-note" style={styles.note}>Department names, availability, and URLs can change. Confirm current details and eligibility on the linked university pages.</Text>
          </View>
        </ScrollView>
      </> : <ScrollView style={styles.entries}>
        <View style={styles.categoryList}>
          {locationsLoading ? <Text key="loading-locations" style={styles.emptyMessage}>Loading your found locations…</Text>
            : locationsError ? <Text key="locations-error" style={styles.emptyMessage}>Could not load your found locations.</Text>
              : foundLocations.length === 0 ? <Text key="no-found-locations" style={styles.emptyMessage}>You have not found any locations yet.</Text>
              : foundLocations.map((location) => <View key={location.id} style={styles.category}>
                {location.photoUrl ? <Image accessibilityLabel={`${location.name} photo`} source={{ uri: location.photoUrl }} style={styles.locationPhoto} /> : null}
                <Text style={styles.serviceName}>{location.name}</Text>
                {location.description ? <Text style={styles.description}>{location.description}</Text> : null}
              </View>)}
        </View>
      </ScrollView>}
      <View style={styles.bottomNavigation}><NavigationBar activeTab="explore" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f2f2', paddingHorizontal: 20, paddingTop: '8%' },
  title: { marginBottom: 12, color: '#333333', fontSize: 26, fontWeight: '600' },
  tabs: { flexDirection: 'row', marginBottom: 12, borderRadius: 8, backgroundColor: '#dddddd', padding: 3 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 6 },
  activeTab: { backgroundColor: '#d8e6f3' },
  tabText: { color: '#263b50', fontSize: 14, fontWeight: '600' },
  search: { marginBottom: 12, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#777777', borderRadius: 8, backgroundColor: '#ffffff', color: '#333333', fontSize: 16 },
  entries: { flex: 1, borderWidth: 2, borderColor: '#777777', borderRadius: 8, backgroundColor: '#e3e3e3' },
  categoryList: { padding: 12, gap: 10 },
  category: { overflow: 'hidden', borderWidth: 1, borderColor: '#999999', borderRadius: 8, backgroundColor: '#ffffff', padding: 12 },
  categoryHeader: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, backgroundColor: '#d8e6f3' },
  categoryTitle: { flex: 1, color: '#263b50', fontSize: 17, fontWeight: '600' },
  chevron: { paddingLeft: 12, color: '#263b50', fontSize: 24 },
  service: { paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#dddddd' },
  serviceName: { color: '#333333', fontSize: 16, fontWeight: '600' },
  locationPhoto: { width: '100%', height: 180, marginBottom: 8, borderRadius: 6 },
  description: { marginTop: 3, color: '#444444', fontSize: 14 },
  visitLink: { marginTop: 6, color: '#075b9b', fontSize: 14, fontWeight: '600' },
  emptyMessage: { padding: 16, color: '#444444', fontSize: 16 },
  note: { padding: 8, color: '#555555', fontSize: 12 },
  bottomNavigation: { marginHorizontal: -20 },
});
