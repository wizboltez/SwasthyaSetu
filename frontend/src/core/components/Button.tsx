import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  TextStyle,
  ViewStyle,
  ActivityIndicator,
} from 'react-native';
import Theme from '../theme/theme';
import { BodyText } from './Typography';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
}) => {
  const getStyles = () => {
    let btnStyle: ViewStyle = {};
    let textStyle: TextStyle = {};

    // Variant mapping
    switch (variant) {
      case 'secondary':
        btnStyle = { backgroundColor: Theme.colors.primaryLight };
        textStyle = {
          color: Theme.colors.primary,
          fontWeight: Theme.typography.weights.semibold,
        };
        break;
      case 'outline':
        btnStyle = {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: Theme.colors.primary,
        };
        textStyle = {
          color: Theme.colors.primary,
          fontWeight: Theme.typography.weights.semibold,
        };
        break;
      case 'danger':
        btnStyle = { backgroundColor: Theme.colors.danger };
        textStyle = {
          color: Theme.colors.textOnPrimary,
          fontWeight: Theme.typography.weights.semibold,
        };
        break;
      case 'primary':
      default:
        btnStyle = { backgroundColor: Theme.colors.primary };
        textStyle = {
          color: Theme.colors.textOnPrimary,
          fontWeight: Theme.typography.weights.bold,
          letterSpacing: 0.3,
        };
        break;
    }

    // Size mapping
    switch (size) {
      case 'small':
        btnStyle.paddingVertical = Theme.spacing.sm;
        btnStyle.paddingHorizontal = Theme.spacing.lg;
        textStyle.fontSize = Theme.typography.sizes.sm;
        break;
      case 'large':
        btnStyle.paddingVertical = 16;
        btnStyle.paddingHorizontal = Theme.spacing.xxl;
        textStyle.fontSize = Theme.typography.sizes.md;
        break;
      case 'medium':
      default:
        btnStyle.paddingVertical = Theme.spacing.md + 2;
        btnStyle.paddingHorizontal = Theme.spacing.xl;
        textStyle.fontSize = Theme.typography.sizes.base;
        break;
    }

    if (disabled || loading) {
      btnStyle.opacity = 0.5;
    }

    return { button: btnStyle, text: textStyle };
  };

  const currentStyles = getStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.baseButton, currentStyles.button, style]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === 'primary' || variant === 'danger'
              ? '#FFFFFF'
              : Theme.colors.primary
          }
        />
      ) : (
        <BodyText style={currentStyles.text}>{title}</BodyText>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseButton: {
    borderRadius: Theme.borders.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
});
