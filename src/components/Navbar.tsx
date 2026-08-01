import React from 'react';
import { 
  CalendarDays, 
  PieChart, 
  MessageCircle, 
  Sparkles, 
  User 
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadMessagesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  unreadMessagesCount,
}) => {
  const navItems = [
    { id: 'meals', label: 'Öğünlerim', icon: CalendarDays },
    { id: 'tracker', label: 'Besin Takibi', icon: PieChart },
    { id: 'chat', label: 'Mesajlaşma', icon: MessageCircle, badge: unreadMessagesCount },
    { id: 'ai', label: 'AI Tarif & Analiz', icon: Sparkles },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-emerald-100 z-40 px-3 py-2 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-emerald-700 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-600 font-medium'
              }`}
            >
              <div className={`p-1.5 rounded-xl ${isActive ? 'bg-emerald-50 text-emerald-700' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>

              {/* Unread badge */}
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-0 right-2 w-4 h-4 bg-rose-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border-2 border-white">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
