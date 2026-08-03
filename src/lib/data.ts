// src/lib/data.ts
import { supabase } from './supabase';

export async function getQuestions() {
  const { data, error } = await supabase
    .from('questions')
    .select(`
      *,
      categorias ( nome ),
      answers ( id, content, created_at )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Erro ao buscar perguntas no Supabase:", error);
    return [];
  }

  return data;
}