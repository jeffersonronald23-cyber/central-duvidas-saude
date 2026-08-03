'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function ModalNovoTema({ onTemaCriado }: { onTemaCriado: () => void }) {
  const [user, setUser] = useState<any>(null);
  const [nomeTema, setNomeTema] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
    }
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      setUser(session?.user || null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (!user) return null;

  async function handleSalvarTema() {
    if (!nomeTema.trim()) {
      alert("Digite o nome do tema!");
      return;
    }

    setCarregando(true);

    const { error } = await supabase
      .from('categorias')
      .insert([{ nome: nomeTema.trim() }]);

    setCarregando(false);

    if (error) {
      alert("Erro ao cadastrar tema: " + error.message);
    } else {
      setNomeTema('');
      setAberto(false);
      alert("Novo tema cadastrado com sucesso!");
      onTemaCriado();
    }
  }

  // Permite enviar apertando a tecla Enter no input sem submeter o formulário pai
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleSalvarTema();
    }
  }

  return (
    <div className="mb-4">
      {!aberto ? (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="text-xs bg-emerald-950/80 hover:bg-emerald-900 text-emerald-400 border border-emerald-800 px-3 py-1.5 rounded-lg transition-all cursor-pointer font-medium"
        >
          + Cadastrar Novo Tema (Admin)
        </button>
      ) : (
        <div className="flex gap-2 items-center bg-slate-900 p-3 rounded-xl border border-slate-800">
          <input
            type="text"
            placeholder="Nome do tema (ex: e-SUS Território)"
            value={nomeTema}
            onChange={(e) => setNomeTema(e.target.value)}
            onKeyDown={handleKeyDown}
            className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-emerald-500 outline-none flex-1"
          />
          <button
            type="button"
            onClick={handleSalvarTema}
            disabled={carregando}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
          >
            {carregando ? "Salvar" : "Confirmar"}
          </button>
          <button
            type="button"
            onClick={() => setAberto(false)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg text-xs transition-all cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}