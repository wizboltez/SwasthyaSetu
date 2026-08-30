import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity, StyleProp } from 'react-native';
import Theme from '../theme/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  shadow?: 'none' | 'light' | 'medium' | 'heavy';
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  shadow = 'light',
  onPress,
}) => {
  const shadowStyle = shadow === 'none' ? {} : Theme.shadows[shadow];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[styles.card, shadowStyle, style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[styles.card, shadowStyle, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borders.radius.lg,
    padding: Theme.spacing.lg,
    marginVertical: Theme.spacing.sm,
    borderWidth: 0,
  },
});
