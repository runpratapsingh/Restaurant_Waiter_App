import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing } from '../theme/colors';

interface BadgeProps {
  label: string;
  status?: 'placed' | 'preparing' | 'ready' | 'served' | 'completed' | 'billed' | 'available' | 'occupied';
}

export const Badge: React.FC<BadgeProps> = ({ label, status }) => {
  const getBadgeColors = () => {
    switch (status) {
      case 'placed': return { bg: 'rgba(162, 155, 254, 0.15)', text: Colors.secondary };
      case 'preparing': return { bg: 'rgba(253, 203, 110, 0.15)', text: Colors.preparing };
      case 'ready': 
      case 'available': return { bg: 'rgba(0, 184, 148, 0.15)', text: Colors.success };
      case 'served': return { bg: 'rgba(108, 92, 231, 0.15)', text: Colors.primary };
      case 'completed': return { bg: 'rgba(45, 52, 54, 0.1)', text: Colors.text };
      case 'billed': return { bg: 'rgba(178, 190, 195, 0.15)', text: Colors.billed };
      case 'occupied': return { bg: 'rgba(255, 118, 117, 0.15)', text: Colors.error };
      default: return { bg: 'rgba(99, 110, 114, 0.1)', text: Colors.textLight };
    }
  };

  const colors = getBadgeColors();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{label.toUpperCase()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
