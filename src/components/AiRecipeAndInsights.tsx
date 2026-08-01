import React, { useState } from 'react';
import { 
  Sparkles, 
  ChefHat, 
  BrainCircuit, 
  Clock, 
  Flame, 
  Plus, 
  Check, 
  Utensils, 
  Heart, 
  Loader2,
  Lightbulb,
  BookmarkPlus
} from 'lucide-react';
import { Recipe, HealthInsight, ClientProfile, NutrientLog, MealItem } from '../types';
import { sampleRecipes } from '../data/mockData';

interface AiRecipeAndInsightsProps {
  clientProfile: ClientProfile;
  nutrientLog: NutrientLog;
  onAddRecipeToMealPlan: (meal: MealItem) => void;
}

const commonIngredients = [
  'Yulaf', 'Avokado', 'Yumurta', 'Süzme Yoğurt', 'Tavuk Göğsü', 
  'Somon', 'Ispanak', 'Chia Tohumu', 'Ceviz', 'Kinoa', 'Enginar', 'Yeşil Elma'
];

export const AiRecipeAndInsights: React.FC<AiRecipeAndInsightsProps> = ({
  clientProfile,
  nutrientLog,
  onAddRecipeToMealPlan,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'recipe' | 'insight'>('recipe');

  // AI Recipe State
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(['Yulaf', 'Chia Tohumu', 'Yeşil Elma']);
  const [customIngredient, setCustomIngredient] = useState('');
  const [recipeGoal, setRecipeGoal] = useState('kilo_verme');
  const [mealType, setMealType] = useState('Kahvaltı');
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(sampleRecipes[0]);

  // AI Health Insight State
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
  const [generatedInsight, setGeneratedInsight] = useState<HealthInsight | null>({
    id: 'hi-1',
    date: '31 Temmuz 2026',
    title: 'Protein ve Hidrasyon Dengesi Harika! 🌿',
    summary: 'İkra Çoban Klinik Yorumu: Bugün kahvaltıdaki yulaf kasesi ve öğle yeşil çayı ile metabolizmanızı yüksek tutmayı başardınız.',
    recommendations: [
      'Akşam yemeğinde sebze porsiyonunu artırarak lif alımını destekleyin.',
      'Su tüketiminiz 1.75L seviyesinde, yatmadan önce 2 bardak daha su içelim.',
      'Yarın sabah aç karnına 15 dakikalık hafif esneme yürüyüşü ekleyebilirsiniz.'
    ],
    type: 'positive',
    macroFeedback: 'Günlük protein hedefinizin %58\'ini tamamladınız. Akşam yemeğinde mercimek veya balık ile dengelenecektir.'
  });

  const toggleIngredient = (ing: string) => {
    if (selectedIngredients.includes(ing)) {
      setSelectedIngredients(selectedIngredients.filter((i) => i !== ing));
    } else {
      setSelectedIngredients([...selectedIngredients, ing]);
    }
  };

  const handleAddCustomIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customIngredient.trim()) return;
    if (!selectedIngredients.includes(customIngredient)) {
      setSelectedIngredients([...selectedIngredients, customIngredient]);
    }
    setCustomIngredient('');
  };

  const handleGenerateRecipe = async () => {
    setIsGeneratingRecipe(true);
    try {
      const response = await fetch('/api/gemini/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          goal: recipeGoal,
          mealType: mealType,
          caloriesMax: 450,
        }),
      });

      const data = await response.json();
      if (data.success && data.recipe) {
        setGeneratedRecipe({
          ...data.recipe,
          id: 'rec-' + Date.now(),
        });
      }
    } catch (err) {
      console.error('Recipe gen error:', err);
    } finally {
      setIsGeneratingRecipe(false);
    }
  };

  const handleGenerateInsight = async () => {
    setIsGeneratingInsight(true);
    try {
      const response = await fetch('/api/gemini/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientProfile: clientProfile,
          loggedFoods: nutrientLog.loggedFoods,
          waterIntake: nutrientLog.waterIntake,
        }),
      });

      const data = await response.json();
      if (data.success && data.insight) {
        setGeneratedInsight({
          ...data.insight,
          id: 'ins-' + Date.now(),
          date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
        });
      }
    } catch (err) {
      console.error('Insight gen error:', err);
    } finally {
      setIsGeneratingInsight(false);
    }
  };

  const handleSaveToMealPlan = (rec: Recipe) => {
    const newMeal: MealItem = {
      id: 'm-rec-' + Date.now(),
      category: rec.category.toLowerCase().includes('kahvaltı') ? 'kahvalti' : 'ogle',
      time: '12:30',
      title: rec.title,
      description: rec.description,
      calories: rec.calories,
      protein: rec.protein,
      carbs: rec.carbs,
      fat: rec.fat,
      completed: false,
      dietitianNote: rec.dietitianTip,
    };
    onAddRecipeToMealPlan(newMeal);
    alert('Tarif bugünkü öğün planınıza eklendi! 🌿');
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Tab Switcher: Recipe Generator vs Health Insights */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center gap-1 border border-slate-200">
        <button
          onClick={() => setActiveSubTab('recipe')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'recipe'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ChefHat className="w-4 h-4 text-emerald-600" /> Yapay Zeka Tarif Üretici
        </button>
        <button
          onClick={() => setActiveSubTab('insight')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'insight'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BrainCircuit className="w-4 h-4 text-emerald-600" /> Sağlık & Beslenme Analizcisi
        </button>
      </div>

      {/* SUB-TAB 1: AI RECIPE GENERATOR */}
      {activeSubTab === 'recipe' && (
        <div className="space-y-5">
          {/* Ingredient Picker Form */}
          <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Dolaptaki Malzemelerle Özel Tarif</h3>
                <p className="text-xs text-slate-500">
                  Diyetisyen İkra Çoban onaylı lezzetli ve kalori kontrollü tarifler üretin.
                </p>
              </div>
            </div>

            {/* Quick Ingredient Chips */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Elinizdeki Malzemeleri Seçin:</label>
              <div className="flex flex-wrap gap-1.5">
                {commonIngredients.map((ing, idx) => {
                  const isSelected = selectedIngredients.includes(ing);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleIngredient(ing)}
                      className={`text-xs px-3 py-1.5 rounded-full transition-all flex items-center gap-1 font-medium ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />} {ing}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Ingredient Input */}
            <form onSubmit={handleAddCustomIngredient} className="flex gap-2">
              <input
                type="text"
                value={customIngredient}
                onChange={(e) => setCustomIngredient(e.target.value)}
                placeholder="Başka bir malzeme ekle (ör. Mantar, Dereotu)..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                + Ekle
              </button>
            </form>

            {/* Options Row */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Öğün Tipi</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                >
                  <option value="Kahvaltı">Kahvaltı</option>
                  <option value="Öğle Yemeği">Öğle Yemeği</option>
                  <option value="Akşam Yemeği">Akşam Yemeği</option>
                  <option value="Ara Öğün / Tatlı">Ara Öğün / Tatlı</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Beslenme Hedefi</label>
                <select
                  value={recipeGoal}
                  onChange={(e) => setRecipeGoal(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                >
                  <option value="kilo_verme">Yağ Yakımı & Kilo Verme</option>
                  <option value="kas_kazanimi">Protein Ağırlıklı (Kas Kazanımı)</option>
                  <option value="detoks">Detoks & Ödem Atıcı</option>
                  <option value="glutensiz">Glütensiz Hassasiyet</option>
                </select>
              </div>
            </div>

            {/* Submit Generate Button */}
            <button
              onClick={handleGenerateRecipe}
              disabled={isGeneratingRecipe}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-2xl text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isGeneratingRecipe ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Diyetisyen İkra AI Tarifi Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>İkra AI Tarif Üret</span>
                </>
              )}
            </button>
          </div>

          {/* Generated Recipe Result Card */}
          {generatedRecipe && (
            <div className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100">
                    {generatedRecipe.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{generatedRecipe.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{generatedRecipe.description}</p>
                </div>

                <button
                  onClick={() => handleSaveToMealPlan(generatedRecipe)}
                  className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-1 border border-emerald-200 shrink-0"
                  title="Öğün Planına Ekle"
                >
                  <BookmarkPlus className="w-4 h-4" /> Plana Ekle
                </button>
              </div>

              {/* Prep time & Macros */}
              <div className="grid grid-cols-4 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Süre</span>
                  <span className="font-bold text-slate-700 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" /> {generatedRecipe.prepTime}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Kalori</span>
                  <span className="font-bold text-emerald-700">{generatedRecipe.calories} kcal</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Protein</span>
                  <span className="font-bold text-blue-600">{generatedRecipe.protein}g</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Karb / Yağ</span>
                  <span className="font-bold text-amber-600">{generatedRecipe.carbs}g / {generatedRecipe.fat}g</span>
                </div>
              </div>

              {/* Ingredients & Instructions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
                <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100/80 space-y-2">
                  <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5" /> Malzeme Listesi
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {generatedRecipe.ingredients.map((ing, idx) => (
                      <li key={idx}>{ing}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ChefHat className="w-3.5 h-3.5" /> Adım Adım Hazırlanışı
                  </h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-700">
                    {generatedRecipe.instructions.map((inst, idx) => (
                      <li key={idx}>{inst}</li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Dietitian Tip */}
              {generatedRecipe.dietitianTip && (
                <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-3.5 rounded-2xl border border-emerald-200/80 flex items-start gap-2.5 text-xs text-emerald-950">
                  <div className="w-7 h-7 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    İÇ
                  </div>
                  <div>
                    <span className="font-bold text-emerald-900 block text-[11px]">
                      🌿 Diyetisyen İkra Çoban'ın Özel Beslenme Tavsiyesi
                    </span>
                    <p className="mt-0.5">{generatedRecipe.dietitianTip}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: AI HEALTH INSIGHTS */}
      {activeSubTab === 'insight' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Günün Sağlık & Beslenme Analizi</h3>
                  <p className="text-xs text-slate-500">
                    Yapay zeka beslenme motoru bugün kaydettiğiniz besinleri analiz eder.
                  </p>
                </div>
              </div>

              <button
                onClick={handleGenerateInsight}
                disabled={isGeneratingInsight}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                {isGeneratingInsight ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Yeniden Analiz Et</span>
              </button>
            </div>
          </div>

          {/* Render Insight Card */}
          {generatedInsight && (
            <div className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  {generatedInsight.date} Değerlendirmesi
                </span>
                <span className="text-xs text-slate-400">Diyetisyen İkra AI Algoritması</span>
              </div>

              <h3 className="text-base font-bold text-slate-900">{generatedInsight.title}</h3>

              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                {generatedInsight.summary}
              </p>

              {/* Macro Feedback Box */}
              <div className="bg-blue-50/60 p-3.5 rounded-2xl border border-blue-100 text-xs text-blue-900 space-y-1">
                <span className="font-bold text-blue-800 flex items-center gap-1">
                  <Lightbulb className="w-4 h-4 text-blue-600" /> Makro ve Kalori Dengesi Yorumu
                </span>
                <p>{generatedInsight.macroFeedback}</p>
              </div>

              {/* Recommendations */}
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-slate-800">🎯 İkra Hanım'dan 3 Önemli Aksiyon Önerisi:</h4>
                <div className="space-y-2">
                  {generatedInsight.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100 text-emerald-950">
                      <div className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <p className="leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
