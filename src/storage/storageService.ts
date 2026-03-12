import AsyncStorage from '@react-native-async-storage/async-storage';

const ORDERS_KEY = '@restaurant_orders';

export type OrderStatus = 'placed' | 'preparing' | 'ready' | 'served' | 'completed' | 'billed';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: number;
  total: number;
}

export const storageService = {
  async saveOrder(order: Order): Promise<void> {
    try {
      const existingOrders = await this.getOrders();
      const updatedOrders = [...existingOrders, order];
      await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
    } catch (e) {
      console.error('Error saving order', e);
    }
  },

  async getOrders(): Promise<Order[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(ORDERS_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Error getting orders', e);
      return [];
    }
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    try {
      const orders = await this.getOrders();
      const updatedOrders = orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      );
      await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
    } catch (e) {
      console.error('Error updating order status', e);
    }
  },

  async clearOrders(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ORDERS_KEY);
    } catch (e) {
      console.error('Error clearing orders', e);
    }
  },

  async getOrderByTable(tableNumber: number): Promise<Order | undefined> {
    const orders = await this.getOrders();
    return orders.find(o => o.tableNumber === tableNumber && o.status !== 'billed');
  }
};
