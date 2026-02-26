import express from "express";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
app.use(express.json());

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    console.error("Geni AI: La clé API est manquante dans le serveur !");
  }
  return new GoogleGenAI({ apiKey: apiKey as string });
};

const parseAIJSON = (text: string) => {
  try {
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Erreur de parsing JSON AI:", e, "Texte brut:", text);
    throw new Error("Le format de réponse de l'IA est invalide.");
  }
};

app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { 
        parts: [{ text: `Digital art, professional studio lighting, high resolution, corporate clean style: ${prompt}` }] 
      },
      config: { 
        imageConfig: { aspectRatio: "16:9" } 
      }
    });
    
    const candidate = response.candidates?.[0];
    if (!candidate) {
      res.json({ image: null });
      return;
    }

    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        res.json({ image: `data:image/png;base64,${part.inlineData.data}` });
        return;
      }
    }
    res.json({ image: null });
  } catch (e) {
    console.error("Erreur génération image:", e);
    res.status(500).json({ error: "Erreur lors de la génération de l'image" });
  }
});

app.post("/api/generate-structure", async (req, res) => {
  try {
    const { subject, type, lang, chapterCount } = req.body;
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Crée une structure d'expert pour un ${type} sur le sujet : "${subject}" en ${lang}. 
                 Génère exactement ${chapterCount} sections. 
                 Pour chaque section, donne : un titre, un bref résumé (brief), et un prompt d'image visuel (en anglais).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              brief: { type: Type.STRING },
              image_prompt: { type: Type.STRING }
            },
            required: ["title", "brief", "image_prompt"]
          }
        }
      }
    });

    const structure = parseAIJSON(response.text || "[]");
    res.json({ structure });
  } catch (e) {
    console.error("Erreur structure:", e);
    res.status(500).json({ error: "Erreur lors de la génération de la structure" });
  }
});

app.post("/api/generate-chapter", async (req, res) => {
  try {
    const { title, brief, lang } = req.body;
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `En tant qu'expert, rédige un contenu riche et détaillé (environ 500 mots) pour le chapitre : "${title}". 
                 Contexte : ${brief}. 
                 Langue : ${lang}. 
                 Utilise un ton professionnel, captivant et éducatif. 
                 Organise le texte en paragraphes structurés.`,
    });
    
    res.json({ content: response.text || "Contenu non généré." });
  } catch (e) {
    console.error("Erreur rédaction:", e);
    res.status(500).json({ error: "Erreur technique lors de la rédaction" });
  }
});

export default app;
