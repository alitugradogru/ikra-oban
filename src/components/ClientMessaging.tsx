import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Image as ImageIcon, 
  CheckCheck, 
  User, 
  Bot, 
  ShieldCheck, 
  Paperclip,
  Loader2,
  HeartHandshake
} from 'lucide-react';
import { Message, ClientProfile } from '../types';

interface ClientMessagingProps {
  messages: Message[];
  onSendMessage: (msg: Message) => void;
  clientProfile: ClientProfile;
  isDietitianMode: boolean;
}

const quickPrompts = [
  'Dışarıda yemek yiyeceğim, ne seçmeliyim?',
  'Bugün tatlı krizim var, sağlıklı ne yiyebilirim?',
  'Su tüketimimi artırmak için önerileriniz var mı?',
  'Öğle yemeğim için alternatif tavsiyeniz nedir?',
];

export const ClientMessaging: React.FC<ClientMessagingProps> = ({
  messages,
  onSendMessage,
  clientProfile,
  isDietitianMode,
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoadingAi]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() && !attachedImage) return;

    const sender = isDietitianMode ? 'dietitian' : 'client';

    const newMessage: Message = {
      id: 'msg-' + Date.now(),
      sender: sender,
      text: text,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      imageUrl: attachedImage || undefined,
      read: true,
    };

    onSendMessage(newMessage);
    setInputMessage('');
    setAttachedImage(null);

    // If client sent the message, trigger Gemini API response as Diyetisyen İkra Çoban!
    if (!isDietitianMode) {
      setIsLoadingAi(true);

      try {
        const response = await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            clientProfile: clientProfile,
            history: messages.slice(-5),
          }),
        });

        const data = await response.json();

        if (data.success && data.responseText) {
          const aiResponse: Message = {
            id: 'msg-ai-' + Date.now(),
            sender: 'dietitian',
            text: data.responseText,
            timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
            read: true,
            isAiResponse: true,
          };
          onSendMessage(aiResponse);
        }
      } catch (err) {
        console.error('Chat error:', err);
      } finally {
        setIsLoadingAi(false);
      }
    }
  };

  const handleSimulateImageUpload = () => {
    // Sample healthy meal image URL for demonstration
    setAttachedImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400');
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 shadow-xs overflow-hidden flex flex-col h-[650px] mb-20">
      {/* Top Chat Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-white text-emerald-800 font-extrabold flex items-center justify-center text-sm shadow-md">
              İÇ
            </div>
            <span className="w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full absolute -bottom-0.5 -right-0.5" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-base">Diyetisyen İkra Çoban</h3>
              <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-300" /> Çevrimiçi
              </span>
            </div>
            <p className="text-xs text-emerald-100/90">
              {isDietitianMode ? 'Diyetisyen Cevaplama Modu' : 'Danışan Özel Güvenli Mesajlaşma Hattı'}
            </p>
          </div>
        </div>

        <div className="text-right hidden sm:block">
          <span className="text-xs text-emerald-100 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
            Yanıt Süresi: ~5 dk
          </span>
        </div>
      </div>

      {/* Quick Prompts Chips */}
      {!isDietitianMode && (
        <div className="bg-emerald-50/50 p-2.5 border-b border-emerald-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-emerald-800 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Hızlı Sorular:
          </span>
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="text-xs bg-white text-slate-700 hover:bg-emerald-600 hover:text-white px-3 py-1 rounded-full border border-emerald-200/80 transition-all shrink-0 font-medium shadow-2xs"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
        {messages.map((msg) => {
          const isDietitian = msg.sender === 'dietitian';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isDietitian ? 'justify-start' : 'justify-end'}`}
            >
              {isDietitian && (
                <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                  İÇ
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl p-3.5 shadow-2xs text-xs leading-relaxed space-y-2 ${
                  isDietitian
                    ? 'bg-white text-slate-800 rounded-tl-none border border-emerald-100'
                    : 'bg-emerald-600 text-white rounded-tr-none'
                }`}
              >
                {/* Image attachment preview */}
                {msg.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-black/10">
                    <img src={msg.imageUrl} alt="Öğün Görseli" className="w-full max-h-48 object-cover" />
                  </div>
                )}

                <p className="whitespace-pre-line">{msg.text}</p>

                <div
                  className={`flex items-center justify-end gap-1 text-[10px] ${
                    isDietitian ? 'text-slate-400' : 'text-emerald-100'
                  }`}
                >
                  {msg.isAiResponse && (
                    <span className="flex items-center gap-0.5 text-emerald-600 font-medium mr-1">
                      <Sparkles className="w-3 h-3" /> İkra AI
                    </span>
                  )}
                  <span>{msg.timestamp}</span>
                  <CheckCheck className="w-3.5 h-3.5" />
                </div>
              </div>

              {!isDietitian && (
                <div className="w-8 h-8 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                  ZY
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Spinner for AI response */}
        {isLoadingAi && (
          <div className="flex items-center gap-2 text-emerald-700 text-xs bg-emerald-50/80 p-3 rounded-2xl w-fit border border-emerald-100">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Diyetisyen İkra Çoban yanıt hazırlıyor...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Image attachment preview bar */}
      {attachedImage && (
        <div className="bg-slate-100 p-2 px-4 flex items-center justify-between text-xs border-t border-slate-200">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            <span className="text-slate-700 font-medium">Öğün Fotoğrafı eklendi</span>
          </div>
          <button
            onClick={() => setAttachedImage(null)}
            className="text-slate-400 hover:text-slate-600 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Chat Input Bar */}
      <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={handleSimulateImageUpload}
          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
          title="Öğün Fotoğrafı Yükle"
        >
          <ImageIcon className="w-5 h-5" />
        </button>

        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={
            isDietitianMode
              ? 'Diyetisyen İkra olarak cevap yazın...'
              : 'Diyetisyen İkra Çoban\'a mesajınızı yazın...'
          }
          className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
        />

        <button
          onClick={() => handleSend()}
          disabled={!inputMessage.trim() && !attachedImage}
          className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl shadow-sm disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
