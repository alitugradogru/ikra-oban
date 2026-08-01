import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  TrendingDown, 
  Flame, 
  Dumbbell, 
  Wheat, 
  PieChart, 
  Activity,
  Check,
  Scale
} from 'lucide-react';
import { ClientProfile, NutrientLog, LoggedFood, MealCategory } from '../types';
import { turkishFoodDatabase } from '../data/mockData';

interface NutrientTrackerProps {
  clientProfile: ClientProfile;
  nutrientLog: NutrientLog;
  onAddLoggedFood: (food: LoggedFood) => void;
  onRemoveLoggedFood: (id: string) => void;
}

export const NutrientTracker: React.FC<NutrientTrackerProps> = ({
  clientProfile,
  nutrientLog,
  onAddLoggedFood,
  onRemoveLoggedFood,
}) => {
  const [showLogModal, setShowLogModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Custom Food Form
  const [customName, setCustomName] = useState('');
  const [customCal, setCustomCal] = useState('');
  const [customProt, setCustomProt] = useState('');
  const [customCarb, setCustomCarb] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customCategory, setCustomCategory] = useState<MealCategory>('kahvalti');

  // Filter Turkish food database by search query
  const filteredDatabase = turkishFoodDatabase.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calProgress = Math.min(100, Math.round((nutrientLog.totalCalories / clientProfile.dailyCalorieTarget) * 100));
  const protProgress = Math.min(100, Math.round((nutrientLog.totalProtein / clientProfile.proteinTarget) * 100));
  const carbProgress = Math.min(100, Math.round((nutrientLog.totalCarbs / clientProfile.carbTarget) * 100));
  const fatProgress = Math.min(100, Math.round((nutrientLog.totalFat / clientProfile.fatTarget) * 100));

  const handleQuickAddFood = (item: typeof turkishFoodDatabase[0]) => {
    const food: LoggedFood = {
      id: 'lf-' + Date.now(),
      name: item.name,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      portion: item.portion,
      category: 'ogle',
      loggedAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };
    onAddLoggedFood(food);
    setShowLogModal(false);
    setSearchTerm('');
  };

  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const food: LoggedFood = {
      id: 'lf-' + Date.now(),
      name: customName,
      calories: Number(customCal) || 0,
      protein: Number(customProt) || 0,
      carbs: Number(customCarb) || 0,
      fat: Number(customFat) || 0,
      portion: '1 porsiyon',
      category: customCategory,
      loggedAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };

    onAddLoggedFood(food);
    setShowLogModal(false);
    setCustomName('');
    setCustomCal('');
    setCustomProt('');
    setCustomCarb('');
    setCustomFat('');
  };

  // Sample weekly weight tracking data
  const weightData = [
    { day: 'Pzt', weight: 65.8 },
    { day: 'Sal', weight: 65.5 },
    { day: 'Çar', weight: 65.2 },
    { day: 'Per', weight: 64.9 },
    { day: 'Cum', weight: 64.5 },
  ];

  return (
    <div className="space-y-5 pb-20">
      {/* Header Stat Card */}
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
              {nutrientLog.date}
            </span>
            <h2 className="text-lg font-bold text-slate-800 mt-1">Kişiselleştirilmiş Makro & Besin Dengesi</h2>
          </div>

          <button
            onClick={() => setShowLogModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Besin / Yemek Ekle
          </button>
        </div>

        {/* Big Calorie Ring Summary */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100/60 flex flex-col sm:flex-row items-center justify-around gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 flex items-center justify-center">
              {/* Circular SVG Progress */}
              <svg className="w-20 h-20 transform -rotate-90">
                <circle cx="40" cy="40" r="32" stroke="#e2e8f0" strokeWidth="8" fill="transparent" />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="#10b981"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 32}
                  strokeDashoffset={2 * Math.PI * 32 * (1 - calProgress / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <Flame className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800">%{calProgress}</span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">Tüketilen Toplam Kalori</div>
              <div className="text-2xl font-extrabold text-slate-900">
                {nutrientLog.totalCalories} <span className="text-sm font-medium text-slate-500">/ {clientProfile.dailyCalorieTarget} kcal</span>
              </div>
              <p className="text-xs text-emerald-700 font-medium mt-0.5">
                Kalan: {Math.max(0, clientProfile.dailyCalorieTarget - nutrientLog.totalCalories)} kcal
              </p>
            </div>
          </div>

          <div className="h-10 w-[1px] bg-emerald-200 hidden sm:block" />

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 w-full sm:w-auto text-center">
            <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
              <span className="text-[10px] text-slate-400 block font-medium">Hedef Kilo</span>
              <span className="text-sm font-bold text-slate-800">{clientProfile.targetWeight} kg</span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
              <span className="text-[10px] text-slate-400 block font-medium">Mevcut Kilo</span>
              <span className="text-sm font-bold text-emerald-600">{clientProfile.weight} kg</span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
              <span className="text-[10px] text-slate-400 block font-medium">Haftalık Fark</span>
              <span className="text-sm font-bold text-teal-600">-1.3 kg</span>
            </div>
          </div>
        </div>

        {/* Macro Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {/* Protein */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-blue-500" /> Protein
              </span>
              <span className="font-bold text-slate-900">
                {nutrientLog.totalProtein}g <span className="text-slate-400 font-normal">/ {clientProfile.proteinTarget}g</span>
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full" style={{ width: `${protProgress}%` }} />
            </div>
          </div>

          {/* Karbonhidrat */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Wheat className="w-3.5 h-3.5 text-amber-500" /> Karbonhidrat
              </span>
              <span className="font-bold text-slate-900">
                {nutrientLog.totalCarbs}g <span className="text-slate-400 font-normal">/ {clientProfile.carbTarget}g</span>
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full rounded-full" style={{ width: `${carbProgress}%` }} />
            </div>
          </div>

          {/* Yağ */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <PieChart className="w-3.5 h-3.5 text-rose-500" /> Yağ
              </span>
              <span className="font-bold text-slate-900">
                {nutrientLog.totalFat}g <span className="text-slate-400 font-normal">/ {clientProfile.fatTarget}g</span>
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-rose-500 h-full rounded-full" style={{ width: `${fatProgress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Today's Logged Foods List */}
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-600" />
            Bugün Kaydedilen Besinler ({nutrientLog.loggedFoods.length})
          </h3>
          <span className="text-xs text-slate-400">Toplam {nutrientLog.totalCalories} kcal</span>
        </div>

        {nutrientLog.loggedFoods.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Henüz bugün için kaydedilmiş bir besin yok. Yukarıdaki "+ Besin / Yemek Ekle" butonunu kullanabilirsiniz.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {nutrientLog.loggedFoods.map((food) => (
              <div key={food.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <h4 className="font-bold text-slate-800">{food.name}</h4>
                  <div className="flex items-center gap-2 text-slate-400 text-[11px] mt-0.5">
                    <span>{food.portion}</span>
                    <span>•</span>
                    <span>Saat: {food.loggedAt}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-bold text-emerald-700 block text-xs">{food.calories} kcal</span>
                    <span className="text-[10px] text-slate-400">P:{food.protein}g | K:{food.carbs}g | Y:{food.fat}g</span>
                  </div>

                  <button
                    onClick={() => onRemoveLoggedFood(food.id)}
                    className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weight Progress Chart Card */}
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Scale className="w-4 h-4 text-teal-600" />
              Haftalık Kilo Değişim Trendiniz
            </h3>
            <p className="text-xs text-slate-500">Diyetisyen İkra Çoban takipli kilo eğrisi</p>
          </div>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" /> -1.3 kg Bu Hafta
          </span>
        </div>

        {/* SVG Sparkline Graph */}
        <div className="bg-gradient-to-b from-emerald-50/40 to-white rounded-2xl p-4 border border-emerald-100/60">
          <div className="h-32 w-full flex items-end justify-between gap-2 pt-4 px-2">
            {weightData.map((d, index) => {
              const minW = 64.0;
              const maxW = 66.0;
              const heightPercent = Math.max(20, Math.min(90, ((d.weight - minW) / (maxW - minW)) * 100));

              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-bold text-emerald-800">{d.weight} kg</span>
                  <div className="w-full bg-emerald-100/60 rounded-t-xl overflow-hidden flex items-end">
                    <div
                      className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-xl transition-all duration-500"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal: Log Food */}
      {showLogModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-base">Yemek / Besin Ekle</h3>
              <button
                onClick={() => setShowLogModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Turkish Food Search */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Türk Mutfak Veritabanında Ara</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ör. Menemen, Yulaf, Somon, Enginar..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-9 pr-3 py-2.5 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* Quick Select List */}
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {filteredDatabase.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleQuickAddFood(item)}
                    className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-emerald-50 hover:border-emerald-200 cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-bold text-slate-800 block">{item.name}</span>
                      <span className="text-[10px] text-slate-400">P:{item.protein}g • K:{item.carbs}g • Y:{item.fat}g</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-emerald-700">{item.calories} kcal</span>
                      <span className="p-1 bg-emerald-600 text-white rounded-lg">
                        <Check className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Custom Food Form */}
            <form onSubmit={handleAddCustomFood} className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-700 text-xs">veya Özel Bir Yemek Girin</h4>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Besin / Yemek Adı</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="ör. Ev Yapımı Zeytinyağlı Kısır"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  required
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Kalori</label>
                  <input
                    type="number"
                    value={customCal}
                    onChange={(e) => setCustomCal(e.target.value)}
                    placeholder="250"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Prot (g)</label>
                  <input
                    type="number"
                    value={customProt}
                    onChange={(e) => setCustomProt(e.target.value)}
                    placeholder="10"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Karb (g)</label>
                  <input
                    type="number"
                    value={customCarb}
                    onChange={(e) => setCustomCarb(e.target.value)}
                    placeholder="30"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Yağ (g)</label>
                  <input
                    type="number"
                    value={customFat}
                    onChange={(e) => setCustomFat(e.target.value)}
                    placeholder="8"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-semibold shadow-sm hover:bg-emerald-700"
                >
                  Listeye Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
