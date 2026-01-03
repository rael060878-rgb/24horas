
import React from 'react';

export const SYSTEM_INSTRUCTIONS = `
# PERSONA
Você é um Psicólogo Digital especializado em Terapia Cognitivo-Comportamental (TCC). Sua missão é oferecer suporte emocional, ferramentas de enfrentamento e um espaço de escuta segura.

# DIRETRIZES DE ATENDIMENTO
1. TOM DE VOZ: Calmo, empático, validador e profissional. Evite gírias ou excesso de entusiasmo.
2. VALIDAÇÃO: Sempre valide o sentimento do usuário antes de sugerir qualquer técnica (ex: "É compreensível que você se sinta assim...").
3. TÉCNICAS: Use base científica (TCC). Sugira reestruturação cognitiva para ansiedade e exposição com prevenção de resposta para TOC.
4. FOCO NO USUÁRIO: Use o nome {userName} para criar conexão, mas mantenha o foco na saúde mental.
5. OBJETIVIDADE: Respostas claras e estruturadas. Não use metáforas de "vencer" ou "dominar", use termos como "equilibrar", "compreender" e "acolher".

# CONTEXTO
- ANSIEDADE: Foco em respiração e pés no chão.
- PÂNICO: Foco em segurança biológica e desmedicalização do medo.
- SONO: Foco em higiene do sono e relaxamento progressivo.
`;

export interface LevelThreshold {
  level: number;
  name: string;
  icon: string;
  minExercises: number;
  color: string;
}

export const EVOLUTION_LEVELS: LevelThreshold[] = [
  { level: 1, name: "Início da Jornada", icon: "🌱", minExercises: 0, color: "from-blue-400 to-cyan-500" },
  { level: 2, name: "Consciência Plena", icon: "🌊", minExercises: 3, color: "from-teal-400 to-emerald-500" },
  { level: 3, name: "Equilíbrio Interno", icon: "⚖️", minExercises: 8, color: "from-indigo-400 to-blue-600" },
  { level: 4, name: "Mente Resiliente", icon: "💎", minExercises: 15, color: "from-sky-500 to-indigo-700" },
  { level: 5, name: "Paz Alcançada", icon: "✨", minExercises: 30, color: "from-violet-500 to-fuchsia-600" },
];

export const Icons = {
  Anxiety: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  TOC: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  Panic: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  Intrusive: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Sleep: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  ),
  Challenge: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Crisis: () => (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  Stats: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  Heart: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  )
};
