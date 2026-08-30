import React, { useContext } from 'react';
import { View, StyleSheet, ScrollView, Alert, StatusBar, Text } from 'react-native';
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
import { Button } from '../../../core/components/Button';
import { useAuth } from '../../../core/context/AuthContext';
import { MainTabScreenProps } from '../../../core/navigation/MainTabNavigator';

export const ProfileScreen: React.FC<MainTabScreenProps<'Profile'>> = ({
  navigation,
}) => {
  const { user, profile, logout } = useAuth();
  const insets = useSafeAreaInsets();

  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const bottomPadding =
    tabBarHeight !== undefined
      ? tabBarHeight + Theme.spacing.lg
      : insets.bottom + 100;

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  const getTrimesterText = (tri: number) => {
    if (tri === 1) {
      return '1st Trimester (Weeks 1-13)';
    }
    if (tri === 2) {
      return '2nd Trimester (Weeks 14-27)';
    }
    return '3rd Trimester (Weeks 28-42+)';
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
        translucent
      />

      {/* Header with avatar */}
      <View
        style={[styles.header, { paddingTop: insets.top + Theme.spacing.md }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Heading style={styles.title}>My Settings</Heading>
            <BodyText style={styles.subtitle}>
              Account and pregnancy information
            </BodyText>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Account card */}
        <Card style={styles.card} shadow="light">
          <Subheading style={styles.cardTitle}>Account Settings</Subheading>

          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: Theme.colors.surfaceTeal }]}>
              <Text style={styles.rowIconEmoji}>👤</Text>
            </View>
            <View style={styles.rowContent}>
              <Caption style={styles.rowLabel}>Name</Caption>
              <BodyText style={styles.rowValue}>{user?.name}</BodyText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: Theme.colors.surfaceBlue }]}>
              <Text style={styles.rowIconEmoji}>✉️</Text>
            </View>
            <View style={styles.rowContent}>
              <Caption style={styles.rowLabel}>Email</Caption>
              <BodyText style={styles.rowValue}>{user?.email}</BodyText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: Theme.colors.surfaceAmber }]}>
              <Text style={styles.rowIconEmoji}>🎂</Text>
            </View>
            <View style={styles.rowContent}>
              <Caption style={styles.rowLabel}>Age</Caption>
              <BodyText style={styles.rowValue}>{user?.age} years old</BodyText>
            </View>
          </View>
        </Card>

        {/* Pregnancy profile card */}
        {profile ? (
          <Card style={styles.card} shadow="light">
            <View style={styles.profileHeader}>
              <Subheading style={styles.cardTitle}>
                Pregnancy Profile
              </Subheading>
              <Button
                title="Edit"
                variant="secondary"
                size="small"
                onPress={() =>
                  navigation.navigate('PregnancyProfile', { isEdit: true })
                }
                style={styles.editBtn}
              />
            </View>

            <View style={styles.profileGrid}>
              <View style={styles.profileGridItem}>
                <View style={[styles.profileStatCircle, { backgroundColor: Theme.colors.surfaceTeal }]}>
                  <Text style={[styles.profileStatValue, { color: Theme.colors.primary }]}>
                    {profile.pregnancyWeek}
                  </Text>
                </View>
                <Caption style={styles.profileStatLabel}>Week</Caption>
              </View>

              <View style={styles.profileGridItem}>
                <View style={[styles.profileStatCircle, { backgroundColor: Theme.colors.surfacePink }]}>
                  <Text style={[styles.profileStatValue, { color: Theme.colors.accent }]}>
                    {profile.trimester}
                  </Text>
                </View>
                <Caption style={styles.profileStatLabel}>Trimester</Caption>
              </View>

              <View style={styles.profileGridItem}>
                <View style={[styles.profileStatCircle, { backgroundColor: Theme.colors.surfaceBlue }]}>
                  <Text style={[styles.profileStatValue, { color: Theme.colors.info }]}>
                    {profile.weight}
                  </Text>
                </View>
                <Caption style={styles.profileStatLabel}>Weight (kg)</Caption>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Caption style={styles.infoLabel}>Expected Delivery</Caption>
              <BodyText style={styles.infoValue}>
                {new Date(profile.expectedDeliveryDate).toLocaleDateString(
                  undefined,
                  {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }
                )}
              </BodyText>
            </View>

            <View style={styles.infoRow}>
              <Caption style={styles.infoLabel}>Blood Group</Caption>
              <BodyText style={styles.infoValue}>{profile.bloodGroup}</BodyText>
            </View>
          </Card>
        ) : (
          <Card style={styles.card} shadow="light">
            <Subheading style={styles.cardTitle}>Pregnancy Profile</Subheading>
            <BodyText style={styles.emptyText}>
              No profile configured yet.
            </BodyText>
            <Button
              title="Set Up Profile"
              onPress={() =>
                navigation.navigate('PregnancyProfile', { isEdit: false })
              }
              style={styles.setupBtn}
            />
          </Card>
        )}

        <Button
          title="Sign Out"
          variant="danger"
          onPress={handleLogout}
          style={styles.logoutBtn}
        />

        <Caption style={styles.version}>
          Maternalink Guidance System v1.0.0
        </Caption>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background },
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
  title: { color: Theme.colors.text },
  subtitle: { color: Theme.colors.textSecondary, marginTop: Theme.spacing.xs },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: Theme.typography.sizes.lg,
    fontWeight: Theme.typography.weights.bold,
  },
  scroll: { padding: Theme.spacing.lg },
  card: {
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.md,
  },
  cardTitle: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.bold,
    marginBottom: Theme.spacing.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },

  // Account settings rows
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Theme.spacing.sm,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: Theme.borders.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  rowIconEmoji: { fontSize: 18 },
  rowContent: { flex: 1 },
  rowLabel: {
    color: Theme.colors.textMuted,
    fontSize: Theme.typography.sizes.xs,
  },
  rowValue: {
    color: Theme.colors.text,
    marginTop: 2,
    fontWeight: Theme.typography.weights.medium,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.divider,
    marginVertical: Theme.spacing.sm,
  },

  // Pregnancy profile grid
  profileGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Theme.spacing.lg,
  },
  profileGridItem: {
    alignItems: 'center',
  },
  profileStatCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.sm,
  },
  profileStatValue: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: Theme.typography.weights.bold,
  },
  profileStatLabel: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weights.medium,
  },

  // Info rows
  infoRow: {
    paddingVertical: Theme.spacing.sm,
  },
  infoLabel: {
    color: Theme.colors.textMuted,
    fontSize: Theme.typography.sizes.xs,
    marginBottom: 2,
  },
  infoValue: {
    color: Theme.colors.text,
    fontWeight: Theme.typography.weights.medium,
  },

  editBtn: { paddingVertical: 4, minHeight: 30 },
  setupBtn: { marginTop: Theme.spacing.md },
  emptyText: {
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.md,
  },
  logoutBtn: { marginTop: Theme.spacing.md },
  version: {
    textAlign: 'center',
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.xxl,
  },
});

export default ProfileScreen;
