import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  Dimensions, 
  TouchableOpacity, 
  Platform 
} from 'react-native';
import { Colors, Shadows, Spacing } from '../theme/colors';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type NotificationType = 'success' | 'info' | 'warning' | 'error' | 'order' | 'kitchen' | 'billing';

interface NotificationOptions {
  title: string;
  message: string;
  type?: NotificationType;
  duration?: number;
  onPress?: () => void;
}

interface NotificationContextType {
  showNotification: (options: NotificationOptions) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

import { PanResponder } from 'react-native';

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<NotificationOptions | null>(null);
  const translateY = useRef(new Animated.Value(-200)).current;
  const insets = useSafeAreaInsets();
  const timerRef = useRef<any>(null);

  const hideNotification = useCallback(() => {
    Animated.timing(translateY, {
      toValue: -200,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setNotification(null);
    });
  }, [translateY]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 10,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy < 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -40 || gestureState.vy < -0.5) {
          hideNotification();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const showNotification = useCallback((options: NotificationOptions) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setNotification(options);
    
    // Initial position
    translateY.setValue(-200);

    Animated.spring(translateY, {
      toValue: 0,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();

    timerRef.current = setTimeout(() => {
      hideNotification();
    }, options.duration || 4000);
  }, [hideNotification, translateY]);

  const getIcon = (type?: NotificationType) => {
    switch (type) {
      case 'success': return 'check-circle';
      case 'error': return 'alert-circle';
      case 'warning': return 'alert';
      case 'order': return 'silverware';
      case 'kitchen': return 'fire';
      case 'billing': return 'receipt';
      default: return 'bell';
    }
  };

  const getIconColor = (type?: NotificationType) => {
    switch (type) {
      case 'success': return Colors.accent;
      case 'error': return Colors.error;
      case 'warning': return '#FD9644';
      case 'order': return Colors.primary;
      case 'kitchen': return '#EB3B5A';
      case 'billing': return '#2D98DA';
      default: return Colors.primary;
    }
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      {notification && (
        <Animated.View 
          {...panResponder.panHandlers}
          style={[
            styles.notificationWrapper, 
            { 
              top: insets.top + (Spacing.xs),
              transform: [{ translateY }] 
            }
          ]}
        >
          <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => {
              if (notification.onPress) {
                notification.onPress();
              }
              hideNotification();
            }}
            style={styles.container}
          >
            <View style={[styles.avatarCircle, { backgroundColor: getIconColor(notification.type) }]}>
              <Icon name={getIcon(notification.type)} size={26} color={Colors.white} />
            </View>
            <View style={styles.contentContainer}>
              <View style={styles.headerRow}>
                <Text style={styles.title} numberOfLines={1}>{notification.title}</Text>
                <Text style={styles.timeLabel}>Just now</Text>
              </View>
              <Text style={styles.message} numberOfLines={2}>{notification.message}</Text>
            </View>
            <View style={styles.whatsappAccent} />
          </TouchableOpacity>
        </Animated.View>
      )}
    </NotificationContext.Provider>
  );
};

const styles = StyleSheet.create({
  notificationWrapper: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    zIndex: 9999,
  },
  container: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: Platform.OS === 'ios' ? 0 : 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#121b22', // WhatsApp dark text
    flex: 1,
  },
  timeLabel: {
    fontSize: 11,
    color: '#8696a0', // WhatsApp gray text
    marginLeft: 8,
  },
  message: {
    fontSize: 14,
    color: '#667781', // WhatsApp secondary text
    lineHeight: 18,
  },
  whatsappAccent: {
    width: 4,
    height: 30,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 2,
    marginLeft: 8,
  }
});
