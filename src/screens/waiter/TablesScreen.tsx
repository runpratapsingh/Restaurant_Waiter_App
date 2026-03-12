import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { TableCard } from '../../components/TableCard';
import { TABLES } from '../../data/menuData';
import { storageService, Order } from '../../storage/storageService';
import { useIsFocused } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const TablesScreen = ({ navigation }: any) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const loadData = async () => {
    const allOrders = await storageService.getOrders();
    setOrders(allOrders.filter(o => o.status !== 'billed'));
  };

  useEffect(() => {
    if (isFocused) {
      loadData();
      Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
      }).start();
    }
  }, [isFocused]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getTableStatus = (tableNumber: number) => {
    return orders.some(o => o.tableNumber === tableNumber) ? 'occupied' : 'available';
  };

  const handleTablePress = (tableNumber: number) => {
    const existingOrder = orders.find(o => o.tableNumber === tableNumber);
    if (existingOrder) {
      navigation.navigate('OrderStatus', { orderId: existingOrder.id });
    } else {
      navigation.navigate('Menu', { tableNumber });
    }
  };

  return (
    <Screen backgroundColor={Colors.background} barStyle="dark-content">
      <View style={styles.header}>
        <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.navigate('RoleSelect')} style={styles.backBtn}>
                <Icon name="chevron-left" size={28} color={Colors.text} />
            </TouchableOpacity>
            <View style={styles.userBadge}>
                <Icon name="account-circle" size={24} color={Colors.primary} />
                <Text style={styles.userText}>Arun Singh</Text>
            </View>
        </View>
        <Text style={styles.welcomeText}>Order Tracking</Text>
        <Text style={styles.headerTitle}>Tables Layout</Text>
      </View>
      
      <Animated.FlatList
        style={{ flex: 1, opacity: fadeAnim }}
        data={TABLES}
        numColumns={2}
        renderItem={({ item, index }) => (
          <TableCard
            number={item.number}
            status={getTableStatus(item.number)}
            onPress={() => handleTablePress(item.number)}
            index={index}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 10,
    paddingBottom: 24,
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    ...Shadows.medium,
  },
  topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 24,
  },
  backBtn: {
      padding: 8,
      backgroundColor: Colors.background,
      borderRadius: 14,
  },
  userBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
  },
  userText: {
      marginLeft: 8,
      fontWeight: 'bold',
      color: Colors.text,
      fontSize: 12,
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
  listContent: {
    padding: Spacing.lg,
    paddingTop: 24,
  },
});
