import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Edit2, Verified, FileText, Eye, Download, LogOut, Menu, Bell } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../styles/theme';
import { userService } from '../services/userService';
import ProfileEditModal from '../components/ProfileEditModal';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const MyProfileScreen = ({ navigation }) => {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const storedId = localStorage.getItem('userId') || 'mock-1';
      const data = await userService.getProfile(storedId);
      setProfileData(data);
    } catch (error) {
      console.error('Fetch profile failed', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (newData) => {
    try {
      const storedId = localStorage.getItem('userId') || 'mock-1';
      await userService.updateProfile(storedId, newData);
      setProfileData(newData);
      setIsEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  if (isLoading || !profileData) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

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
        <View style={styles.profileHeaderCard}>
          <View style={styles.profileTopRow}>
            <View style={styles.avatarWrapper}>
              <Image
                source={{ uri: profileData.avatarUrl || 'https://i.pravatar.cc/300?u=user' }}
                style={styles.avatar}
              />
              <View style={styles.verifiedBadge}>
                <Verified size={14} color="#fff" fill={COLORS.primary} />
              </View>
            </View>
            <TouchableOpacity 
              style={styles.editBtn}
              onPress={() => setIsEditModalVisible(true)}
            >
              <Edit2 size={18} color={COLORS.primary} />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{profileData.name}</Text>
            <Text style={styles.userRole}>{profileData.role} • {profileData.location}</Text>
          </View>
        </View>

        <View style={styles.bentoGrid}>
          <View style={styles.bentoCard}>
            <Text style={styles.bentoTitle}>Uploaded CV</Text>
            <Text style={styles.bentoSubtitle}>{profileData.cvDate || 'Updated recently'}</Text>
            <View style={styles.cvContainer}>
              <View style={styles.cvInfo}>
                <FileText size={20} color={COLORS.primary} />
                <Text style={styles.cvName} numberOfLines={1}>{profileData.cvName || 'No CV uploaded'}</Text>
              </View>
              <View style={styles.cvActions}>
                <TouchableOpacity><Eye size={20} color={COLORS.secondary} /></TouchableOpacity>
                <TouchableOpacity><Download size={20} color={COLORS.secondary} /></TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.bentoCard}>
            <Text style={styles.bentoTitle}>Professional Skills</Text>
            <View style={styles.skillsContainer}>
              {profileData.skills.map((skill) => (
                <View key={skill} style={styles.skillBadge}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
              {profileData.skills.length === 0 && (
                <Text style={styles.noSkillsText}>No skills added yet</Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.jobsSection}>
          <Text style={styles.sectionTitle}>Applied Jobs</Text>
          <View style={styles.jobsList}>
            <TouchableOpacity style={styles.jobCard}>
              <View style={styles.jobIconContainer}>
                <Text style={{ fontSize: 24 }}>🏢</Text>
              </View>
              <View style={styles.jobContent}>
                <View style={styles.jobTopRow}>
                  <Text style={styles.jobTitle}>Operations Director</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>IN REVIEW</Text>
                  </View>
                </View>
                <Text style={styles.jobCompany}>Zenth Financial • Victoria Island</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.logoutBtn}
          onPress={() => navigation.replace('Login')}
        >
          <LogOut size={20} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        
      </ScrollView>

      <ProfileEditModal
        visible={isEditModalVisible}
        onClose={() => setIsEditModalVisible(false)}
        initialData={profileData}
        onSave={handleSaveProfile}
      />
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
  profileHeaderCard: {
    margin: SPACING.marginMobile,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 20,
    borderRadius: 16,
    ...SHADOWS.medium,
  },
  profileTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: COLORS.primaryContainer,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 10,
    gap: 8,
  },
  editBtnText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  profileInfo: {
    marginTop: 8,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontFamily: FONTS.heading,
  },
  userRole: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  bentoGrid: {
    paddingHorizontal: SPACING.marginMobile,
    gap: 16,
  },
  bentoCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    borderRadius: 16,
    ...SHADOWS.soft,
  },
  bentoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontFamily: FONTS.heading,
  },
  bentoSubtitle: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  cvContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  cvInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  cvName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  cvActions: {
    flexDirection: 'row',
    gap: 12,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  skillBadge: {
    backgroundColor: 'rgba(0, 131, 120, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  skillText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  noSkillsText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 8,
  },
  jobsSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.marginMobile,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 16,
    fontFamily: FONTS.heading,
  },
  jobsList: {
    gap: 12,
  },
  jobCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    borderRadius: 16,
    ...SHADOWS.soft,
  },
  jobIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  jobContent: {
    flex: 1,
  },
  jobTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  statusBadge: {
    backgroundColor: 'rgba(176, 94, 61, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    color: COLORS.tertiary,
    fontSize: 10,
    fontWeight: '700',
  },
  jobCompany: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.error,
    paddingVertical: 16,
    borderRadius: 16,
    marginHorizontal: SPACING.marginMobile,
    marginTop: SPACING.xl,
    ...SHADOWS.medium,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default MyProfileScreen;
