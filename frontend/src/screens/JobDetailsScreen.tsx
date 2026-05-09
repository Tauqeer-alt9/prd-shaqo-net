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
import { ChevronLeft, Bookmark, Share2, MapPin, CreditCard, Users, Clock, CheckCircle2, Send } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../styles/theme';
import PageHeader from '../components/PageHeader';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const JobDetailsScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.primary }}>Shaqo</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Saved', 'Job added to bookmarks')}>
            <Bookmark size={24} color={COLORS.secondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Share', 'Sharing functionality coming soon!')}>
            <Share2 size={24} color={COLORS.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
      >
        {/* Job Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.companyLogoContainer}>
              <Image
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDEWwRrvPQxvaABh4wTGFa1fdnSh_QWlg3Mxb-xvmws9bNxrWUkYcsdhgqox_yikvVXyHz_hPnSfEYNetF-wqgi3tXzMSS7_IrXwDSkTXZKLaXddaet3xtrXLNo3bxhyD5kn48pYtu5e0PYx29OmO_NKQwmFNxO9GXV6iYViWhBiqSxaLrsKG2hEj0jTckdvEpobewtVvw6wfL-BaeF0lX_SCss-BsKnGtKqlB27oriIGRudowoohzWd-U6z9BA4vUIM9kM-2U8Tf8' }}
                style={styles.companyLogo}
              />
            </View>
            <View style={styles.heroBadges}>
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>Full-Time</Text>
              </View>
              <Text style={styles.postedTime}>Posted 2d ago</Text>
            </View>
          </View>
          
          <Text style={styles.jobTitle}>Senior UX Designer</Text>
          <Text style={styles.companyName}>TechAfrica Solutions</Text>
          
          <View style={styles.heroFooter}>
            <View style={styles.footerItem}>
              <MapPin size={16} color={COLORS.secondary} />
              <Text style={styles.footerItemText}>Lagos, Nigeria</Text>
            </View>
            <View style={styles.footerItem}>
              <CreditCard size={16} color={COLORS.secondary} />
              <Text style={styles.footerItemText}>₦850k - 1.2M / mo</Text>
            </View>
          </View>
        </View>

        {/* Info Grid */}
        <View style={styles.infoGrid}>
          <View style={styles.infoGridCard}>
            <Users size={20} color={COLORS.primary} />
            <Text style={styles.gridLabel}>Team Size</Text>
            <Text style={styles.gridValue}>50-100</Text>
          </View>
          <View style={styles.infoGridCard}>
            <Clock size={20} color={COLORS.primary} />
            <Text style={styles.gridLabel}>Experience</Text>
            <Text style={styles.gridValue}>5+ Years</Text>
          </View>
        </View>

        {/* Content Sections */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>
            TechAfrica is looking for a visionary Senior UX Designer to lead our mobile-first initiatives across West Africa. You will be responsible for creating seamless, intuitive interfaces that empower local entrepreneurs and workers. We value industrious professionals who can bridge the gap between complex enterprise requirements and elegant user experiences.
          </Text>
        </View>

        <View style={[styles.contentSection, styles.requirementsCard]}>
          <Text style={styles.sectionTitle}>Requirements</Text>
          {[
            'Expertise in Figma and mobile-first design systems.',
            'Deep understanding of accessibility and low-bandwidth UI patterns.',
            'Proven track record of shipping successful B2B products.',
            'Strong communication skills in English and localized context.',
          ].map((req, index) => (
            <View key={index} style={styles.requirementRow}>
              <CheckCircle2 size={20} color={COLORS.primary} style={styles.checkIcon} />
              <Text style={styles.requirementText}>{req}</Text>
            </View>
          ))}
        </View>

        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Salary & Benefits</Text>
          <View style={styles.benefitsContainer}>
            <View style={styles.benefitRow}>
              <Text style={styles.benefitLabel}>Base Salary</Text>
              <Text style={styles.benefitValue}>₦10,200,000 /yr</Text>
            </View>
            <View style={styles.benefitPills}>
              {['Health Insurance', 'Remote Friendly', 'Learning Stipend'].map((pill) => (
                <View key={pill} style={styles.benefitPill}>
                  <Text style={styles.benefitPillText}>{pill}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Apply Button */}
      <View style={styles.stickyFooter}>
        <TouchableOpacity style={styles.applyBtn} onPress={() => showAlert('Apply', 'Application started!')}>
          <Send size={20} color={COLORS.onPrimary} />
          <Text style={styles.applyBtnText}>Apply Now</Text>
        </TouchableOpacity>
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 20,
  },
  scrollContent: {
    paddingBottom: 120,
    flexGrow: 1,
  },
  heroCard: {
    margin: SPACING.marginMobile,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  companyLogoContainer: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.secondaryContainer,
    overflow: 'hidden',
  },
  companyLogo: {
    width: '100%',
    height: '100%',
  },
  heroBadges: {
    alignItems: 'flex-end',
  },
  typeBadge: {
    backgroundColor: COLORS.primaryContainer + '1A',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeBadgeText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  postedTime: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 8,
  },
  jobTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 4,
  },
  companyName: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  heroFooter: {
    flexDirection: 'row',
    gap: 16,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerItemText: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  infoGrid: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.marginMobile,
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  infoGridCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainer + '33',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '4D',
  },
  gridLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 4,
  },
  gridValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  contentSection: {
    paddingHorizontal: SPACING.marginMobile,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: SPACING.md,
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    lineHeight: 24,
  },
  requirementsCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    marginHorizontal: SPACING.marginMobile,
    borderRadius: BORDER_RADIUS.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  checkIcon: {
    marginTop: 2,
  },
  requirementText: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    flex: 1,
    lineHeight: 22,
  },
  benefitsContainer: {
    backgroundColor: COLORS.surfaceContainer + '1A',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  benefitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant + '33',
    marginBottom: 12,
  },
  benefitLabel: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
  },
  benefitValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  benefitPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  benefitPill: {
    backgroundColor: COLORS.surfaceContainer + '66',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  benefitPillText: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface + 'CC',
    paddingHorizontal: SPACING.marginMobile,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant + '1A',
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  applyBtnText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default JobDetailsScreen;
