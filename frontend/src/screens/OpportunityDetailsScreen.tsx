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
import { ChevronLeft, Share2, Bell, Calendar, Clock, GraduationCap, DollarSign, CheckCircle2, Award, Users, ArrowRight, Bookmark } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../styles/theme';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const OpportunityDetailsScreen = ({ navigation }) => {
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
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Notifications', 'No new notifications')}>
            <Bell size={24} color={COLORS.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCY3oei9YNgBXdQLYW_Y9O45ucKo37OscR1uoeYvNANcfH9Pq81zDfvNeAqgBUFubis9JDXXCPdEc3Kh2SMJKa-8Pmu44cmetk5Yp4JC-8ItZfB4FtXrEBMl8dUm2we0FLWzD2MdSQq0lSPWLI8P4RUXMQ6jGo9RkqV-kOlNkuxmeF7VvMkuft2j5jbspEQdpGOF5kwww-JTpl_DrSgrqPDkpMgdj3rYgbRbodVuzfPtMSVULGhpN4w4Nt4u79cKaPloXRMR9LXjCY' }}
              style={styles.heroImage}
            />
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>FELLOWSHIP</Text>
            </View>
          </View>
          
          <Text style={styles.title}>Tech Leaders Fellowship 2024</Text>
          <View style={styles.organizerRow}>
            <View style={styles.organizerLogoContainer}>
              <Image
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCpZplfq2vHf1a0ynQNN4npUfixOPzKNgHWqTIclIzy5e296qWQmrzwDgyhl_P9vRfBSSZIYiJdoR4YtufTO7rrIeE8CgBf5IaZRpMnA2Lvd9EEn-Dfxgv6OZJPI-ceIFfbuhSSmYNC8TworzuEjGqCgDWzQ4YbyulCUvLLmEC2q4KE9xKWazns8MmsZtzLuHJkdZv_eFsqJlwcKeV0gVzPFMTHkXFTU8bJ7H8fq9VKXWUTv45LWDQL9cTErzI0rYDRvgQ44TzV55Q' }}
                style={styles.organizerLogo}
              />
            </View>
            <Text style={styles.organizerName}>ALX Africa</Text>
          </View>
        </View>

        {/* Bento Grid */}
        <View style={styles.bentoGrid}>
          <View style={styles.bentoCard}>
            <View style={styles.bentoHeader}>
              <Calendar size={18} color="#924628" />
              <Text style={styles.bentoLabel}>DEADLINE</Text>
            </View>
            <Text style={[styles.bentoValue, { color: '#924628' }]}>Oct 15, 2024</Text>
          </View>

          <View style={styles.bentoCard}>
            <View style={styles.bentoHeader}>
              <Clock size={18} color={COLORS.primary} />
              <Text style={styles.bentoLabel}>DURATION</Text>
            </View>
            <Text style={styles.bentoValue}>6 Months</Text>
          </View>

          <View style={styles.bentoCard}>
            <View style={styles.bentoHeader}>
              <GraduationCap size={18} color={COLORS.primary} />
              <Text style={styles.bentoLabel}>ELIGIBILITY</Text>
            </View>
            <Text style={styles.bentoValue}>Graduates</Text>
          </View>

          <View style={styles.bentoCard}>
            <View style={styles.bentoHeader}>
              <DollarSign size={18} color={COLORS.primary} />
              <Text style={styles.bentoLabel}>FUNDING</Text>
            </View>
            <Text style={styles.bentoValue}>Fully Funded</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tab, styles.activeTab]}>
            <Text style={[styles.tabText, styles.activeTabText]}>Overview</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab}>
            <Text style={styles.tabText}>Requirements</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab}>
            <Text style={styles.tabText}>Benefits</Text>
          </TouchableOpacity>
        </View>

        {/* Details Content */}
        <View style={styles.detailsContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.sectionText}>
              The Tech Leaders Fellowship is a premier intensive program designed to equip high-potential African graduates with the technical expertise and leadership acumen required to thrive in the global digital economy. Over six months, fellows will engage in hands-on projects, mentorship from industry veterans, and deep-dive technical tracks in software engineering, data science, and cloud computing.
            </Text>
          </View>

          <View style={styles.requirementsCard}>
            <View style={styles.cardHeader}>
              <CheckCircle2 size={24} color={COLORS.primary} />
              <Text style={styles.cardHeaderTitle}>Requirements</Text>
            </View>
            <View style={styles.requirementItem}>
              <Text style={styles.requirementTitle}>Education</Text>
              <Text style={styles.requirementDesc}>Bachelor's degree in CS, Engineering, or related fields from an accredited university.</Text>
            </View>
            <View style={styles.requirementItem}>
              <Text style={styles.requirementTitle}>Experience</Text>
              <Text style={styles.requirementDesc}>0-2 years of professional experience with a strong portfolio of side projects.</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Program Benefits</Text>
            <View style={styles.benefitsList}>
              {[
                { title: 'Global Certification', desc: 'Receive a world-recognized credential endorsed by leading tech giants.', icon: Award },
                { title: 'Monthly Stipend', desc: 'Receive a competitive monthly living allowance to support your learning journey.', icon: DollarSign },
                { title: 'Exclusive Network', desc: 'Access a network of 50,000+ alumni and recruitment partners globally.', icon: Users },
              ].map((benefit, i) => (
                <View key={i} style={styles.benefitItem}>
                  <View style={styles.benefitIconBox}>
                    <benefit.icon size={24} color={COLORS.onPrimaryContainer} />
                  </View>
                  <View style={styles.benefitInfo}>
                    <Text style={styles.benefitTitle}>{benefit.title}</Text>
                    <Text style={styles.benefitDesc}>{benefit.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View style={styles.stickyFooter}>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.saveBtn} onPress={() => showAlert('Saved', 'Opportunity added to bookmarks')}>
            <Bookmark size={20} color={COLORS.primary} />
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.applyBtn} onPress={() => showAlert('Apply', 'Application started!')}>
            <Text style={styles.applyBtnText}>Apply Now</Text>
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
    paddingBottom: 160, // Extra padding for sticky footer
    flexGrow: 1,
  },
  heroSection: {
    padding: SPACING.marginMobile,
  },
  imageContainer: {
    height: 200,
    width: '100%',
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  typeBadgeText: {
    color: COLORS.onPrimary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.onSurface,
    lineHeight: 36,
    marginBottom: 12,
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  organizerLogoContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceContainerHighest,
  },
  organizerLogo: {
    width: '100%',
    height: '100%',
  },
  organizerName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.marginMobile,
    gap: 12,
    marginBottom: SPACING.xl,
  },
  bentoCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bentoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  bentoLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  bentoValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.marginMobile,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant + '33',
    marginBottom: SPACING.lg,
  },
  tab: {
    paddingBottom: 12,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  activeTabText: {
    color: COLORS.primary,
  },
  detailsContent: {
    paddingHorizontal: SPACING.marginMobile,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    lineHeight: 24,
  },
  requirementsCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 24,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.xl,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  cardHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  requirementItem: {
    marginBottom: 16,
  },
  requirementTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 4,
  },
  requirementDesc: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
  },
  benefitsList: {
    gap: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
  },
  benefitIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitInfo: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 4,
  },
  benefitDesc: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.marginMobile,
    paddingVertical: 16,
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
  saveBtn: {
    flex: 1,
    height: 56,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  saveBtnText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  applyBtn: {
    flex: 2,
    height: 56,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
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
  applyBtnText: {
    color: COLORS.onPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default OpportunityDetailsScreen;
