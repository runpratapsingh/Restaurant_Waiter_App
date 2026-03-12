import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen } from '../screens/onboarding/SplashScreen';
import { RoleSelectScreen } from '../screens/roleSelection/RoleSelectScreen';
import { TablesScreen } from '../screens/waiter/TablesScreen';
import { MenuScreen } from '../screens/waiter/MenuScreen';
import { CartScreen } from '../screens/waiter/CartScreen';
import { OrderStatusScreen } from '../screens/waiter/OrderStatusScreen';
import { KitchenOrdersScreen } from '../screens/kitchen/KitchenOrdersScreen';
import { BillingScreen } from '../screens/accounts/BillingScreen';
import { InvoiceScreen } from '../screens/accounts/InvoiceScreen';

const Stack = createNativeStackNavigator();
const WaiterStack = createNativeStackNavigator();
const KitchenStack = createNativeStackNavigator();
const AccountsStack = createNativeStackNavigator();

const WaiterStackScreen = () => (
  <WaiterStack.Navigator screenOptions={{ headerShown: false }}>
    <WaiterStack.Screen name="Tables" component={TablesScreen} />
    <WaiterStack.Screen name="Menu" component={MenuScreen} />
    <WaiterStack.Screen name="Cart" component={CartScreen} />
    <WaiterStack.Screen name="OrderStatus" component={OrderStatusScreen} />
  </WaiterStack.Navigator>
);

const KitchenStackScreen = () => (
  <KitchenStack.Navigator screenOptions={{ headerShown: false }}>
    <KitchenStack.Screen name="KitchenOrders" component={KitchenOrdersScreen} />
  </KitchenStack.Navigator>
);

const AccountsStackScreen = () => (
  <AccountsStack.Navigator screenOptions={{ headerShown: false }}>
    <AccountsStack.Screen name="Billing" component={BillingScreen} />
    <AccountsStack.Screen name="Invoice" component={InvoiceScreen} />
  </AccountsStack.Navigator>
);

export const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      <Stack.Screen name="WaiterStack" component={WaiterStackScreen} />
      <Stack.Screen name="KitchenStack" component={KitchenStackScreen} />
      <Stack.Screen name="AccountsStack" component={AccountsStackScreen} />
    </Stack.Navigator>
  );
};
