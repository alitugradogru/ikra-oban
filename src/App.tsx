import React, { useState } from 'react';
import { Header } from './components/Header';
import { MealPlanner } from './components/MealPlanner';
import { NutrientTracker } from './components/NutrientTracker';
import { ClientMessaging } from './components/ClientMessaging';
import { AiRecipeAndInsights } from './components/AiRecipeAndInsights';
import { ProfileSettings } from './components/ProfileSettings';
import { Navbar } from './components/Navbar';

import { 
  initialClientProfile, 
  initialMealPlan, 
  initialNutrientLog, 
  initialMessages 
} from './data/mockData';
import { ClientProfile, MealItem, NutrientLog, Message, LoggedFood } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('meals');
  const [isDietitianMode, setIsDietitianMode] = useState<boolean>(false);

  // State
  const [clientProfile, setClientProfile] = useState<ClientProfile>(initialClientProfile);
  const [meals, setMeals] = useState<MealItem[]>(initialMealPlan);
  const [nutrientLog, setNutrientLog] = useState<NutrientLog>(initialNutrientLog);
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  // Toggle meal completion and automatically synchronize logged nutrients
  const handleToggleMeal = (mealId: string) => {
    setMeals((prevMeals) =>
      prevMeals.map((m) => {
        if (m.id === mealId) {
          const updatedCompleted = !m.completed;

          // Recalculate nutrient log based on completed meals
          setTimeout(() => {
            recalculateLogFromMeals();
          }, 0);

          return { ...m, completed: updatedCompleted };
        }
        return m;
      })
    );
  };

  const recalculateLogFromMeals = () => {
    setMeals((currentMeals) => {
      const completed = currentMeals.filter((m) => m.completed);
      const totalCal = completed.reduce((sum, m) => sum + m.calories, 0);
      const totalProt = completed.reduce((sum, m) => sum + m.protein, 0);
      const totalCarb = completed.reduce((sum, m) => sum + m.carbs, 0);
      const totalFat = completed.reduce((sum, m) => sum + m.fat, 0);

      setNutrientLog((prev) => ({
        ...prev,
        totalCalories: totalCal,
        totalProtein: totalProt,
        totalCarbs: totalCarb,
        totalFat: totalFat,
      }));

      return currentMeals;
    });
  };

  // Water Intake Handler
  const handleAddWater = (amountLiters: number) => {
    setNutrientLog((prev) => ({
      ...prev,
      waterIntake: Number((prev.waterIntake + amountLiters).toFixed(2)),
    }));
  };

  // Add meal from dietitian mode or AI recipe save
  const handleAddMeal = (newMeal: MealItem) => {
    setMeals((prev) => [...prev, newMeal]);
  };

  // Add Logged Food manually or from search
  const handleAddLoggedFood = (food: LoggedFood) => {
    setNutrientLog((prev) => ({
      ...prev,
      totalCalories: prev.totalCalories + food.calories,
      totalProtein: prev.totalProtein + food.protein,
      totalCarbs: prev.totalCarbs + food.carbs,
      totalFat: prev.totalFat + food.fat,
      loggedFoods: [food, ...prev.loggedFoods],
    }));
  };

  // Remove Logged Food
  const handleRemoveLoggedFood = (foodId: string) => {
    setNutrientLog((prev) => {
      const target = prev.loggedFoods.find((f) => f.id === foodId);
      if (!target) return prev;
      return {
        ...prev,
        totalCalories: Math.max(0, prev.totalCalories - target.calories),
        totalProtein: Math.max(0, prev.totalProtein - target.protein),
        totalCarbs: Math.max(0, prev.totalCarbs - target.carbs),
        totalFat: Math.max(0, prev.totalFat - target.fat),
        loggedFoods: prev.loggedFoods.filter((f) => f.id !== foodId),
      };
    });
  };

  // Handle Client Messaging
  const handleSendMessage = (msg: Message) => {
    setMessages((prev) => [...prev, msg]);
  };

  // Request alternative meal from Ikra Coban
  const handleRequestAlternative = (mealTitle: string) => {
    setActiveTab('chat');
    const msgText = `Merhaba İkra Hanım, bugün diyet listemdeki "${mealTitle}" yerine alternatif olarak ne yiyebilirim?`;
    
    // Automatically post to chat
    const clientMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'client',
      text: msgText,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      read: true,
    };
    handleSendMessage(clientMsg);
  };

  const unreadCount = messages.filter((m) => m.sender === 'dietitian' && !m.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/40 via-white to-slate-50 text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Fixed Header */}
      <Header
        clientProfile={clientProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDietitianMode={isDietitianMode}
        setIsDietitianMode={setIsDietitianMode}
      />

      {/* Main Content Viewport */}
      <main className="max-w-4xl mx-auto px-4 py-4 sm:py-6">
        {activeTab === 'meals' && (
          <MealPlanner
            meals={meals}
            onToggleMeal={handleToggleMeal}
            waterIntake={nutrientLog.waterIntake}
            onAddWater={handleAddWater}
            isDietitianMode={isDietitianMode}
            onAddMeal={handleAddMeal}
            clientProfile={clientProfile}
            onRequestAlternative={handleRequestAlternative}
          />
        )}

        {activeTab === 'tracker' && (
          <NutrientTracker
            clientProfile={clientProfile}
            nutrientLog={nutrientLog}
            onAddLoggedFood={handleAddLoggedFood}
            onRemoveLoggedFood={handleRemoveLoggedFood}
          />
        )}

        {activeTab === 'chat' && (
          <ClientMessaging
            messages={messages}
            onSendMessage={handleSendMessage}
            clientProfile={clientProfile}
            isDietitianMode={isDietitianMode}
          />
        )}

        {activeTab === 'ai' && (
          <AiRecipeAndInsights
            clientProfile={clientProfile}
            nutrientLog={nutrientLog}
            onAddRecipeToMealPlan={handleAddMeal}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSettings
            clientProfile={clientProfile}
            onUpdateProfile={setClientProfile}
            meals={meals}
            nutrientLog={nutrientLog}
          />
        )}
      </main>

      {/* Mobile-First Bottom Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unreadMessagesCount={unreadCount}
      />
    </div>
  );
}
