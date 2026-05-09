import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { Search, MapPin, Menu, Bell, Bookmark, Building2 } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../styles/theme';

const CATEGORIES = ['All', 'Tenders', 'Internships', 'Scholarships', 'Fellowships', 'Grants', 'Competitions'];

const OPPORTUNITIES = [
  {
    id: '1',
    type: 'SCHOLARSHIP',
    title: "Master's Scholarship in Sustainable Energy",
    company: 'African Development Bank',
    location: 'Nairobi, Kenya',
    description: "Fully funded master's degree program for emerging African leaders focused on renewable energy transitions.",
    posted: '2 days ago',
    deadline: 'Oct 15, 2024',
  },
  {
    id: '2',
    type: 'INTERNSHIP',
    title: 'UI/UX Design Summer Intern',
    company: 'M-Pesa Africa',
    location: 'Remote',
    description: "Join our product team to design inclusive financial solutions for millions of users.",
    posted: '5 hours ago',
    deadline: 'Aug 30, 2024',
  },
];

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const OpportunityCard = ({ item, navigation }) => (
  <TouchableOpacity 
    style={styles.card}
    onPress={() => navigation.navigate('OpportunityDetails', { opportunity: item })}
  >
    <View style={styles.cardHeader}>
      <View style={styles.typeContainer}>
        <View style={[styles.typeBadge, { backgroundColor: item.type === 'SCHOLARSHIP' ? 'rgba(0, 104, 95, 0.1)' : 'rgba(80, 95, 118, 0.1)' }]}>
          <Text style={[styles.typeBadgeText, { color: item.type === 'SCHOLARSHIP' ? COLORS.primary : COLORS.secondary }]}>{item.type}</Text>
        </View>
        <Text style={styles.cardTitle}>{item.title}</Text>
      </View>
      <TouchableOpacity style={styles.bookmarkBtn} onPress={() => showAlert('Saved', 'Opportunity added to bookmarks')}>
        <Bookmark size={20} color={COLORS.secondary} />
      </TouchableOpacity>
    </View>

    <View style={styles.metaRow}>
      <Building2 size={16} color={COLORS.outline} />
      <Text style={styles.metaText}>{item.company}</Text>
    </View>
    <View style={styles.metaRow}>
      <MapPin size={16} color={COLORS.outline} />
      <Text style={styles.metaText}>{item.location}</Text>
    </View>

    <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

    <View style={styles.cardFooter}>
      <View style={styles.footerInfo}>
        <Text style={styles.postedText}>Posted {item.posted}</Text>
        <Text style={styles.deadlineText}>Deadline: {item.deadline}</Text>
      </View>
      <View style={styles.viewBtn}>
        <Text style={styles.viewBtnText}>View Details</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const ExploreOpportunitiesScreen = ({ navigation }) => {
  const [activeCategory, setActiveCategory] = React.useState('All');

  const filteredOpportunities = React.useMemo(() => {
    if (activeCategory === 'All') return OPPORTUNITIES;
    return OPPORTUNITIES.filter(opp => 
      opp.type.toLowerCase() === activeCategory.toLowerCase() || 
      (activeCategory === 'Scholarships' && opp.type === 'SCHOLARSHIP') ||
      (activeCategory === 'Internships' && opp.type === 'INTERNSHIP')
    );
  }, [activeCategory]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Menu', 'Side menu coming soon!')}>
            <Menu size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.brandTitle}>Shaqo</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Notifications', 'No new notifications')}>
          <Bell size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 140, flexGrow: 1 }]}
      >
        <View style={styles.screenHeader}>
          <Text style={styles.headerSubtitle}>Scholarships, internships, fellowships & more</Text>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchCard}>
            <View style={styles.searchField}>
              <Search size={20} color={COLORS.outline} style={styles.searchIcon} />
              <TextInput
                placeholder="Search opportunities..."
                style={styles.searchInput}
                placeholderTextColor={COLORS.outline}
              />
            </View>
            <TouchableOpacity style={styles.searchBtn} onPress={() => showAlert('Search', 'Search results filtered')}>
              <Text style={styles.searchBtnText}>Search</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => {
                if (cat === 'Tenders') {
                  navigation.navigate('Main', { screen: 'Tenders' });
                } else {
                  setActiveCategory(cat);
                }
              }}
              style={[
                styles.filterBtn,
                activeCategory === cat && styles.filterBtnActive,
              ]}
            >
              <Text style={[
                styles.filterText,
                activeCategory === cat && styles.filterTextActive,
              ]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.listContainer}>
          {filteredOpportunities.length > 0 ? (
            filteredOpportunities.map((item) => (
              <OpportunityCard key={item.id} item={item} navigation={navigation} />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {activeCategory} found at the moment.</Text>
            </View>
          )}
        </View>
        
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    height: Platform.OS === 'web' ? '100vh' : '100%',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.marginMobile,
    height: 64,
    backgroundColor: COLORS.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: FONTS.heading,
  },
  iconBtn: {
    padding: 8,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  screenHeader: {
    paddingHorizontal: SPACING.marginMobile,
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontFamily: FONTS.heading,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  searchSection: {
    paddingHorizontal: SPACING.marginMobile,
    marginBottom: SPACING.xl,
  },
  searchCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    padding: SPACING.md,
    ...SHADOWS.medium,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.onSurface,
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  filtersContainer: {
    paddingLeft: SPACING.marginMobile,
    marginBottom: SPACING.lg,
  },
  filterBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 99,
    backgroundColor: COLORS.surfaceContainerHigh,
    marginRight: 8,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.onSurfaceVariant,
    fontWeight: '600',
    fontSize: 13,
  },
  filterTextActive: {
    color: '#fff',
  },
  listContainer: {
    paddingHorizontal: SPACING.marginMobile,
    gap: 16,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 16,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    padding: 16,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  typeContainer: {
    flex: 1,
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  bookmarkBtn: {
    padding: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  metaText: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
  },
  cardDesc: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
    marginVertical: 12,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainer,
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerInfo: {
    flex: 1,
  },
  postedText: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  deadlineText: {
    fontSize: 12,
    color: COLORS.tertiary,
    fontWeight: '600',
    marginTop: 2,
  },
  viewBtn: {
    backgroundColor: 'rgba(0, 104, 95, 0.05)',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  viewBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ExploreOpportunitiesScreen;
