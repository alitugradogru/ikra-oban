import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Flame, 
  Droplets, 
  MessageSquareQuote, 
  Plus, 
  Sparkles, 
  Info, 
  ChevronDown, 
  ChevronUp,
  PlusCircle,
  AlertCircle
} from 'lucide-react';
import { MealItem, MealCategory, ClientProfile } from '../types';

interface MealPlannerProps {
  meals: MealItem[];
  onToggleMeal: (id: string) => void;
  waterIntake: number;
  onAddWater: (amount: number) => void;
  isDietitianMode: boolean;
  onAddMeal: (meal: MealItem) => void;
  clientProfile: ClientProfile;
  onRequestAlternative: (mealTitle: string) => void;
}

const mealCategoryLabels: Record<MealCategory, { name: string; icon: string; time: string }> = {
  kahvalti: { name: 'Kahvaltı', icon: '🌅', time: '08:00 - 09:00' },
  kusluk: { name: 'Kuşluk Ara Öğünü', icon: '🍵', time: '10:30 - 11:30' },
  ogle: { name: 'Öğle Yemeği', icon: '☀️', time: '13:00 - 14:00' },
  ikindi: { name: 'İkindi Ara Öğünü', icon: '🍏', time: '16:00 - 17:00' },
  aksam: { name: 'Akşam Yemeği', icon: '🌙', time: '19:00 - 20:00' },
  gece: { name: 'Gece Ara Öğünü', icon: '🥛', time: '21:30 - 22:00' },
};

export const MealPlanner: React.FC<MealPlannerProps> = ({
  meals,
  onToggleMeal,
  waterIntake,
  onAddWater,
  isDietitianMode,
  onAddMeal,
  clientProfile,
  onRequestAlternative,
}) => {
  const [expandedMealId, setExpandedMealId] = useState<string | null>('m1');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Meal Form State for Dietitian Mode
  const [newCategory, setNewCategory] = useState<MealCategory>('kahvalti');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTime, setNewTime] = useState('08:30');
  const [newCal, setNewCal] = useState('300');
  const [newProt, setNewProt] = useState('15');
  const [newCarb, setNewCarb] = useState('30');
  const [newFat, setNewFat] = useState('10');
  const [newNote, setNewNote] = useState('Bol su ile tüketiniz.');

  const completedCount = meals.filter((m) => m.completed).length;
  const totalCaloriesPlanned = meals.reduce((acc, m) => acc + m.calories, 0);
  const totalCaloriesEaten = meals.filter((m) => m.completed).reduce((acc, m) => acc + m.calories, 0);

  const handleCreateMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: MealItem = {
      id: 'm-' + Date.now(),
      category: newCategory,
      time: newTime,
      title: newTitle,
      description: newDesc,
      calories: Number(newCal) || 0,
      protein: Number(newProt) || 0,
      carbs: Number(newCarb) || 0,
      fat: Number(newFat) || 0,
      completed: false,
      dietitianNote: newNote,
    };

    onAddMeal(created);
    setShowAddModal(false);
    setNewTitle('');
    setNewDesc('');
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Top Welcome / Daily Progress Card */}
      <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 rounded-3xl p-5 text-white shadow-lg shadow-emerald-700/15 relative overflow-hidden">
        {/* Decorative background shape */}
        <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-emerald-100 text-xs font-medium backdrop-blur-xs mb-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>Diyetisyen İkra Çoban Beslenme Programı</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Bugünkü Öğün Planınız</h2>
            <p className="text-xs text-emerald-100/90 mt-1 max-w-md">
              İkra Çoban tarafından hazırlanmış günlük kalori ve makro dengeli diyet listeniz.
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20 flex items-center gap-4 text-center">
            <div>
              <div className="text-xs text-emerald-100">Tamamlanan</div>
              <div className="text-lg font-extrabold">{completedCount} / {meals.length}</div>
            </div>
            <div className="h-8 w-[1px] bg-white/20" />
            <div>
              <div className="text-xs text-emerald-100">Kalori Takibi</div>
              <div className="text-lg font-extrabold">{totalCaloriesEaten} <span className="text-xs font-normal">/ {totalCaloriesPlanned} kcal</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Water Tracking Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-emerald-100 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Günlük Su Tüketimi</h3>
              <p className="text-xs text-slate-500">Hedef: {clientProfile.waterTarget} Litre ({clientProfile.waterTarget * 1000} ml)</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-lg font-extrabold text-cyan-600">{waterIntake.toFixed(2)}</span>
            <span className="text-xs text-slate-500 font-medium ml-1">Litre</span>
          </div>
        </div>

        {/* Water Progress Bar */}
        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-3">
          <div
            className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, (waterIntake / clientProfile.waterTarget) * 100)}%` }}
          />
        </div>

        {/* Quick Add Water Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAddWater(0.25)}
            className="flex-1 py-2 px-3 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-medium rounded-2xl text-xs transition-colors flex items-center justify-center gap-1.5 border border-cyan-100"
          >
            <Plus className="w-3.5 h-3.5" /> +250 ml (1 Bardak)
          </button>
          <button
            onClick={() => onAddWater(0.5)}
            className="flex-1 py-2 px-3 bg-cyan-500 hover:bg-cyan-600 text-white font-medium rounded-2xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs shadow-cyan-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> +500 ml (1 Şişe)
          </button>
        </div>
      </div>

      {/* Dietitian Action Toolbar (Dietitian Mode) */}
      {isDietitianMode && (
        <div className="bg-slate-900 text-white p-4 rounded-3xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold text-sm">Diyetisyen İkra Yönetim Modu</span>
              <p className="text-xs text-slate-400">Danışanın diyet listesine yeni bir öğün ekleyin</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" /> Öğün Ekle
          </button>
        </div>
      )}

      {/* Meals Timeline */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-800 text-sm px-1 flex items-center justify-between">
          <span>Öğün Listesi & Zaman Çizelgesi</span>
          <span className="text-xs text-slate-400 font-normal">Tıkla ve Tamamla</span>
        </h3>

        {meals.map((meal) => {
          const categoryMeta = mealCategoryLabels[meal.category] || { name: meal.category, icon: '🥗', time: '' };
          const isExpanded = expandedMealId === meal.id;

          return (
            <div
              key={meal.id}
              className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden ${
                meal.completed
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : 'border-slate-100 hover:border-emerald-200'
              } shadow-xs`}
            >
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  {/* Left Checkbox & Title */}
                  <div className="flex items-start gap-3 flex-1">
                    <button
                      onClick={() => onToggleMeal(meal.id)}
                      className="mt-0.5 text-emerald-600 hover:scale-105 transition-transform"
                      title={meal.completed ? 'Tamamlanmadı olarak işaretle' : 'Tamamlandı olarak işaretle'}
                    >
                      {meal.completed ? (
                        <CheckCircle2 className="w-6 h-6 fill-emerald-600 text-white" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-300 hover:text-emerald-500" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                          {categoryMeta.icon} {categoryMeta.name}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" /> {meal.time}
                        </span>
                      </div>

                      <h4 className={`font-bold text-base ${meal.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {meal.title}
                      </h4>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {meal.description}
                      </p>
                    </div>
                  </div>

                  {/* Right Calories Pill & Expand Toggle */}
                  <div className="flex flex-col items-end gap-2">
                    <span className="px-2.5 py-1 rounded-xl bg-slate-50 text-slate-700 text-xs font-bold border border-slate-100 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      {meal.calories} kcal
                    </span>

                    <button
                      onClick={() => setExpandedMealId(isExpanded ? null : meal.id)}
                      className="text-xs text-slate-400 hover:text-emerald-600 flex items-center gap-1 p-1"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details: Macros & Dietitian Notes */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-xs">
                    {/* Macro pill summary */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-50/80 p-2.5 rounded-2xl text-center border border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Protein</span>
                        <span className="font-bold text-slate-700">{meal.protein}g</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Karb</span>
                        <span className="font-bold text-slate-700">{meal.carbs}g</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Yağ</span>
                        <span className="font-bold text-slate-700">{meal.fat}g</span>
                      </div>
                    </div>

                    {/* Diyetisyen İkra Note */}
                    {meal.dietitianNote && (
                      <div className="bg-emerald-50/80 border border-emerald-100 rounded-2xl p-3 flex items-start gap-2.5 text-emerald-900">
                        <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-[10px] font-bold">
                          İÇ
                        </div>
                        <div className="space-y-0.5">
                          <div className="font-bold text-emerald-800 flex items-center gap-1 text-[11px]">
                            <MessageSquareQuote className="w-3.5 h-3.5" /> Diyetisyen İkra Çoban'ın Notu
                          </div>
                          <p className="text-emerald-900/90 text-xs">{meal.dietitianNote}</p>
                        </div>
                      </div>
                    )}

                    {/* Alternatives */}
                    {meal.alternatives && meal.alternatives.length > 0 && (
                      <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-3 text-amber-900">
                        <span className="font-bold text-[11px] text-amber-800 block mb-1">
                          🔄 Alternatif Seçenekler:
                        </span>
                        <ul className="list-disc list-inside space-y-1 text-amber-900/90">
                          {meal.alternatives.map((alt, idx) => (
                            <li key={idx}>{alt}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Client request alternative button */}
                    {!isDietitianMode && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => onRequestAlternative(meal.title)}
                          className="text-xs text-emerald-700 hover:text-emerald-800 font-medium flex items-center gap-1 hover:underline"
                        >
                          <AlertCircle className="w-3.5 h-3.5" /> İkra Hanım'dan Alternatif İste
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add New Meal (Dietitian Mode) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-xl space-y-4">
            <h3 className="font-bold text-slate-800 text-lg">Yeni Öğün Ekle (Diyetisyen Paneli)</h3>

            <form onSubmit={handleCreateMeal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Öğün Kategorisi</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MealCategory)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                >
                  <option value="kahvalti">Kahvaltı</option>
                  <option value="kusluk">Kuşluk Ara Öğün</option>
                  <option value="ogle">Öğle Yemeği</option>
                  <option value="ikindi">İkindi Ara Öğün</option>
                  <option value="aksam">Akşam Yemeği</option>
                  <option value="gece">Gece Ara Öğün</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Öğün Adı</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="ör. Fırın Somon & Kinoa Salatası"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Detaylı Açıklama / Gramajlar</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="150g somon, bol yeşillik, 1 tatlı kaşığı zeytinyağı..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 h-20"
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Kalori</label>
                  <input
                    type="number"
                    value={newCal}
                    onChange={(e) => setNewCal(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Prot (g)</label>
                  <input
                    type="number"
                    value={newProt}
                    onChange={(e) => setNewProt(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Karb (g)</label>
                  <input
                    type="number"
                    value={newCarb}
                    onChange={(e) => setNewCarb(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Yağ (g)</label>
                  <input
                    type="number"
                    value={newFat}
                    onChange={(e) => setNewFat(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">İkra Çoban'ın Özel Notu</label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-semibold shadow-sm hover:bg-emerald-700"
                >
                  Kaydet ve Öğün Listesine Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
