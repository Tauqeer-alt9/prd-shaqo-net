import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Search, MapPin, Bookmark, Building2, Plus } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../styles/theme';
import PageHeader from '../components/PageHeader';
import { tenderService } from '../services/userService';

const TENDER_CATEGORIES = ['All', 'NGO', 'Government', 'Private Sector', 'International'];

const TenderCard = ({ tender, navigation }) => (
  <View style={styles.card}>
    <View style={styles.cardTop}>
      <View style={styles.badgeRow}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>{tender.type}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: tender.status === 'OPEN' ? '#DCFCE7' : '#FEE2E2' }]}>
          <Text style={[styles.statusBadgeText, { color: tender.status === 'OPEN' ? '#15803D' : '#B91C1C' }]}>{tender.status}</Text>
        </View>
      </View>
      <TouchableOpacity>
        <Bookmark size={20} color={COLORS.secondary} fill={tender.bookmarked ? COLORS.secondary : 'transparent'} />
      </TouchableOpacity>
    </View>

    <Text style={styles.cardTitle}>{tender.title}</Text>
    <View style={styles.companyRow}>
      <Building2 size={16} color={COLORS.secondary} />
      <Text style={styles.companyText}>{tender.company} • </Text>
      <MapPin size={16} color={COLORS.secondary} />
      <Text style={styles.companyText}>{tender.location}</Text>
    </View>

    <Text style={styles.cardDesc} numberOfLines={2}>{tender.description}</Text>

    <View style={styles.detailsGrid}>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>POSTED DATE</Text>
        <Text style={styles.detailValue}>{tender.postedDate}</Text>
      </View>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>DEADLINE</Text>
        <Text style={[styles.detailValue, { color: '#C36D4B', fontWeight: '700' }]}>{tender.deadline}</Text>
      </View>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>CATEGORY</Text>
        <Text style={styles.detailValue}>{tender.category}</Text>
      </View>
    </View>

    <TouchableOpacity 
      style={[styles.viewBtn, tender.status !== 'OPEN' && styles.disabledBtn]}
      onPress={() => navigation.navigate('TenderDetails', { tenderId: tender.id })}
    >
      <Text style={[styles.viewBtnText, tender.status !== 'OPEN' && styles.disabledBtnText]}>
        {tender.status === 'OPEN' ? 'View Details' : 'Application Closed'}
      </Text>
    </TouchableOpacity>
  </View>
);

const TenderListScreen = ({ navigation }) => {
  const [tenders, setTenders] = React.useState([]);
  const [filteredTenders, setFilteredTenders] = React.useState([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [locationQuery, setLocationQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState('All');
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    loadTenders();
  }, []);

  React.useEffect(() => {
    filterTenders();
  }, [searchQuery, locationQuery, activeCategory, tenders]);

  const loadTenders = async () => {
    setIsLoading(true);
    const data = await tenderService.getTenders();
    setTenders(data);
    setFilteredTenders(data);
    setIsLoading(false);
  };

  const filterTenders = () => {
    let filtered = tenders;

    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.company.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (locationQuery) {
      filtered = filtered.filter(t => 
        t.location.toLowerCase().includes(locationQuery.toLowerCase())
      );
    }

    if (activeCategory !== 'All') {
      filtered = filtered.filter(t => t.type.toUpperCase() === activeCategory.toUpperCase());
    }

    setFilteredTenders(filtered);
  };

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader title="Shaqo" showMenu showNotification />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerSection}>
          <Text style={styles.title}>Find Tenders & Procurement</Text>
          <Text style={styles.subtitle}>Browse verified tenders across Africa</Text>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchWrapper}>
            <Search size={20} color={COLORS.secondary} style={styles.searchIcon} />
            <TextInput
              placeholder="Tender title, keyword..."
              style={styles.searchInput}
              placeholderTextColor={COLORS.outline}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <View style={styles.searchWrapper}>
            <MapPin size={20} color={COLORS.secondary} style={styles.searchIcon} />
            <TextInput
              placeholder="Country / City"
              style={styles.searchInput}
              placeholderTextColor={COLORS.outline}
              value={locationQuery}
              onChangeText={setLocationQuery}
            />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesList}>
          {TENDER_CATEGORIES.map((cat) => (
            <TouchableOpacity 
              key={cat} 
              onPress={() => setActiveCategory(cat)}
              style={[styles.categoryPill, activeCategory === cat && styles.categoryPillActive]}
            >
              <Text style={[styles.categoryPillText, activeCategory === cat && styles.categoryPillTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.tendersList}>
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
          ) : filteredTenders.length > 0 ? (
            filteredTenders.map((tender) => (
              <TenderCard key={tender.id} tender={tender} navigation={navigation} />
            ))
          ) : (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Text style={{ color: COLORS.secondary }}>No tenders found matching your criteria.</Text>
            </View>
          )}
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab}>
        <Plus size={30} color={COLORS.onPrimary} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 140,
  },
  headerSection: {
    paddingHorizontal: SPACING.marginMobile,
    paddingTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.secondary,
  },
  searchSection: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.marginMobile,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: 12,
    marginBottom: SPACING.lg,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 52,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.onSurface,
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  categoriesList: {
    paddingLeft: SPACING.marginMobile,
    marginBottom: SPACING.lg,
  },
  categoryPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: COLORS.surfaceContainer + '66',
    marginRight: 10,
  },
  categoryPillActive: {
    backgroundColor: COLORS.primary,
  },
  categoryPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  categoryPillTextActive: {
    color: COLORS.onPrimary,
  },
  tendersList: {
    paddingHorizontal: SPACING.marginMobile,
    gap: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBadge: {
    backgroundColor: COLORS.primaryContainer + '1A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.primary + '33',
  },
  typeBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 8,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  companyText: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  cardDesc: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
    marginBottom: 16,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
    gap: 16,
    marginBottom: 16,
  },
  detailItem: {
    minWidth: '25%',
  },
  detailLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '600',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  viewBtn: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewBtnText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  disabledBtn: {
    backgroundColor: COLORS.surfaceContainerHighest,
  },
  disabledBtnText: {
    color: COLORS.secondary,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default TenderListScreen;
