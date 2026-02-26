
# Geni AI Studio 🚀

Une plateforme premium pour générer des Ebooks et des Présentations PowerPoint par IA.

## 🛡️ Système de Sécurité (4 chiffres)

Le code d'activation est dynamique. Voici la formule pour l'administrateur :

**Formule : (Heure * 7) + (3 derniers chiffres de l'ID) + Jour + (Index * 5)**

*Exemple :*
- ID Client : `123456-25-14-1` (UID: 123456, Jour: 25, Heure: 14, Index: 1)
- Calcul : `(14 * 7) + 456 + 25 + (1 * 5)` = `98 + 456 + 25 + 5` = **0584** (Prendre les 4 derniers chiffres).

## 🚀 Déploiement

1. Créez un dépôt sur GitHub.
2. Copiez les fichiers.
3. Déployez sur Vercel.
4. Ajoutez la variable `API_KEY` (Gemini API) dans les paramètres Vercel.

## 🛠️ Tech Stack
- React 19 / Tailwind CSS
- Google Gemini API (Modèles Flash 3 & Image 2.5)
- jsPDF (Ebooks) / PptxGenJS (PowerPoint)
