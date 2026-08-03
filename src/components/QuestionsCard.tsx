'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import AnswerForm from './AnswerForm';

export default function QuestionsCard({ 
  questions, 
  answer, 
  answersList = [],
  questionsId 
}: { 
  questions: string, 
  answer?: string, 
  answersList?: any[],
  questionsId: number 
}) {
  const [rating, setRating] = useState(0);
  const [loadingIa, setLoadingIa] = useState(false);
  const [responderAberto, setResponderAberto] = useState(false);
  const [statusAvaliacao, setStatusAvaliacao] = useState<string | null>(null);

  // Consolida as respostas vindas do banco + novas respostas em tempo real
  const respostasIniciais = answersList.length > 0 
    ? answersList.map(a => typeof a === 'string' ? a : (a.content || a))
    : (answer && answer !== "Ainda sem resposta técnica." ? [answer] : []);

  const [listaRespostas, setListaRespostas] = useState<string[]>(respostasIniciais);

  // Função para chamar a IA
  async function handleAskAI() {
    setLoadingIa(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questions }),
      });
      
      const data = await response.json();

      if (data.answer) {
        setListaRespostas((prev) => [...prev, `🤖 [Sugestão da IA]: ${data.answer}`]);
      } else if (data.error) {
        alert("Erro da IA: " + data.error);
      } else {
        alert("Não foi possível obter uma resposta válida.");
      }
    } catch (err) {
      console.error(err);
      alert("Falha ao contatar o servidor da IA.");
    } finally {
      setLoadingIa(false);
    }
  }

  // Função para salvar a avaliação no banco
  async function handleRate(star: number) {
    setRating(star);
    setStatusAvaliacao("Salvando...");

    // Tenta obter o id da primeira resposta se existir, senão usa o id da pergunta
    const targetAnswerId = answersList.length > 0 && answersList[0]?.id 
      ? answersList[0].id 
      : questionsId;

    const { error } = await supabase.from('evaluations').insert([
      { answer_id: targetAnswerId, rating: star }
    ]);

    if (error) {
      console.error("Erro ao salvar avaliação:", error);
      setStatusAvaliacao("Erro ao salvar!");
      alert("Erro ao salvar avaliação: " + error.message);
    } else {
      setStatusAvaliacao("Avaliação enviada!");
      setTimeout(() => setStatusAvaliacao(null), 3000);
    }
  }

  const temRespostas = listaRespostas.length > 0;

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl mb-6 shadow-xl hover:border-slate-700 transition-colors">
      <h3 className="text-emerald-400 font-bold mb-2">Pergunta:</h3>
      <p className="text-slate-200 mb-4">{questions}</p>
      
      <div className="border-t border-slate-800 pt-4">
        <h3 className="text-blue-400 font-bold mb-2">
          {listaRespostas.length > 1 ? `Respostas (${listaRespostas.length}):` : 'Resposta:'}
        </h3>

        {/* Exibe todas as respostas enviadas */}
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

        {/* Alerta se não houver NENHUMA resposta */}
        {!temRespostas && (
          <div className="bg-amber-900/20 text-amber-500 p-3 text-sm rounded-lg mb-4 border border-amber-900/50">
            ⚠️ Esta dúvida ainda não foi respondida.
          </div>
        )}

        {/* Ações de Resposta */}
        <div className="flex gap-2 mb-4">
          <button 
            onClick={handleAskAI} 
            disabled={loadingIa}
            className="text-xs bg-slate-800 hover:bg-slate-700 p-2 rounded text-emerald-400 border border-emerald-900 transition-all disabled:opacity-50"
          >
            {loadingIa ? "Pensando..." : "Verificar resposta com IA"}
          </button>
          
          <button 
            onClick={() => setResponderAberto(!responderAberto)} 
            className="text-xs bg-blue-900 hover:bg-blue-800 p-2 rounded text-blue-300 transition-all"
          >
            {responderAberto ? "Fechar" : "Responder como Usuário"}
          </button>
        </div>

        {/* Formulário Real do Usuário */}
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

      {/* Sistema de Avaliação Geral do Card */}
      <div className="mt-6 flex items-center gap-4 border-t border-slate-800/80 pt-4">
        <span className="text-sm text-slate-400">Avalie esta dúvida:</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button 
              key={star} 
              type="button"
              onClick={() => handleRate(star)} 
              className={`text-2xl transition-colors ${rating >= star ? 'text-yellow-400' : 'text-slate-700 hover:text-slate-500'}`}
            >
              ★
            </button>
          ))}
        </div>
        {statusAvaliacao && (
          <span className="text-xs text-emerald-400">{statusAvaliacao}</span>
        )}
      </div>
    </div>
  );
}