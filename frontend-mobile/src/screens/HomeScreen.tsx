import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { Search, MapPin, Menu, Bell, Bookmark, ChevronRight } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../styles/theme';

const { width } = Dimensions.get('window');

const CATEGORIES = ['JOBS', 'TENDERS', 'INTERNSHIPS', 'SCHOLARSHIPS', 'STORE'];

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const HomeScreen = ({ navigation }) => {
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
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 140, flexGrow: 1 }]}
      >
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Unlock Your Potential with Shaqo</Text>
          <Text style={styles.heroSubtitle}>Connecting the African workforce with premium local and global career opportunities.</Text>
        </View>

        <View style={styles.searchCardContainer}>
          <View style={styles.searchCard}>
            <View style={styles.searchField}>
              <Search size={20} color={COLORS.outline} style={styles.searchIcon} />
              <TextInput
                placeholder="Job title or keyword"
                style={styles.searchInput}
                placeholderTextColor={COLORS.outline}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.searchField}>
              <MapPin size={20} color={COLORS.outline} style={styles.searchIcon} />
              <TextInput
                placeholder="Location"
                style={styles.searchInput}
                placeholderTextColor={COLORS.outline}
              />
            </View>
            <TouchableOpacity 
              style={styles.searchBtn}
              onPress={() => navigation.navigate('JobList')}
            >
              <Text style={styles.searchBtnText}>Search Jobs</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.browseSection}>
          <Text style={styles.sectionTitle}>Browse by category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesList}>
            {CATEGORIES.map((cat, index) => (
              <TouchableOpacity 
                key={cat} 
                onPress={() => {
                  if (cat === 'TENDERS') {
                    navigation.navigate('Main', { screen: 'Tenders' });
                  } else if (cat === 'JOBS') {
                    navigation.navigate('JobList');
                  } else if (cat === 'STORE') {
                    navigation.navigate('Main', { screen: 'Store' });
                  } else if (cat === 'INTERNSHIPS' || cat === 'SCHOLARSHIPS') {
                    navigation.navigate('Main', { screen: 'Explore' });
                  }
                }}
                style={[styles.categoryPill, index === 0 && styles.categoryPillActive]}
              >
                <Text style={[styles.categoryPillText, index === 0 && styles.categoryPillTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>15,000+</Text>
            <Text style={styles.statLabel}>JOBS</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>2,500+</Text>
            <Text style={styles.statLabel}>EMPLOYERS</Text>
          </View>
        </View>

        <View style={styles.featuredSection}>
          <View style={styles.featuredCard}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBn6jGi7Rwk4iBlH13f6Y5gjRqqoPX0SfzbtckAmlZAaXAuToPtKA4J2PAcIh3hHqNN2281_ugyJsaw0F19G6dKxI7p0S3DdG-9SK0nN7aefcysZ4sHG53aS-DdqnKkqB6F8J7OUcq25-gdLv5g-aFoITSWnssubIUZwCuxQx980ZQqWmN5yjIwlWZ7qYDDi0iQ0qwwh0at3XGOJx7xjipD-uRDPKeBdehSHT3dNUO7Jz95byWbL4Ts8QVrAIj-XyyTkZ6HuBpokRA' }}
              style={styles.featuredImage}
            />
            <View style={styles.featuredContent}>
              <Text style={styles.featuredBadge}>FEATURED OPPORTUNITY</Text>
              <Text style={styles.featuredTitle}>Graduate Trainee Program 2024</Text>
              <Text style={styles.featuredCompany}>Access Bank PLC • Lagos</Text>
              <TouchableOpacity 
                style={styles.applyNowBtn}
                onPress={() => navigation.navigate('JobDetails', { job: { id: 'feat-1', title: 'Graduate Trainee Program 2024', company: 'Access Bank PLC' } })}
              >
                <Text style={styles.applyNowBtnText}>Apply Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  heroSection: {
    paddingHorizontal: SPACING.marginMobile,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.onSurface,
    lineHeight: 40,
    fontFamily: FONTS.heading,
  },
  heroSubtitle: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    marginTop: 12,
    lineHeight: 24,
  },
  searchCardContainer: {
    paddingHorizontal: SPACING.marginMobile,
    marginTop: -10,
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
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.onSurface,
  },
  divider: {
    height: 12,
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  searchBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  browseSection: {
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    paddingHorizontal: SPACING.marginMobile,
    marginBottom: 16,
    fontFamily: FONTS.heading,
  },
  categoriesList: {
    paddingLeft: SPACING.marginMobile,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 99,
    backgroundColor: COLORS.surfaceContainerHigh,
    marginRight: 8,
  },
  categoryPillActive: {
    backgroundColor: COLORS.primary,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  categoryPillTextActive: {
    color: '#fff',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.marginMobile,
    gap: 16,
    marginTop: SPACING.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    ...SHADOWS.soft,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  featuredSection: {
    paddingHorizontal: SPACING.marginMobile,
    marginTop: SPACING.xl,
  },
  featuredCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 20,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  featuredImage: {
    width: '100%',
    height: 180,
  },
  featuredContent: {
    padding: 20,
  },
  featuredBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 4,
  },
  featuredCompany: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    marginBottom: 16,
  },
  applyNowBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyNowBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default HomeScreen;
