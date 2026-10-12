import { ScrollView, StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';

type LogbookScreenProps = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function LogbookScreen({
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: LogbookScreenProps) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Logbook</Text>
      <ScrollView style={styles.entries} contentContainerStyle={styles.entryList}>
        <View style={styles.entry}>
          <View accessibilityLabel="Picture of thing" style={styles.picture}>
            <Text style={styles.pictureText}>Picture of thing</Text>
          </View>
          <Text style={styles.description}>Description of thing / how to use / why it’s useful</Text>
        </View>
      </ScrollView>
      <View style={styles.bottomNavigation}>
        <NavigationBar
          onNavigateHome={onNavigateHome}
          onNavigateProfile={onNavigateProfile}
          onNavigateLeaderboard={onNavigateLeaderboard}
          onNavigateLogbook={onNavigateLogbook}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 20,
    paddingTop: '8%',
  },
  title: {
    marginBottom: 12,
    color: '#333333',
    fontSize: 26,
    fontWeight: '600',
  },
  entries: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 8,
    backgroundColor: '#e3e3e3',
  },
  entryList: {
    padding: 16,
    gap: 16,
  },
  entry: {
    minHeight: 220,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#999999',
  },
  picture: {
    width: '44%',
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#777777',
    backgroundColor: '#f2f2f2',
    padding: 8,
  },
  pictureText: {
    color: '#555555',
    fontSize: 16,
    textAlign: 'center',
  },
  description: {
    flex: 1,
    color: '#444444',
    fontSize: 16,
  },
  bottomNavigation: {
    marginHorizontal: -20,
  },
});
