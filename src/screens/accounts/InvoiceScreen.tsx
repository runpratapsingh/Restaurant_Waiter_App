import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Animated, Image } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { storageService, Order } from '../../storage/storageService';
import { Button } from '../../components/Button';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Screen } from '../../components/Screen';
import { useNotification } from '../../context/NotificationContext';

export const InvoiceScreen = ({ route, navigation }: any) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { showNotification } = useNotification();

  useEffect(() => {
    const loadOrder = async () => {
      const orders = await storageService.getOrders();
      const found = orders.find(o => o.id === orderId);
      if (found) setOrder(found);
    };
    loadOrder();

    Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
    }).start();
  }, []);

  const handleProcessPayment = async () => {
    await storageService.updateOrderStatus(orderId, 'billed');
    
    showNotification({
        title: 'Payment Confirmed',
        message: `Invoice #${order?.id} has been marked as paid.`,
        type: 'success',
        onPress: () => navigation.navigate('Billing')
    });

    // Simulate Waiter Receiving notification
    setTimeout(() => {
        showNotification({
            title: 'Table Cleared',
            message: `Waiter! Table ${order?.tableNumber} payment is done. You can clear the table.`,
            type: 'success',
            duration: 5000,
            onPress: () => navigation.navigate('WaiterStack', { screen: 'Tables' })
        });
    }, 1500);

    Alert.alert("Invoice Generated", "The payment has been marked as completed.", [
      { text: "Back to Portal", onPress: () => navigation.navigate('Billing') }
    ]);
  };

  if (!order) return null;

  const isBilled = order.status === 'billed';
  const subtotal = order.total / 1.18;
  const gst = order.total - subtotal;

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="chevron-left" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Invoice Detail</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View style={[styles.invoicePaper, { opacity: fadeAnim, transform: [{ scale: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }] }]}>
          <View style={styles.invoiceHead}>
            <View style={styles.logoBox}>
                <Image
                  source={require('../../assets/images/Logo.png')}
                  style={{ width: 50, height: 50 }}
                  resizeMode="contain"
                />
            </View>
            <View style={styles.restaurantInfo}>
                <Text style={styles.restaurantName}>ServeFlow POS</Text>
                <Text style={styles.restaurantAddr}>Gourmet District, Suite 101</Text>
                <Text style={styles.taxInfo}>GSTIN: 09AAFCP0000A1Z5</Text>
            </View>
          </View>

          <View style={styles.billDetails}>
            <View style={styles.billRow}>
                <Text style={styles.billLabel}>Invoice No:</Text>
                <Text style={styles.billValue}>#{order.id}</Text>
            </View>
            <View style={styles.billRow}>
                <Text style={styles.billLabel}>Date & Time:</Text>
                <Text style={styles.billValue}>{new Date(order.createdAt).toLocaleString()}</Text>
            </View>
            <View style={styles.billRow}>
                <Text style={styles.billLabel}>Table:</Text>
                <Text style={styles.billValue}>T-{order.tableNumber}</Text>
            </View>
          </View>

          <View style={styles.itemsTable}>
            <View style={styles.tableHeader}>
                <Text style={[styles.columnHeader, { flex: 2 }]}>Item</Text>
                <Text style={[styles.columnHeader, { textAlign: 'center' }]}>Qty</Text>
                <Text style={[styles.columnHeader, { textAlign: 'right' }]}>Amount</Text>
            </View>
            {order.items.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <Text style={[styles.itemName, { flex: 2 }]}>{item.name}</Text>
                <Text style={[styles.itemQty, { textAlign: 'center' }]}>{item.quantity}</Text>
                <Text style={[styles.itemAmount, { textAlign: 'right' }]}>₹{(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.summarySection}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Sub-total</Text>
                <Text style={styles.summaryValue}>₹{subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>GST (18%)</Text>
                <Text style={styles.summaryValue}>₹{gst.toFixed(2)}</Text>
              </View>
              <View style={styles.finalTotalRow}>
                <Text style={styles.finalTotalLabel}>GRAND TOTAL</Text>
                <Text style={styles.finalTotalValue}>₹{order.total.toFixed(2)}</Text>
              </View>
          </View>

          <View style={styles.perforatedLine} />
          <View style={styles.thankYouBox}>
              <Text style={styles.thankYouText}>Thank you for dining with us!</Text>
              <Text style={styles.footerInfo}>This is a computer generated invoice.</Text>
          </View>
        </Animated.View>

        {!isBilled && (
          <Button 
            title="Complete Payment" 
            onPress={handleProcessPayment} 
            variant="primary"
            style={styles.payBtn}
            icon={<Icon name="credit-card-check-outline" size={24} color={Colors.white} />}
          />
        )}
        
        {isBilled && (
            <View style={styles.paidBadge}>
                <Icon name="check-decagram" size={28} color={Colors.success} />
                <Text style={styles.paidText}>PAYMENT COMPLETED</Text>
            </View>
        )}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: 20,
    backgroundColor: Colors.white,
  },
  backBtn: {
    padding: 8,
    backgroundColor: Colors.background,
    borderRadius: 14,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  content: {
    padding: Spacing.xl,
    paddingBottom: 60,
  },
  invoicePaper: {
    backgroundColor: Colors.white,
    padding: 24,
    borderRadius: 8,
    ...Shadows.medium,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#eee',
  },
  invoiceHead: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 30,
      borderBottomWidth: 1,
      borderBottomColor: '#f0f0f0',
      paddingBottom: 20,
  },
  logoBox: {
      width: 60,
      height: 60,
      backgroundColor: Colors.background,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
  },
  restaurantInfo: {
      flex: 1,
  },
  restaurantName: {
      fontSize: 22,
      fontWeight: '900',
      color: Colors.text,
  },
  restaurantAddr: {
      fontSize: 12,
      color: Colors.textLight,
  },
  taxInfo: {
      fontSize: 10,
      color: Colors.textLight,
      marginTop: 2,
      fontWeight: 'bold',
  },
  billDetails: {
      marginBottom: 30,
  },
  billRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
  },
  billLabel: {
      fontSize: 12,
      color: Colors.textLight,
      fontWeight: '600',
  },
  billValue: {
      fontSize: 12,
      color: Colors.text,
      fontWeight: 'bold',
  },
  itemsTable: {
      marginBottom: 30,
  },
  tableHeader: {
      flexDirection: 'row',
      borderBottomWidth: 2,
      borderBottomColor: Colors.text,
      paddingBottom: 8,
      marginBottom: 12,
  },
  columnHeader: {
      fontSize: 12,
      fontWeight: '900',
      color: Colors.text,
      flex: 1,
  },
  itemRow: {
      flexDirection: 'row',
      marginBottom: 10,
  },
  itemName: {
      fontSize: 14,
      color: Colors.text,
      fontWeight: '600',
  },
  itemQty: {
      fontSize: 14,
      color: Colors.text,
      flex: 1,
  },
  itemAmount: {
      fontSize: 14,
      color: Colors.text,
      fontWeight: '700',
      flex: 1,
  },
  summarySection: {
      borderTopWidth: 1,
      borderTopColor: '#f0f0f0',
      paddingTop: 16,
  },
  summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
  },
  summaryLabel: {
      fontSize: 14,
      color: Colors.textLight,
  },
  summaryValue: {
      fontSize: 14,
      color: Colors.text,
      fontWeight: 'bold',
  },
  finalTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 16,
      backgroundColor: Colors.background,
      padding: 16,
      borderRadius: 12,
  },
  finalTotalLabel: {
      fontSize: 16,
      fontWeight: '900',
      color: Colors.text,
  },
  finalTotalValue: {
      fontSize: 24,
      fontWeight: '900',
      color: Colors.primary,
  },
  perforatedLine: {
      height: 1,
      borderWidth: 1,
      borderColor: Colors.border,
      borderStyle: 'dashed',
      marginVertical: 30,
  },
  thankYouBox: {
      alignItems: 'center',
  },
  thankYouText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: Colors.text,
  },
  footerInfo: {
      fontSize: 10,
      color: Colors.textLight,
      marginTop: 4,
  },
  payBtn: {
      height: 64,
  },
  paidBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.success + '10',
      padding: 20,
      borderRadius: 24,
  },
  paidText: {
      marginLeft: 10,
      fontSize: 18,
      fontWeight: '900',
      color: Colors.success,
  }
});
