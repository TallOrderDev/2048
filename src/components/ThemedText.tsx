import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemedTextProps extends TextProps {
  variant?: 'header' | 'body' | 'label' | 'score';
}

export function ThemedText({ variant = 'body', style, ...props }: ThemedTextProps) {
  const { colors } = useTheme();

  return (
    <Text
      style={[styles.base, variantStyles[variant], { color: colors.headerText }, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontWeight: '600',
  },
});

const variantStyles = StyleSheet.create({
  header: { fontSize: 36, fontWeight: '800', letterSpacing: 1 },
  body:   { fontSize: 16, fontWeight: '500' },
  label:  { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  score:  { fontSize: 22, fontWeight: '800' },
});
