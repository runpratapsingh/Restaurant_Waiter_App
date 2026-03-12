import React from 'react';
import { View, StyleSheet, StatusBar, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../theme/colors';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  backgroundColor?: string;
  statusBarColor?: string;
  barStyle?: 'dark-content' | 'light-content';
  withPadding?: boolean;
}

/**
 * A reusable Screen wrapper that handles Safe Areas and Status Bar consistently.
 * Fixes the overlap issue using proper insets.
 */
export const Screen: React.FC<ScreenProps> = ({
  children,
  style,
  backgroundColor = Colors.background,
  statusBarColor = 'transparent',
  barStyle = 'dark-content',
  withPadding = true,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor, paddingTop: insets.top }]}>
      <StatusBar 
        backgroundColor={statusBarColor} 
        barStyle={barStyle} 
        translucent 
      />
      <View style={[styles.content, withPadding && styles.padded, style]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  padded: {
    // Optional: add default horizontal padding if needed
  },
});
