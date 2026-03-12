export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
}

export const MENU_DATA: MenuItem[] = [
  { id: '1', name: 'Pizza Margherita', price: 300, category: 'Main', image: require('../assets/images/pizza_margherita.png') },
  { id: '2', name: 'Classic Burger', price: 150, category: 'Fast Food', image: require('../assets/images/classic_burger.png') },
  { id: '3', name: 'Pesto Pasta', price: 200, category: 'Main', image: require('../assets/images/pesto_pasta.png') },
  { id: '4', name: 'Coke', price: 60, category: 'Beverages', image: require('../assets/images/coke_beverage.png') },
  { id: '5', name: 'Club Sandwich', price: 120, category: 'Fast Food' },
  { id: '6', name: 'French Fries', price: 100, category: 'Sides', image: require('../assets/images/french_fries.png') },
  { id: '7', name: 'Garlic Bread', price: 80, category: 'Sides' },
  { id: '8', name: 'Cold Coffee', price: 90, category: 'Beverages' },
];

export const TABLES = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  number: i + 1,
}));
