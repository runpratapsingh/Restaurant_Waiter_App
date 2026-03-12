import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { StatusBar } from 'react-native';
import { Colors } from './src/theme/colors';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { NotificationProvider } from './src/context/NotificationContext';

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider>
          <NotificationProvider>
            <NavigationContainer>
              <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
              <AppNavigator />
            </NavigationContainer>
          </NotificationProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
