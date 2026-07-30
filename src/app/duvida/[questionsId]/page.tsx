import { supabase } from '@/lib/supabase';
import QuestionsCard from '@/components/QuestionsCard';

export const revalidate = 0;

export default async function DuvidaPage({ 
  params 
}: { 
  params: Promise<{ questionsId: string }> | { questionsId: string } 
}) {
  // Extrai exatamente a variável 'questionsId' correspondente à pasta [questionsId]
  const resolvedParams = await params;
  const questionsId = resolvedParams?.questionsId;

  // 1. Validação do ID recebido na URL
  if (!questionsId || questionsId === 'undefined') {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md text-center">
          <p className="text-amber-400 font-semibold mb-4">
            ID da dúvida não foi fornecido na URL.
          </p>
          <a href="/" className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors">
            Voltar para o Início
          </a>
        </div>
      </main>
    );
  }

  // 2. Busca a Pergunta no Supabase usando o questionsId
  const { data: question, error: qError } = await supabase
    .from('questions')
    .select('*')
    .eq('id', questionsId)
    .single();

  if (qError || !question) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md text-center">
          <p className="text-amber-400 font-semibold mb-4">
            Dúvida #{questionsId} não foi encontrada no banco de dados.
          </p>
          <a href="/" className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors">
            Voltar para o Início
          </a>
        </div>
      </main>
    );
  }

  // 3. Busca a Resposta vinculada à pergunta
  const { data: answers } = await supabase
    .from('answers')
    .select('content')
    .eq('question_id', questionsId)
    .order('id', { ascending: false })
    .limit(1);

  const answerText = answers && answers.length > 0 
    ? answers[0].content 
    : "Ainda sem resposta técnica.";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 flex justify-center">
      <div className="w-full max-w-3xl">
        <a href="/" className="inline-block text-sm text-slate-400 hover:text-emerald-400 mb-6 transition-colors">
          ← Voltar para a lista
        </a>

        <QuestionsCard 
          questions={question.title + (question.body ? ` - ${question.body}` : '')}
          answer={answerText}
          questionsId={Number(question.id)}
        />
      </div>
    </main>
  );
}