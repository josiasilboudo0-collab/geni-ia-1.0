
import { ChapterStructure } from "./types";

export const generateProfessionalImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await response.json();
    return data.image;
  } catch (e) {
    console.error("Erreur génération image:", e);
    return null;
  }
};

export const generateExpertStructure = async (
  subject: string, 
  type: 'ebook' | 'ppt', 
  lang: string, 
  chapterCount: number = 5
): Promise<ChapterStructure[]> => {
  try {
    const response = await fetch('/api/generate-structure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, type, lang, chapterCount })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.structure;
  } catch (e) {
    console.error("Erreur structure:", e);
    throw e;
  }
};

export const writeExpertChapter = async (
  title: string, 
  brief: string, 
  lang: string
): Promise<string> => {
  try {
    const response = await fetch('/api/generate-chapter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, brief, lang })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.content;
  } catch (e) {
    console.error("Erreur rédaction:", e);
    return "Désolé, une erreur technique a empêché la rédaction de ce chapitre.";
  }
};
