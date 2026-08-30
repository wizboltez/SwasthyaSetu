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

export const RegisterScreen: React.FC<{ navigation: any }> = ({
  navigation,
}) => {
  const { register } = useAuth();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const ageNum = parseInt(age, 10);
    if (!name.trim() || !email.trim() || password.length < 6 || isNaN(ageNum)) {
      Alert.alert(
        'Invalid Form',
        'Please fill in all required fields. Age must be a number, and password must be at least 6 characters.'
      );
      return;
    }

    if (ageNum < 15 || ageNum > 60) {
      Alert.alert('Invalid Age', 'Age must be between 15 and 60 years.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        age: ageNum,
      });
    } catch (err: any) {
      Alert.alert(
        'Registration Failed',
        err.response?.data?.error || 'Unable to create account.'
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
      {/* Decorative background */}
      <View style={styles.bgShapeTop} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + Theme.spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Heading style={styles.title}>Create Account</Heading>
        <BodyText style={styles.subtitle}>
          Sign up to access maternal care and personalized guidance.
        </BodyText>

        <Card style={styles.formCard} shadow="medium">
          <Caption style={styles.label}>Full Name *</Caption>
          <TextInput
            value={name}
            onChangeText={setName}
            style={styles.input}
            placeholder="e.g. Jane Doe"
            placeholderTextColor={Theme.colors.textMuted}
          />

          <Caption style={styles.label}>Email *</Caption>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            placeholder="jane@example.com"
            placeholderTextColor={Theme.colors.textMuted}
          />

          <Caption style={styles.label}>Password (min 6 characters) *</Caption>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={Theme.colors.textMuted}
          />

          <Caption style={styles.label}>Age *</Caption>
          <TextInput
            value={age}
            onChangeText={setAge}
            keyboardType="number-pad"
            style={styles.input}
            placeholder="e.g. 28"
            placeholderTextColor={Theme.colors.textMuted}
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            size="large"
            style={styles.submitBtn}
          />
        </Card>

        <Button
          title="Back to Sign In"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  bgShapeTop: {
    position: 'absolute',
    top: -width * 0.25,
    left: -width * 0.15,
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: Theme.colors.primaryLight,
    opacity: 0.5,
  },
  scroll: { padding: Theme.spacing.xl },
  title: {
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
  },
  subtitle: {
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xl,
    lineHeight: 22,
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
});

export default RegisterScreen;
