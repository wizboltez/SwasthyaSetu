import React, { useState, useEffect, useContext } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Text } from 'react-native';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Theme from '../../../core/theme/theme';
import {
  Heading,
  Subheading,
  BodyText,
  Caption,
} from '../../../core/components/Typography';
import { Card } from '../../../core/components/Card';
import { Button } from '../../../core/components/Button';
import contractionApi from '../api/contractionApi';
import { StackScreenProps } from '@react-navigation/stack';
import { ContractionStackParamList } from '../../../core/navigation/ContractionMonitoringNavigator';

export const HomeDashboardScreen: React.FC<
  StackScreenProps<ContractionStackParamList, 'MonitoringHome'>
> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const bottomPadding =
    tabBarHeight !== undefined ? tabBarHeight + Theme.spacing.lg : 80;

  const [loading, setLoading] = useState(true);
  const [latestStats, setLatestStats] = useState<{
    totalContractions: number;
    averageDuration: number;
    averageInterval: number;
    peakIntensity: number;
    sessionDurationMinutes: number;
    date: string;
  } | null>(null);

  useEffect(() => {
    const fetchLatestSession = async () => {
      try {
        const data = await contractionApi.getSessions({ limit: 1 });
        const sessions = data.sessions || [];

        if (sessions.length > 0) {
          const latest = sessions[0];
          setLatestStats({
            ...latest.stats,
            date: new Date(latest.session.startTime).toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
          });
        }
      } catch (err) {
        console.error('Error fetching monitoring data:', err);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = navigation.addListener('focus', () => {
      fetchLatestSession();
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.headerSection, { paddingTop: insets.top + Theme.spacing.md }]}>
        <Heading style={styles.title}>Smart Belt Monitoring</Heading>
        <BodyText style={styles.subtitle}>
          Connect your belt via Bluetooth, calibrate, and track contraction
          patterns.
        </BodyText>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Start session card */}
        <Card style={styles.launchCard} shadow="medium">
          <View style={styles.launchIconRow}>
            <View style={styles.launchIconBox}>
              <Text style={styles.launchIconEmoji}>📡</Text>
            </View>
          </View>
          <Subheading style={styles.sectionTitle}>Start a Session</Subheading>
          <BodyText style={styles.launchDescription}>
            Pair your Smart Maternal Belt, run calibration, then begin live
            telemetry tracking.
          </BodyText>

          <Button
            title="Connect Belt via Bluetooth"
            onPress={() => navigation.navigate('DeviceConnection')}
            size="large"
            style={styles.actionBtn}
          />

          <Button
            title="Manual Contraction Tracker"
            variant="outline"
            onPress={() => navigation.navigate('ManualRecording')}
            style={styles.manualBtn}
          />
        </Card>

        {/* Latest session summary */}
        <Card style={styles.summaryCard} shadow="light">
          <Subheading style={styles.sectionTitle}>Latest Session</Subheading>
          {loading ? (
            <ActivityIndicator size="small" color={Theme.colors.primary} />
          ) : latestStats ? (
            <View>
              <Caption style={styles.dateLabel}>
                Recorded on {latestStats.date}
              </Caption>

              <View style={styles.grid}>
                <View style={[styles.gridItem, { backgroundColor: Theme.colors.surfaceTeal }]}>
                  <Text style={[styles.metricVal, { color: Theme.colors.primary }]}>
                    {latestStats.totalContractions}
                  </Text>
                  <Caption style={styles.metricLabel}>Contractions</Caption>
                </View>
                <View style={[styles.gridItem, { backgroundColor: Theme.colors.surfaceBlue }]}>
                  <Text style={[styles.metricVal, { color: Theme.colors.info }]}>
                    {latestStats.averageDuration}s
                  </Text>
                  <Caption style={styles.metricLabel}>Avg Duration</Caption>
                </View>
                <View style={[styles.gridItem, { backgroundColor: Theme.colors.surfaceAmber }]}>
                  <Text style={[styles.metricVal, { color: Theme.colors.warning }]}>
                    {latestStats.averageInterval > 0
                      ? `${Math.round(latestStats.averageInterval / 60)}m`
                      : 'N/A'}
                  </Text>
                  <Caption style={styles.metricLabel}>Avg Interval</Caption>
                </View>
                <View style={[styles.gridItem, { backgroundColor: Theme.colors.surfacePink }]}>
                  <Text style={[styles.metricVal, { color: Theme.colors.accent }]}>
                    {Math.round(latestStats.peakIntensity)}%
                  </Text>
                  <Caption style={styles.metricLabel}>Peak Tension</Caption>
                </View>
              </View>

              <Button
                title="View Session History"
                variant="outline"
                size="small"
                onPress={() => navigation.navigate('SessionHistory')}
                style={styles.historyShortcutBtn}
              />
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📊</Text>
              <Caption style={styles.emptyCaption}>
                No sessions yet. Connect your belt to get started.
              </Caption>
            </View>
          )}
        </Card>

        {/* Shortcut cards */}
        <View style={styles.shortcutsRow}>
          <Card
            onPress={() => navigation.navigate('Analytics')}
            style={styles.shortcutCard}
            shadow="light"
          >
            <View style={[styles.shortcutIconBox, { backgroundColor: Theme.colors.surfaceBlue }]}>
              <Text style={styles.shortcutEmoji}>📈</Text>
            </View>
            <Subheading style={styles.shortcutTitle}>Trends</Subheading>
            <Caption>Analytics curves</Caption>
          </Card>

          <Card
            onPress={() => navigation.navigate('Settings')}
            style={styles.shortcutCard}
            shadow="light"
          >
            <View style={[styles.shortcutIconBox, { backgroundColor: Theme.colors.surfaceAmber }]}>
              <Text style={styles.shortcutEmoji}>⚙️</Text>
            </View>
            <Subheading style={styles.shortcutTitle}>Settings</Subheading>
            <Caption>Bluetooth & thresholds</Caption>
          </Card>
        </View>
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
  title: { color: Theme.colors.text },
  subtitle: { color: Theme.colors.textSecondary, marginTop: 4, lineHeight: 20 },
  scroll: { padding: Theme.spacing.lg },

  // Launch card
  launchCard: {
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.md,
    alignItems: 'center',
  },
  launchIconRow: {
    marginBottom: Theme.spacing.lg,
  },
  launchIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Theme.colors.surfaceTeal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  launchIconEmoji: { fontSize: 28 },
  sectionTitle: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.bold,
    marginBottom: Theme.spacing.sm,
    textAlign: 'center',
  },
  launchDescription: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xl,
    lineHeight: 20,
    textAlign: 'center',
  },
  actionBtn: { width: '100%' },
  manualBtn: { width: '100%', marginTop: Theme.spacing.sm },

  // Summary card
  summaryCard: {
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.md,
  },
  dateLabel: { marginBottom: Theme.spacing.md },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.md,
  },
  gridItem: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borders.radius.md,
    marginBottom: Theme.spacing.sm,
  },
  metricVal: {
    fontSize: Theme.typography.sizes.xl,
    fontWeight: Theme.typography.weights.bold,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weights.medium,
  },
  historyShortcutBtn: { marginTop: Theme.spacing.sm },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: Theme.spacing.md,
  },
  emptyCaption: {
    textAlign: 'center',
    color: Theme.colors.textSecondary,
  },

  // Shortcut cards
  shortcutsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  shortcutCard: {
    width: '48%',
    padding: Theme.spacing.lg,
    alignItems: 'center',
  },
  shortcutIconBox: {
    width: 44,
    height: 44,
    borderRadius: Theme.borders.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.sm,
  },
  shortcutEmoji: { fontSize: 20 },
  shortcutTitle: {
    fontSize: Theme.typography.sizes.base,
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.semibold,
    marginBottom: 2,
  },
});

export default HomeDashboardScreen;
