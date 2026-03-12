import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { storageService, Order, OrderStatus } from '../../storage/storageService';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Screen } from '../../components/Screen';
import { useNotification } from '../../context/NotificationContext';

const { width } = Dimensions.get('window');

export const OrderStatusScreen = ({ route, navigation }: any) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { showNotification } = useNotification();

  const loadOrder = async () => {
    const orders = await storageService.getOrders();
    const found = orders.find(o => o.id === orderId);
    if (found) setOrder(found);
  };

  useEffect(() => {
    loadOrder();
    Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
    }).start();
    const interval = setInterval(loadOrder, 3000); 
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (newStatus: OrderStatus) => {
    await storageService.updateOrderStatus(orderId, newStatus);
    
    if (newStatus === 'served') {
        showNotification({
            title: 'Order Served',
            message: `Table ${order?.tableNumber} has been successfully served.`,
            type: 'success',
            onPress: () => navigation.navigate('Tables')
        });
    } else if (newStatus === 'completed') {
        showNotification({
            title: 'Billing Initiated',
            message: `Invoice for Table ${order?.tableNumber} is ready for review.`,
            type: 'billing',
            onPress: () => navigation.navigate('AccountsStack', { screen: 'Billing' })
        });

        // Simulate Accountant Receiving notification
        setTimeout(() => {
            showNotification({
                title: 'New Bill Request',
                message: `Accounts! New bill generated for Table ${order?.tableNumber}.`,
                type: 'billing',
                duration: 5000,
                onPress: () => navigation.navigate('AccountsStack', { screen: 'Billing' })
            });
        }, 1500);
    }

    loadOrder();
  };

  if (!order) return null;

  const canServe = order.status === 'ready';
  const canSendToBilling = order.status === 'served';

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Tables')} style={styles.backBtn}>
          <Icon name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Order Status</Text>
            <View style={styles.onlineBadge}>
                <View style={[styles.onlineDot, { backgroundColor: Colors.accent }]} />
                <Text style={styles.onlineText}>Live Tracking</Text>
            </View>
        </View>
        <Badge label={order.status} status={order.status} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.trackingCard, { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }]}>
            <View style={styles.orderHead}>
                <View style={styles.tableBox}>
                    <Text style={styles.tableNumber}>{order.tableNumber}</Text>
                    <Text style={styles.tableLabel}>TABLE</Text>
                </View>
                <View>
                    <Text style={styles.orderId}>ID: #{order.id}</Text>
                    <Text style={styles.timeText}>Placed at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
            </View>

            <View style={styles.stepperContainer}>
                <StepItem label="Order Placed" active={true} completed={['preparing', 'ready', 'served', 'completed', 'billed'].includes(order.status)} isFirst />
                <StepItem label="Kitchen Cooking" active={['preparing', 'ready', 'served', 'completed', 'billed'].includes(order.status)} completed={['ready', 'served', 'completed', 'billed'].includes(order.status)} />
                <StepItem label="Ready to Serve" active={['ready', 'served', 'completed', 'billed'].includes(order.status)} completed={['served', 'completed', 'billed'].includes(order.status)} />
                <StepItem label="Served" active={['served', 'completed', 'billed'].includes(order.status)} completed={['completed', 'billed'].includes(order.status)} isLast />
            </View>
        </Animated.View>

        <Animated.View style={[styles.itemsCard, { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {order.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
               <View style={styles.itemIconBox}>
                    <Text style={styles.itemQty}>{item.quantity}</Text>
               </View>
               <View style={styles.itemInfo}>
                   <Text style={styles.itemName}>{item.name}</Text>
                   <Text style={styles.itemPricePer}>₹{item.price} each</Text>
               </View>
               <Text style={styles.itemTotal}>₹{item.price * item.quantity}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Total Value</Text>
            <Text style={styles.totalValue}>₹{order.total.toFixed(2)}</Text>
          </View>
        </Animated.View>

        <View style={styles.actions}>
          {canServe && (
            <Button 
              title="Click to Mark Served" 
              variant="accent" 
              onPress={() => handleUpdateStatus('served')} 
              icon={<Icon name="silverware-fork-knife" size={24} color={Colors.white} />}
            />
          )}
          {canSendToBilling && (
            <Button 
              title="Finish & Generate Bill" 
              variant="primary" 
              onPress={() => handleUpdateStatus('completed')} 
              icon={<Icon name="cash-register" size={24} color={Colors.white} />}
            />
          )}
          {['placed', 'preparing'].includes(order.status) && (
              <View style={styles.waitBox}>
                  <Icon name="check-all" size={20} color={Colors.accent} />
                  <Text style={styles.waitText}>Our Chefs are working on your delicious meal!</Text>
              </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
};

const StepItem = ({ label, active, completed, isFirst, isLast }: any) => (
  <View style={styles.stepItem}>
    <View style={styles.indicatorContainer}>
      {!isFirst && <View style={[styles.connector, active && { backgroundColor: Colors.primary }]} />}
      <View style={[styles.dot, active && styles.activeDot, completed && styles.completedDot]}>
          {completed && <Icon name="check" size={14} color={Colors.white} />}
      </View>
    </View>
    <Text style={[styles.stepLabel, active && styles.activeStepLabel]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: 20,
    backgroundColor: Colors.white,
    ...Shadows.light,
  },
  backBtn: {
    padding: 8,
    backgroundColor: Colors.background,
    borderRadius: 14,
  },
  headerTitleContainer: {
      alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  onlineBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
  },
  onlineDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 6,
  },
  onlineText: {
      fontSize: 10,
      color: Colors.textLight,
      fontWeight: 'bold',
      textTransform: 'uppercase',
  },
  content: {
    padding: Spacing.xl,
  },
  trackingCard: {
    backgroundColor: Colors.white,
    borderRadius: 32,
    padding: 24,
    marginBottom: 20,
    ...Shadows.medium,
  },
  orderHead: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 32,
  },
  tableBox: {
      width: 56,
      height: 56,
      backgroundColor: Colors.primary,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
      ...Shadows.light,
  },
  tableNumber: {
      fontSize: 24,
      fontWeight: 'bold',
      color: Colors.white,
  },
  tableLabel: {
      fontSize: 8,
      fontWeight: 'bold',
      color: 'rgba(255,255,255,0.7)',
      marginTop: -4,
  },
  orderId: {
      fontSize: 18,
      fontWeight: '900',
      color: Colors.text,
  },
  timeText: {
      fontSize: 12,
      color: Colors.textLight,
      marginTop: 2,
  },
  stepperContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
  },
  stepItem: {
      alignItems: 'center',
      flex: 1,
  },
  indicatorContainer: {
      height: 24,
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
  },
  connector: {
      position: 'absolute',
      left: -width / 8,
      right: width / 8,
      height: 2,
      backgroundColor: Colors.background,
      top: 11,
      zIndex: 1,
  },
  dot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: Colors.border,
      zIndex: 2,
  },
  activeDot: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 3,
      borderColor: Colors.secondary,
      backgroundColor: Colors.primary,
  },
  completedDot: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: Colors.accent,
      justifyContent: 'center',
      alignItems: 'center',
  },
  stepLabel: {
      fontSize: 8,
      fontWeight: 'bold',
      color: Colors.textLight,
      textAlign: 'center',
  },
  activeStepLabel: {
      color: Colors.primary,
  },
  itemsCard: {
    backgroundColor: Colors.white,
    borderRadius: 32,
    padding: 24,
    marginBottom: 30,
    ...Shadows.light,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.text,
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemIconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: Colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
  },
  itemQty: {
      fontSize: 14,
      fontWeight: '900',
      color: Colors.primary,
  },
  itemInfo: {
      flex: 1,
  },
  itemName: {
      fontSize: 15,
      fontWeight: 'bold',
      color: Colors.text,
  },
  itemPricePer: {
      fontSize: 11,
      color: Colors.textLight,
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.background,
    marginVertical: 16,
  },
  totalBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
  },
  totalLabel: {
      fontSize: 16,
      fontWeight: 'bold',
      color: Colors.textLight,
  },
  totalValue: {
      fontSize: 24,
      fontWeight: '900',
      color: Colors.primary,
  },
  actions: {
    paddingBottom: 40,
  },
  waitBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.accent + '10',
      padding: 16,
      borderRadius: 16,
  },
  waitText: {
      fontSize: 12,
      fontWeight: 'bold',
      color: Colors.accent,
      marginLeft: 8,
      flexShrink: 1,
  }
});
