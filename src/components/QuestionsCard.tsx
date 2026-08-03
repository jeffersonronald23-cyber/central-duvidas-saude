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
  const [loadingIa, setLoadingIa] = useState(false);
  const [responderAberto, setResponderAberto] = useState(false);
  // Guarda as avaliações marcadas para cada resposta: { [index]: nota }
  const [ratings, setRatings] = useState<{ [key: number]: number }>({});
  const [salvandoRating, setSalvandoRating] = useState<number | null>(null);

  // Consolida as respostas vindas do banco + novas respostas em tempo real
  const respostasIniciais = answersList.length > 0 
    ? answersList.map(a => typeof a === 'string' ? a : (a.content || a))
    : (answer && answer !== "Ainda sem resposta técnica." ? [answer] : []);

  const [listaRespostas, setListaRespostas] = useState<any[]>(respostasIniciais);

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

  // Função para salvar a avaliação individual por resposta
  async function handleRate(idx: number, star: number, answerObj: any) {
    setRatings(prev => ({ ...prev, [idx]: star }));
    setSalvandoRating(idx);

    // Tenta pegar o ID real da resposta na tabela (ou usa o ID da pergunta como fallback)
    const answerIdToSave = typeof answerObj === 'object' && answerObj?.id 
      ? answerObj.id 
      : questionsId;

    const { error } = await supabase.from('evaluations').insert([
      { answer_id: answerIdToSave, rating: star }
    ]);

    setSalvandoRating(null);

    if (error) {
      console.error("Erro ao salvar avaliação:", error);
      alert("Erro ao salvar avaliação: " + error.message);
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
            {listaRespostas.map((resp, idx) => {
              const textoExibicao = typeof resp === 'string' ? resp : resp.content;
              const avaliacaoAtual = ratings[idx] || 0;

              return (
                <div key={idx} className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80 text-slate-300 text-sm whitespace-pre-line">
                  <p>{textoExibicao}</p>

                  {/* Sistema de Avaliação individual por resposta */}
                  <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Avalie esta resposta:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button 
                            key={star} 
                            type="button"
                            onClick={() => handleRate(idx, star, resp)} 
                            className={`text-xl transition-colors ${avaliacaoAtual >= star ? 'text-yellow-400' : 'text-slate-700 hover:text-slate-500'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                    {salvandoRating === idx && (
                      <span className="text-[10px] text-slate-500 animate-pulse">Salvando...</span>
                    )}
                  </div>
                </div>
              );
            })}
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
    </div>
  );
}