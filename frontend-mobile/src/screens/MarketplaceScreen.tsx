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
import { Search, Star, Bookmark, Menu, Bell, Filter } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../styles/theme';

const { width } = Dimensions.get('window');

const CATEGORIES = ['All Items', 'Services', 'Courses', 'Digital Products', 'CV Help', 'Design & Tech'];

const MARKET_ITEMS = [
  {
    id: '1',
    category: 'CV & CAREER HELP',
    title: 'Professional CV Review',
    provider: 'Sarah Mensah, HR Expert',
    rating: '4.9',
    reviews: '124',
    price: 'Free',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACVkHjOcJcCYIFE1vtyZdjZhe5_DahlCgh5ZtuiChCRfuUTvoL6wJRYpeZmQbNirFPXCUDSDYL9djAvZsOI52zY8NRMQJU2vutPAW1w4NFWvrK26G4peoLXQeN2qlyzkXc7Iwc7rcDuoivcWZI2-IQJ1JP-LiOuLRpLNwwnIk-_2mzme4x1s-WA37ILezBCohnQmuL2b7VVIIzwk7kjECWNP9nZeNYCYZ1OMMwdPjxcsxDDchO4sfVw59m794bp8jV7MOeEi1DCSI',
  },
  {
    id: '2',
    category: 'COURSES',
    title: 'Advanced Python Course',
    provider: 'TechAcademy Africa',
    rating: '4.8',
    reviews: '85',
    price: '₦15,000',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtRM0zALePvzDv-9k9yET2uXND3hSKbmDlU04SqiI8UdowDz2L7uRJWfHIYxPZm9XJGzMKxAcVYUmtNfP2mgj-vN_JvA_gT1MggA_VZpcF7bSQNk64hY-u8CR-FGMjrl-fmqICQJEekNkN2Y3ZgXur4adjSttJXFw91GCF7wRceJNJPFv4BacbQEbl0Qa2U7YgL1UTc53r-_FygYLcVvmy6StYwKK_tWkM4IH0k6il3k_07APTa1i_7TA5_8KAYF47QVhZbq6r1I0',
  },
];

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const MarketplaceCard = ({ item, navigation }) => (
  <TouchableOpacity 
    style={styles.card}
    onPress={() => navigation.navigate('ServiceDetails', { item })}
  >
    <View style={styles.cardImageContainer}>
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <TouchableOpacity style={styles.bookmarkBtn} onPress={() => showAlert('Saved', 'Item added to bookmarks')}>
        <Bookmark size={18} color={COLORS.secondary} />
      </TouchableOpacity>
    </View>
    <View style={styles.cardContent}>
      <View style={styles.cardTop}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <View style={styles.ratingRow}>
          <Star size={14} color="#f59e0b" fill="#f59e0b" />
          <Text style={styles.ratingText}>{item.rating} ({item.reviews})</Text>
        </View>
      </View>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardProvider}>By {item.provider}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.price}>{item.price}</Text>
        <TouchableOpacity 
          style={styles.viewBtn}
          onPress={() => navigation.navigate('ServiceDetails', { item })}
        >
          <Text style={styles.viewBtnText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

const MarketplaceScreen = ({ navigation }) => {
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
        <View style={styles.screenHeader}>
          <Text style={styles.headerTitle}>Marketplace</Text>
          <Text style={styles.headerSubtitle}>Services, tools, and resources to grow your career</Text>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchWrapper}>
            <Search size={20} color={COLORS.outline} style={styles.searchIcon} />
            <TextInput
              placeholder="Search services or resources..."
              style={styles.searchInput}
              placeholderTextColor={COLORS.outline}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <Filter size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesList}>
          {CATEGORIES.map((cat, index) => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryPill, index === 0 && styles.categoryPillActive]}
            >
              <Text style={[styles.categoryPillText, index === 0 && styles.categoryPillTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.itemsList}>
          {MARKET_ITEMS.map((item) => (
            <MarketplaceCard key={item.id} item={item} navigation={navigation} />
          ))}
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
  screenHeader: {
    paddingHorizontal: SPACING.marginMobile,
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontFamily: FONTS.heading,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  searchSection: {
    paddingHorizontal: SPACING.marginMobile,
    flexDirection: 'row',
    gap: 12,
    marginBottom: SPACING.lg,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.onSurface,
  },
  filterBtn: {
    backgroundColor: COLORS.primary,
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesList: {
    paddingLeft: SPACING.marginMobile,
    marginBottom: SPACING.xl,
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
  itemsList: {
    paddingHorizontal: SPACING.marginMobile,
    gap: 20,
  },
  card: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  cardImageContainer: {
    height: 180,
    width: '100%',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 20,
  },
  cardContent: {
    padding: 16,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: 'rgba(0, 104, 95, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 4,
  },
  cardProvider: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainer,
    paddingTop: 16,
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  viewBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  viewBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default MarketplaceScreen;
