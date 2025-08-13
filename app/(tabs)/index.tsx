// app/(tabs)/index.tsx - Meal Tracking App
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Modal,
  TextInput,
  FlatList,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DESI_FOODS } from '../../data/desifoods';
import { 
  Food, 
  MealItem, 
  calculateNutritionForQuantity, 
  formatQuantityWithMeasurement,
  SPOON_QUANTITIES,
  SERVING_QUANTITIES,
  isSpoonFriendly
} from '../../types/Food';

// Updated interface for date-based meal tracking
interface DailyMeals {
  id: string;
  date: string; // YYYY-MM-DD format
  breakfast: MealItem[];
  lunch: MealItem[];
  dinner: MealItem[];
  snacks: MealItem[];
}

export default function MealTrackingScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [mealHistory, setMealHistory] = useState<DailyMeals[]>([]);
  const [showFoodPicker, setShowFoodPicker] = useState(false);
  const [showQuantityPicker, setShowQuantityPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentMealType, setCurrentMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snacks'>('breakfast');
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [selectedMeasurement, setSelectedMeasurement] = useState<'serving' | 'teaspoon' | 'tablespoon'>('serving');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadMealHistory();
  }, []);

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

  const loadMealHistory = async () => {
    try {
      const saved = await AsyncStorage.getItem('mealHistory');
      if (saved) {
        setMealHistory(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading meal history:', error);
    }
  };

  const saveMealHistory = async (history: DailyMeals[]) => {
    try {
      await AsyncStorage.setItem('mealHistory', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving meal history:', error);
    }
  };

  const getTodaysMeals = (): DailyMeals => {
    const dateStr = formatDate(selectedDate);
    const existing = mealHistory.find(day => day.date === dateStr);
    
    if (existing) {
      return existing;
    }
    
    return {
      id: `meals-${dateStr}`,
      date: dateStr,
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: []
    };
  };

  const addFoodToMeal = (food: Food, quantity: number, measurementType: 'serving' | 'teaspoon' | 'tablespoon') => {
    const dateStr = formatDate(selectedDate);
    const updatedHistory = [...mealHistory];
    
    let dayMeals = updatedHistory.find(day => day.date === dateStr);
    
    if (!dayMeals) {
      dayMeals = {
        id: `meals-${dateStr}`,
        date: dateStr,
        breakfast: [],
        lunch: [],
        dinner: [],
        snacks: []
      };
      updatedHistory.push(dayMeals);
    }
    
    const mealItem: MealItem = {
      food,
      quantity,
      measurementType,
      id: `${food.id}-${Date.now()}-${Math.random()}`
    };
    
    dayMeals[currentMealType].push(mealItem);
    
    // Sort history by date (most recent first)
    updatedHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    setMealHistory(updatedHistory);
    saveMealHistory(updatedHistory);
    
    setShowFoodPicker(false);
    setShowQuantityPicker(false);
    setSelectedFood(null);
    setSelectedQuantity(1);
    setSelectedMeasurement('serving');
  };

  const removeFoodFromMeal = (mealItemId: string, mealType: 'breakfast' | 'lunch' | 'dinner' | 'snacks') => {
    const dateStr = formatDate(selectedDate);
    const updatedHistory = [...mealHistory];
    const dayMeals = updatedHistory.find(day => day.date === dateStr);
    
    if (dayMeals) {
      dayMeals[mealType] = dayMeals[mealType].filter(item => item.id !== mealItemId);
      setMealHistory(updatedHistory);
      saveMealHistory(updatedHistory);
    }
  };

  const openFoodPicker = (mealType: 'breakfast' | 'lunch' | 'dinner' | 'snacks') => {
    setCurrentMealType(mealType);
    setShowFoodPicker(true);
  };

  const selectFood = (food: Food) => {
    setSelectedFood(food);
    setShowFoodPicker(false);
    setSelectedMeasurement(isSpoonFriendly(food) ? 'tablespoon' : 'serving');
    setShowQuantityPicker(true);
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

  const clearDayMeals = () => {
    Alert.alert(
      "Clear All Meals", 
      `Are you sure you want to clear all meals for ${formatDisplayDate(selectedDate)}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Clear", 
          style: "destructive",
          onPress: () => {
            const dateStr = formatDate(selectedDate);
            const updatedHistory = mealHistory.filter(day => day.date !== dateStr);
            setMealHistory(updatedHistory);
            saveMealHistory(updatedHistory);
          }
        }
      ]
    );
  };

  const filteredFoods = DESI_FOODS.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    food.urduName?.includes(searchQuery) ||
    food.hindiName?.includes(searchQuery)
  );

  const calculateMealNutrition = (mealItems: MealItem[]) => {
    if (mealItems.length === 0) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    
    return mealItems.reduce((total, mealItem) => {
      const nutrition = calculateNutritionForQuantity(mealItem.food, mealItem.quantity, mealItem.measurementType);
      return {
        calories: total.calories + nutrition.calories,
        protein: total.protein + nutrition.protein,
        carbs: total.carbs + nutrition.carbs,
        fat: total.fat + nutrition.fat,
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const calculateDayTotalNutrition = (dayMeals: DailyMeals) => {
    const breakfast = calculateMealNutrition(dayMeals.breakfast);
    const lunch = calculateMealNutrition(dayMeals.lunch);
    const dinner = calculateMealNutrition(dayMeals.dinner);
    const snacks = calculateMealNutrition(dayMeals.snacks);
    
    return {
      calories: breakfast.calories + lunch.calories + dinner.calories + snacks.calories,
      protein: breakfast.protein + lunch.protein + dinner.protein + snacks.protein,
      carbs: breakfast.carbs + lunch.carbs + dinner.carbs + snacks.carbs,
      fat: breakfast.fat + lunch.fat + dinner.fat + snacks.fat,
    };
  };

  const MealSection = ({ title, mealType, mealItems }: { 
    title: string, 
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snacks', 
    mealItems: MealItem[] 
  }) => {
    const nutrition = calculateMealNutrition(mealItems);
    
    return (
      <View style={styles.mealSection}>
        <View style={styles.mealHeader}>
          <Text style={styles.mealTitle}>{title}</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => openFoodPicker(mealType)}
          >
            <Ionicons name="add" size={18} color="#FF6B35" />
          </TouchableOpacity>
        </View>
        
        {mealItems.length > 0 && (
          <View style={styles.nutritionSummary}>
            <Text style={styles.nutritionText}>
              {Math.round(nutrition.calories)} cal • {Math.round(nutrition.protein)}g protein • {Math.round(nutrition.carbs)}g carbs • {Math.round(nutrition.fat)}g fat
            </Text>
          </View>
        )}
        
        {mealItems.map((mealItem) => {
          const itemNutrition = calculateNutritionForQuantity(mealItem.food, mealItem.quantity, mealItem.measurementType);
          return (
            <View key={mealItem.id} style={styles.foodItem}>
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{mealItem.food.name}</Text>
                <Text style={styles.foodDetails}>
                  {formatQuantityWithMeasurement(mealItem.quantity, mealItem.measurementType)} • {Math.round(itemNutrition.calories)} cal
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => removeFoodFromMeal(mealItem.id, mealType)}
                style={styles.removeButton}
              >
                <Ionicons name="close" size={16} color="#FF4757" />
              </TouchableOpacity>
            </View>
          );
        })}
        
        {mealItems.length === 0 && (
          <Text style={styles.emptyText}>No foods added yet</Text>
        )}
      </View>
    );
  };

  const todaysMeals = getTodaysMeals();
  const dayTotalNutrition = calculateDayTotalNutrition(todaysMeals);

  return (
    <View style={styles.container}>
      {/* Date Navigation Header */}
      <View style={styles.dateHeader}>
        <TouchableOpacity onPress={() => changeDate('prev')} style={styles.dateNavButton}>
          <Ionicons name="chevron-back" size={20} color="#FF6B35" />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateDisplay}>
          <Text style={styles.dateText}>{formatDisplayDate(selectedDate)}</Text>
          <Text style={styles.fullDateText}>
            {selectedDate.toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => changeDate('next')} style={styles.dateNavButton}>
          <Ionicons name="chevron-forward" size={20} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      {/* Daily Nutrition Summary */}
      <View style={styles.dailySummary}>
        <Text style={styles.summaryTitle}>Daily Total</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{Math.round(dayTotalNutrition.calories)}</Text>
            <Text style={styles.summaryLabel}>calories</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{Math.round(dayTotalNutrition.protein)}g</Text>
            <Text style={styles.summaryLabel}>protein</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{Math.round(dayTotalNutrition.carbs)}g</Text>
            <Text style={styles.summaryLabel}>carbs</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{Math.round(dayTotalNutrition.fat)}g</Text>
            <Text style={styles.summaryLabel}>fat</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity onPress={goToToday} style={styles.quickActionButton}>
          <Ionicons name="today" size={16} color="#FF6B35" />
          <Text style={styles.quickActionText}>Today</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={clearDayMeals} style={styles.quickActionButton}>
          <Ionicons name="trash-outline" size={16} color="#FF4757" />
          <Text style={[styles.quickActionText, { color: '#FF4757' }]}>Clear Day</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <MealSection 
          title="🌅 Breakfast" 
          mealType="breakfast" 
          mealItems={todaysMeals.breakfast} 
        />
        <MealSection 
          title="🍽️ Lunch" 
          mealType="lunch" 
          mealItems={todaysMeals.lunch} 
        />
        <MealSection 
          title="🌙 Dinner" 
          mealType="dinner" 
          mealItems={todaysMeals.dinner} 
        />
        <MealSection 
          title="🍿 Snacks" 
          mealType="snacks" 
          mealItems={todaysMeals.snacks} 
        />

        {/* Meal History Preview */}
        {mealHistory.length > 1 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Recent History</Text>
            {mealHistory
              .filter(day => day.date !== formatDate(selectedDate))
              .slice(0, 5)
              .map(day => {
                const dayNutrition = calculateDayTotalNutrition(day);
                const dayDate = new Date(day.date);
                return (
                  <TouchableOpacity 
                    key={day.id}
                    style={styles.historyItem}
                    onPress={() => setSelectedDate(dayDate)}
                  >
                    <View style={styles.historyItemInfo}>
                      <Text style={styles.historyItemDate}>
                        {formatDisplayDate(dayDate)}
                      </Text>
                      <Text style={styles.historyItemNutrition}>
                        {Math.round(dayNutrition.calories)} cal • {Math.round(dayNutrition.protein)}g protein
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#999" />
                  </TouchableOpacity>
                );
              })
            }
          </View>
        )}
      </ScrollView>

      {/* Quick Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.datePickerOverlay}>
          <View style={styles.datePickerContainer}>
            <View style={styles.datePickerHeader}>
              <Text style={styles.datePickerTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Ionicons name="close" size={20} color="#333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView>
              {getQuickDateOptions().map(date => (
                <TouchableOpacity
                  key={date.toISOString()}
                  style={[
                    styles.dateOption,
                    formatDate(date) === formatDate(selectedDate) && styles.selectedDateOption
                  ]}
                  onPress={() => {
                    setSelectedDate(date);
                    setShowDatePicker(false);
                  }}
                >
                  <Text style={[
                    styles.dateOptionText,
                    formatDate(date) === formatDate(selectedDate) && styles.selectedDateOptionText
                  ]}>
                    {formatDisplayDate(date)}
                  </Text>
                  <Text style={styles.dateOptionFull}>
                    {date.toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Food Picker Modal - Same as before */}
      <Modal
        visible={showFoodPicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose Food</Text>
            <TouchableOpacity
              onPress={() => setShowFoodPicker(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={22} color="#333" />
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.searchInput}
            placeholder="Search foods..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          
          <FlatList
            data={filteredFoods}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.foodOption}
                onPress={() => selectFood(item)}
              >
                <View style={styles.foodOptionInfo}>
                  <Text style={styles.foodOptionName}>{item.name}</Text>
                  <Text style={styles.foodOptionDetails}>
                    {item.urduName} • {item.nutritionPer100g.calories} cal
                  </Text>
                  {isSpoonFriendly(item) && (
                    <Text style={styles.spoonFriendly}>🥄 Spoon measurements</Text>
                  )}
                </View>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{item.category}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>

      {/* Quantity Picker Modal - Same as before */}
      <Modal
        visible={showQuantityPicker}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.quantityModalOverlay}>
          <View style={styles.quantityModalContainer}>
            <View style={styles.quantityModalHeader}>
              <Text style={styles.quantityModalTitle}>
                How much {selectedFood?.name}?
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowQuantityPicker(false);
                  setSelectedFood(null);
                }}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={20} color="#333" />
              </TouchableOpacity>
            </View>

            {/* Measurement Type Selector */}
            <View style={styles.measurementTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.measurementTypeButton,
                  selectedMeasurement === 'serving' && styles.selectedMeasurementType
                ]}
                onPress={() => setSelectedMeasurement('serving')}
              >
                <Text style={[
                  styles.measurementTypeText,
                  selectedMeasurement === 'serving' && styles.selectedMeasurementTypeText
                ]}>
                  Servings
                </Text>
              </TouchableOpacity>
              
              {selectedFood && isSpoonFriendly(selectedFood) && (
                <>
                  <TouchableOpacity
                    style={[
                      styles.measurementTypeButton,
                      selectedMeasurement === 'teaspoon' && styles.selectedMeasurementType
                    ]}
                    onPress={() => setSelectedMeasurement('teaspoon')}
                  >
                    <Text style={[
                      styles.measurementTypeText,
                      selectedMeasurement === 'teaspoon' && styles.selectedMeasurementTypeText
                    ]}>
                      tsp
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.measurementTypeButton,
                      selectedMeasurement === 'tablespoon' && styles.selectedMeasurementType
                    ]}
                    onPress={() => setSelectedMeasurement('tablespoon')}
                  >
                    <Text style={[
                      styles.measurementTypeText,
                      selectedMeasurement === 'tablespoon' && styles.selectedMeasurementTypeText
                    ]}>
                      tbsp
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            {/* Quantity Grid */}
            <View style={styles.quantityGrid}>
              {(selectedMeasurement === 'serving' ? SERVING_QUANTITIES : SPOON_QUANTITIES).map((quantity) => (
                <TouchableOpacity
                  key={quantity}
                  style={[
                    styles.quantityOption,
                    selectedQuantity === quantity && styles.selectedQuantityOption
                  ]}
                  onPress={() => setSelectedQuantity(quantity)}
                >
                  <Text style={[
                    styles.quantityOptionText,
                    selectedQuantity === quantity && styles.selectedQuantityOptionText
                  ]}>
                    {formatQuantityWithMeasurement(quantity, selectedMeasurement)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Nutrition Preview */}
            {selectedFood && (
              <View style={styles.nutritionPreview}>
                <View style={styles.nutritionPreviewGrid}>
                  {(() => {
                    const nutrition = calculateNutritionForQuantity(selectedFood, selectedQuantity, selectedMeasurement);
                    return (
                      <>
                        <View style={styles.nutritionPreviewItem}>
                          <Text style={styles.nutritionPreviewValue}>
                            {Math.round(nutrition.calories)}
                          </Text>
                          <Text style={styles.nutritionPreviewLabel}>cal</Text>
                        </View>
                        <View style={styles.nutritionPreviewItem}>
                          <Text style={styles.nutritionPreviewValue}>
                            {Math.round(nutrition.protein)}g
                          </Text>
                          <Text style={styles.nutritionPreviewLabel}>protein</Text>
                        </View>
                      </>
                    );
                  })()}
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.addFoodButton}
              onPress={() => selectedFood && addFoodToMeal(selectedFood, selectedQuantity, selectedMeasurement)}
            >
              <Text style={styles.addFoodButtonText}>
                Add to {currentMealType}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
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
    backgroundColor: '#FFF0EC',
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
  dailySummary: {
    backgroundColor: 'white',
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF6B35',
  },
  content: {
    flex: 1,
    padding: 16,
    paddingTop: 0,
  },
  mealSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF0EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nutritionSummary: {
    backgroundColor: '#F8F9FA',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  nutritionText: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  foodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  foodDetails: {
    fontSize: 11,
    color: '#666',
  },
  removeButton: {
    padding: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 16,
    fontSize: 12,
  },
  historySection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  historyItemInfo: {
    flex: 1,
  },
  historyItemDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  historyItemNutrition: {
    fontSize: 11,
    color: '#666',
  },
  datePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    width: '85%',
    maxHeight: '70%',
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  datePickerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  dateOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  selectedDateOption: {
    backgroundColor: '#FFF0EC',
  },
  dateOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  selectedDateOptionText: {
    color: '#FF6B35',
  },
  dateOptionFull: {
    fontSize: 11,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  searchInput: {
    margin: 16,
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    fontSize: 14,
  },
  foodOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  foodOptionInfo: {
    flex: 1,
  },
  foodOptionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  foodOptionDetails: {
    fontSize: 11,
    color: '#666',
    marginBottom: 1,
  },
  spoonFriendly: {
    fontSize: 9,
    color: '#FF6B35',
    fontWeight: '600',
  },
  categoryBadge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 9,
    color: 'white',
    fontWeight: '600',
  },
  quantityModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityModalContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    width: '85%',
    maxHeight: '70%',
  },
  quantityModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  quantityModalTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  measurementTypeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  measurementTypeButton: {
    flex: 1,
    padding: 8,
    backgroundColor: '#F1F3F4',
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedMeasurementType: {
    backgroundColor: '#FF6B35',
  },
  measurementTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  selectedMeasurementTypeText: {
    color: 'white',
  },
  quantityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quantityOption: {
    width: '30%',
    padding: 8,
    backgroundColor: '#F1F3F4',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedQuantityOption: {
    backgroundColor: '#FF6B35',
  },
  quantityOptionText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  selectedQuantityOptionText: {
    color: 'white',
  },
  nutritionPreview: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  nutritionPreviewGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionPreviewItem: {
    alignItems: 'center',
  },
  nutritionPreviewValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 2,
  },
  nutritionPreviewLabel: {
    fontSize: 9,
    color: '#666',
  },
  addFoodButton: {
    backgroundColor: '#FF6B35',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addFoodButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});