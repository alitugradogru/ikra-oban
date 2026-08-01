import React, { useState } from 'react';
import { 
  User, 
  Award, 
  Target, 
  Download, 
  Calendar, 
  ShieldCheck, 
  FileText, 
  Check, 
  Sliders, 
  Clock, 
  PhoneCall, 
  Mail,
  MapPin
} from 'lucide-react';
import { ClientProfile, MealItem, NutrientLog } from '../types';

interface ProfileSettingsProps {
  clientProfile: ClientProfile;
  onUpdateProfile: (updated: ClientProfile) => void;
  meals: MealItem[];
  nutrientLog: NutrientLog;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({
  clientProfile,
  onUpdateProfile,
  meals,
  nutrientLog,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [weight, setWeight] = useState(clientProfile.weight.toString());
  const [targetWeight, setTargetWeight] = useState(clientProfile.targetWeight.toString());
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState(clientProfile.dailyCalorieTarget.toString());
  const [waterTarget, setWaterTarget] = useState(clientProfile.waterTarget.toString());

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: ClientProfile = {
      ...clientProfile,
      weight: Number(weight) || clientProfile.weight,
      targetWeight: Number(targetWeight) || clientProfile.targetWeight,
      dailyCalorieTarget: Number(dailyCalorieTarget) || clientProfile.dailyCalorieTarget,
      waterTarget: Number(waterTarget) || clientProfile.waterTarget,
    };
    onUpdateProfile(updated);
    setIsEditing(false);
    alert('Danışan profil hedefleri başarıyla güncellendi! 🌿');
  };

  const handleExportSummary = () => {
    const reportText = `
=== DİYETİSYEN İKRA ÇOBAN BİLGİ VE ÖĞÜN RAPORU ===
Tarih: ${new Date().toLocaleDateString('tr-TR')}
Danışan: ${clientProfile.name}
Yaş: ${clientProfile.age} | Boy: ${clientProfile.height} cm | Mevcut Kilo: ${clientProfile.weight} kg | Hedef Kilo: ${clientProfile.targetWeight} kg
Günlük Kalori Hedefi: ${clientProfile.dailyCalorieTarget} kcal
Günlük Su Tüketimi: ${nutrientLog.waterIntake} L / ${clientProfile.waterTarget} L

-- BUGÜNKÜ ÖĞÜN LİSTESİ --
${meals.map((m) => `[${m.completed ? '✓' : ' '}] ${m.time} - ${m.title} (${m.calories} kcal)`).join('\n')}

-- ALINAN MAKROLAR --
Toplam Kalori: ${nutrientLog.totalCalories} kcal
Protein: ${nutrientLog.totalProtein}g | Karbonhidrat: ${nutrientLog.totalCarbs}g | Yağ: ${nutrientLog.totalFat}g

Uzman Diyetisyen İkra Çoban
Online Beslenme ve Diyet Danışmanlığı
    `.trim();

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ikra_coban_diyet_raporu_${clientProfile.name.replace(/\s+/g, '_')}.txt`;
    a.click();
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Dietitian Ikra Coban Branding Profile Card */}
      <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 rounded-3xl p-5 text-white shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <div className="w-16 h-16 rounded-2xl bg-white text-emerald-800 font-extrabold flex items-center justify-center text-xl shadow-md shrink-0 border-2 border-emerald-300">
            İÇ
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-bold">Uzman Diyetisyen İkra Çoban</h2>
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <p className="text-xs text-emerald-100">
              Beslenme ve Diyetetik Uzmanı • Sağlıklı Yaşam & Fit Metabolizma Koçu
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] text-emerald-100/90">
              <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-xl">
                <MapPin className="w-3 h-3 text-emerald-300" /> Nişantaşı Klinik & Online
              </span>
              <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-xl">
                <Clock className="w-3 h-3 text-emerald-300" /> Hf. İçi 09:00 - 18:00
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Client Profile Card */}
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={clientProfile.avatar}
              alt={clientProfile.name}
              className="w-12 h-12 rounded-2xl object-cover border border-emerald-200 shadow-2xs"
            />
            <div>
              <h3 className="font-bold text-slate-800 text-base">{clientProfile.name}</h3>
              <p className="text-xs text-slate-500">Katılım Tarihi: {clientProfile.joinedDate}</p>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-600" />
            {isEditing ? 'İptal' : 'Hedefleri Düzenle'}
          </button>
        </div>

        {/* Stats Grid */}
        {!isEditing ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-slate-400 block text-[10px]">Yaş / Boy</span>
              <span className="font-bold text-slate-800">{clientProfile.age} yaş / {clientProfile.height} cm</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-slate-400 block text-[10px]">Kilo / Hedef</span>
              <span className="font-bold text-emerald-700">{clientProfile.weight} kg → {clientProfile.targetWeight} kg</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-slate-400 block text-[10px]">Günlük Kalori Hedefi</span>
              <span className="font-bold text-slate-800">{clientProfile.dailyCalorieTarget} kcal</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-slate-400 block text-[10px]">Su Tüketim Hedefi</span>
              <span className="font-bold text-cyan-600">{clientProfile.waterTarget} Litre</span>
            </div>
          </div>
        ) : (
          /* Edit Form */
          <form onSubmit={handleSaveProfile} className="space-y-3 text-xs pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Mevcut Kilo (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Hedef Kilo (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Kalori Hedefi (kcal)</label>
                <input
                  type="number"
                  value={dailyCalorieTarget}
                  onChange={(e) => setDailyCalorieTarget(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Su Hedefi (Litre)</label>
                <input
                  type="number"
                  step="0.1"
                  value={waterTarget}
                  onChange={(e) => setWaterTarget(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-xl shadow-sm hover:bg-emerald-700 text-xs"
              >
                Değişiklikleri Kaydet
              </button>
            </div>
          </form>
        )}

        {/* Dietary preferences & Allergies */}
        <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Alerji ve Hassasiyetler:</span>
            {clientProfile.allergies.map((all, idx) => (
              <span key={idx} className="bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full border border-rose-100 font-medium">
                {all}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Beslenme Tercihleri:</span>
            {clientProfile.dietaryPreferences.map((pref, idx) => (
              <span key={idx} className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-100 font-medium">
                {pref}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Appointment & Export Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Appointment Card */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-800 text-sm">Gelecek Görüşme Randevusu</h3>
          </div>
          <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-100 text-xs text-emerald-900 space-y-1">
            <span className="font-bold text-emerald-800 block">{clientProfile.nextAppointmentDate}</span>
            <p className="text-slate-600">Uzman Diyetisyen İkra Çoban ile Online Görüntülü Beslenme Seansı</p>
          </div>
        </div>

        {/* Export Report Card */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-slate-800 text-sm">Diyet & Beslenme Raporu İndir</h3>
          </div>
          <p className="text-xs text-slate-500">
            Bugünkü diyet listenizi, makro değerlerinizi ve İkra Çoban'ın notlarını özet dosya olarak kaydedin.
          </p>
          <button
            onClick={handleExportSummary}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-400" /> Raporu .TXT Olarak İndir
          </button>
        </div>
      </div>
    </div>
  );
};
