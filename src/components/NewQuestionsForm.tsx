'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import ModalNovoTema from './ModalNovoTema';

export default function NewQuestionsForm({ onCreated }: { onCreated: () => void }) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [categorias, setCategorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 1. Função para buscar as categorias registradas no Supabase
  async function fetchCategorias() {
    const { data, error } = await supabase
      .from('categorias')
      .select('id, nome')
      .order('nome', { ascending: true });

    if (error) {
      console.error("Erro ao carregar categorias:", error);
    } else {
      setCategorias(data || []);
    }
  }

  useEffect(() => {
    fetchCategorias();
  }, []);

  // 2. Função de envio do formulário
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!categoriaId) {
      alert("Por favor, selecione um tema!");
      return;
    }

    setLoading(true);

    // Tenta pegar o usuário, mas não bloqueia se não estiver logado
    const { data: { user } } = await supabase.auth.getUser();

    const novaPergunta = { 
      title: titulo, 
      body: descricao, 
      categoria_id: categoriaId,
      user_id: user?.id || null // Envia o ID se existir, senão envia null
    };

    console.log("Enviando dados:", novaPergunta);

    const { error } = await supabase
      .from('questions')
      .insert([novaPergunta]);

    setLoading(false);

    if (error) {
      console.error("Erro detalhado do Supabase:", error);
      alert("Erro ao enviar: " + error.message);
    } else {
      setTitulo('');
      setDescricao('');
      setCategoriaId('');
      onCreated(); // Atualiza a lista na Home
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl mb-10 max-w-3xl mx-auto shadow-xl">
      <h2 className="text-xl font-bold text-emerald-400 mb-4">Nova Dúvida</h2>
      
      {/* Botão de cadastro de novos temas (visível apenas quando logado) */}
      <ModalNovoTema onTemaCriado={fetchCategorias} />

      {/* Dropdown de Categorias populado via Supabase */}
      <select 
        value={categoriaId}
        onChange={(e) => setCategoriaId(e.target.value)}
        className="w-full p-3 mb-4 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500 transition-colors cursor-pointer"
        required
      >
        <option value="">Selecione um tema</option>
        {categorias.map((cat) => (
          <option key={cat.id} value={cat.id}>{cat.nome}</option>
        ))}
      </select>

      <input 
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="Título da dúvida" 
        className="w-full p-3 mb-4 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500 transition-colors"
        required
      />
      
      <textarea 
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        placeholder="Descreva sua dúvida com detalhes..." 
        className="w-full p-3 mb-4 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 h-32 outline-none focus:border-emerald-500 transition-colors"
        required
      />
      
      <button 
        disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
      >
        {loading ? "Enviando..." : "Enviar Dúvida"}
      </button>
    </form>
  );
}