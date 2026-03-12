import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Animated, Image } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { MenuItemCard } from '../../components/MenuItemCard';
import { MENU_DATA, MenuItem } from '../../data/menuData';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Screen } from '../../components/Screen';

export const MenuScreen = ({ route, navigation }: any) => {
  const { tableNumber } = route.params;
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [selectedCategory, setSelectedCategory] = useState('All');
  const fabAnim = React.useRef(new Animated.Value(0)).current;

  const categories = ['All', ...new Set(MENU_DATA.map(item => item.category))];

  const addToCart = (item: MenuItem) => {
    if (Object.keys(cart).length === 0) {
        Animated.spring(fabAnim, {
            toValue: 1,
            useNativeDriver: true,
            friction: 6,
        }).start();
    }
    setCart(prev => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
  };

  const filteredMenu = selectedCategory === 'All' 
    ? MENU_DATA 
    : MENU_DATA.filter(item => item.category === selectedCategory);

  const cartCount = Object.values(cart).reduce((sum, q) => sum + q, 0);

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.header}>
        <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Icon name="chevron-left" size={28} color={Colors.text} />
            </TouchableOpacity>
            <View style={styles.tableBadge}>
                <Text style={styles.tableLabel}>Table</Text>
                <Text style={styles.tableValue}>{tableNumber}</Text>
            </View>
        </View>
        <Text style={styles.welcomeText}>Delicious Food</Text>
        <Text style={styles.headerTitle}>Browse Menu</Text>
      </View>

      <View style={styles.categories}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[
                styles.categoryChip, 
                selectedCategory === item && styles.selectedCategoryChip
              ]}
              onPress={() => setSelectedCategory(item)}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === item && styles.selectedCategoryText
              ]}>{item}</Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item}
          contentContainerStyle={styles.categoriesContent}
        />
      </View>

      <FlatList
        data={filteredMenu}
        renderItem={({ item, index }) => (
          <MenuItemCard 
            item={item} 
            onAdd={addToCart} 
            quantity={cart[item.id] || 0}
            index={index}
          />
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {cartCount > 0 && (
        <Animated.View style={[styles.fabContainer, { opacity: fabAnim, transform: [{ translateY: fabAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] }) }] }]}>
          <TouchableOpacity 
            style={styles.fab} 
            onPress={() => navigation.navigate('Cart', { cart, tableNumber })}
            activeOpacity={0.9}
          >
            <View style={styles.fabContent}>
                <View style={styles.fabLeft}>
                    <View style={styles.fabBadge}>
                        <Text style={styles.fabBadgeText}>{cartCount}</Text>
                    </View>
                    <Text style={styles.fabText}>View Cart Summary</Text>
                </View>
                <Icon name="arrow-right" size={24} color={Colors.white} />
            </View>
          </TouchableOpacity>
        </Animated.View>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 10,
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    paddingBottom: 24,
    ...Shadows.medium,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backBtn: {
    padding: 8,
    backgroundColor: Colors.background,
    borderRadius: 14,
  },
  tableBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadows.light,
  },
  tableLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 6,
  },
  tableValue: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '900',
  },
  welcomeText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  categories: {
    marginVertical: 20,
  },
  categoriesContent: {
      paddingHorizontal: Spacing.xl,
  },
  categoryChip: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: Colors.white,
    marginRight: 12,
    ...Shadows.light,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  selectedCategoryChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    ...Shadows.medium,
  },
  categoryText: {
    color: Colors.textLight,
    fontWeight: '800',
    fontSize: 14,
  },
  selectedCategoryText: {
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 120,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  },
  fab: {
    backgroundColor: Colors.primary,
    padding: 20,
    borderRadius: 28,
    ...Shadows.strong,
  },
  fabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fabLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fabText: {
    color: Colors.white,
    fontWeight: '900',
    fontSize: 18,
    marginLeft: 12,
  },
  fabBadge: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    minWidth: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabBadgeText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '900',
  }
});
