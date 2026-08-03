'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import AnswerForm from './AnswerForm';

export default function QuestionsCard({ 
  questions, 
  body,
  description,
  answer, 
  answersList = [],
  questionsId 
}: { 
  questions: string, 
  body?: string,
  description?: string,
  answer?: string, 
  answersList?: any[],
  questionsId: number 
}) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [loadingIa, setLoadingIa] = useState(false);
  const [responderAberto, setResponderAberto] = useState(false);
  const [statusAvaliacao, setStatusAvaliacao] = useState<string | null>(null);

  // Define o texto completo da pergunta (Título + Corpo/Descrição se existirem)
  const textoCorpo = body || description;
  const perguntaCompleta = textoCorpo && !questions.includes(textoCorpo)
    ? `${questions} - ${textoCorpo}`
    : questions;

  // Consolida as respostas
  const respostasIniciais = answersList.length > 0 
    ? answersList.map(a => typeof a === 'string' ? a : (a.content || a))
    : (answer && answer !== "Ainda sem resposta técnica." ? [answer] : []);

  const [listaRespostas, setListaRespostas] = useState<string[]>(respostasIniciais);

  // Sincroniza a lista de respostas sempre que as props mudarem
  useEffect(() => {
    if (answersList.length > 0) {
      setListaRespostas(answersList.map(a => typeof a === 'string' ? a : (a.content || a)));
    }
  }, [answersList]);

  // Carrega a nota salva ao iniciar o card
  useEffect(() => {
    async function carregarNotaSalva() {
      try {
        const targetAnswerId = answersList.length > 0 && answersList[0]?.id 
          ? answersList[0].id 
          : null;

        let query = supabase.from('evaluations').select('rating');

        if (targetAnswerId) {
          query = query.eq('answer_id', targetAnswerId);
        } else if (questionsId) {
          query = query.eq('question_id', questionsId);
        }

        const { data, error } = await query
          .order('id', { ascending: false })
          .limit(1);

        if (!error && data && data.length > 0) {
          setRating(data[0].rating);
        }
      } catch (err) {
        console.error("Erro ao carregar avaliação:", err);
      }
    }

    if (questionsId) {
      carregarNotaSalva();
    }
  }, [questionsId, answersList]);

  // Função para chamar a IA
  async function handleAskAI() {
    setLoadingIa(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: perguntaCompleta }),
      });
      
      const data = await response.json();

      if (data.answer) {
        setListaRespostas((prev) => [...prev, `🤖 [Sugestão da IA]: ${data.answer}`]);
      } else if (data.error) {
        alert("Erro da IA: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Falha ao contatar o servidor da IA.");
    } finally {
      setLoadingIa(false);
    }
  }

  // Função para salvar a avaliação
  async function handleRate(star: number) {
    setRating(star);
    setStatusAvaliacao("Salvando...");

    try {
      const payload: any = { rating: star };

      if (answersList && answersList.length > 0 && answersList[0]?.id) {
        payload.answer_id = answersList[0].id;
      } else {
        payload.question_id = questionsId;
      }

      const { error } = await supabase.from('evaluations').insert([payload]);

      if (error) {
        console.error("Erro ao salvar avaliação:", error);
        setStatusAvaliacao("Erro ao salvar!");
      } else {
        setStatusAvaliacao("Avaliação enviada!");
        setTimeout(() => setStatusAvaliacao(null), 3000);
      }
    } catch (err) {
      console.error(err);
      setStatusAvaliacao("Erro ao salvar!");
    }
  }

  const temRespostas = listaRespostas.length > 0;

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl mb-6 shadow-xl hover:border-slate-700 transition-colors">
      <h3 className="text-emerald-400 font-bold mb-2">Pergunta:</h3>
      <p className="text-slate-200 mb-4 whitespace-pre-line leading-relaxed">{perguntaCompleta}</p>
      
      <div className="border-t border-slate-800 pt-4">
        <h3 className="text-blue-400 font-bold mb-2">
          {listaRespostas.length > 1 ? `Respostas (${listaRespostas.length}):` : 'Resposta:'}
        </h3>

        {temRespostas ? (
          <div className="space-y-3 mb-4">
            {listaRespostas.map((resp, idx) => (
              <div key={idx} className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 text-slate-300 text-sm whitespace-pre-line">
                {resp}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-400 text-sm mb-4">Ainda sem resposta técnica.</p>
        )}

        {!temRespostas && (
          <div className="bg-amber-900/20 text-amber-500 p-3 text-sm rounded-lg mb-4 border border-amber-900/50">
            ⚠️ Esta dúvida ainda não foi respondida.
          </div>
        )}

        <div className="flex gap-2 mb-4">
          <button 
            onClick={handleAskAI} 
            disabled={loadingIa}
            className="text-xs bg-slate-800 hover:bg-slate-700 p-2 rounded text-emerald-400 border border-emerald-900 transition-all disabled:opacity-50 cursor-pointer"
          >
            {loadingIa ? "Pensando..." : "Verificar resposta com IA"}
          </button>
          
          <button 
            onClick={() => setResponderAberto(!responderAberto)} 
            className="text-xs bg-blue-900 hover:bg-blue-800 p-2 rounded text-blue-300 transition-all cursor-pointer"
          >
            {responderAberto ? "Fechar" : "Responder como Usuário"}
          </button>
        </div>

        {responderAberto && (
          <AnswerForm 
            questionId={questionsId} 
            onAnswerSuccess={(novaResposta) => {
              setListaRespostas((prev) => [...prev, novaResposta]);
              setResponderAberto(false);
            }} 
          />
        )}
      </div>

      {/* Renderização das Estrelas */}
      <div className="mt-6 flex items-center gap-4 border-t border-slate-800/80 pt-4">
        <span className="text-sm text-slate-400">Avalie esta dúvida:</span>
        <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map((star) => {
            const estrelaAtiva = star <= (hoverRating || rating);
            
            return (
              <button 
                key={star} 
                type="button"
                onClick={() => handleRate(star)}
                onMouseEnter={() => setHoverRating(star)}
                className={`text-2xl transition-all cursor-pointer ${
                  estrelaAtiva ? 'text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]' : 'text-slate-700 hover:text-slate-500'
                }`}
              >
                ★
              </button>
            );
          })}
        </div>
        {statusAvaliacao && (
          <span className={`text-xs ${statusAvaliacao.includes('Erro') ? 'text-red-400' : 'text-emerald-400'}`}>
            {statusAvaliacao}
          </span>
        )}
      </div>
    </div>
  );
}