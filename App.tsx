import React, { useState, useEffect } from 'react';
import { Team, PointValue } from './types';
import TeamTotem from './components/TeamTotem';
import ControlPanel from './components/ControlPanel';
import Login from './components/Login';
import { supabase } from './supabaseClient';
import { Wifi, WifiOff, AlertTriangle, Database, LogOut } from 'lucide-react';
import { Session } from '@supabase/supabase-js';

const INITIAL_TEAMS: Team[] = [
  { 
    id: 'red', 
    name: 'Enraizados', 
    score: 0, 
    primaryColor: '#ef4444',
    bgGradient: 'from-red-900/80 via-red-950/90 to-black',
    accentColor: 'border-red-500/50',
    imageUrl: 'https://images.unsplash.com/photo-1542259681-d7904ba5cc10?auto=format&fit=crop&q=80&w=200&h=200' 
  },
  { 
    id: 'blue', 
    name: 'Guardiões da Fé', 
    score: 0, 
    primaryColor: '#3b82f6',
    bgGradient: 'from-blue-900/80 via-blue-950/90 to-black',
    accentColor: 'border-blue-500/50',
    imageUrl: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?auto=format&fit=crop&q=80&w=200&h=200'
  },
  { 
    id: 'yellow', 
    name: 'Ruja', 
    score: 0, 
    primaryColor: '#eab308',
    bgGradient: 'from-yellow-700/60 via-yellow-900/80 to-black',
    accentColor: 'border-yellow-500/50',
    imageUrl: 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?auto=format&fit=crop&q=80&w=200&h=200'
  },
];

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [isRemovalMode, setIsRemovalMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Estados de diagnóstico
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Gerenciamento de Sessão (Auth)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Carregar dados e Realtime (Apenas se logado)
  useEffect(() => {
    if (!session) {
      setIsLoading(false);
      return; 
    }

    const initSystem = async () => {
      setIsLoading(true);
      setConnectionStatus('connecting');
      setErrorMessage(null);

      try {
        // Tentar buscar dados
        const { data, error } = await supabase
          .from('teams')
          .select('*');
        
        if (error) {
          throw error;
        }

        const missingTeams = INITIAL_TEAMS.filter(
          initTeam => !data?.some((dbTeam: any) => dbTeam.id === initTeam.id)
        );

        if (data && data.length > 0) {
          setTeams(prevTeams => prevTeams.map(localTeam => {
            const dbTeam = data.find((t: any) => t.id === localTeam.id);
            if (dbTeam) {
              return {
                ...localTeam,
                score: dbTeam.score ?? 0,
                name: dbTeam.name || localTeam.name,
                imageUrl: dbTeam.image_url || localTeam.imageUrl
              };
            }
            return localTeam;
          }));
        }

        if (missingTeams.length > 0) {
          console.log("Detectados times faltando no DB. Tentando auto-inicializar...", missingTeams);
          const { error: upsertError } = await supabase
            .from('teams')
            .upsert(
              missingTeams.map(t => ({
                id: t.id,
                name: t.name,
                score: t.score,
                image_url: t.imageUrl
              }))
            );
          
          if (upsertError) {
             console.error("Falha na auto-inicialização:", upsertError);
             if (upsertError.message.includes("401") || upsertError.message.includes("permission")) {
                 setErrorMessage("Erro de Permissão (RLS). Verifique se as policies estão públicas.");
             }
          }
        }

        setConnectionStatus('connected');

      } catch (err: any) {
        console.error("Erro crítico de conexão:", err);
        setConnectionStatus('error');
        
        if (err.message?.includes('relation "public.teams" does not exist')) {
          setErrorMessage("Tabela 'teams' não existe no Supabase. Crie a tabela no SQL Editor.");
        } else if (err.code === 'PGRST301' || err.message?.includes('JWT')) {
          setErrorMessage("Sessão expirada. Faça login novamente.");
        } else {
          setErrorMessage(err.message || "Erro desconhecido ao conectar.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    initSystem();

    const channel = supabase
      .channel('public:teams')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'teams' }, (payload) => {
        const updatedTeam = payload.new;
        if (updatedTeam) {
          setTeams(prevTeams => prevTeams.map(team => {
            if (team.id === updatedTeam.id) {
               return { 
                 ...team, 
                 score: updatedTeam.score,
                 name: updatedTeam.name || team.name,
                 imageUrl: updatedTeam.image_url || team.imageUrl
               };
            }
            return team;
          }));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]); // Recria apenas quando a sessão muda

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  
  const handleTeamSelect = (id: string) => {
    setSelectedTeamId(id === selectedTeamId ? null : id);
  };

  const handlePointAction = async (points: PointValue) => {
    if (!selectedTeamId || !session) return;

    const currentTeam = teams.find(t => t.id === selectedTeamId);
    if (!currentTeam) return;

    const adjustment = isRemovalMode ? -points : points;
    const newScore = Math.max(0, currentTeam.score + adjustment);

    setTeams(prevTeams => prevTeams.map(team => {
      if (team.id === selectedTeamId) {
        return { ...team, score: newScore };
      }
      return team;
    }));

    try {
      const { error } = await supabase
        .from('teams')
        .update({ score: newScore })
        .eq('id', selectedTeamId);
      
      if (error) {
        console.error('Erro Supabase:', error);
        setConnectionStatus('error');
        setErrorMessage("Erro ao salvar: " + error.message);
      } else {
        setConnectionStatus('connected');
        setErrorMessage(null);
      }
    } catch (error: any) {
      setConnectionStatus('error');
      setErrorMessage(error.message);
    }
  };

  const toggleMode = () => {
    setIsRemovalMode(!isRemovalMode);
  };

  const getRank = (teamId: string) => {
    if (teams.every(t => t.score === 0)) return 0;
    return sortedTeams.findIndex(t => t.id === teamId) + 1;
  };

  // Determinar cor da luz de fundo baseada na seleção
  const activeTeam = teams.find(t => t.id === selectedTeamId);
  const ambientColor = activeTeam ? activeTeam.primaryColor : '#3b82f6'; // Azul padrão se nenhum selecionado

  // Se não houver sessão, mostrar Login
  if (!session) {
    return <Login />;
  }

  return (
    // Adicionado landscape:p-2 para reduzir padding lateral/vertical ao rotacionar
    <div className="relative min-h-screen flex flex-col items-center justify-between p-4 landscape:p-2 md:p-8 overflow-x-hidden w-full box-border">
      
      {/* Decorative ambient lighting */}
      <div 
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[90%] h-[300px] md:h-[500px] blur-[80px] md:blur-[100px] rounded-full pointer-events-none mix-blend-screen z-0 transition-colors duration-1000 ease-in-out"
        style={{ 
          backgroundColor: ambientColor,
          opacity: 0.2
        }}
      ></div>
      
      {/* Main Content Area */}
      {/* landscape:my-1 reduz margem vertical */}
      <main className="w-full max-w-5xl flex-grow flex flex-col items-center justify-center relative z-10 my-4 landscape:my-1">
        
        {isLoading && (
          <div className="text-white/50 font-game animate-pulse absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/50 px-6 py-3 rounded-xl backdrop-blur z-50 border border-white/10">
            Carregando Placar...
          </div>
        )}

        {/* Container visual */}
        {/* landscape:p-2 reduz o padding interno da "arena" */}
        <div className="w-full bg-white/5 border border-white/5 rounded-[2rem] p-4 landscape:p-2 md:p-8 backdrop-blur-sm shadow-2xl">
          {/* landscape:gap-3 reduz o espaço entre os cards */}
          <div className={`flex flex-col landscape:flex-row md:flex-row justify-center items-center md:items-stretch gap-6 landscape:gap-3 md:gap-8 w-full transition-opacity duration-500 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
            {sortedTeams.map((team) => (
              <TeamTotem 
                key={team.id} 
                team={team} 
                isSelected={selectedTeamId === team.id}
                onSelect={handleTeamSelect}
                rank={getRank(team.id)}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Footer Area with Controls and Logout */}
      <div className="sticky bottom-0 z-40 w-full flex flex-col items-center">
        <ControlPanel 
          isRemovalMode={isRemovalMode}
          onToggleMode={toggleMode}
          onPointAction={handlePointAction}
          hasSelectedTeam={!!selectedTeamId}
        />
        
        {/* Connection Status Bar */}
        <div className="mt-2 mb-2 flex items-center justify-center gap-2 text-[10px] font-mono text-white/30 bg-black/40 px-3 py-1 rounded-full border border-white/5">
          {connectionStatus === 'connected' ? (
             <span className="flex items-center gap-1 text-emerald-500/50"><Wifi size={10}/> Conectado</span>
          ) : connectionStatus === 'error' ? (
             <span className="flex items-center gap-1 text-red-500"><WifiOff size={10}/> Offline</span>
          ) : (
             <span className="flex items-center gap-1 text-yellow-500/50"><Database size={10}/> ...</span>
          )}
          {errorMessage && (
            <span className="text-red-400 max-w-[150px] truncate border-l border-white/10 pl-2" title={errorMessage}>
               {errorMessage}
            </span>
          )}
        </div>

        {/* Botão de Logout */}
        <button 
          onClick={handleLogout}
          className="mt-2 mb-4 text-xs font-game text-red-500/50 hover:text-red-400 uppercase tracking-widest flex items-center gap-2 transition-colors"
        >
          <LogOut size={12} />
          Sair do Painel
        </button>
      </div>

      {/* SQL Help Modal (Mantido igual) */}
      {errorMessage && errorMessage.includes("Tabela 'teams' não existe") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
           <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl max-w-lg w-full text-left shadow-2xl">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="text-yellow-500" /> Configuração Necessária
              </h3>
              <p className="text-slate-300 mb-4 text-sm">
                Tabela não encontrada. SQL necessário:
              </p>
              <pre className="bg-black/50 p-4 rounded-lg text-xs text-green-400 font-mono overflow-x-auto mb-4 border border-white/10">
{`create table teams (
  id text primary key,
  name text,
  score integer default 0,
  image_url text
);
alter table teams enable row level security;
create policy "Public Access" on teams for all using (true) with check (true);`}
              </pre>
              <button 
                onClick={() => window.location.reload()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors font-bold"
              >
                Recarregar
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default App;