import React from 'react';
import { Leaf, UserCheck, ShieldCheck, Calendar, RefreshCw } from 'lucide-react';
import { ClientProfile } from '../types';

interface HeaderProps {
  clientProfile: ClientProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDietitianMode: boolean;
  setIsDietitianMode: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  clientProfile,
  activeTab,
  setActiveTab,
  isDietitianMode,
  setIsDietitianMode,
}) => {
  return (
    <header className="bg-white border-b border-emerald-100 sticky top-0 z-40 shadow-xs">
      <div className="max-w-4xl mx-auto px-4 py-3">
        {/* Top Branding Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white shadow-sm shadow-emerald-500/20">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-slate-800 text-base sm:text-lg leading-tight tracking-tight">
                  Diyetisyen İkra Çoban
                </h1>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> Onaylı Uzman
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Kişiselleştirilmiş Beslenme & Danışan Portalı
              </p>
            </div>
          </div>

          {/* Mode Switcher (Danışan / Diyetisyen İkra) */}
          <button
            onClick={() => setIsDietitianMode(!isDietitianMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 flex items-center gap-1.5 border ${
              isDietitianMode
                ? 'bg-slate-900 text-white border-slate-800 shadow-sm'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
            title="Görünüm Modunu Değiştir"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mod:</span>
            <span className="font-semibold">
              {isDietitianMode ? 'Diyetisyen İkra' : 'Danışan (Zeynep)'}
            </span>
          </button>
        </div>

        {/* Client Banner Summary strip */}
        <div className="mt-3 bg-gradient-to-r from-emerald-500/5 via-emerald-500/10 to-teal-500/5 rounded-2xl p-2.5 border border-emerald-100 flex items-center justify-between text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <img
              src={clientProfile.avatar}
              alt={clientProfile.name}
              className="w-7 h-7 rounded-full object-cover border border-white shadow-xs"
            />
            <div>
              <span className="font-semibold text-slate-900">{clientProfile.name}</span>
              <span className="text-slate-500 ml-1">({clientProfile.weight} kg → {clientProfile.targetWeight} kg)</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-emerald-800 bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-emerald-100">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-medium text-[11px]">Randevu: {clientProfile.nextAppointmentDate}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
