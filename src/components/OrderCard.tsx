import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Colors, Spacing, Shadows } from '../theme/colors';
import { Badge } from './Badge';
import { Button } from './Button';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Order, OrderStatus } from '../storage/storageService';

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (status: OrderStatus) => void;
  showActions?: boolean;
  index?: number;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onUpdateStatus, showActions = true, index = 0 }) => {
  const isPlaced = order.status === 'placed';
  const isPreparing = order.status === 'preparing';
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 500,
      delay: index * 100,
      useNativeDriver: true,
    }).start();
  }, []);

  const getStatusColor = () => {
      switch(order.status) {
          case 'placed': return Colors.pending;
          case 'preparing': return Colors.preparing;
          case 'ready': return Colors.ready;
          case 'served': return Colors.served;
          default: return Colors.textLight;
      }
  };

  return (
    <Animated.View 
      style={[
        styles.card,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }]
        }
      ]}
    >
      <View style={[styles.statusStrip, { backgroundColor: getStatusColor() }]} />
      
      <View style={styles.mainContent}>
        <View style={styles.header}>
            <View>
                <Text style={styles.orderId}>Order #{order.id}</Text>
                <View style={styles.timeContainer}>
                    <Icon name="clock-outline" size={12} color={Colors.textLight} />
                    <Text style={styles.timeText}>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
            </View>
            <View style={styles.tableBadge}>
                <Text style={styles.tableText}>{order.tableNumber}</Text>
                <Icon name="table-furniture" size={14} color={Colors.white} />
            </View>
        </View>

        <View style={styles.itemsList}>
            {order.items.map((item, idx) => (
                <View key={idx} style={styles.itemRow}>
                    <View style={styles.qtyBadge}>
                        <Text style={styles.qtyText}>{item.quantity}</Text>
                    </View>
                    <Text style={styles.itemName}>{item.name}</Text>
                </View>
            ))}
        </View>

        {showActions && (isPlaced || isPreparing) && (
            <View style={styles.footer}>
                {isPlaced && (
                    <Button 
                        title="Start Cooking" 
                        onPress={() => onUpdateStatus('preparing')}
                        variant="secondary"
                        style={styles.actionBtn}
                        icon={<Icon name="fire" size={20} color={Colors.white} />}
                    />
                )}
                {isPreparing && (
                    <Button 
                        title="Mark as Ready" 
                        onPress={() => onUpdateStatus('ready')}
                        variant="accent"
                        style={styles.actionBtn}
                        icon={<Icon name="bell-ring-outline" size={20} color={Colors.white} />}
                    />
                )}
            </View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    marginBottom: 20,
    ...Shadows.medium,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  statusStrip: {
      width: 6,
      height: '100%',
  },
  mainContent: {
      flex: 1,
      padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  orderId: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  timeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
  },
  timeText: {
      fontSize: 11,
      color: Colors.textLight,
      marginLeft: 4,
      fontWeight: '600',
  },
  tableBadge: {
      backgroundColor: Colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      ...Shadows.light,
  },
  tableText: {
      color: Colors.white,
      fontWeight: '900',
      fontSize: 14,
      marginRight: 6,
  },
  itemsList: {
    marginBottom: 20,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: Colors.background,
    padding: 10,
    borderRadius: 12,
  },
  qtyBadge: {
      width: 24,
      height: 24,
      borderRadius: 8,
      backgroundColor: Colors.white,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
  },
  qtyText: {
      fontSize: 12,
      fontWeight: '900',
      color: Colors.primary,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 16,
  },
  actionBtn: {
      height: 52,
  }
});
