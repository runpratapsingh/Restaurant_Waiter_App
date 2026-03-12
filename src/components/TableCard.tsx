import React, { useRef, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, View, Animated } from 'react-native';
import { Colors, Spacing, Shadows } from '../theme/colors';
import { Badge } from './Badge';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface TableCardProps {
  number: number;
  status: 'available' | 'occupied';
  onPress: () => void;
  index?: number;
}

export const TableCard: React.FC<TableCardProps> = ({ number, status, onPress, index = 0 }) => {
  const isOccupied = status === 'occupied';
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      delay: index * 50,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View 
      style={[
        styles.cardContainer, 
        {
          opacity: anim,
          transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }]
        }
      ]}
    >
      <TouchableOpacity 
        style={styles.touchable} 
        onPress={onPress}
        activeOpacity={0.9}
      >
        <View style={styles.header}>
            <View style={[styles.statusIndicator, { backgroundColor: isOccupied ? Colors.pending : Colors.ready }]} />
            <Badge label={status} status={status} />
        </View>

        <View style={styles.content}>
            <View style={[styles.iconBox, { backgroundColor: (isOccupied ? Colors.pending : Colors.ready) + '10' }]}>
                <Icon 
                    name="table-furniture" 
                    size={32} 
                    color={isOccupied ? Colors.pending : Colors.ready} 
                />
            </View>
            <Text style={styles.number}>Table {number}</Text>
        </View>

        <View style={styles.footer}>
            <Text style={styles.footerText}>{isOccupied ? 'View Order' : 'Capture Order'}</Text>
            <Icon name="chevron-right" size={16} color={Colors.textLight} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    width: '46%',
    margin: '2%',
    ...Shadows.medium,
    overflow: 'hidden',
  },
  touchable: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
  },
  content: {
    alignItems: 'center',
    marginVertical: 12,
  },
  iconBox: {
      width: 64,
      height: 64,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
  },
  number: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
      opacity: 0.6,
  },
  footerText: {
      fontSize: 12,
      fontWeight: 'bold',
      color: Colors.textLight,
      marginRight: 4,
  }
});
