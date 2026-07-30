'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AdminLoginModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Verifica se o admin já está logado ao abrir
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert("Erro de autenticação: " + error.message);
    } else {
      setUser(data.user);
      alert("Login efetuado com sucesso como Administrador!");
      setIsOpen(false);
    }
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    alert("Sessão encerrada.");
  }

  return (
    <>
      {/* Botão de acesso no Header */}
      <div className="absolute top-6 right-6">
        {user ? (
          <div className="flex items-center gap-3 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-xl">
            <span className="text-xs text-emerald-400 font-medium">🛡️ Admin Ativo</span>
            <button 
              onClick={handleLogout} 
              className="text-xs text-rose-400 hover:underline"
            >
              Sair
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsOpen(true)}
            className="text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-xl transition-all"
          >
            🔒 Acesso Restrito / Admin
          </button>
        )}
      </div>

      {/* Modal de Login */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md p-6 rounded-2xl shadow-2xl relative">
            <button 
              onClick={() => setIsOpen(false)} 
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold text-emerald-400 mb-2 flex items-center gap-2">
              <span>🔒</span> Área Administrativa
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Acesso exclusivo para técnicos e moderadores do sistema.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">E-mail corporativo</label>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@saude.gov.br"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:border-emerald-500 outline-none text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Senha</label>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:border-emerald-500 outline-none text-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition-colors disabled:opacity-50"
              >
                {loading ? 'Autenticando...' : 'Entrar no Painel'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}