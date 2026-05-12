import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Platform,
} from 'react-native';
import { Search, SlidersHorizontal, X, MapPin, Briefcase, ArrowLeft, ChevronRight } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../styles/theme';

const JOBS = [
  {
    id: '1',
    type: 'FULL-TIME',
    title: 'Senior Product Designer',
    company: 'InnovateAfrica',
    location: 'Lagos, Nigeria',
    postedDate: '2h ago',
    deadline: 'Sep 30, 2024',
    description: 'Lead the design of our next-generation fintech products for the African market.',
  },
  {
    id: '2',
    type: 'FULL-TIME',
    title: 'Backend Engineer',
    company: 'FinStack',
    location: 'Nairobi, Kenya',
    postedDate: '5h ago',
    deadline: 'Oct 10, 2024',
    description: 'Build scalable banking infrastructure for the East African region.',
  },
];

const JobCard = ({ item, navigation }) => (
  <TouchableOpacity 
    style={styles.card} 
    activeOpacity={0.7}
    onPress={() => navigation.navigate('JobDetails', { job: item })}
  >
    <View style={styles.cardHeader}>
      <View style={styles.typeBadge}>
        <Text style={styles.typeBadgeText}>{item.type}</Text>
      </View>
      <Text style={styles.postedText}>{item.postedDate}</Text>
    </View>
    <Text style={styles.cardTitle}>{item.title}</Text>
    <View style={styles.locationRow}>
      <Briefcase size={14} color={COLORS.outline} />
      <Text style={styles.locationText}>{item.company}</Text>
      <Text style={styles.dot}>•</Text>
      <MapPin size={14} color={COLORS.outline} />
      <Text style={styles.locationText}>{item.location}</Text>
    </View>
    <View style={styles.cardFooter}>
      <Text style={styles.deadlineText}>CLOSES: {item.deadline}</Text>
      <View style={styles.applyBtnSmall}>
        <Text style={styles.applyBtnTextSmall}>View Details</Text>
        <ChevronRight size={14} color={COLORS.primary} />
      </View>
    </View>
  </TouchableOpacity>
);

const JobListScreen = ({ navigation }) => {
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={COLORS.onSurface} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Available Roles</Text>
          <Text style={styles.headerSubtitle}>Strategic deployments in tech</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn} onPress={() => setIsFilterVisible(true)}>
          <SlidersHorizontal size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchWrapper}>
          <Search size={20} color={COLORS.outline} style={styles.searchIcon} />
          <TextInput
            placeholder="Search roles..."
            style={styles.searchInput}
            placeholderTextColor={COLORS.outline}
          />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
      >
        <View style={styles.listContainer}>
          {JOBS.map((job) => (
            <JobCard key={job.id} item={job} navigation={navigation} />
          ))}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={isFilterVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters</Text>
              <TouchableOpacity onPress={() => setIsFilterVisible(false)} style={styles.closeBtn}>
                <X size={24} color={COLORS.onSurface} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.filterGroupTitle}>Job Type</Text>
              {['FULL-TIME', 'CONTRACT', 'INTERNSHIP'].map((type) => (
                <TouchableOpacity key={type} style={styles.checkboxRow}>
                  <View style={styles.checkbox} />
                  <Text style={styles.checkboxLabel}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.resetBtn}>
                <Text style={styles.resetBtnText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={() => setIsFilterVisible(false)}>
                <Text style={styles.applyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    paddingHorizontal: SPACING.marginMobile,
    height: 72,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant + '33',
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontFamily: FONTS.heading,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  iconBtn: {
    padding: 10,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 12,
  },
  searchSection: {
    padding: SPACING.marginMobile,
    backgroundColor: COLORS.surface,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 16,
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
  scrollContent: {
    paddingTop: 10,
  },
  listContainer: {
    paddingHorizontal: SPACING.marginMobile,
    gap: 16,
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
    alignItems: 'center',
    marginBottom: 12,
  },
  typeBadge: {
    backgroundColor: 'rgba(0, 104, 95, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  postedText: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  locationText: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  dot: {
    color: COLORS.outlineVariant,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainer,
    paddingTop: 16,
  },
  deadlineText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.tertiary,
  },
  applyBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  applyBtnTextSmall: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 29, 28, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '60%',
    padding: 24,
    ...SHADOWS.medium,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontFamily: FONTS.heading,
  },
  closeBtn: {
    padding: 4,
  },
  modalBody: {
    flex: 1,
  },
  filterGroupTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 16,
    marginTop: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    borderRadius: 6,
    marginRight: 12,
  },
  checkboxLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant + '33',
  },
  resetBtn: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.outlineVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetBtnText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 15,
    fontWeight: '600',
  },
  applyBtn: {
    flex: 2,
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default JobListScreen;
