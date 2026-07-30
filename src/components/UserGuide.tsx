'use client';
import { useState } from 'react';

export default function UserGuide() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="max-w-4xl mx-auto mb-8">
      {/* Card Informativo Curto */}
      <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-6 shadow-lg backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-emerald-400 flex items-center gap-2">
              <span>🏥</span> Sobre a Central de Dúvidas
            </h2>
            <p className="text-slate-300 text-sm mt-1">
              Plataforma para agilizar o suporte técnico de sistemas de saúde (e-SUS APS, PEC, etc.) combinando inteligência artificial e suporte humano.
            </p>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-xs bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/50 px-4 py-2 rounded-xl transition-all font-semibold flex items-center gap-2 whitespace-nowrap"
          >
            <span>{isOpen ? '📖 Ocultar Manual' : '📖 Como Usar / Manual'}</span>
          </button>
        </div>

        {/* Manual Detalhado (Expansível) */}
        {isOpen && (
          <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <span className="text-2xl mb-2 block">🔍</span>
              <h3 className="font-bold text-white mb-1">1. Pesquise Primeiro</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Use a barra de busca acima para verificar se sua dúvida já foi respondida anteriormente pela comunidade ou pela IA.
              </p>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <span className="text-2xl mb-2 block">❓</span>
              <h3 className="font-bold text-white mb-1">2. Registre sua Dúvida</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Caso não encontre a resposta, selecione o módulo/sistema correto e faça o envio da sua pergunta detalhada.
              </p>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <span className="text-2xl mb-2 block">🤖</span>
              <h3 className="font-bold text-white mb-1">3. Resposta com IA</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Acesse o detalhe da dúvida para consultar a sugestão automática gerada pela IA ou aguarde o parecer do técnico responsável.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}