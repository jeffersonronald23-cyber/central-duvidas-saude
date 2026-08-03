import { supabase } from '@/lib/supabase';

export async function getQuestions() {
  const { data, error } = await supabase
    .from('questions')
    .select(`
      id,
      title,
      system,
      created_at,
      answers (
        id,
        content,
        created_at
      ),
      evaluations (
        id,
        rating
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Erro ao buscar perguntas:", error);
    return [];
  }

  return data || [];
}