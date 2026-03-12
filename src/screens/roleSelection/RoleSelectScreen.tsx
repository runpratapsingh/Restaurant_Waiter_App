import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Image } from 'react-native';
import { Colors, Spacing, Shadows } from '../../theme/colors';
import { Screen } from '../../components/Screen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export const RoleSelectScreen = ({ navigation }: any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <Screen backgroundColor={Colors.background}>
      <View style={styles.container}>
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/Logo.png')}
              style={{ width: 80, height: 80 }}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>ServeFlow</Text>
          <Text style={styles.subtitle}>Smart Restaurant POS System</Text>
        </Animated.View>

        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: Animated.multiply(slideAnim, 1.5) }] }]}>
          <Text style={styles.label}>Select your role to get started</Text>

          <RoleCard
            title="Waiter"
            description="Take orders & manage tables"
            icon="account-tie"
            color={Colors.primary}
            onPress={() => navigation.navigate('WaiterStack')}
          />

          <RoleCard
            title="Kitchen"
            description="Manage food preparation"
            icon="chef-hat"
            color={Colors.warning}
            onPress={() => navigation.navigate('KitchenStack')}
          />

          <RoleCard
            title="Accounts"
            description="Handle billing & reports"
            icon="calculator"
            color={Colors.accent}
            onPress={() => navigation.navigate('AccountsStack')}
          />
        </Animated.View>
      </View>
    </Screen>
  );
};

const RoleCard = ({ title, description, icon, color, onPress }: any) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
          <Icon name={icon} size={32} color={color} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDescription}>{description}</Text>
        </View>
        <View style={styles.arrowContainer}>
          <Icon name="chevron-right" size={24} color={Colors.border} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    ...Shadows.strong,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    marginTop: 4,
    fontWeight: '500',
  },
  content: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textLight,
    marginBottom: 24,
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    ...Shadows.medium,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  cardDescription: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 2,
  },
  arrowContainer: {
    backgroundColor: Colors.background,
    padding: 8,
    borderRadius: 12,
  }
});
