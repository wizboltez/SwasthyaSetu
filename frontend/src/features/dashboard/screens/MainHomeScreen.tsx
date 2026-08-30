import React, { useContext } from 'react';
import { View, StyleSheet, ScrollView, StatusBar, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import Theme from '../../../core/theme/theme';
import {
  Heading,
  Subheading,
  BodyText,
  Caption,
} from '../../../core/components/Typography';
import { Card } from '../../../core/components/Card';
import { useAuth } from '../../../core/context/AuthContext';
import { MainTabScreenProps } from '../../../core/navigation/MainTabNavigator';

export const MainHomeScreen: React.FC<MainTabScreenProps<'Home'>> = ({
  navigation,
}) => {
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();

  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const bottomPadding =
    tabBarHeight !== undefined
      ? tabBarHeight + Theme.spacing.lg
      : insets.bottom + 80;

  const dueDate = profile?.dueDate
    ? new Date(profile.dueDate).toLocaleDateString([], {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Not set';

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
        translucent
      />

      {/* Header */}
      <View
        style={[
          styles.headerSection,
          { paddingTop: insets.top + Theme.spacing.md },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTextColumn}>
            <Caption style={styles.brandLabel}>MaternaLink</Caption>
            <Heading style={styles.greeting}>
              {greeting()}, {user?.name?.split(' ')[0] || 'there'}
            </Heading>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
        </View>

        {/* Status pill */}
        {profile && (
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Caption style={styles.statusText}>Active & Connected</Caption>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Journey progress card */}
        {profile && (
          <Card style={styles.journeyCard} shadow="medium">
            <Caption style={styles.journeyLabel}>JOURNEY</Caption>
            <View style={styles.weekRow}>
              <View style={styles.weekCircle}>
                <Text style={styles.weekNumber}>{profile.gestationalAgeWeeks || profile.pregnancyWeek}</Text>
              </View>
              <View style={styles.weekDetails}>
                <Subheading style={styles.weekTitle}>
                  Week {profile.gestationalAgeWeeks || profile.pregnancyWeek}
                </Subheading>
                <Caption style={styles.weekSub}>
                  Baby is the size of a mango 🥭
                </Caption>
              </View>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(
                      100,
                      ((profile.gestationalAgeWeeks || profile.pregnancyWeek || 0) / 40) * 100
                    )}%`,
                  },
                ]}
              />
            </View>
            <View style={styles.progressLabels}>
              <Caption style={styles.progressLabel}>1st Tri</Caption>
              <Caption style={styles.progressLabel}>2nd Tri</Caption>
              <Caption style={styles.progressLabel}>3rd Tri</Caption>
            </View>
          </Card>
        )}

        {/* Quick stat cards in a row */}
        <View style={styles.statRow}>
          <Card style={[styles.statCard, { backgroundColor: Theme.colors.surfacePink }]} shadow="none">
            <Text style={styles.statEmoji}>🫀</Text>
            <Text style={styles.statValue}>142</Text>
            <Caption style={styles.statLabel}>Heart Rate</Caption>
          </Card>
          <Card style={[styles.statCard, { backgroundColor: Theme.colors.surfaceBlue }]} shadow="none">
            <Text style={styles.statEmoji}>🩸</Text>
            <Text style={styles.statValue}>98</Text>
            <Caption style={styles.statLabel}>Blood Oxygen</Caption>
          </Card>
        </View>

        <View style={styles.statRow}>
          <Card style={[styles.statCard, { backgroundColor: Theme.colors.surfaceAmber }]} shadow="none">
            <Text style={styles.statEmoji}>🌡️</Text>
            <Text style={styles.statValue}>98.4</Text>
            <Caption style={styles.statLabel}>Temperature</Caption>
          </Card>
          <Card style={[styles.statCard, { backgroundColor: Theme.colors.surfaceGreen }]} shadow="none">
            <Text style={styles.statEmoji}>😌</Text>
            <Text style={styles.statValue}>Low</Text>
            <Caption style={styles.statLabel}>Stress Level</Caption>
          </Card>
        </View>

        {/* Quick actions */}
        <Subheading style={styles.sectionLabel}>Quick Actions</Subheading>

        <Card
          onPress={() => navigation.navigate('Monitoring')}
          style={styles.featureCard}
          shadow="light"
        >
          <View style={styles.featureRow}>
            <View style={[styles.featureIconBox, { backgroundColor: Theme.colors.surfaceTeal }]}>
              <Text style={styles.featureIcon}>📡</Text>
            </View>
            <View style={styles.featureContent}>
              <Subheading style={styles.featureTitle}>
                Contraction Monitoring
              </Subheading>
              <Caption style={styles.featureDesc}>
                Connect belt, calibrate sensors, track patterns in real time
              </Caption>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>

        <Card
          onPress={() => navigation.navigate('Health')}
          style={styles.featureCard}
          shadow="light"
        >
          <View style={styles.featureRow}>
            <View style={[styles.featureIconBox, { backgroundColor: Theme.colors.surfaceBlue }]}>
              <Text style={styles.featureIcon}>🩺</Text>
            </View>
            <View style={styles.featureContent}>
              <Subheading style={styles.featureTitle}>Health Hub</Subheading>
              <Caption style={styles.featureDesc}>
                Vitals, tips & weekly guidance
              </Caption>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>

        {/* Care provider info */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={[styles.featureIconBox, { backgroundColor: Theme.colors.surfacePink }]}>
              <Text style={styles.featureIcon}>👩‍⚕️</Text>
            </View>
            <View style={styles.infoContent}>
              <Subheading style={styles.infoTitle}>Care Provider</Subheading>
              <BodyText style={styles.infoText}>
                {profile?.doctorName || 'Add your doctor in Profile settings'}
              </BodyText>
              <Caption style={styles.infoSub}>
                Emergency: {profile?.emergencyContact || 'Not configured'}
              </Caption>
            </View>
          </View>
        </Card>

        {/* Mood check banner */}
        <Card style={styles.moodCard} shadow="light">
          <Subheading style={styles.moodTitle}>How are you feeling today?</Subheading>
          <Caption style={styles.moodSub}>
            Tracking your mood helps us personalize your care.
          </Caption>
          <View style={styles.moodRow}>
            <View style={styles.moodOption}>
              <Text style={styles.moodEmoji}>😊</Text>
              <Caption style={styles.moodLabel}>Happy</Caption>
            </View>
            <View style={styles.moodOption}>
              <Text style={styles.moodEmoji}>😌</Text>
              <Caption style={styles.moodLabel}>Calm</Caption>
            </View>
            <View style={styles.moodOption}>
              <Text style={styles.moodEmoji}>😔</Text>
              <Caption style={styles.moodLabel}>Tired</Caption>
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background },
  headerSection: {
    paddingHorizontal: Theme.spacing.xl,
    paddingBottom: Theme.spacing.lg,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: Theme.borders.radius.xl,
    borderBottomRightRadius: Theme.borders.radius.xl,
    ...Theme.shadows.light,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextColumn: { flex: 1 },
  brandLabel: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weights.semibold,
    fontSize: Theme.typography.sizes.sm,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  greeting: {
    color: Theme.colors.text,
    fontSize: Theme.typography.sizes.xl,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Theme.spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: Theme.typography.sizes.md,
    fontWeight: Theme.typography.weights.bold,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceTeal,
    alignSelf: 'flex-start',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.xs + 2,
    borderRadius: Theme.borders.radius.round,
    marginTop: Theme.spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Theme.colors.success,
    marginRight: Theme.spacing.sm,
  },
  statusText: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weights.semibold,
    fontSize: Theme.typography.sizes.xs,
  },
  scroll: { padding: Theme.spacing.lg },

  // Journey card
  journeyCard: {
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.md,
  },
  journeyLabel: {
    color: Theme.colors.textMuted,
    fontWeight: Theme.typography.weights.bold,
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: Theme.spacing.md,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
  },
  weekCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.lg,
  },
  weekNumber: {
    fontSize: Theme.typography.sizes.xl,
    fontWeight: Theme.typography.weights.bold,
    color: Theme.colors.primary,
  },
  weekDetails: { flex: 1 },
  weekTitle: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.bold,
    fontSize: Theme.typography.sizes.md,
  },
  weekSub: {
    marginTop: 2,
    color: Theme.colors.textSecondary,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: Theme.colors.divider,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.colors.primary,
    borderRadius: 3,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Theme.spacing.xs,
  },
  progressLabel: {
    fontSize: 10,
    color: Theme.colors.textMuted,
  },

  // Stat cards
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.sm,
  },
  statCard: {
    width: '48%',
    padding: Theme.spacing.lg,
    alignItems: 'center',
    borderRadius: Theme.borders.radius.lg,
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: Theme.spacing.sm,
  },
  statValue: {
    fontSize: Theme.typography.sizes.xxl,
    fontWeight: Theme.typography.weights.bold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weights.medium,
  },

  // Section labels
  sectionLabel: {
    color: Theme.colors.text,
    marginBottom: Theme.spacing.md,
    marginTop: Theme.spacing.md,
    fontWeight: Theme.typography.weights.bold,
  },

  // Feature cards
  featureCard: {
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIconBox: {
    width: 48,
    height: 48,
    borderRadius: Theme.borders.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  featureIcon: { fontSize: 22 },
  featureContent: { flex: 1 },
  featureTitle: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.semibold,
    marginBottom: 2,
  },
  featureDesc: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.sizes.xs,
    lineHeight: 16,
  },
  chevron: {
    fontSize: 24,
    color: Theme.colors.textMuted,
    fontWeight: Theme.typography.weights.light,
    marginLeft: Theme.spacing.sm,
  },

  // Info card
  infoCard: {
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoContent: { flex: 1 },
  infoTitle: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.semibold,
    marginBottom: 4,
  },
  infoText: { color: Theme.colors.textSecondary, fontSize: Theme.typography.sizes.sm },
  infoSub: { marginTop: 4 },

  // Mood card
  moodCard: {
    padding: Theme.spacing.xl,
    marginTop: Theme.spacing.sm,
    backgroundColor: Theme.colors.surfaceAmber,
  },
  moodTitle: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.bold,
    marginBottom: Theme.spacing.xs,
  },
  moodSub: {
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.lg,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  moodOption: {
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: Theme.spacing.xs,
  },
  moodLabel: {
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weights.medium,
  },
});

export default MainHomeScreen;
