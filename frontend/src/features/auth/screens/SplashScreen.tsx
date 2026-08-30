import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Theme from '../../../core/theme/theme';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onAnimationComplete,
}) => {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Run introductory animation sequence
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(textFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Gentle pulsing glow on icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Hold the splash screen for 2.8 seconds total, then call transition callback
    const timer = setTimeout(() => {
      onAnimationComplete();
    }, 2800);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, textFadeAnim, shimmerAnim, onAnimationComplete]);

  const glowOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 0.35],
  });

  return (
    <View style={styles.container}>
      {/* Background decorative circles */}
      <Animated.View style={[styles.bgCircleTop, { opacity: fadeAnim }]} />
      <Animated.View style={[styles.bgCircleBottom, { opacity: fadeAnim }]} />

      <Animated.View
        style={[
          styles.logoContainer,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        {/* Pulsing glow ring */}
        <Animated.View
          style={[styles.glowRing, { opacity: glowOpacity }]}
        />
        <View style={styles.iconCircle}>
          <Text style={styles.emojiIcon}>🤰</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.brandContainer, { opacity: textFadeAnim }]}>
        <Text style={styles.brandName}>MaternaLink</Text>
        <Text style={styles.tagline}>Smart Pregnancy Guidance & Care</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.loaderContainer,
          { opacity: textFadeAnim, bottom: Math.max(80, insets.bottom + 40) },
        ]}
      >
        <ActivityIndicator size="small" color={Theme.colors.primary} />
      </Animated.View>
    </View>
  );
};

const CIRCLE_SIZE = width * 0.35;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgCircleTop: {
    position: 'absolute',
    top: -width * 0.25,
    right: -width * 0.15,
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    backgroundColor: Theme.colors.primaryLight,
  },
  bgCircleBottom: {
    position: 'absolute',
    bottom: -width * 0.2,
    left: -width * 0.2,
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: Theme.colors.surfaceTeal,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.xl,
  },
  glowRing: {
    position: 'absolute',
    width: CIRCLE_SIZE + 30,
    height: CIRCLE_SIZE + 30,
    borderRadius: (CIRCLE_SIZE + 30) / 2,
    backgroundColor: Theme.colors.primary,
  },
  iconCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: Theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  emojiIcon: {
    fontSize: 56,
  },
  brandContainer: {
    alignItems: 'center',
    marginTop: Theme.spacing.lg,
  },
  brandName: {
    fontSize: Theme.typography.sizes.xxl,
    fontWeight: Theme.typography.weights.bold,
    color: Theme.colors.primaryDark,
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.sm,
    letterSpacing: 0.3,
  },
  loaderContainer: {
    position: 'absolute',
  },
});

export default SplashScreen;
