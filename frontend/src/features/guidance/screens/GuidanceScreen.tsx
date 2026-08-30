import React, { useContext } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { Text, ActivityIndicator } from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';
import Theme from '../../../core/theme/theme';
import {
  Heading,
  Subheading,
  BodyText,
  Caption,
} from '../../../core/components/Typography';
import { Card } from '../../../core/components/Card';
import { useAuth } from '../../../core/context/AuthContext';
import guidanceApi from '../api/guidanceApi';
import { MainTabScreenProps } from '../../../core/navigation/MainTabNavigator';

// Color mapping matching requirements:
// Green = Healthy, Yellow = Attention, Orange = Warning, Red = Emergency
const SEMANTIC_COLORS = {
  healthy: {
    primary: Theme.colors.success,
    background: Theme.colors.surfaceGreen,
  },
  attention: {
    primary: Theme.colors.warning,
    background: Theme.colors.surfaceAmber,
  },
  warning: {
    primary: '#EF6C00',
    background: '#FFF3E0',
  },
  emergency: {
    primary: Theme.colors.danger,
    background: Theme.colors.surfacePink,
  },
  info: {
    primary: Theme.colors.info,
    background: Theme.colors.surfaceBlue,
  },
};

interface GuidanceCardProps {
  title: string;
  icon: string;
  items: string[];
  status: 'healthy' | 'attention' | 'warning' | 'emergency' | 'info';
}

const GuidanceCard: React.FC<GuidanceCardProps> = ({
  title,
  icon,
  items,
  status,
}) => {
  const colors = SEMANTIC_COLORS[status];

  return (
    <Card style={styles.guidanceCard} shadow="light">
      <View style={[styles.cardHeader, { backgroundColor: colors.background }]}>
        <View style={[styles.cardIconBox, { backgroundColor: colors.primary + '20' }]}>
          <Text style={styles.cardIcon}>{icon}</Text>
        </View>
        <Subheading style={[styles.cardTitle, { color: Theme.colors.text }]}>
          {title}
        </Subheading>
        <View style={[styles.statusTag, { backgroundColor: colors.primary }]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        {items.length === 0 ? (
          <Caption style={styles.emptyText}>
            No recommendations for this week.
          </Caption>
        ) : (
          items.map((item, index) => (
            <View key={index} style={styles.bulletRow}>
              <View style={[styles.bulletDot, { backgroundColor: colors.primary }]} />
              <BodyText style={styles.bulletText}>{item}</BodyText>
            </View>
          ))
        )}
      </View>
    </Card>
  );
};

export const GuidanceScreen: React.FC<MainTabScreenProps<'Guidance'>> = ({ navigation }) => {
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();

  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const bottomPadding =
    tabBarHeight !== undefined
      ? tabBarHeight + Theme.spacing.lg
      : insets.bottom + 100;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['guidance', user?.id, profile?.pregnancyWeek],
    queryFn: () => guidanceApi.getGuidance(user!.id),
    enabled: !!user?.id && !!profile,
  });

  const trimesterSuffix = (tri: number) => {
    if (tri === 1) {
      return '1st';
    }
    if (tri === 2) {
      return '2nd';
    }
    return '3rd';
  };

  if (!profile) {
    return (
      <View style={styles.loadingContainer}>
        <Caption>
          No active pregnancy profile found. Please set up your profile.
        </Caption>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
        translucent
      />
      {/* Header */}
      <View
        style={[styles.header, { paddingTop: insets.top + Theme.spacing.md }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Heading style={styles.title}>Weekly Guidance</Heading>
            <BodyText style={styles.subtitle}>
              Week {profile.pregnancyWeek} ·{' '}
              {trimesterSuffix(profile.trimester)} Trimester
            </BodyText>
          </View>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>W{profile.pregnancyWeek}</Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Theme.colors.primary} />
          <Caption style={styles.loadingText}>
            Fetching medical database rules...
          </Caption>
        </View>
      ) : isError ? (
        <ScrollView
          contentContainerStyle={[
            styles.loadingContainer,
            { paddingBottom: bottomPadding },
          ]}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={refetch} />
          }
        >
          <Caption style={styles.errorText}>
            Failed to fetch rules. Drag down to retry.
          </Caption>
        </ScrollView>
      ) : data ? (
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: bottomPadding },
          ]}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Nutrition Tips - Green (Healthy) */}
          <GuidanceCard
            title="Nutrition Tips"
            icon="🥗"
            items={data.nutritionTips}
            status="healthy"
          />

          {/* Hydration Tips - Blue (Info) */}
          <GuidanceCard
            title="Hydration Tips"
            icon="💧"
            items={data.hydrationTips}
            status="info"
          />

          {/* Exercise Tips - Green (Healthy) */}
          <GuidanceCard
            title="Exercise Recommendations"
            icon="🏃‍♀️"
            items={data.exerciseTips}
            status="healthy"
          />

          {/* Medical Tests - Yellow (Attention) */}
          <GuidanceCard
            title="Medical Tests"
            icon="🔬"
            items={data.medicalTests}
            status="attention"
          />

          {/* Doctor Visits - Orange (Warning) */}
          <GuidanceCard
            title="Doctor Visits"
            icon="👩‍⚕️"
            items={data.doctorVisits}
            status="warning"
          />

          {/* Precautions - Red (Emergency) */}
          <GuidanceCard
            title="Precautions"
            icon="⚠️"
            items={data.precautions}
            status="emergency"
          />

          <Caption style={styles.disclaimer}>
            Medical advice based on standard pregnancy profiles. Consult your
            primary obstetrician for specific health symptoms.
          </Caption>
        </ScrollView>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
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
  title: {
    color: Theme.colors.text,
  },
  subtitle: {
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  weekBadge: {
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.borders.radius.sm,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    ...Theme.shadows.light,
  },
  weekBadgeText: {
    color: '#FFFFFF',
    fontWeight: Theme.typography.weights.bold,
    fontSize: Theme.typography.sizes.md,
  },
  scroll: {
    padding: Theme.spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.xl,
  },
  loadingText: {
    marginTop: Theme.spacing.sm,
  },
  errorText: {
    color: Theme.colors.danger,
    textAlign: 'center',
  },
  guidanceCard: {
    marginBottom: Theme.spacing.md,
    overflow: 'hidden',
    padding: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
  },
  cardIconBox: {
    width: 36,
    height: 36,
    borderRadius: Theme.borders.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.sm,
  },
  cardIcon: {
    fontSize: 18,
  },
  cardTitle: {
    flex: 1,
    fontWeight: Theme.typography.weights.semibold,
  },
  statusTag: {
    borderRadius: Theme.borders.radius.round,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: Theme.typography.weights.bold,
    letterSpacing: 0.5,
  },
  cardContent: {
    padding: Theme.spacing.lg,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Theme.spacing.sm,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: Theme.spacing.sm,
  },
  bulletText: {
    flex: 1,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  emptyText: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  disclaimer: {
    textAlign: 'center',
    marginTop: Theme.spacing.lg,
    fontStyle: 'italic',
    lineHeight: 16,
    paddingHorizontal: Theme.spacing.md,
  },
});

export default GuidanceScreen;
