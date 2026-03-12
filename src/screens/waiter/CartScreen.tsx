import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Animated } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { MENU_DATA } from '../../data/menuData';
import { storageService, Order, OrderItem } from '../../storage/storageService';
import { Button } from '../../components/Button';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Screen } from '../../components/Screen';
import { useNotification } from '../../context/NotificationContext';

export const CartScreen = ({ route, navigation }: any) => {
  const { cart, tableNumber } = route.params;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { showNotification } = useNotification();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const cartItems: OrderItem[] = Object.keys(cart).map(id => {
    const item = MENU_DATA.find(m => m.id === id)!;
    return {
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: cart[id]
    };
  });

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gst = subtotal * 0.18;
  const total = subtotal + gst;

  const [loading, setLoading] = React.useState(false);

  const handlePlaceOrder = async () => {
    try {
      setLoading(true);
      const newOrder: Order = {
        id: `ORD${Math.floor(1000 + Math.random() * 9000)}`,
        tableNumber,
        items: cartItems,
        status: 'placed',
        createdAt: Date.now(),
        total
      };

      await storageService.saveOrder(newOrder);
      
      // Notify current user
      showNotification({
        title: 'Order Sent',
        message: `Table ${tableNumber} order is now with the kitchen.`,
        type: 'success',
        onPress: () => navigation.navigate('WaiterStack', { screen: 'Tables' })
      });

      // Simulate Kitchen Receiving notification
      setTimeout(() => {
        showNotification({
          title: 'New Order Received',
          message: `Chef! Table ${tableNumber} just placed a new order.`,
          type: 'kitchen',
          duration: 5000,
          onPress: () => navigation.navigate('KitchenStack')
        });
      }, 2000);

      // Small delay for better UX feel
      setTimeout(() => {
        setLoading(false);
        Alert.alert(
          "Order Confirmed", 
          `Items for Table ${tableNumber} have been sent to the kitchen successfully.`,
          [
            { 
              text: "Track Status", 
              onPress: () => navigation.navigate('WaiterStack', { screen: 'Tables' }),
              style: 'default'
            }
          ]
        );
      }, 500);
    } catch (error) {
      setLoading(false);
      Alert.alert("Error", "Failed to place order. Please try again.");
    }
  };

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="chevron-left" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Summary</Text>
        <View style={{ width: 44 }} />
      </View>

      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <View style={styles.tableCard}>
          <View style={styles.tableIconBox}>
            <Icon name="table-chair" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.tableHeading}>TABLE {tableNumber}</Text>
            <Text style={styles.tableSub}>Confirm your items below</Text>
          </View>
        </View>

        <FlatList
          data={cartItems}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.cartItem}>
              <View style={styles.itemMain}>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                </View>
                <Text style={styles.itemName}>{item.name}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.footer}>
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (GST 18%)</Text>
              <Text style={styles.summaryValue}>₹{gst.toFixed(2)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>
          </View>

          <Button
            title="Confirm Order"
            onPress={handlePlaceOrder}
            variant="primary"
            loading={loading}
            style={styles.confirmBtn}
            icon={<Icon name="check-circle" size={24} color={Colors.white} />}
          />
        </View>
      </Animated.View>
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
  container: {
    flex: 1,
  },
  tableCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.xl,
    marginTop: 20,
    padding: 16,
    borderRadius: 20,
    ...Shadows.light,
  },
  tableIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  tableHeading: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.text,
  },
  tableSub: {
    fontSize: 12,
    color: Colors.textLight,
  },
  listContent: {
    padding: Spacing.xl,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    ...Shadows.light,
  },
  itemMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  qtyBox: {
    backgroundColor: Colors.background,
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.primary,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  footer: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    ...Shadows.strong,
  },
  summaryBox: {
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.background,
    marginVertical: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  totalValue: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primary,
  },
  confirmBtn: {
    height: 64,
  }
});
