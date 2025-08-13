// components/UserProfileSettings.tsx - Fixed version with NO automatic alerts
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  UserProfile, 
  saveUserProfile, 
  loadUserProfile,
  getRecommendedCalories,
  getRecommendedProtein,
  calculatePersonalizedTargets,
  DEFAULT_DAILY_TARGETS
} from '../types/Food';

interface UserProfileSettingsProps {
  visible: boolean;
  onClose: () => void;
  onProfileUpdate: (profile: UserProfile) => void;
}

export default function UserProfileSettings({ visible, onClose, onProfileUpdate }: UserProfileSettingsProps) {
  const [profile, setProfile] = useState<UserProfile>({
    id: 'user-1',
    name: '',
    age: undefined,
    weight: undefined,
    height: undefined,
    gender: undefined,
    activityLevel: 'moderate',
    goal: 'maintain',
    customCalories: undefined,
    customProtein: undefined,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);

  useEffect(() => {
    if (visible) {
      loadProfile();
    }
  }, [visible]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const savedProfile = await loadUserProfile();
      if (savedProfile) {
        console.log('Loaded profile in settings:', savedProfile);
        setProfile(savedProfile);
      } else {
        console.log('No saved profile found, using defaults');
      }
    } catch (error) {
      console.error('Error loading profile in settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // FIXED: Use default values so no popups ever appear
  const calculateRecommended = () => {
    // Use default values if user hasn't provided their own
    const weight = profile.weight || 65;
    const height = profile.height || 170;
    const age = profile.age || 25;
    const gender = profile.gender || 'male';

    const calories = getRecommendedCalories(
      weight,
      height,
      age,
      gender,
      profile.activityLevel
    );
    
    const protein = getRecommendedProtein(weight, profile.activityLevel);

    return { calories, protein };
  };

  // Always show recommendations since we have defaults
  const canShowRecommendations = () => {
    return true; // Always true since we use defaults
  };

  // Handle showing recommendations - now always works
  const handleShowRecommendations = () => {
    setShowRecommendations(true);
  };

  const useRecommended = () => {
    const recommended = calculateRecommended();
    if (recommended) {
      setProfile(prev => ({
        ...prev,
        customCalories: recommended.calories,
        customProtein: recommended.protein
      }));
      setShowRecommendations(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      console.log('Attempting to save profile:', profile);
      
      const success = await saveUserProfile(profile);
      
      if (success) {
        console.log('Profile saved successfully');
        onProfileUpdate(profile);
        Alert.alert('Success', 'Profile saved successfully!', [
          { text: 'OK', onPress: () => onClose() }
        ]);
      } else {
        throw new Error('Save operation returned false');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetToDefaults = () => {
    setProfile(prev => ({
      ...prev,
      customCalories: DEFAULT_DAILY_TARGETS.calories,
      customProtein: DEFAULT_DAILY_TARGETS.protein
    }));
  };

  const validateAndClose = () => {
    onClose();
  };

  const ActivityButton = ({ level, label }: { level: string, label: string }) => (
    <TouchableOpacity
      style={[
        styles.optionButton,
        profile.activityLevel === level && styles.selectedOption
      ]}
      onPress={() => setProfile(prev => ({ ...prev, activityLevel: level as any }))}
    >
      <Text style={[
        styles.optionText,
        profile.activityLevel === level && styles.selectedOptionText
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  // Get recommendations - now always available with defaults
  const recommended = calculateRecommended();

  if (isLoading) {
    return (
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile & Nutrition Goals</Text>
          <TouchableOpacity onPress={validateAndClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Basic Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👤 Basic Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name (Optional)</Text>
              <TextInput
                style={styles.input}
                value={profile.name || ''}
                onChangeText={(text) => setProfile(prev => ({ ...prev, name: text }))}
                placeholder="Enter your name"
              />
            </View>

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={profile.age?.toString() || ''}
                  onChangeText={(text) => {
                    const age = text ? parseInt(text) : undefined;
                    setProfile(prev => ({ ...prev, age }));
                  }}
                  placeholder="25"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={profile.weight?.toString() || ''}
                  onChangeText={(text) => {
                    const weight = text ? parseFloat(text) : undefined;
                    setProfile(prev => ({ ...prev, weight }));
                  }}
                  placeholder="70"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput
                style={styles.input}
                value={profile.height?.toString() || ''}
                onChangeText={(text) => {
                  const height = text ? parseInt(text) : undefined;
                  setProfile(prev => ({ ...prev, height }));
                }}
                placeholder="170"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.row}>
                {(['male', 'female', 'other'] as const).map((gender) => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      styles.genderButton,
                      profile.gender === gender && styles.selectedOption
                    ]}
                    onPress={() => setProfile(prev => ({ ...prev, gender: gender as 'male' | 'female' | 'other' }))}
                  >
                    <Text style={[
                      styles.optionText,
                      profile.gender === gender && styles.selectedOptionText
                    ]}>
                      {gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Activity Level */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏃‍♂️ Activity Level</Text>
            <ActivityButton level="sedentary" label="Sedentary (desk job)" />
            <ActivityButton level="light" label="Light (1-3 days/week)" />
            <ActivityButton level="moderate" label="Moderate (3-5 days/week)" />
            <ActivityButton level="active" label="Active (6-7 days/week)" />
            <ActivityButton level="very_active" label="Very Active (2x/day)" />
          </View>

          {/* Goals */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎯 Goal</Text>
            <View style={styles.row}>
              {(['lose', 'maintain', 'gain'] as const).map((goal) => (
                <TouchableOpacity
                  key={goal}
                  style={[
                    styles.goalButton,
                    profile.goal === goal && styles.selectedOption
                  ]}
                  onPress={() => setProfile(prev => ({ ...prev, goal }))}
                >
                  <Text style={[
                    styles.optionText,
                    profile.goal === goal && styles.selectedOptionText
                  ]}>
                    {goal === 'lose' ? 'Lose Weight' : goal === 'gain' ? 'Gain Weight' : 'Maintain'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Custom Targets */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 Nutrition Targets</Text>
            
            {/* Always show recommendations card since we have defaults */}
            <View style={styles.recommendedCard}>
              <Text style={styles.recommendedTitle}>💡 Recommended for you:</Text>
              <Text style={styles.recommendedText}>
                🔥 {recommended.calories} calories/day
              </Text>
              <Text style={styles.recommendedText}>
                💪 {recommended.protein}g protein/day
              </Text>
              {(!profile.weight || !profile.height || !profile.age || !profile.gender) && (
                <Text style={styles.defaultNote}>
                  ℹ️ Based on default values. Enter your details above for personalized recommendations.
                </Text>
              )}
              <TouchableOpacity style={styles.useRecommendedButton} onPress={useRecommended}>
                <Text style={styles.useRecommendedText}>Use Recommended</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Daily Calories</Text>
                <TextInput
                  style={styles.input}
                  value={profile.customCalories?.toString() || ''}
                  onChangeText={(text) => {
                    const calories = text ? parseInt(text) : undefined;
                    setProfile(prev => ({ ...prev, customCalories: calories }));
                  }}
                  placeholder="2000"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Daily Protein (g)</Text>
                <TextInput
                  style={styles.input}
                  value={profile.customProtein?.toString() || ''}
                  onChangeText={(text) => {
                    const protein = text ? parseInt(text) : undefined;
                    setProfile(prev => ({ ...prev, customProtein: protein }));
                  }}
                  placeholder="50"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.resetButton} onPress={resetToDefaults}>
              <Text style={styles.resetButtonText}>Reset to Defaults</Text>
            </TouchableOpacity>
          </View>

          {/* Preview */}
          {(profile.customCalories || profile.customProtein) && (
            <View style={styles.previewSection}>
              <Text style={styles.sectionTitle}>📋 Your Current Targets</Text>
              <View style={styles.previewCard}>
                <Text style={styles.previewText}>
                  🔥 Daily Calories: {profile.customCalories || DEFAULT_DAILY_TARGETS.calories}
                </Text>
                <Text style={styles.previewText}>
                  💪 Daily Protein: {profile.customProtein || DEFAULT_DAILY_TARGETS.protein}g
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.saveButton, isLoading && styles.disabledButton]} 
            onPress={handleSave}
            disabled={isLoading}
          >
            <Text style={styles.saveButtonText}>
              {isLoading ? 'Saving...' : 'Save Profile'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F8F9FA',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  optionButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginBottom: 8,
    backgroundColor: '#F8F9FA',
  },
  selectedOption: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  selectedOptionText: {
    color: 'white',
  },
  genderButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#F8F9FA',
  },
  goalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#F8F9FA',
  },
  recommendedCard: {
    backgroundColor: '#FFF0EC',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  recommendedTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 8,
  },
  recommendedText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  defaultNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: 8,
  },
  useRecommendedButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 6,
    padding: 8,
    marginTop: 8,
  },
  useRecommendedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  resetButton: {
    backgroundColor: '#F1F3F4',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  resetButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  previewSection: {
    marginBottom: 20,
  },
  previewCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  previewText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  footer: {
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  saveButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    padding: 16,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});