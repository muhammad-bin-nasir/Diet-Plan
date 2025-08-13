// app/(tabs)/nutrition.tsx - Updated for date-based meal tracking
import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  MealItem, 
  calculateNutritionForQuantity,
  getCurrentTargets,
  loadUserProfile,
  UserProfile,
  DailyTargets,
} from '../../types/Food';
import UserProfileSettings from '../../components/UserProfileSettings';

const { width } = Dimensions.get('window');

// Updated interface for date-based meal tracking (same as index.tsx)
interface DailyMeals {
  id: string;
  date: string; // YYYY-MM-DD format
  breakfast: MealItem[];
  lunch: MealItem[];
  dinner: MealItem[];
  snacks: MealItem[];
}

export default function NutritionScreen() {
  const [mealHistory, setMealHistory] = useState<DailyMeals[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  };

  const formatDisplayDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (formatDate(date) === formatDate(today)) {
      return 'Today';
    } else if (formatDate(date) === formatDate(yesterday)) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  // Load user profile once on component mount
  const loadUserProfileData = useCallback(async () => {
    try {
      console.log('Loading user profile...'); 
      const profile = await loadUserProfile();
      console.log('Loaded profile:', profile); 
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load meal history (updated from mealPlans to mealHistory)
  const loadMealHistory = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem('mealHistory');
      if (saved) {
        const history = JSON.parse(saved);
        console.log('Loaded meal history:', history);
        setMealHistory(history);
      } else {
        console.log('No meal history found');
        setMealHistory([]);
      }
    } catch (error) {
      console.error('Error loading meal history:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadUserProfileData();
    loadMealHistory();
  }, [loadUserProfileData, loadMealHistory]);

  // Set up meal history refresh interval
  useEffect(() => {
    const interval = setInterval(loadMealHistory, 5000);
    return () => clearInterval(interval);
  }, [loadMealHistory]);

  // Get today's meals from meal history
  const getTodaysMeals = (): DailyMeals | null => {
    const dateStr = formatDate(selectedDate);
    const dayMeals = mealHistory.find(day => day.date === dateStr);
    return dayMeals || null;
  };

  const calculateDayNutrition = (dayMeals: DailyMeals | null) => {
    if (!dayMeals) return null;
    
    const allMealItems: MealItem[] = [
      ...dayMeals.breakfast,
      ...dayMeals.lunch,
      ...dayMeals.dinner,
      ...dayMeals.snacks
    ];

    if (allMealItems.length === 0) return null;

    return allMealItems.reduce((total, mealItem) => {
      const nutrition = calculateNutritionForQuantity(mealItem.food, mealItem.quantity, mealItem.measurementType);
      return {
        calories: total.calories + nutrition.calories,
        protein: total.protein + nutrition.protein,
        carbs: total.carbs + nutrition.carbs,
        fat: total.fat + nutrition.fat,
        fiber: total.fiber + nutrition.fiber,
        sugar: total.sugar + nutrition.sugar,
        sodium: total.sodium + nutrition.sodium,
        calcium: total.calcium + nutrition.calcium,
        iron: total.iron + nutrition.iron,
        vitaminC: total.vitaminC + nutrition.vitaminC,
        vitaminA: total.vitaminA + nutrition.vitaminA,
      };
    }, {
      calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0,
      sugar: 0, sodium: 0, calcium: 0, iron: 0, vitaminC: 0, vitaminA: 0
    });
  };

  const changeDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  // Generate quick date options (last 7 days)
  const getQuickDateOptions = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      dates.push(date);
    }
    
    return dates;
  };

  const getAchievementStatus = (current: number, target: number, isMaxLimit = false) => {
    const percentage = (current / target) * 100;
    
    if (isMaxLimit) {
      if (percentage <= 100) return { 
        status: 'good', 
        color: '#00C851', 
        icon: 'checkmark-circle' as const 
      };
      else return { 
        status: 'over', 
        color: '#FF4444', 
        icon: 'warning' as const 
      };
    } else {
      if (percentage >= 100) return { 
        status: 'achieved', 
        color: '#00C851', 
        icon: 'checkmark-circle' as const 
      };
      else if (percentage >= 80) return { 
        status: 'close', 
        color: '#FF8800', 
        icon: 'time' as const 
      };
      else return { 
        status: 'under', 
        color: '#FF4444', 
        icon: 'alert-circle' as const 
      };
    }
  };

  const NutritionBar = ({ 
    label, 
    current, 
    target, 
    unit, 
    isMaxLimit = false 
  }: {
    label: string;
    current: number;
    target: number;
    unit: string;
    isMaxLimit?: boolean;
  }) => {
    const percentage = Math.min((current / target) * 100, 150);
    const achievement = getAchievementStatus(current, target, isMaxLimit);
    
    return (
      <View style={styles.nutritionBar}>
        <View style={styles.nutritionHeader}>
          <Text style={styles.nutritionLabel}>{label}</Text>
          <View style={styles.nutritionValues}>
            <Ionicons name={achievement.icon} size={16} color={achievement.color} />
            <Text style={[styles.nutritionValue, { color: achievement.color }]}>
              {Math.round(current)}/{target}{unit}
            </Text>
          </View>
        </View>
        
        <View style={styles.progressBarContainer}>
          <View 
            style={[
              styles.progressBar, 
              { 
                width: `${percentage}%`,
                backgroundColor: achievement.color 
              }
            ]} 
          />
        </View>
        
        <Text style={[styles.percentageText, { color: achievement.color }]}>
          {Math.round((current / target) * 100)}%
          {isMaxLimit && current > target && ' (Exceeded)'}
          {!isMaxLimit && current < target * 0.8 && ' (Low)'}
        </Text>
      </View>
    );
  };

  // Handle profile update
  const handleProfileUpdate = useCallback((profile: UserProfile) => {
    console.log('Profile updated:', profile);
    setUserProfile(profile);
    setShowProfileSettings(false);
    // Reload profile data after a short delay
    setTimeout(() => {
      loadUserProfileData();
    }, 100);
  }, [loadUserProfileData]);

  // Manual settings control only - NO AUTOMATIC POPUPS
  const handleSettingsClick = () => {
    console.log('Settings button clicked manually');
    setShowProfileSettings(true);
  };

  const handleModalClose = () => {
    console.log('Modal close requested');
    setShowProfileSettings(false);
  };

  // Get personalized or default targets
  const dailyTargets = getCurrentTargets(userProfile);
  const currentDayMeals = getTodaysMeals();
  const nutrition = calculateDayNutrition(currentDayMeals);

  const getOverallScore = () => {
    if (!nutrition) return 0;
    
    const scores = [
      getAchievementStatus(nutrition.calories, dailyTargets.calories).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.protein, dailyTargets.protein).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.carbs, dailyTargets.carbs).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.fat, dailyTargets.fat).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.fiber, dailyTargets.fiber).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.calcium, dailyTargets.calcium).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.iron, dailyTargets.iron).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.vitaminC, dailyTargets.vitaminC).status === 'achieved' ? 1 : 0,
      getAchievementStatus(nutrition.sugar, dailyTargets.sugar, true).status === 'good' ? 1 : 0,
      getAchievementStatus(nutrition.sodium, dailyTargets.sodium, true).status === 'good' ? 1 : 0,
    ];
    
    return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100);
  };

  // Show loading state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading nutrition data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Score and Settings */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Daily Nutrition Analysis</Text>
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={handleSettingsClick}
          >
            <Ionicons name="settings" size={24} color="white" />
          </TouchableOpacity>
        </View>
        
        {nutrition && (
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Overall Nutrition Score</Text>
            <Text style={styles.scoreValue}>{getOverallScore()}%</Text>
            <Text style={styles.scoreDescription}>
              {getOverallScore() >= 80 ? 'Excellent nutrition!' : 
               getOverallScore() >= 60 ? 'Good progress' : 'Needs improvement'}
            </Text>
            {userProfile && (
              <Text style={styles.personalizedText}>
                🎯 Personalized for {userProfile.name || 'you'}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Date Navigation Header (same as index.tsx) */}
      <View style={styles.dateHeader}>
        <TouchableOpacity onPress={() => changeDate('prev')} style={styles.dateNavButton}>
          <Ionicons name="chevron-back" size={20} color="#667eea" />
        </TouchableOpacity>
        
        <View style={styles.dateDisplay}>
          <Text style={styles.dateText}>{formatDisplayDate(selectedDate)}</Text>
          <Text style={styles.fullDateText}>
            {selectedDate.toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
        </View>
        
        <TouchableOpacity onPress={() => changeDate('next')} style={styles.dateNavButton}>
          <Ionicons name="chevron-forward" size={20} color="#667eea" />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity onPress={goToToday} style={styles.quickActionButton}>
          <Ionicons name="today" size={16} color="#667eea" />
          <Text style={styles.quickActionText}>Today</Text>
        </TouchableOpacity>
        
        <View style={styles.mealSummary}>
          <Text style={styles.mealSummaryText}>
            {currentDayMeals ? 
              `${(currentDayMeals.breakfast.length + currentDayMeals.lunch.length + 
                 currentDayMeals.dinner.length + currentDayMeals.snacks.length)} foods tracked` :
              'No meals tracked'
            }
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {nutrition ? (
          <>
            {/* Targets Info Card */}
            <View style={styles.targetsCard}>
              <Text style={styles.targetsTitle}>📊 Your Daily Targets</Text>
              <View style={styles.targetsRow}>
                <Text style={styles.targetItem}>🔥 {dailyTargets.calories} cal</Text>
                <Text style={styles.targetItem}>💪 {dailyTargets.protein}g protein</Text>
              </View>
              <TouchableOpacity 
                style={styles.personalizeButton}
                onPress={handleSettingsClick}
              >
                <Text style={styles.personalizeButtonText}>
                  ⚙️ {userProfile ? 'Update' : 'Personalize'} Your Targets
                </Text>
              </TouchableOpacity>
            </View>

            {/* Macronutrients */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🥗 Macronutrients</Text>
              
              <NutritionBar
                label="Calories"
                current={nutrition.calories}
                target={dailyTargets.calories}
                unit=" kcal"
              />
              
              <NutritionBar
                label="Protein"
                current={nutrition.protein}
                target={dailyTargets.protein}
                unit="g"
              />
              
              <NutritionBar
                label="Carbohydrates"
                current={nutrition.carbs}
                target={dailyTargets.carbs}
                unit="g"
              />
              
              <NutritionBar
                label="Fat"
                current={nutrition.fat}
                target={dailyTargets.fat}
                unit="g"
              />
            </View>

            {/* Fiber and Sugar */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🌾 Fiber & Sugar</Text>
              
              <NutritionBar
                label="Fiber"
                current={nutrition.fiber}
                target={dailyTargets.fiber}
                unit="g"
              />
              
              <NutritionBar
                label="Sugar"
                current={nutrition.sugar}
                target={dailyTargets.sugar}
                unit="g"
                isMaxLimit={true}
              />
            </View>

            {/* Minerals */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>⚡ Minerals</Text>
              
              <NutritionBar
                label="Sodium"
                current={nutrition.sodium}
                target={dailyTargets.sodium}
                unit="mg"
                isMaxLimit={true}
              />
              
              <NutritionBar
                label="Calcium"
                current={nutrition.calcium}
                target={dailyTargets.calcium}
                unit="mg"
              />
              
              <NutritionBar
                label="Iron"
                current={nutrition.iron}
                target={dailyTargets.iron}
                unit="mg"
              />
            </View>

            {/* Vitamins */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🍊 Vitamins</Text>
              
              <NutritionBar
                label="Vitamin C"
                current={nutrition.vitaminC}
                target={dailyTargets.vitaminC}
                unit="mg"
              />
              
              <NutritionBar
                label="Vitamin A"
                current={nutrition.vitaminA}
                target={dailyTargets.vitaminA}
                unit="IU"
              />
            </View>

            {/* Nutrition Summary */}
            <View style={styles.summarySection}>
              <Text style={styles.sectionTitle}>📈 Daily Summary</Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{Math.round(nutrition.calories)}</Text>
                  <Text style={styles.summaryLabel}>Total Calories</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{Math.round(nutrition.protein)}g</Text>
                  <Text style={styles.summaryLabel}>Protein</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{Math.round(nutrition.carbs)}g</Text>
                  <Text style={styles.summaryLabel}>Carbs</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{Math.round(nutrition.fat)}g</Text>
                  <Text style={styles.summaryLabel}>Fat</Text>
                </View>
              </View>
            </View>

            {/* Meal Breakdown */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🍽️ Meal Breakdown</Text>
              {currentDayMeals && (
                <>
                  {currentDayMeals.breakfast.length > 0 && (
                    <View style={styles.mealBreakdown}>
                      <Text style={styles.mealBreakdownTitle}>🌅 Breakfast ({currentDayMeals.breakfast.length} items)</Text>
                    </View>
                  )}
                  {currentDayMeals.lunch.length > 0 && (
                    <View style={styles.mealBreakdown}>
                      <Text style={styles.mealBreakdownTitle}>🍽️ Lunch ({currentDayMeals.lunch.length} items)</Text>
                    </View>
                  )}
                  {currentDayMeals.dinner.length > 0 && (
                    <View style={styles.mealBreakdown}>
                      <Text style={styles.mealBreakdownTitle}>🌙 Dinner ({currentDayMeals.dinner.length} items)</Text>
                    </View>
                  )}
                  {currentDayMeals.snacks.length > 0 && (
                    <View style={styles.mealBreakdown}>
                      <Text style={styles.mealBreakdownTitle}>🍿 Snacks ({currentDayMeals.snacks.length} items)</Text>
                    </View>
                  )}
                </>
              )}
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="restaurant-outline" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>No meals tracked for {formatDisplayDate(selectedDate)}</Text>
            <Text style={styles.emptySubtitle}>
              Add some foods to your meals on the Home tab to see nutrition analysis
            </Text>
            <TouchableOpacity 
              style={styles.setupProfileButton}
              onPress={handleSettingsClick}
            >
              <Text style={styles.setupProfileButtonText}>
                ⚙️ Setup Your Profile
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* User Profile Settings Modal - Only shows when manually triggered */}
      {showProfileSettings && (
        <UserProfileSettings
          visible={showProfileSettings}
          onClose={handleModalClose}
          onProfileUpdate={handleProfileUpdate}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#667eea',
    padding: 20,
    paddingTop: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  scoreDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 5,
  },
  personalizedText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  dateHeader: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dateNavButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateDisplay: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 16,
  },
  dateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  fullDateText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F2FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667eea',
  },
  mealSummary: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  mealSummaryText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  targetsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#667eea',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  targetsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  targetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  targetItem: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  personalizeButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  personalizeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  nutritionBar: {
    marginBottom: 20,
  },
  nutritionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nutritionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  nutritionValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  nutritionValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E5E5E5',
    borderRadius: 4,
    marginBottom: 5,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
  },
  summarySection: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  mealBreakdown: {
    backgroundColor: '#F8F9FA',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  mealBreakdownTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  setupProfileButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  setupProfileButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});