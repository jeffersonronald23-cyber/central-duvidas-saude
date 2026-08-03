'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { getQuestions } from '@/lib/data';
import QuestionsCard from '@/components/QuestionsCard';
import NewQuestionsForm from '@/components/NewQuestionsForm';
import UserGuide from '@/components/UserGuide';

export default function Home() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState<any>(null);

  // Monitora o estado de autenticação do usuário
  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
    }
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      setUser(session?.user || null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function loadQuestions() {
    setLoading(true);
    try {
      const data = await getQuestions();
      setQuestions(data || []);
    } catch (error) {
      console.error("Erro ao carregar perguntas:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
  }, []);

  // Logout do usuário
  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  // Filtra as dúvidas por Título, Corpo ou Categoria
  const filteredQuestions = questions.filter((q) => {
    const termo = searchTerm.toLowerCase();
    const tituloMatch = q.title?.toLowerCase().includes(termo);
    const corpoMatch = (q.body || q.description)?.toLowerCase().includes(termo);
    const categoriaMatch = q.categorias?.nome?.toLowerCase().includes(termo);

    return tituloMatch || corpoMatch || categoriaMatch;
  });

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8">
      {/* Header com botão de Login/Logout */}
      <header className="max-w-4xl mx-auto mb-8 pt-4 flex justify-between items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-emerald-400 mb-2">Central de Dúvidas da Saúde</h1>
          <p className="text-slate-400 text-sm">Tire suas dúvidas sobre sistemas de saúde com ajuda da nossa IA</p>
        </div>

        <div>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-3 py-1.5 rounded-lg font-medium">
                👤 {user.email?.split('@')[0]}
              </span>
              <button
                onClick={handleLogout}
                className="text-xs bg-slate-900 hover:bg-slate-800 text-red-400 border border-slate-800 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                Sair
              </button>
            </div>
          ) : (
            <Link 
              href="/login" 
              className="text-xs bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 px-3 py-2 rounded-xl transition-all font-semibold flex items-center gap-2 shadow-lg"
            >
              🔐 Área Restrita (Login)
            </Link>
          )}
        </div>
      </header>

      {/* Manual / Guia Interativo de Uso */}
      <UserGuide />

      {/* Barra de Pesquisa */}
      <section className="max-w-2xl mx-auto mb-12 relative">
        <input 
          type="text" 
          placeholder="Busque sua dúvida ou sistema (ex: e-SUS APS, PEC...)" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-500 text-white"
        />
        <div className="absolute right-4 top-4 text-emerald-500">🤖</div>
      </section>

      {/* Formulário de Nova Pergunta */}
      <NewQuestionsForm onCreated={loadQuestions} />

      {/* Lista de Dúvidas */}
      <section className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-slate-300">Dúvidas Registradas</h2>
          {searchTerm && (
            <span className="text-xs text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800">
              {filteredQuestions.length} resultado(s)
            </span>
          )}
        </div>

        {loading ? (
          <div className="text-center text-slate-500 animate-pulse py-8">
            Carregando dados da saúde...
          </div>
        ) : filteredQuestions.length > 0 ? (
          filteredQuestions.map((q: any) => {
            const idValido = q.id || q.questionsId;

            return (
              <div key={idValido} className="mb-6 group">
                <div className="flex justify-between items-center mb-2">
                  <span className="bg-emerald-900/30 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                    {q.categorias?.nome || "Sem Categoria"}
                  </span>

                  <Link 
                    href={`/duvida/${idValido}`}
                    className="text-xs text-slate-400 hover:text-emerald-400 underline transition-colors"
                  >
                    Ver detalhes →
                  </Link>
                </div>
                
                <QuestionsCard
                  questions={q.title}
                  body={q.body || q.description}
                  answersList={q.answers}
                  questionsId={idValido}
                />
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
            <p className="text-slate-400 font-medium">
              {searchTerm 
                ? `Nenhuma dúvida encontrada para "${searchTerm}".` 
                : "Nenhuma dúvida registrada ainda."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}