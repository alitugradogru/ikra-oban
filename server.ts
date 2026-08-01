import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client on server-side only
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", dietitian: "Diyetisyen İkra Çoban", timestamp: new Date().toISOString() });
});

// AI Recipe Generation Endpoint
app.post("/api/gemini/recipe", async (req, res) => {
  try {
    const { ingredients = [], goal = "kilo_verme", mealType = "Kahvaltı", caloriesMax = 500 } = req.body;
    
    const ai = getGeminiClient();
    const prompt = `Sen Uzman Diyetisyen İkra Çoban'ın özel beslenme ve tarif yapay zekasısın. 
Kullanıcının evindeki malzemeler: ${ingredients.length > 0 ? ingredients.join(", ") : "Esnek sağlıklı malzemeler"}.
Beslenme hedefi: ${goal}.
Öğün türü: ${mealType}.
Maksimum kalori sınırı: ~${caloriesMax} kcal.

Lütfen Diyetisyen İkra Çoban imzalı son derece lezzetli, pratik ve sağlıklı bir Türkçe tarif oluştur. 
Tarif detaylarını tam olarak JSON formatında dön.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction: "Sen Türkiye'nin sevilen Diyetisyeni İkra Çoban'ın uzman beslenme ve tarif oluşturucu asistanısın. Yanıtları tamamen Türkçe ve tam olarak verilen JSON şemasına uygun ver.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Tarif başlığı (örneğin: İkra Çoban Özel Fit Somon Salatası)" },
            description: { type: Type.STRING, description: "Tarifin besleyici ve iştah açıcı özet açıklaması" },
            prepTime: { type: Type.STRING, description: "Hazırlama süresi (ör. '15 dk')" },
            calories: { type: Type.NUMBER, description: "Tahmini kalori" },
            protein: { type: Type.NUMBER, description: "Protein (g)" },
            carbs: { type: Type.NUMBER, description: "Karbonhidrat (g)" },
            fat: { type: Type.NUMBER, description: "Yağ (g)" },
            ingredients: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Ölçüleriyle birlikte malzeme listesi"
            },
            instructions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Adım adım hazırlama talimatları"
            },
            category: { type: Type.STRING, description: "Kategori (Kahvaltı, Öğle, Akşam, Ara Öğün, Tatlı vb.)" },
            dietitianTip: { type: Type.STRING, description: "Diyetisyen İkra Çoban'dan metabolizma veya besin değeri notu" }
          },
          required: ["title", "description", "prepTime", "calories", "protein", "carbs", "fat", "ingredients", "instructions", "category", "dietitianTip"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const parsedRecipe = JSON.parse(jsonText);
    res.json({ success: true, recipe: parsedRecipe });
  } catch (error: any) {
    console.error("Recipe Generation Error:", error);
    res.status(500).json({ success: false, error: error.message || "Tarif oluşturulamadı" });
  }
});

// AI Health Insights Endpoint
app.post("/api/gemini/insight", async (req, res) => {
  try {
    const { clientProfile, loggedFoods = [], waterIntake = 0 } = req.body;

    const ai = getGeminiClient();

    const foodSummary = loggedFoods.map((f: any) => `${f.name} (${f.calories} kcal, P:${f.protein}g, C:${f.carbs}g, F:${f.fat}g)`).join("; ");
    
    const prompt = `Danışan Bilgileri:
Ad: ${clientProfile?.name || 'Danışan'}
Hedef: ${clientProfile?.goal || 'Sağlıklı Yaşam'}
Hedef Kalori: ${clientProfile?.dailyCalorieTarget || 1750} kcal
Tüketilen Su: ${waterIntake} Litre (Hedef: ${clientProfile?.waterTarget || 2.5}L)
Tüketilen Öğünler: ${foodSummary || 'Henüz öğün kaydedilmedi'}

Lütfen Diyetisyen İkra Çoban bakış açısıyla danışanın bugünkü beslenme durumunu değerlendiren kısa, motive edici ve uzman klinik tavsiyeler sunan bir analiz JSON'u hazırla.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction: "Sen Uzman Diyetisyen İkra Çoban'ın klinisyen yapay zeka analizcisisin. Danışanın besin ve hidrasyon durumunu kibar, motive edici ve bilimsel bir dille değerlendir.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Günün Genel Beslenme Değerlendirmesi Başlığı" },
            summary: { type: Type.STRING, description: "İkra Çoban'dan danışana 2 cümlelik özel özet mesaj" },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Danışan için 3 pratik aksiyon önerisi"
            },
            type: { type: Type.STRING, description: "'positive' veya 'warning' veya 'tip'" },
            macroFeedback: { type: Type.STRING, description: "Protein, Karbonhidrat ve Yağ dengesi üzerine kısa yorum" }
          },
          required: ["title", "summary", "recommendations", "type", "macroFeedback"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const parsedInsight = JSON.parse(jsonText);
    res.json({ success: true, insight: parsedInsight });
  } catch (error: any) {
    console.error("Health Insight Error:", error);
    res.status(500).json({ success: false, error: error.message || "Sağlık analizi üretilemedi" });
  }
});

// AI Client Messaging & Dietitian Assistant Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, clientProfile, history = [] } = req.body;

    const ai = getGeminiClient();

    const formattedHistory = history.map((h: any) => `${h.sender === 'client' ? 'Danışan' : 'Diyetisyen İkra'}: ${h.text}`).join("\n");

    const prompt = `Danışan: ${clientProfile?.name || 'Danışan'} (Hedef: ${clientProfile?.goal || 'Kilo Verme'})
Geçmiş Konuşma:
${formattedHistory}

Son Mesaj: "${message}"

Lütfen Diyetisyen İkra Çoban (veya İkra Çoban'ın Danışan Asistanı) olarak son derece samimi, profesyonel, motive edici ve beslenme bilimine dayalı Türkçe yanıt ver. Cevap kısa (2-4 cümle), kibar ve net olsun.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction: "Sen Diyetisyen İkra Çoban'sın. Danışanlarına güven veren, empatik, enerjik, bilimsel ve son derece samimi bir diyetisyen üslubu ile cevap verirsin. Sıcak bir Türkçe kullanırsın.",
      }
    });

    res.json({ success: true, responseText: response.text });
  } catch (error: any) {
    console.error("Chat Assistant Error:", error);
    res.status(500).json({ success: false, error: error.message || "Mesaj yanıtlanamadı" });
  }
});

// Vite & Static Serve Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Diyetisyen İkra Çoban Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
