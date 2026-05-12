import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Bookmark, MapPin, Building2, Calendar } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../styles/theme';

interface CommonCardProps {
  type: string;
  title: string;
  company: string;
  location: string;
  description?: string;
  postedDate?: string;
  deadline?: string;
  isSaved?: boolean;
  onPress?: () => void;
  onSave?: () => void;
  image?: string;
  featured?: boolean;
}

const CommonCard: React.FC<CommonCardProps> = ({
  type,
  title,
  company,
  location,
  description,
  postedDate,
  deadline,
  isSaved,
  onPress,
  onSave,
  image,
  featured,
}) => {
  if (featured) {
    return (
      <TouchableOpacity style={styles.featuredContainer} onPress={onPress}>
        {image && <Image source={{ uri: image }} style={styles.featuredImage} />}
        <View style={styles.featuredOverlay}>
          <View style={styles.typeBadgeWhite}>
            <Text style={styles.typeTextWhite}>{type.toUpperCase()}</Text>
          </View>
          <Text style={styles.featuredTitle}>{title}</Text>
          <Text style={styles.featuredDesc}>{description}</Text>
          <View style={styles.featuredFooter}>
            <Text style={styles.deadlineTextWhite}>Deadline: {deadline}</Text>
            <TouchableOpacity style={styles.applyBtnWhite}>
              <Text style={styles.applyBtnTextPrimary}>Apply Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{type.toUpperCase()}</Text>
        </View>
        <TouchableOpacity onPress={onSave}>
          <Bookmark size={20} color={isSaved ? COLORS.primary : COLORS.secondary} fill={isSaved ? COLORS.primary : 'transparent'} />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{title}</Text>

      <View style={styles.infoRow}>
        <Building2 size={16} color={COLORS.secondary} />
        <Text style={styles.infoText}>{company}</Text>
      </View>

      <View style={styles.infoRow}>
        <MapPin size={16} color={COLORS.secondary} />
        <Text style={styles.infoText}>{location}</Text>
      </View>

      {description && (
        <Text style={styles.description} numberOfLines={2}>{description}</Text>
      )}

      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <Text style={styles.footerLabel}>Posted {postedDate}</Text>
          <Text style={styles.deadlineText}>Deadline: {deadline}</Text>
        </View>
        <TouchableOpacity style={styles.detailsBtn} onPress={onPress}>
          <Text style={styles.detailsBtnText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant + '33',
    marginBottom: SPACING.md,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  typeBadge: {
    backgroundColor: COLORS.primary + '1A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: SPACING.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  description: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    marginTop: SPACING.sm,
    lineHeight: 20,
  },
  footer: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant + '33',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  footerLabel: {
    fontSize: 12,
    color: COLORS.secondary,
  },
  deadlineText: {
    fontSize: 12,
    color: COLORS.error,
    fontWeight: '700',
  },
  detailsBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  detailsBtnText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  // Featured Styles
  featuredContainer: {
    height: 300,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    backgroundColor: COLORS.primary,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    opacity: 0.4,
  },
  featuredOverlay: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 104, 95, 0.6)',
  },
  typeBadgeWhite: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  typeTextWhite: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: SPACING.sm,
  },
  featuredDesc: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    marginBottom: SPACING.lg,
  },
  featuredFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: SPACING.md,
  },
  deadlineTextWhite: {
    color: '#ffffff',
    fontSize: 12,
    marginBottom: SPACING.md,
  },
  applyBtnWhite: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  applyBtnTextPrimary: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 16,
  },
});

export default CommonCard;
