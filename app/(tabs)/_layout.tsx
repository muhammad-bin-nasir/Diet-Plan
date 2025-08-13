// app/(tabs)/_layout.tsx - Fixed sizing and safe area
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MealPlanningScreen from './index';
import NutritionScreen from './nutrition';
import FoodsScreen from './foods';


const tabs = [
  { id: 'meal-planning', name: 'Meal Planning', icon: 'restaurant', component: MealPlanningScreen },
  { id: 'nutrition', name: 'Nutrition', icon: 'fitness', component: NutritionScreen },
  { id: 'foods', name: 'Foods', icon: 'library', component: FoodsScreen },

];

export default function TabLayout() {
  const [activeTab, setActiveTab] = useState('meal-planning');
  const insets = useSafeAreaInsets();

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || MealPlanningScreen;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      
      {/* Custom Top Navigation with Safe Area */}
      <LinearGradient
        colors={['#FF6B35', '#F7931E']}
        style={[styles.topNavigation, { paddingTop: insets.top + 8 }]}
      >
        <Text style={styles.appTitle}>Desi Meal Planner</Text>
        <View style={styles.tabContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabButton,
                activeTab === tab.id && styles.activeTabButton
              ]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Ionicons 
                name={tab.icon as any} 
                size={16} 
                color={activeTab === tab.id ? '#FF6B35' : 'rgba(255, 255, 255, 0.7)'} 
              />
              <Text style={[
                styles.tabText,
                activeTab === tab.id && styles.activeTabText
              ]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {/* Active Screen Content */}
      <View style={styles.content}>
        <ActiveComponent />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  topNavigation: {
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 12,
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 16,
    gap: 4,
  },
  activeTabButton: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  activeTabText: {
    color: '#FF6B35',
  },
  content: {
    flex: 1,
  },
});