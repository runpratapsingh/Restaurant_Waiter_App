import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Animated } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { storageService, Order } from '../../storage/storageService';
import { useIsFocused } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const BillingScreen = ({ navigation }: any) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const loadOrders = async () => {
    const allOrders = await storageService.getOrders();
    // Accounts module only sees 'completed' and 'billed'
    setOrders(allOrders.filter(o => o.status === 'completed' || o.status === 'billed'));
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

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.header}>
        <View style={styles.topRow}>
            <TouchableOpacity onPress={() => navigation.navigate('RoleSelect')} style={styles.backBtn}>
                <Icon name="chevron-left" size={28} color={Colors.text} />
            </TouchableOpacity>
            <View style={styles.accountBadge}>
                <Icon name="cash-multiple" size={18} color={Colors.primary} />
                <Text style={styles.accountText}>Billing Portal</Text>
            </View>
        </View>
        <Text style={styles.welcomeText}>Financial Hub</Text>
        <Text style={styles.headerTitle}>Unpaid Invoices</Text>
      </View>

      <Animated.FlatList
        style={{ flex: 1, opacity: fadeAnim }}
        data={orders}
        renderItem={({ item, index }) => (
          <TouchableOpacity 
            style={styles.billingCard} 
            onPress={() => navigation.navigate('Invoice', { orderId: item.id })}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
                <View style={styles.idBox}>
                    <Text style={styles.idText}>#{item.id}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: item.status === 'billed' ? Colors.success + '15' : Colors.error + '15' }]}>
                    <Text style={[styles.statusText, { color: item.status === 'billed' ? Colors.success : Colors.error }]}>
                        {item.status === 'billed' ? 'PAID' : 'PENDING'}
                    </Text>
                </View>
            </View>

            <View style={styles.cardBody}>
                <View style={styles.tableInfo}>
                    <Icon name="table-chair" size={20} color={Colors.textLight} />
                    <Text style={styles.tableText}>Table {item.tableNumber}</Text>
                </View>
                <View style={styles.priceContainer}>
                    <Text style={styles.currency}>₹</Text>
                    <Text style={styles.price}>{item.total.toFixed(2)}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <Text style={styles.itemsCount}>{item.items.length} items ordered</Text>
                <Icon name="arrow-right" size={20} color={Colors.primary} />
            </View>
          </TouchableOpacity>
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="credit-card-off-outline" size={80} color={Colors.border} />
            <Text style={styles.emptyTitle}>Clear! No pending bills.</Text>
            <Text style={styles.emptySub}>Awaiting orders from the floor.</Text>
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
  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  accountText: {
    marginLeft: 6,
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.primary,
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
  billingCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    ...Shadows.medium,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
  },
  idBox: {
      backgroundColor: Colors.background,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
  },
  idText: {
      fontSize: 12,
      fontWeight: 'bold',
      color: Colors.textLight,
  },
  statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
  },
  statusText: {
      fontSize: 10,
      fontWeight: '900',
  },
  cardBody: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
  },
  tableInfo: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  tableText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: Colors.text,
      marginLeft: 8,
  },
  priceContainer: {
      flexDirection: 'row',
      alignItems: 'baseline',
  },
  currency: {
      fontSize: 16,
      fontWeight: 'bold',
      color: Colors.primary,
      marginRight: 2,
  },
  price: {
      fontSize: 28,
      fontWeight: '900',
      color: Colors.primary,
  },
  cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: Colors.background,
      paddingTop: 12,
  },
  itemsCount: {
      fontSize: 12,
      color: Colors.textLight,
      fontWeight: '500',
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
