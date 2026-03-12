import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, Animated, TouchableOpacity } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { OrderCard } from '../../components/OrderCard';
import { storageService, Order, OrderStatus } from '../../storage/storageService';
import { useIsFocused } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNotification } from '../../context/NotificationContext';

export const KitchenOrdersScreen = ({ navigation }: any) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { showNotification } = useNotification();

  const loadOrders = async () => {
    const allOrders = await storageService.getOrders();
    // Kitchen only sees 'placed' and 'preparing'
    setOrders(allOrders.filter(o => o.status === 'placed' || o.status === 'preparing'));
  };

  useEffect(() => {
    if (isFocused) {
      loadOrders();
      Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
      }).start();
    }
  }, [isFocused]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    await storageService.updateOrderStatus(orderId, newStatus);
    
    const order = orders.find(o => o.id === orderId);
    const tableNumber = order?.tableNumber || '?';

    if (newStatus === 'preparing') {
        showNotification({
            title: 'Action Received',
            message: `You started preparing Table ${tableNumber}'s order.`,
            type: 'info',
            onPress: () => navigation.navigate('KitchenStack')
        });
    } else if (newStatus === 'ready') {
        showNotification({
            title: 'Order Ready!',
            message: `Table ${tableNumber}'s items are ready to be served.`,
            type: 'success',
            onPress: () => navigation.navigate('KitchenStack')
        });

        // Simulate Waiter receiving notification
        setTimeout(() => {
            showNotification({
                title: 'Ready for Pickup',
                message: `Waiter! Order for Table ${tableNumber} is hot and ready.`,
                type: 'order',
                duration: 5000,
                onPress: () => navigation.navigate('WaiterStack', { screen: 'Tables' })
            });
        }, 1500);
    }

    loadOrders();
  };

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.header}>
        <View style={styles.topRow}>
            <TouchableOpacity onPress={() => navigation.navigate('RoleSelect')} style={styles.backBtn}>
                <Icon name="chevron-left" size={28} color={Colors.text} />
            </TouchableOpacity>
            <View style={styles.statusBox}>
                <View style={[styles.statusDot, { backgroundColor: Colors.accent }]} />
                <Text style={styles.statusText}>Kitchen Live</Text>
            </View>
        </View>
        <Text style={styles.welcomeText}>Chef's Dashboard</Text>
        <Text style={styles.headerTitle}>Active Orders</Text>
      </View>

      <Animated.FlatList
        style={{ flex: 1, opacity: fadeAnim }}
        data={orders}
        renderItem={({ item, index }) => (
          <OrderCard 
            order={item} 
            onUpdateStatus={(status) => handleUpdateStatus(item.id, status)} 
            index={index}
          />
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="chef-hat" size={80} color={Colors.border} />
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptySub}>All set! No pending items to cook.</Text>
          </View>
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
    zIndex: 10,
  },
  topRow: {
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
  statusBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.accent + '10',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
  },
  statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 6,
  },
  statusText: {
      fontSize: 10,
      color: Colors.accent,
      fontWeight: 'bold',
      textTransform: 'uppercase',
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
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 16,
  },
  emptySub: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
});
