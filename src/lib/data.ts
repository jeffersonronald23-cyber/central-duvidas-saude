// src/lib/data.ts
import { supabase } from './supabase';

export async function getQuestions() {
  const { data, error } = await supabase
    .from('questions')
    .select(`
      id,
      title,
      body,
      categoria_id,
      categorias(id, nome)
    `);

  if (error) {
    console.error("Erro ao buscar:", error);
    return [];
  }
  return data;
}