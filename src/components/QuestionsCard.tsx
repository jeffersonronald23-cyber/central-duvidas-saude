'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import AnswerForm from './AnswerForm';

// Componente individual de Estrelas para cada Resposta
function StarRating({ answerId }: { answerId: number | string }) {
  const [rating, setRating] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  async function handleRate(star: number) {
    setRating(star);
    setSalvando(true);

    try {
      const { error } = await supabase.from('evaluations').insert([
        { answer_id: Number(answerId), rating: star }
      ]);

      if (error) {
        console.error("Erro ao salvar avaliação:", error);
        alert("Erro ao salvar avaliação no banco de dados.");
      } else {
        setSalvo(true);
        setTimeout(() => setSalvo(false), 3000); // Esconde a mensagem de sucesso após 3s
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-2">
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 font-medium">Avalie esta resposta:</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => handleRate(star)}
              disabled={salvando}
              className={`text-xl transition-transform hover:scale-125 ${
                rating >= star ? 'text-yellow-400' : 'text-slate-700 hover:text-slate-500'
              }`}
              title={`Avaliar com ${star} estrela(s)`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      {salvando && <span className="text-[11px] text-slate-500">A salvar...</span>}
      {salvo && <span className="text-[11px] text-emerald-400 font-semibold">✓ Avaliação enviada!</span>}
    </div>
  );
}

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

  // Consolida as respostas vindas do banco + novas respostas em tempo real
  const respostasIniciais = answersList.length > 0 
    ? answersList 
    : (answer && answer !== "Ainda sem resposta técnica." ? [{ id: questionsId, content: answer }] : []);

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
        setListaRespostas((prev) => [...prev, { id: Date.now(), content: `🤖 [Sugestão da IA]: ${data.answer}` }]);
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

  const temRespostas = listaRespostas.length > 0;

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl mb-6 shadow-xl hover:border-slate-700 transition-colors">
      <h3 className="text-emerald-400 font-bold mb-2">Pergunta:</h3>
      <p className="text-slate-200 mb-4">{questions}</p>
      
      <div className="border-t border-slate-800 pt-4">
        <h3 className="text-blue-400 font-bold mb-2">
          {listaRespostas.length > 1 ? `Respostas (${listaRespostas.length}):` : 'Resposta:'}
        </h3>

        {/* Exibe cada resposta com seu próprio sistema de estrelas */}
        {temRespostas ? (
          <div className="space-y-4 mb-4">
            {listaRespostas.map((resp, idx) => {
              const conteudo = typeof resp === 'string' ? resp : resp.content;
              const answerId = typeof resp === 'object' && resp.id ? resp.id : questionsId;

              return (
                <div key={idx} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-slate-300 text-sm">
                  <p className="whitespace-pre-line leading-relaxed">{conteudo}</p>
                  
                  {/* Avaliação individual por resposta */}
                  <StarRating answerId={answerId} />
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

        {/* Ações */}
        <div className="flex gap-2 mb-4">
          <button 
            onClick={handleAskAI} 
            disabled={loadingIa}
            className="text-xs bg-slate-800 hover:bg-slate-700 p-2 rounded-xl text-emerald-400 border border-emerald-900 transition-all disabled:opacity-50"
          >
            {loadingIa ? "Pensando..." : "🤖 Verificar resposta com IA"}
          </button>
          
          <button 
            onClick={() => setResponderAberto(!responderAberto)} 
            className="text-xs bg-blue-900 hover:bg-blue-800 p-2 rounded-xl text-blue-300 transition-all"
          >
            {responderAberto ? "Fechar" : "💬 Responder como Usuário"}
          </button>
        </div>

        {/* Formulário do Usuário */}
        {responderAberto && (
          <AnswerForm 
            questionId={questionsId} 
            onAnswerSuccess={(novaResposta) => {
              setListaRespostas((prev) => [...prev, { id: Date.now(), content: novaResposta }]);
              setResponderAberto(false);
            }} 
          />
        )}
      </div>
    </div>
  );
}