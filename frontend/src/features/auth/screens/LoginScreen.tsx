import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Theme from '../../../core/theme/theme';
import {
  Heading,
  BodyText,
  Caption,
} from '../../../core/components/Typography';
import { Button } from '../../../core/components/Button';
import { Card } from '../../../core/components/Card';
import { useAuth } from '../../../core/context/AuthContext';

const { width } = Dimensions.get('window');

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err: any) {
      Alert.alert(
        'Login Failed',
        err.response?.data?.error ||
          'Unable to sign in. Check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Decorative background shapes */}
      <View style={styles.bgShapeTop} />
      <View style={styles.bgShapeBottom} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + Theme.spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand header */}
        <View style={styles.brandSection}>
          <View style={styles.logoCircle}>
            <BodyText style={styles.logoEmoji}>🤰</BodyText>
          </View>
          <Heading style={styles.title}>Welcome to MaternaLink</Heading>
          <BodyText style={styles.subtitle}>
            Your maternal health companion — sign in to access monitoring, health
            tracking, and care resources.
          </BodyText>
        </View>

        <Card style={styles.formCard} shadow="medium">
          <Caption style={styles.label}>Email</Caption>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={Theme.colors.textMuted}
          />

          <Caption style={styles.label}>Password</Caption>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor={Theme.colors.textMuted}
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            size="large"
            style={styles.submitBtn}
          />
        </Card>

        <Button
          title="Create New Account"
          variant="outline"
          onPress={() => navigation.navigate('Register')}
          style={styles.registerBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  bgShapeTop: {
    position: 'absolute',
    top: -width * 0.3,
    right: -width * 0.2,
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    backgroundColor: Theme.colors.primaryLight,
    opacity: 0.6,
  },
  bgShapeBottom: {
    position: 'absolute',
    bottom: -width * 0.15,
    left: -width * 0.15,
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: Theme.colors.surfaceTeal,
    opacity: 0.4,
  },
  scroll: { padding: Theme.spacing.xl },
  brandSection: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xxl,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.lg,
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  logoEmoji: { fontSize: 32 },
  title: {
    color: Theme.colors.text,
    textAlign: 'center',
    marginBottom: Theme.spacing.sm,
  },
  subtitle: {
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Theme.spacing.md,
  },
  formCard: {
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.lg,
    borderRadius: Theme.borders.radius.xl,
  },
  label: {
    marginBottom: 6,
    marginTop: Theme.spacing.md,
    fontWeight: Theme.typography.weights.medium,
    color: Theme.colors.textSecondary,
  },
  input: {
    backgroundColor: Theme.colors.background,
    borderWidth: 1.5,
    borderColor: Theme.colors.divider,
    borderRadius: Theme.borders.radius.sm,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    color: Theme.colors.text,
    fontSize: Theme.typography.sizes.base,
  },
  submitBtn: { marginTop: Theme.spacing.xl },
  registerBtn: { marginTop: Theme.spacing.sm },
});

export default LoginScreen;
