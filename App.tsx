
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Presentation as PptIcon, 
  Plus, 
  BrainCircuit, 
  Loader2, 
  Moon, 
  Sun,
  Lock,
  Zap,
  MessageCircle,
  Sparkles,
  LogOut,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { User } from './types';
import { 
  generateExpertStructure, 
  writeExpertChapter, 
  generateProfessionalImage 
} from './geminiService';
import { jsPDF } from 'jspdf';
import pptxgen from 'pptxgenjs';

const translations: any = {
  français: {
    welcome: "Geni AI Studio",
    loginDesc: "Entrez votre identité pour commencer.",
    firstName: "Prénom",
    lastName: "Nom de famille",
    email: "Email (Optionnel)",
    startBtn: "Entrer dans le Studio",
    create: "Nouvelle Création",
    premium: "Recharger Crédits",
    help: "Support WhatsApp",
    quit: "Déconnexion",
    start: "Tableau de Bord",
    subtitle: "Prêt à transformer vos idées en réalité ?",
    ebook: "Livre Ebook (PDF)",
    ppt: "Présentation (PPT)",
    titleLabel: "Sujet du document",
    placeholder: "Ex: Guide de l'entrepreneuriat moderne",
    btnGenerate: "Générer mon document",
    creditsLeft: "Crédits restants",
    noCredits: "Plus de crédits",
    getCredits: "Acheter un Pack",
    lang: "Langue de rédaction",
    step1: "1. Copiez l'ID Client",
    step2: "2. Envoyez sur WhatsApp",
    step3: "3. Saisissez le Code",
    buyBtn: "Payer via WhatsApp",
    activate: "Activer",
    quotaError: "Votre quota est épuisé.",
    genError: "Erreur : La clé API est peut-être invalide ou le quota dépassé.",
    arch: "Élaboration de la structure...",
    writing: "Rédaction en cours...",
    slide: "Mise en page des slides...",
    success: "Document prêt !"
  },
  english: {
    welcome: "Geni AI Studio",
    loginDesc: "Enter your identity to start.",
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email (Optional)",
    startBtn: "Enter Studio",
    create: "New Creation",
    premium: "Recharge Credits",
    help: "WhatsApp Support",
    quit: "Logout",
    start: "Dashboard",
    subtitle: "Ready to turn ideas into reality?",
    ebook: "Ebook Book (PDF)",
    ppt: "Presentation (PPT)",
    titleLabel: "Document Subject",
    placeholder: "Ex: Modern Entrepreneurship Guide",
    btnGenerate: "Generate my document",
    creditsLeft: "Credits left",
    noCredits: "No credits left",
    getCredits: "Buy Pack",
    lang: "Writing Language",
    step1: "1. Copy Client ID",
    step2: "2. Send on WhatsApp",
    step3: "3. Enter Code",
    buyBtn: "Pay via WhatsApp",
    activate: "Activate",
    quotaError: "Quota exhausted.",
    genError: "Error: API Key might be invalid or quota exceeded.",
    arch: "Designing structure...",
    writing: "Writing content...",
    slide: "Layouting slides...",
    success: "Document ready!"
  }
};

const Button = ({ children, onClick, variant = 'primary', className = '', loading = false, disabled = false }: any) => {
  const baseStyles = "px-6 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50";
  const variants: any = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-500/20",
    secondary: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
    pro: "bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-2xl",
    whatsapp: "bg-[#25D366] text-white",
  };
  return (
    <button disabled={disabled || loading} onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : children}
    </button>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('generate');
  const [selectedLang, setSelectedLang] = useState('français');
  const [loginData, setLoginData] = useState({ firstName: '', lastName: '', email: '' });
  const [genSubject, setGenSubject] = useState('');
  const [genType, setGenType] = useState<'ebook' | 'ppt'>('ebook');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

  const t = (key: string) => translations[selectedLang]?.[key] || translations['français'][key] || key;

  useEffect(() => {
    const session = localStorage.getItem('genia_session');
    if (session) {
      try {
        const parsed = JSON.parse(session);
        if (parsed.firstName) setCurrentUser(parsed);
      } catch (e) { localStorage.removeItem('genia_session'); }
    }
    const savedLang = localStorage.getItem('genia_lang');
    if (savedLang) setSelectedLang(savedLang);
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem('genia_session', JSON.stringify(currentUser));
  }, [currentUser]);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    document.documentElement.classList.toggle('dark', newTheme);
    localStorage.setItem('genia_theme', newTheme ? 'dark' : 'light');
  };

  const handleLogin = () => {
    const fName = loginData.firstName.trim();
    const lName = loginData.lastName.trim();
    if (!fName || !lName) return;
    
    const uid = Math.floor(100000 + Math.random() * 899999).toString();
    setCurrentUser({ 
      uid, 
      email: loginData.email,
      firstName: fName,
      lastName: lName,
      plan: 'free', 
      created: new Date().toISOString(), 
      ebookCount: 0, 
      pptCount: 0, 
      quota: 1, 
      purchaseIndex: 1 
    });
  };

  const getDailyId = () => {
    if (!currentUser) return "";
    const d = new Date();
    return `${currentUser.uid}-${d.getDate()}-${d.getHours()}-${currentUser.purchaseIndex}`;
  };

  const handleActivatePro = () => {
    if (!currentUser) return;
    const d = new Date();
    const expected = ((d.getHours() * 7) + parseInt(currentUser.uid.slice(-3)) + d.getDate() + (currentUser.purchaseIndex * 5)) % 10000;
    if (parseInt(activationCode) === expected) {
      setCurrentUser({ ...currentUser, plan: 'pro', quota: currentUser.quota + 3, purchaseIndex: currentUser.purchaseIndex + 1 });
      setActivationCode("");
      alert("Crédits activés !");
    } else alert("Code incorrect.");
  };

  const generateEbook = async () => {
    if (!genSubject || !currentUser || currentUser.quota <= 0) return;
    setIsGenerating(true);
    try {
      setStatusMessage(t('arch'));
      const structure = await generateExpertStructure(genSubject, 'ebook', selectedLang);
      const doc = new jsPDF();
      
      // Cover Page
      doc.setFillColor(15, 23, 42); doc.rect(0, 0, 210, 297, 'F');
      const coverImg = await generateProfessionalImage(genSubject);
      if (coverImg) doc.addImage(coverImg, 'PNG', 15, 80, 180, 100);
      doc.setTextColor(255, 255, 255); doc.setFontSize(24);
      doc.text(genSubject.toUpperCase(), 105, 50, { align: 'center', maxWidth: 180 });

      for (let i = 0; i < structure.length; i++) {
        const s = structure[i];
        setStatusMessage(`${t('writing')} (${i + 1}/${structure.length})`);
        doc.addPage();
        const content = await writeExpertChapter(s.title, s.brief, selectedLang);
        const img = await generateProfessionalImage(s.image_prompt);
        
        doc.setTextColor(15, 23, 42); doc.setFontSize(20); doc.text(s.title, 20, 25);
        if (img) doc.addImage(img, 'PNG', 20, 35, 170, 85);
        
        doc.setFontSize(11);
        const yStart = img ? 130 : 40;
        const splitText = doc.splitTextToSize(content, 170);
        doc.text(splitText, 20, yStart);
      }
      doc.save(`${genSubject}.pdf`);
      setCurrentUser(u => u ? {...u, quota: u.quota - 1} : null);
    } catch (e: any) { 
      console.error(e);
      alert(`${t('genError')} Détails: ${e.message || 'Inconnus'}`); 
    } finally { setIsGenerating(false); }
  };

  const generatePPT = async () => {
    if (!genSubject || !currentUser || currentUser.quota <= 0) return;
    setIsGenerating(true);
    try {
      setStatusMessage(t('arch'));
      const structure = await generateExpertStructure(genSubject, 'ppt', selectedLang);
      const pptx = new pptxgen();
      
      const titleSlide = pptx.addSlide();
      titleSlide.background = { color: '0F172A' };
      titleSlide.addText(genSubject.toUpperCase(), { x: 1, y: 2, w: 8, h: 2, fontSize: 32, color: 'FFFFFF', align: "center", bold: true });

      for (const s of structure) {
        setStatusMessage(t('slide'));
        const slide = pptx.addSlide();
        const content = await writeExpertChapter(s.title, s.brief, selectedLang);
        const img = await generateProfessionalImage(s.image_prompt);
        
        slide.addText(s.title, { x: 0.5, y: 0.4, w: 9, h: 0.6, fontSize: 24, bold: true, color: '2563EB' });
        if (img) {
          slide.addImage({ data: img, x: 0.5, y: 1.2, w: 4.5, h: 3.5 });
          slide.addText(content.substring(0, 450) + "...", { x: 5.2, y: 1.2, w: 4.3, h: 3.5, fontSize: 12 });
        } else {
          slide.addText(content.substring(0, 800) + "...", { x: 0.5, y: 1.2, w: 9, h: 3.5, fontSize: 13 });
        }
      }
      await pptx.writeFile({ fileName: `${genSubject}.pptx` });
      setCurrentUser(u => u ? {...u, quota: u.quota - 1} : null);
    } catch (e: any) { 
      console.error(e);
      alert(`${t('genError')} Détails: ${e.message || 'Inconnus'}`); 
    } finally { setIsGenerating(false); }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center shadow-xl shadow-blue-500/30">
              <BrainCircuit className="text-white w-10 h-10" />
            </div>
            <h1 className="text-5xl font-black dark:text-white leading-tight">L'IA qui conçoit vos <span className="text-blue-600">Ebooks</span>.</h1>
            <p className="text-xl text-slate-500 font-medium leading-relaxed">Générez des contenus pédagogiques et professionnels en un temps record grâce aux modèles Gemini 3 Pro.</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 space-y-6">
            <h2 className="text-2xl font-black dark:text-white">{t('welcome')}</h2>
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder={t('firstName')} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none focus:ring-2 ring-blue-500 font-bold dark:text-white" value={loginData.firstName} onChange={e => setLoginData({...loginData, firstName: e.target.value})} />
              <input type="text" placeholder={t('lastName')} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none focus:ring-2 ring-blue-500 font-bold dark:text-white" value={loginData.lastName} onChange={e => setLoginData({...loginData, lastName: e.target.value})} />
            </div>
            <input type="email" placeholder={t('email')} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none focus:ring-2 ring-blue-500 font-bold dark:text-white" value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})} />
            <Button className="w-full" onClick={handleLogin} disabled={!loginData.firstName || !loginData.lastName}>{t('startBtn')}</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white dark:bg-slate-950">
      <aside className="w-full md:w-80 bg-slate-50 dark:bg-slate-900/50 border-r border-slate-100 dark:border-slate-800 p-8 flex flex-col">
        <div className="flex items-center gap-3 mb-16">
          <BrainCircuit className="text-blue-600 w-8 h-8" />
          <span className="text-2xl font-black dark:text-white tracking-tighter">Geni AI Studio</span>
        </div>
        <nav className="space-y-4 flex-grow">
          <button onClick={() => setActiveTab('generate')} className={`w-full flex items-center gap-4 p-5 rounded-2xl font-bold transition-all ${activeTab === 'generate' ? 'bg-white dark:bg-slate-800 shadow-xl text-blue-600' : 'text-slate-400 hover:bg-slate-100'}`}>
            <Plus className="w-6 h-6"/> {t('create')}
          </button>
          <button onClick={() => setActiveTab('pro')} className={`w-full flex items-center gap-4 p-5 rounded-2xl font-bold transition-all ${activeTab === 'pro' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-100'}`}>
            <Zap className="w-6 h-6"/> {t('premium')}
          </button>
        </nav>
        <div className="mt-auto space-y-6 pt-6 border-t dark:border-slate-800">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('lang')}</p>
            <div className="flex flex-wrap gap-2">
              {['français', 'english', 'spanish', 'german'].map(l => (
                <button key={l} onClick={() => setSelectedLang(l)} className={`px-2 py-1 rounded-lg text-[10px] font-bold ${selectedLang === l ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>{l.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <button onClick={toggleTheme} className="w-full p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-between">
            <span className="text-sm font-bold dark:text-white">Thème</span>
            {isDarkMode ? <Sun className="w-5 h-5 text-yellow-500"/> : <Moon className="w-5 h-5 text-slate-600"/>}
          </button>
          <button onClick={() => setCurrentUser(null)} className="w-full p-4 text-red-500 font-bold flex items-center gap-2 text-sm">
            <LogOut className="w-4 h-4"/> {t('quit')}
          </button>
        </div>
      </aside>

      <main className="flex-grow p-6 md:p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-12">
          {activeTab === 'generate' ? (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                  <h1 className="text-4xl font-black dark:text-white">{t('start')}</h1>
                  <p className="text-slate-400 font-medium mt-1">Bonjour, {currentUser.firstName} ! {t('subtitle')}</p>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600"><Zap className="w-5 h-5"/></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">{t('creditsLeft')}</p>
                    <p className="text-lg font-black dark:text-white">{currentUser.quota}</p>
                  </div>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button onClick={() => setGenType('ebook')} className={`p-8 rounded-[2rem] border-2 text-left transition-all ${genType === 'ebook' ? 'border-blue-600 bg-blue-50/30 shadow-lg' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900'}`}>
                  <BookOpen className={`w-12 h-12 mb-4 ${genType === 'ebook' ? 'text-blue-600' : 'text-slate-200'}`} />
                  <h3 className="font-black dark:text-white text-xl">{t('ebook')}</h3>
                </button>
                <button onClick={() => setGenType('ppt')} className={`p-8 rounded-[2rem] border-2 text-left transition-all ${genType === 'ppt' ? 'border-blue-600 bg-blue-50/30 shadow-lg' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900'}`}>
                  <PptIcon className={`w-12 h-12 mb-4 ${genType === 'ppt' ? 'text-blue-600' : 'text-slate-200'}`} />
                  <h3 className="font-black dark:text-white text-xl">{t('ppt')}</h3>
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 p-10 rounded-[2.5rem] space-y-8 relative">
                {currentUser.quota <= 0 && (
                  <div className="absolute inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6 rounded-[2.5rem]">
                    <Lock className="w-12 h-12 text-indigo-600 mb-4" />
                    <h3 className="text-xl font-black dark:text-white mb-4">{t('noCredits')}</h3>
                    <Button variant="pro" onClick={() => setActiveTab('pro')}>{t('getCredits')}</Button>
                  </div>
                )}
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t('titleLabel')}</label>
                  <input type="text" value={genSubject} onChange={e => setGenSubject(e.target.value)} placeholder={t('placeholder')} className="w-full p-6 bg-white dark:bg-slate-800 rounded-2xl text-xl font-black dark:text-white outline-none focus:ring-4 ring-blue-500/10 shadow-sm" />
                </div>
                <Button className="w-full py-6 text-xl" loading={isGenerating} disabled={!genSubject} onClick={genType === 'ebook' ? generateEbook : generatePPT}>{t('btnGenerate')}</Button>
                {isGenerating && (
                  <div className="space-y-4 text-center">
                    <p className="text-blue-600 font-black animate-pulse text-sm uppercase">{statusMessage}</p>
                    <div className="w-full bg-white dark:bg-slate-800 h-2 rounded-full overflow-hidden"><div className="bg-blue-600 h-full animate-progress"></div></div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-12 text-center animate-in zoom-in duration-500">
              <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl"><Zap className="text-white w-10 h-10" /></div>
              <h1 className="text-4xl font-black dark:text-white">{t('premium')}</h1>
              <div className="bg-indigo-50 dark:bg-indigo-900/30 p-8 rounded-[2rem] border-2 border-indigo-100 dark:border-indigo-800">
                <p className="text-indigo-600 font-black text-4xl mb-1 italic">2000 F CFA</p>
                <p className="text-slate-400 font-bold uppercase text-xs">Pack 3 Crédits Premium</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 space-y-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">{t('step1')}</p>
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl font-mono font-black text-blue-600 text-center select-all">{getDailyId()}</div>
                  </div>
                  <Button variant="whatsapp" className="w-full" onClick={() => window.open(`https://wa.me/22166566140?text=Paiement%20ID:%20${getDailyId()}`)}><MessageCircle className="w-5 h-5"/> {t('buyBtn')}</Button>
                </div>
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase">{t('step3')}</p>
                  <input type="text" value={activationCode} onChange={e => setActivationCode(e.target.value)} placeholder="0000" maxLength={4} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-center text-2xl font-mono font-black dark:text-white outline-none ring-2 ring-slate-100 focus:ring-indigo-600" />
                  <Button variant="pro" className="w-full" onClick={handleActivatePro}>{t('activate')}</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
