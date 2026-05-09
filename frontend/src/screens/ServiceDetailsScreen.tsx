import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { ChevronLeft, Share2, Bookmark, Star, Globe, Clock, CheckCircle2, ArrowRight, Mail } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../styles/theme';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const ServiceDetailsScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shaqo</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Share', 'Sharing functionality coming soon!')}>
            <Share2 size={24} color={COLORS.secondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Saved', 'Service added to bookmarks')}>
            <Bookmark size={24} color={COLORS.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
      >
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.serviceTitle}>Premium CV Writing Service</Text>
          <View style={styles.ratingRow}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={16} color="#924628" fill="#924628" />
              ))}
            </View>
            <Text style={styles.ratingText}>4.9 (124 Ratings)</Text>
            <View style={styles.divider} />
            <Text style={styles.authorText}>by Arinze Okafor</Text>
          </View>
        </View>

        {/* Hero Card */}
        <View style={styles.heroGrid}>
          <View style={styles.heroImageContainer}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDkmwPbHJsDjddYx0QSjXqD9ybfp9pqr_kRyhDcPT3ALre34ZB05lam-4GHncwGLl6XxgjJ9dMsp5zch9c700hIDKneYatvACH5ohIypdOfTedwg4wsEWGkoLhLeAGS1lYkX2x-pHfZx0vc8j_mqxqrQgokSdx9b8EucPMBZ4cpXmnbs_xxriCfHbcv40hZDKOb0Y3SaHcYpA0d15W4_QPLri4ecN-hTcjVPmD3h5OsAP5sBCatG5YEQybVahxllTzxXAJVPy69OH0' }}
              style={styles.heroImage}
            />
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>CAREER GROWTH</Text>
            </View>
          </View>
        </View>

        {/* Pricing & Modes */}
        <View style={styles.bentoContainer}>
          <View style={styles.priceCard}>
            <Text style={styles.bentoLabel}>PRICE STARTING AT</Text>
            <Text style={styles.priceText}>₦25,000</Text>
          </View>
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Globe size={18} color={COLORS.primary} />
              <View>
                <Text style={styles.bentoLabel}>MODE</Text>
                <Text style={styles.infoValue}>Online / Remote</Text>
              </View>
            </View>
            <View style={styles.infoItem}>
              <Clock size={18} color={COLORS.primary} />
              <View>
                <Text style={styles.bentoLabel}>DURATION</Text>
                <Text style={styles.infoValue}>3-5 Business Days</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this service</Text>
          <Text style={styles.descriptionText}>
            Unlock your professional potential with a CV that stands out to top recruiters. Our Premium CV Writing service is tailored specifically for the competitive African tech and corporate landscape. We don't just list your jobs; we craft a narrative of your impact, using industry-standard ATS-friendly structures and punchy, action-oriented language.
          </Text>
        </View>

        {/* What's Included */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What's Included</Text>
          <View style={styles.includedList}>
            {[
              'Custom ATS-Optimized CV',
              'Targeted Cover Letter Template',
              'LinkedIn Profile Optimization',
              '2 Rounds of Revisions',
              'Professional Portfolio Advice',
            ].map((item, index) => (
              <View key={index} style={styles.includedItem}>
                <CheckCircle2 size={20} color={COLORS.primary} />
                <Text style={styles.includedText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Seller Profile */}
        <View style={styles.sellerProfile}>
          <View style={styles.sellerInfo}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAquVvOZocfEEZNNb_YeX43yC7eSTbqPCfGGkvgnfiD0cJh6up1Of7cYTo3rQLwXPF8eDx2k91ufZLsHKCtSU4hxhgY5uwSP4LR6uuyO77diUFoV80H-Y4JJHXCGNBRQD4szRDByNh6ZRh146ax5tbbkGj37ORENnIHoWVl_5N9qH4LN2fg5iJ-PDoXpeA9UXL9eT_crTaSlvoqOPOIO3YkN1z1dXlzCkn_alFcrOaoiXb6ph5VVr9TbYTmn7JXVr5XC6lW3mLEJ5I' }}
              style={styles.sellerAvatar}
            />
            <View>
              <Text style={styles.sellerName}>Arinze Okafor</Text>
              <View style={styles.sellerBadge}>
                <Star size={12} color="#924628" fill="#924628" />
                <Text style={styles.sellerBadgeText}>4.9 Top Rated Seller</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.listingsBtn}>
            <Text style={styles.listingsBtnText}>Other listings</Text>
            <ArrowRight size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.contactBtn} onPress={() => showAlert('Contact', 'Chat with seller initiated')}>
            <Mail size={20} color={COLORS.primary} />
            <Text style={styles.contactBtnText}>Contact Seller</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.orderBtn} onPress={() => showAlert('Order', 'Order process started!')}>
            <Text style={styles.orderBtnText}>Order Now</Text>
            <ArrowRight size={20} color={COLORS.onPrimary} />
          </TouchableOpacity>
        </View>
      </View>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 20,
  },
  scrollContent: {
    paddingBottom: 150,
    flexGrow: 1,
  },
  titleSection: {
    paddingHorizontal: SPACING.marginMobile,
    paddingTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  serviceTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: COLORS.outlineVariant,
  },
  authorText: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  heroGrid: {
    paddingHorizontal: SPACING.marginMobile,
    marginBottom: SPACING.lg,
  },
  heroImageContainer: {
    height: 240,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  heroBadgeText: {
    color: COLORS.onPrimaryContainer,
    fontSize: 10,
    fontWeight: '700',
  },
  bentoContainer: {
    paddingHorizontal: SPACING.marginMobile,
    gap: 12,
    marginBottom: SPACING.lg,
  },
  priceCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
  },
  priceText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#924628',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bentoLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  section: {
    paddingHorizontal: SPACING.marginMobile,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    lineHeight: 24,
  },
  includedList: {
    gap: 12,
  },
  includedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  includedText: {
    fontSize: 16,
    color: COLORS.onSurface,
  },
  sellerProfile: {
    marginHorizontal: SPACING.marginMobile,
    backgroundColor: COLORS.surfaceContainerHigh,
    padding: 20,
    borderRadius: BORDER_RADIUS.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  sellerAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  sellerName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  sellerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  sellerBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  listingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  listingsBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant + '1A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  contactBtn: {
    flex: 1,
    height: 52,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  contactBtnText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  orderBtn: {
    flex: 2,
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  orderBtnText: {
    color: COLORS.onPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default ServiceDetailsScreen;
