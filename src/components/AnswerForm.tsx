'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AnswerForm({ 
  questionId, 
  onAnswerSuccess 
}: { 
  questionId: number; 
  onAnswerSuccess: (newAnswer: string) => void;
}) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
      .from('answers')
      .insert([
        { 
          question_id: questionId, 
          content: content,
          user_id: user?.id || null 
        }
      ]);

    setLoading(false);

    if (error) {
      console.error("Erro ao salvar resposta:", error);
      alert("Erro ao enviar resposta: " + error.message);
    } else {
      onAnswerSuccess(content);
      setContent('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-4 bg-slate-950 rounded-xl border border-slate-800">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Escreva sua resposta técnica..."
        className="w-full bg-slate-900 text-slate-100 p-3 rounded-lg border border-slate-700 outline-none focus:border-blue-500 mb-3 text-sm h-24"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
      >
        {loading ? "Enviando..." : "Publicar Resposta"}
      </button>
    </form>
  );
}