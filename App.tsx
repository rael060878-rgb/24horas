
import React, { useState, useEffect, useRef } from 'react';
import { AppView, EmotionCategory, ChatMessage, UserStats } from './types';
import { Icons, EVOLUTION_LEVELS, LevelThreshold } from './constants';
import { geminiService } from './services/geminiService';
import { supabaseService } from './services/supabaseService';
import BreathingExercise from './components/BreathingExercise';
import GroundingExercise from './components/GroundingExercise';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LOGIN);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showReward, setShowReward] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [stats, setStats] = useState<UserStats>({
    name: '',
    points: 0,
    exercisesCompleted: 0,
    streak: 1,
    lastCheckIn: null
  });
  const [selectedCategory, setSelectedCategory] = useState<EmotionCategory | null>(null);
  const [crisisStep, setCrisisStep] = useState<'intro' | 'breathing' | 'grounding' | 'summary'>('intro');

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkSession = async () => {
      setIsSyncing(true);
      const session = await supabaseService.getSession();
      if (session) {
        const cloudStats = await supabaseService.getUserStats();
        if (cloudStats) {
          setStats(cloudStats);
          setUserName(cloudStats.name);
          setView(AppView.DASHBOARD);
        } else {
          setView(AppView.WELCOME);
        }
      } else {
        setView(AppView.LOGIN);
      }
      setIsSyncing(false);
    };
    checkSession();
  }, []);

  const getCurrentLevel = (): LevelThreshold => {
    let current = EVOLUTION_LEVELS[0];
    for (const level of EVOLUTION_LEVELS) {
      if (stats.exercisesCompleted >= level.minExercises) {
        current = level;
      }
    }
    return current;
  };

  const getNextLevelThreshold = () => {
    const current = getCurrentLevel();
    const currentIndex = EVOLUTION_LEVELS.indexOf(current);
    return EVOLUTION_LEVELS[currentIndex + 1] || current;
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const triggerReward = (text: string) => {
    setShowReward(text);
    setTimeout(() => setShowReward(null), 3000);
  };

  const syncStats = async (newStats: UserStats) => {
    setIsSyncing(true);
    setStats(newStats);
    await supabaseService.saveUserStats(newStats);
    setIsSyncing(false);
  };

  const saveStats = (newStats: UserStats) => {
    const oldLevel = getCurrentLevel().level;
    syncStats(newStats);
    
    const checkLevel = (exercises: number) => {
        let l = EVOLUTION_LEVELS[0];
        for (const level of EVOLUTION_LEVELS) {
          if (exercises >= level.minExercises) l = level;
        }
        return l.level;
    };

    if (checkLevel(newStats.exercisesCompleted) > oldLevel) {
        triggerReward("Novo marco no seu bem-estar! ✨");
    }
  };

  const handleAuth = async () => {
    setAuthError(null);
    setIsSyncing(true);
    try {
      if (isSignUp) {
        await supabaseService.signUp(email, password);
        triggerReward("Conta criada! Faça login.");
        setIsSignUp(false);
      } else {
        await supabaseService.signIn(email, password);
        const cloudStats = await supabaseService.getUserStats();
        if (cloudStats) {
          setStats(cloudStats);
          setUserName(cloudStats.name);
          setView(AppView.DASHBOARD);
        } else {
          setView(AppView.WELCOME);
        }
      }
    } catch (err: any) {
      setAuthError(err.message || "Erro na autenticação.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleStartProfile = async (name: string) => {
    if (!name.trim()) return;
    const cleanName = name.trim();
    setUserName(cleanName);
    const initialStats = { ...stats, name: cleanName };
    await syncStats(initialStats);
    triggerReward(`Bem-vindo, ${cleanName}.`);
    setView(AppView.DASHBOARD);
  };

  const startChat = (category: EmotionCategory) => {
    setSelectedCategory(category);
    const welcomeMsg = `Olá ${userName}, vamos falar sobre ${category.toLowerCase()}. Como se sente?`;
    setChatHistory([{ role: 'model', text: welcomeMsg }]);
    setView(AppView.CHAT);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', text }];
    setChatHistory(newHistory);
    setIsTyping(true);

    const response = await geminiService.sendMessage(newHistory, userName, selectedCategory || 'Geral');
    setChatHistory([...newHistory, { role: 'model', text: response }]);
    setIsTyping(false);

    if (newHistory.length % 3 === 0) {
      saveStats({ ...stats, points: stats.points + 20 });
    }
  };

  const completeExercise = (points: number) => {
    saveStats({
      ...stats,
      points: stats.points + points,
      exercisesCompleted: stats.exercisesCompleted + 1
    });
    triggerReward(`+${points} pts ✨`);
  };

  const renderLogin = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-sky-50">
      <div className="w-full max-w-sm bg-white p-6 rounded-[32px] shadow-xl border border-blue-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
          <span className="text-2xl text-white">🌿</span>
        </div>
        <h1 className="text-xl font-bold mb-1 text-slate-800 tracking-tight">
          {isSignUp ? 'Criar sua conta' : 'Seja bem-vindo'}
        </h1>
        <p className="text-slate-400 mb-6 text-xs">
          {isSignUp ? 'Jornada de autocuidado.' : 'Entre para continuar seu atendimento.'}
        </p>
        
        <div className="space-y-3 text-left">
          {authError && (
            <div className="bg-rose-50 text-rose-500 p-2.5 rounded-xl text-[10px] font-semibold border border-rose-100">
              {authError}
            </div>
          )}
          
          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 ml-1 block">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 placeholder-slate-300 focus:outline-none focus:border-blue-400 focus:bg-white transition-all text-sm"
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 ml-1 block">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 placeholder-slate-300 focus:outline-none focus:border-blue-400 focus:bg-white transition-all text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
            />
          </div>

          <button 
            onClick={handleAuth}
            disabled={isSyncing}
            className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold text-base shadow-blue-200 shadow-lg hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-2"
          >
            {isSyncing ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (isSignUp ? 'Cadastrar' : 'Entrar')}
          </button>

          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="w-full text-slate-400 text-[10px] font-medium hover:text-blue-500 transition-colors py-1"
          >
            {isSignUp ? 'Já possui conta? Entre aqui' : 'Não tem conta? Crie agora'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderWelcome = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-sky-50 text-slate-900">
      <div className="w-full max-w-sm bg-white p-8 rounded-[32px] shadow-xl border border-blue-100 text-center">
        <h1 className="text-2xl font-bold mb-1 text-slate-800 tracking-tight">Só mais uma coisa...</h1>
        <p className="text-slate-400 mb-8 text-xs">Como gostaria de ser chamado?</p>
        
        <div className="space-y-4 text-left">
          <input 
            type="text" 
            placeholder="Seu nome ou apelido"
            className="w-full px-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:border-blue-400 transition-all text-sm"
            onKeyDown={(e) => e.key === 'Enter' && handleStartProfile((e.target as HTMLInputElement).value)}
            id="name-input-welcome"
          />
          <button 
            onClick={() => handleStartProfile((document.getElementById('name-input-welcome') as HTMLInputElement).value)}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-base shadow-blue-200 shadow-lg hover:bg-blue-700 active:scale-95 transition-all"
          >
            Finalizar Perfil
          </button>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => {
    const today = new Date().toISOString().split('T')[0];
    const hasCheckedInToday = stats.lastCheckIn === today;
    const currentLevel = getCurrentLevel();

    return (
      <div className="min-h-screen bg-[#f8fafc] p-4 pb-20 overflow-y-auto">
        <header className="flex justify-between items-center mb-6 mt-2">
          <div onClick={() => setView(AppView.PROFILE)} className="flex items-center gap-3 cursor-pointer">
            <div className={`w-10 h-10 bg-gradient-to-br ${currentLevel.color} rounded-lg flex items-center justify-center shadow-sm`}>
              <span className="text-lg">{currentLevel.icon}</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800 leading-none">{userName}</h2>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{currentLevel.name}</span>
            </div>
          </div>
          <button onClick={() => setView(AppView.PROFILE)} className="w-9 h-9 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center justify-center text-slate-400">
            <Icons.Stats />
          </button>
        </header>

        {!hasCheckedInToday && (
          <div className="bg-white p-4 rounded-2xl mb-6 shadow-sm border border-blue-50">
            <h4 className="text-slate-800 font-bold mb-1 text-sm">Check-in de hoje</h4>
            <div className="flex justify-between gap-1.5 mt-3">
              {['😔', '😐', '🙂', '😊', '🤩'].map((e, idx) => (
                <button 
                  key={idx} 
                  onClick={() => {
                     triggerReward("Feedback recebido. 💙");
                     saveStats({ ...stats, points: stats.points + 50, lastCheckIn: today });
                  }} 
                  className="flex-1 h-10 bg-slate-50 rounded-lg text-lg flex items-center justify-center border border-transparent hover:border-blue-100 transition-all"
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={() => { setView(AppView.CRISIS); setCrisisStep('intro'); }}
          className="w-full bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl shadow-sm flex items-center justify-between active:scale-[0.98] transition-all mb-6"
        >
          <div className="text-left">
            <h3 className="text-sm font-bold">AJUDA IMEDIATA</h3>
            <p className="text-rose-400 text-[8px] font-bold uppercase tracking-widest">Protocolo SOS</p>
          </div>
          <div className="bg-rose-100 p-2 rounded-lg scale-75"><Icons.Crisis /></div>
        </button>

        <h4 className="font-bold text-slate-400 uppercase text-[9px] mb-4 tracking-widest ml-1">Áreas de Apoio</h4>
        <div className="grid grid-cols-2 gap-3">
          {[
            { cat: EmotionCategory.ANSIEDADE, label: 'Ansiedade', icon: <Icons.Anxiety />, color: 'text-blue-500' },
            { cat: EmotionCategory.PANICO, label: 'Pânico', icon: <Icons.Panic />, color: 'text-indigo-500' },
            { cat: EmotionCategory.TOC, label: 'TOC', icon: <Icons.TOC />, color: 'text-teal-500' },
            { cat: EmotionCategory.INTRUSIVOS, label: 'Pensamentos', icon: <Icons.Intrusive />, color: 'text-slate-500' },
            { cat: EmotionCategory.SONO, label: 'Sono', icon: <Icons.Sleep />, color: 'text-violet-500' },
            { cat: EmotionCategory.DESAFIOS, label: 'Desafios', icon: <Icons.Challenge />, color: 'text-emerald-500' },
          ].map((item) => (
            <button 
              key={item.cat}
              onClick={() => startChat(item.cat)}
              className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 group active:bg-slate-50 transition-all"
            >
              <div className={`${item.color} scale-90`}>{item.icon}</div>
              <span className="font-bold text-[10px] text-slate-600">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderProfile = () => {
    const currentLevel = getCurrentLevel();
    const nextLevel = getNextLevelThreshold();
    const progress = Math.min(100, (stats.exercisesCompleted / (nextLevel.minExercises || 1)) * 100);

    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-5 flex flex-col">
        <header className="flex items-center gap-3 mb-6">
           <button onClick={() => setView(AppView.DASHBOARD)} className="w-9 h-9 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400">
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
           </button>
           <h2 className="text-lg font-bold text-slate-800">Seu Perfil</h2>
        </header>

        <div className="flex flex-col items-center mb-6">
           <div className={`w-20 h-20 bg-gradient-to-br ${currentLevel.color} rounded-2xl flex items-center justify-center shadow-md mb-3`}>
              <span className="text-3xl">{currentLevel.icon}</span>
           </div>
           <h3 className="text-lg font-bold text-slate-800">{userName}</h3>
           <p className="text-blue-500 font-bold text-[10px] uppercase tracking-widest mb-6">{currentLevel.name}</p>

           <div className="w-full bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-4 text-center">
              <p className="text-[9px] font-bold uppercase text-slate-400 mb-1">Pontos acumulados</p>
              <p className="text-3xl font-black text-slate-800 mb-4">{stats.points} <span className="text-xs text-blue-400">pts</span></p>
              
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                 <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="flex justify-between text-[8px] font-bold text-slate-400">
                 <span>{stats.exercisesCompleted} ATIVIDADES</span>
                 <span>PRÓXIMO: {nextLevel.minExercises}</span>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-3 w-full">
              <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                 <p className="text-[8px] font-bold uppercase text-slate-400 mb-0.5">Frequência</p>
                 <p className="text-lg font-bold text-slate-800">{stats.streak} Dias</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                 <p className="text-[8px] font-bold uppercase text-slate-400 mb-0.5">Status</p>
                 <p className="text-lg font-bold text-emerald-500">Online</p>
              </div>
           </div>
        </div>

        <button 
           onClick={async () => {
              await supabaseService.signOut();
              window.location.reload();
           }}
           className="mt-auto py-3.5 text-rose-500 font-bold uppercase text-[9px] tracking-widest flex items-center justify-center gap-2 bg-white border border-rose-100 rounded-xl active:bg-rose-50 transition-all"
        >
          Encerrar Sessão
        </button>
      </div>
    );
  };

  const renderChat = () => (
    <div className="flex flex-col h-screen bg-white">
      <header className="p-3 bg-white border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setView(AppView.DASHBOARD)} className="w-8 h-8 flex items-center justify-center bg-slate-50 rounded-lg text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h3 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider">{selectedCategory}</h3>
            <div className="flex items-center gap-1">
              <span className="w-1 h-1 bg-emerald-500 rounded-full"></span>
              <span className="text-[8px] text-slate-400 font-bold uppercase">Escutando...</span>
            </div>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[88%] p-3.5 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-100' : 'bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none'}`}>
              <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-50 p-3 rounded-2xl rounded-tl-none border border-slate-100">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-blue-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-blue-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-50 pb-6">
        <div className="flex gap-2 items-center bg-slate-50 p-1.5 rounded-xl border border-slate-200">
          <input 
            type="text" 
            placeholder="Sinto que..."
            className="flex-1 px-3 py-2 bg-transparent text-slate-700 placeholder-slate-300 text-sm focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSendMessage((e.target as HTMLInputElement).value);
                (e.target as HTMLInputElement).value = '';
              }
            }}
          />
          <button 
            onClick={() => {
              const input = document.querySelector('input[type="text"]') as HTMLInputElement;
              handleSendMessage(input.value);
              input.value = '';
            }}
            className="bg-blue-600 text-white w-9 h-9 rounded-lg shadow-sm flex items-center justify-center active:scale-90"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );

  const renderCrisis = () => {
    switch (crisisStep) {
      case 'intro':
        return (
          <div className="min-h-screen bg-rose-500 flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-white p-8 rounded-[32px] shadow-2xl max-w-sm w-full animate-in zoom-in duration-500">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mx-auto mb-5">
                <Icons.Crisis />
              </div>
              <h2 className="text-xl font-bold text-rose-600 mb-2">Respire comigo.</h2>
              <p className="text-slate-500 mb-8 leading-relaxed text-xs">Isso vai passar. Vamos focar agora em acalmar seu corpo.</p>
              <button 
                onClick={() => setCrisisStep('breathing')}
                className="w-full py-4 bg-rose-600 text-white rounded-xl font-bold text-base active:scale-95 transition-all"
              >
                Começar agora
              </button>
            </div>
          </div>
        );
      case 'breathing':
        return (
          <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-8 text-center">Siga o círculo</h2>
            <BreathingExercise onComplete={() => setCrisisStep('grounding')} />
          </div>
        );
      case 'grounding':
        return (
          <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">Onde você está?</h2>
            <div className="max-w-md w-full">
              <GroundingExercise onComplete={() => setCrisisStep('summary')} />
            </div>
          </div>
        );
      case 'summary':
        return (
          <div className="min-h-screen bg-emerald-500 flex flex-col items-center justify-center p-4 text-center">
             <div className="bg-white p-8 rounded-[32px] shadow-2xl max-w-sm w-full">
              <div className="w-16 h-16 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <span className="text-3xl">✨</span>
              </div>
              <h2 className="text-xl font-bold text-emerald-600 mb-2">Concluído.</h2>
              <p className="text-slate-500 mb-8 leading-relaxed text-xs">O pico passou. Você está seguro e no controle agora, {userName}.</p>
              <button 
                onClick={() => {
                  completeExercise(100);
                  setView(AppView.DASHBOARD);
                }}
                className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-base active:scale-95 transition-all"
              >
                Voltar ao Início
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-md mx-auto h-screen bg-white shadow-none md:shadow-2xl relative overflow-hidden flex flex-col font-inter">
      {showReward && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] bg-slate-800 text-white px-5 py-2.5 rounded-xl shadow-xl animate-in fade-in slide-in-from-top-4 duration-500 font-bold text-[10px] whitespace-nowrap flex items-center gap-2">
          <span>💙</span> {showReward}
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {view === AppView.LOGIN && renderLogin()}
        {view === AppView.WELCOME && renderWelcome()}
        {view === AppView.DASHBOARD && renderDashboard()}
        {view === AppView.PROFILE && renderProfile()}
        {view === AppView.CHAT && renderChat()}
        {view === AppView.CRISIS && renderCrisis()}
      </div>
    </div>
  );
};

export default App;
