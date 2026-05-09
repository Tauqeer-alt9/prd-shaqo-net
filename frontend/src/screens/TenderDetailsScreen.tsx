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
import { ChevronLeft, Bookmark, Share2, Building2, MapPin, Globe, Calendar, FileText, Download, HelpCircle } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../styles/theme';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const TenderDetailsScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shaqo</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => showAlert('Saved', 'Tender added to bookmarks')}>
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
        {/* Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.statusRow}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>OPEN</Text>
            </View>
            <Text style={styles.refText}>REF: WM/2024/782</Text>
          </View>
          <Text style={styles.tenderTitle}>Provision of Solar-Powered Irrigation Systems for Smallholder Farmers</Text>
          <View style={styles.companyRow}>
            <Building2 size={18} color={COLORS.secondary} />
            <Text style={styles.companyName}>African Development Agency (ADA)</Text>
          </View>
        </View>

        {/* Bento Info Grid */}
        <View style={styles.infoGrid}>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>LOCATION</Text>
            <Text style={styles.gridValue}>Nairobi, Kenya</Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>CATEGORY</Text>
            <Text style={styles.gridValue}>Infrastructure</Text>
          </View>
          <View style={[styles.gridCard, { borderLeftWidth: 4, borderLeftColor: '#924628' }]}>
            <Text style={[styles.gridLabel, { color: '#924628' }]}>DEADLINE</Text>
            <Text style={[styles.gridValue, { color: '#924628' }]}>Oct 24, 2024</Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>ISSUE DATE</Text>
            <Text style={styles.gridValue}>Sep 15, 2024</Text>
          </View>
        </View>

        {/* Banner Image */}
        <View style={styles.bannerContainer}>
          <Image
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAr3ImvohWbZ-TIUMmZFTIHJESPmQreK9ztXi9DMFc5Eumjzb_2EoYP5EfO5WiyhE0MvHmqjOXDtHFWnp0WWxnKAwQeJPk7tX9gQ7udqZPa0SYGAFldXCmVBCLZpH4I26mI3kCS2hqIEjj88PM0xZvSZgp7say7k00Bi_LP8ruA_O-k4XOSwC1g82Db1rVf24mFcC0vcXyhkVKDbF5zmQEckQFPz55TGWxgpINs36OhAC0RkVgLfkv6oNWilYL1wjUxG1GoM2U6gt8' }}
            style={styles.bannerImage}
          />
          <View style={styles.bannerOverlay} />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>
            The African Development Agency (ADA) invites sealed bids from eligible providers for the supply, delivery, and installation of solar-powered irrigation systems across three regional hubs. This project aims to empower local smallholder farmers through reliable water access.{"\n\n"}
            Bidders must demonstrate a minimum of 5 years experience in renewable energy infrastructure and provide proof of local technical support teams in East Africa.
          </Text>
        </View>

        {/* Documents */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documents & Attachments</Text>
          <View style={styles.docList}>
            <TouchableOpacity style={styles.docItem}>
              <View style={styles.docIconContainer}>
                <FileText size={24} color={COLORS.primary} />
              </View>
              <View style={styles.docInfo}>
                <Text style={styles.docName}>Tender_Specs_v2.pdf</Text>
                <Text style={styles.docMeta}>2.4 MB • PDF Document</Text>
              </View>
              <Download size={20} color={COLORS.secondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.docItem}>
              <View style={[styles.docIconContainer, { backgroundColor: COLORS.secondaryContainer }]}>
                <FileText size={24} color={COLORS.primary} />
              </View>
              <View style={styles.docInfo}>
                <Text style={styles.docName}>Proposal_Template.docx</Text>
                <Text style={styles.docMeta}>850 KB • Word File</Text>
              </View>
              <Download size={20} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.outlineBtn} onPress={() => showAlert('Download', 'Downloading documents...')}>
            <Download size={20} color={COLORS.primary} />
            <Text style={styles.outlineBtnText}>Docs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => showAlert('Submit', 'Proposal submission started!')}>
            <Text style={styles.primaryBtnText}>Submit Proposal</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.helpBtn}>
          <HelpCircle size={14} color={COLORS.secondary} />
          <Text style={styles.helpBtnText}>Need help with this tender?</Text>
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
    paddingBottom: 120,
    flexGrow: 1,
  },
  titleSection: {
    padding: SPACING.marginMobile,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: COLORS.onPrimaryContainer,
    fontSize: 12,
    fontWeight: '700',
  },
  refText: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: '600',
  },
  tenderTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 12,
    lineHeight: 34,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  companyName: {
    fontSize: 16,
    color: COLORS.secondary,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.marginMobile,
    gap: 12,
    marginBottom: SPACING.lg,
  },
  gridCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  gridLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '700',
    marginBottom: 4,
  },
  gridValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  bannerContainer: {
    marginHorizontal: SPACING.marginMobile,
    height: 200,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(23, 29, 28, 0.2)',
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
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant + '33',
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    lineHeight: 24,
  },
  docList: {
    gap: 12,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainer + '33',
    padding: 16,
    borderRadius: BORDER_RADIUS.xl,
  },
  docIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primaryContainer + '33',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  docMeta: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant + '1A',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  outlineBtn: {
    flex: 1,
    height: 52,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  outlineBtnText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 2,
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  helpBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  helpBtnText: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: '600',
  },
});

export default TenderDetailsScreen;
