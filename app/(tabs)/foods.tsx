// app/(tabs)/foods.tsx
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { DESI_FOODS } from '../../data/desifoods';
import { Food } from '../../types/Food';

const CATEGORIES = ['all', 'rice', 'bread', 'curry', 'meat', 'vegetable', 'snack', 'sweet', 'drink', 'dal', 'seafood'];
const REGIONS = ['all', 'pakistani', 'indian', 'bangladeshi', 'general'];

export default function FoodsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const filteredFoods = DESI_FOODS.filter(food => {
    const matchesSearch = 
      food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.urduName?.includes(searchQuery) ||
      food.hindiName?.includes(searchQuery) ||
      food.ingredients.some(ingredient => 
        ingredient.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    const matchesRegion = selectedRegion === 'all' || food.region === selectedRegion;
    
    return matchesSearch && matchesCategory && matchesRegion;
  });

  const getCategoryIcon = (category: string) => {
    const icons = {
      rice: '🍚',
      bread: '🥖',
      curry: '🍛',
      meat: '🍖',
      vegetable: '🥬',
      snack: '🍿',
      sweet: '🍯',
      drink: '🥤',
      dal: '🫘',
      seafood: '🐟',
      all: '🍽️'
    };
    return icons[category as keyof typeof icons] || '🍽️';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#00C851';
      case 'medium': return '#FF8800';
      case 'hard': return '#FF4444';
      default: return '#666';
    }
  };

  const FoodCard = ({ food }: { food: Food }) => (
    <TouchableOpacity
      style={styles.foodCard}
      onPress={() => {
        setSelectedFood(food);
        setShowDetail(true);
      }}
    >
      <View style={styles.foodCardHeader}>
        <Text style={styles.foodCardTitle}>{food.name}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryEmoji}>{getCategoryIcon(food.category)}</Text>
        </View>
      </View>
      
      <Text style={styles.foodCardSubtitle}>
        {food.urduName} • {food.hindiName}
      </Text>
      
      <View style={styles.nutritionPreview}>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{food.nutritionPer100g.calories}</Text>
          <Text style={styles.nutritionLabel}>cal</Text>
        </View>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{food.nutritionPer100g.protein}g</Text>
          <Text style={styles.nutritionLabel}>protein</Text>
        </View>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{food.nutritionPer100g.carbs}g</Text>
          <Text style={styles.nutritionLabel}>carbs</Text>
        </View>
      </View>
      
      <View style={styles.foodMeta}>
        <View style={styles.difficultyBadge}>
          <View style={[styles.difficultyDot, { backgroundColor: getDifficultyColor(food.difficulty) }]} />
          <Text style={styles.difficultyText}>{food.difficulty}</Text>
        </View>
        <Text style={styles.cookingTime}>{food.cookingTime} min</Text>
      </View>
    </TouchableOpacity>
  );

  const DetailModal = ({ food }: { food: Food }) => (
    <Modal
      visible={showDetail}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{food.name}</Text>
          <TouchableOpacity
            onPress={() => setShowDetail(false)}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.foodDetailHeader}>
            <Text style={styles.foodDetailTitle}>{food.name}</Text>
            <Text style={styles.foodDetailSubtitle}>
              {food.urduName} • {food.hindiName}
            </Text>
            <Text style={styles.foodDescription}>{food.description}</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.sectionTitle}>📊 Nutrition (per 100g)</Text>
            <View style={styles.nutritionGrid}>
              <View style={styles.nutritionDetailItem}>
                <Text style={styles.nutritionDetailValue}>{food.nutritionPer100g.calories}</Text>
                <Text style={styles.nutritionDetailLabel}>Calories</Text>
              </View>
              <View style={styles.nutritionDetailItem}>
                <Text style={styles.nutritionDetailValue}>{food.nutritionPer100g.protein}g</Text>
                <Text style={styles.nutritionDetailLabel}>Protein</Text>
              </View>
              <View style={styles.nutritionDetailItem}>
                <Text style={styles.nutritionDetailValue}>{food.nutritionPer100g.carbs}g</Text>
                <Text style={styles.nutritionDetailLabel}>Carbs</Text>
              </View>
              <View style={styles.nutritionDetailItem}>
                <Text style={styles.nutritionDetailValue}>{food.nutritionPer100g.fat}g</Text>
                <Text style={styles.nutritionDetailLabel}>Fat</Text>
              </View>
              <View style={styles.nutritionDetailItem}>
                <Text style={styles.nutritionDetailValue}>{food.nutritionPer100g.fiber}g</Text>
                <Text style={styles.nutritionDetailLabel}>Fiber</Text>
              </View>
              <View style={styles.nutritionDetailItem}>
                <Text style={styles.nutritionDetailValue}>{food.nutritionPer100g.calcium}mg</Text>
                <Text style={styles.nutritionDetailLabel}>Calcium</Text>
              </View>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.sectionTitle}>🥘 Ingredients</Text>
            <View style={styles.ingredientsList}>
              {food.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.ingredientItem}>
                  <Text style={styles.ingredientText}>• {ingredient}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.sectionTitle}>ℹ️ Details</Text>
            <View style={styles.detailInfo}>
              <View style={styles.detailInfoRow}>
                <Text style={styles.detailInfoLabel}>Serving Size:</Text>
                <Text style={styles.detailInfoValue}>{food.servingSize}</Text>
              </View>
              <View style={styles.detailInfoRow}>
                <Text style={styles.detailInfoLabel}>Region:</Text>
                <Text style={styles.detailInfoValue}>{food.region}</Text>
              </View>
              <View style={styles.detailInfoRow}>
                <Text style={styles.detailInfoLabel}>Category:</Text>
                <Text style={styles.detailInfoValue}>{food.category}</Text>
              </View>
              <View style={styles.detailInfoRow}>
                <Text style={styles.detailInfoLabel}>Cooking Time:</Text>
                <Text style={styles.detailInfoValue}>{food.cookingTime} minutes</Text>
              </View>
              <View style={styles.detailInfoRow}>
                <Text style={styles.detailInfoLabel}>Difficulty:</Text>
                <Text style={[styles.detailInfoValue, { color: getDifficultyColor(food.difficulty) }]}>
                  {food.difficulty}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#00b894', '#00cec9']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Desi Foods Database</Text>
        <Text style={styles.headerSubtitle}>
          {filteredFoods.length} authentic subcontinent dishes
        </Text>
      </LinearGradient>

      {/* Search and Filters */}
      <View style={styles.filtersContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search foods (English/Urdu/Hindi)..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterButton,
                selectedCategory === category && styles.selectedFilterButton
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={styles.filterEmoji}>{getCategoryIcon(category)}</Text>
              <Text style={[
                styles.filterText,
                selectedCategory === category && styles.selectedFilterText
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          {REGIONS.map((region) => (
            <TouchableOpacity
              key={region}
              style={[
                styles.regionButton,
                selectedRegion === region && styles.selectedRegionButton
              ]}
              onPress={() => setSelectedRegion(region)}
            >
              <Text style={[
                styles.regionText,
                selectedRegion === region && styles.selectedRegionText
              ]}>
                {region}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Foods List */}
      <FlatList
        data={filteredFoods}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FoodCard food={item} />}
        contentContainerStyle={styles.foodsList}
        showsVerticalScrollIndicator={false}
        numColumns={1}
      />

      {/* Detail Modal */}
      {selectedFood && <DetailModal food={selectedFood} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  filtersContainer: {
    backgroundColor: 'white',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  searchInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  filterScroll: {
    marginBottom: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#F1F3F4',
  },
  selectedFilterButton: {
    backgroundColor: '#00b894',
  },
  filterEmoji: {
    fontSize: 16,
    marginRight: 5,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'capitalize',
  },
  selectedFilterText: {
    color: 'white',
  },
  regionButton: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    marginRight: 10,
    borderRadius: 15,
    backgroundColor: '#F1F3F4',
  },
  selectedRegionButton: {
    backgroundColor: '#00cec9',
  },
  regionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'capitalize',
  },
  selectedRegionText: {
    color: 'white',
  },
  foodsList: {
    padding: 20,
  },
  foodCard: {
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
  foodCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  foodCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  categoryBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryEmoji: {
    fontSize: 20,
  },
  foodCardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  nutritionPreview: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00b894',
    marginBottom: 2,
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#666',
  },
  foodMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  difficultyText: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  cookingTime: {
    fontSize: 12,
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  foodDetailHeader: {
    marginBottom: 25,
  },
  foodDetailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  foodDetailSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  foodDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  detailSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  nutritionDetailItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  nutritionDetailValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00b894',
    marginBottom: 5,
  },
  nutritionDetailLabel: {
    fontSize: 12,
    color: '#666',
  },
  ingredientsList: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
  },
  ingredientItem: {
    marginBottom: 5,
  },
  ingredientText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  detailInfo: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
  },
  detailInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  detailInfoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  detailInfoValue: {
    fontSize: 14,
    color: '#333',
    textTransform: 'capitalize',
  },
});