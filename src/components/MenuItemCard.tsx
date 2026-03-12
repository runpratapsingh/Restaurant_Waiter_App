import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Image } from 'react-native';
import { Colors, Spacing, Shadows } from '../theme/colors';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { MenuItem } from '../data/menuData';

interface MenuItemCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  quantity?: number;
  index?: number;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onAdd, quantity = 0, index = 0 }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 500,
      delay: index * 60,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View 
      style={[
        styles.card,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }]
        }
      ]}
    >
      <View style={styles.imageContainer}>
        {item.image ? (
          <Image source={item.image} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Icon name="food" size={40} color={Colors.border} />
          </View>
        )}
        <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.topInfo}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>₹{item.price}</Text>
        </View>
        
        <View style={styles.actions}>
            <Icon name="information-outline" size={16} color={Colors.textLight} />
            <Text style={styles.infoText}>Freshly prepared</Text>
            <View style={{ flex: 1 }} />
            <TouchableOpacity 
                style={[styles.addButton, quantity > 0 && styles.addedButton]} 
                onPress={() => onAdd(item)}
                activeOpacity={0.8}
            >
                {quantity > 0 ? (
                    <View style={styles.qtyContainer}>
                        <Text style={styles.qtyPrefix}>x</Text>
                        <Text style={styles.qtyText}>{quantity}</Text>
                    </View>
                ) : (
                    <Icon name="plus" size={24} color={Colors.white} />
                )}
            </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 28,
    marginBottom: 20,
    ...Shadows.medium,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  imageContainer: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.background,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(45, 52, 54, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  details: {
    padding: 20,
  },
  topInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    flex: 1,
    marginRight: 10,
  },
  price: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.primary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.background,
  },
  infoText: {
      fontSize: 12,
      color: Colors.textLight,
      marginLeft: 4,
  },
  addButton: {
    backgroundColor: Colors.primary,
    width: 48,
    height: 48,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.light,
  },
  addedButton: {
    backgroundColor: Colors.accent,
  },
  qtyContainer: {
      flexDirection: 'row',
      alignItems: 'baseline',
  },
  qtyPrefix: {
      color: Colors.white,
      fontSize: 10,
      fontWeight: 'bold',
      marginRight: 2,
  },
  qtyText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  }
});
