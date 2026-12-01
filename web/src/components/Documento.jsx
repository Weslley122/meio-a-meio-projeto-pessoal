import { Link, useNavigate } from 'react-router-dom';
import Marca from './Marca';
import { IconeVoltar } from './icones';

/**
 * Layout das páginas de texto (termos, privacidade). Abre para quem está logado e para quem não está,
 * por isso não usa a Estrutura (que tem abas de cliente).
 */
export default function Documento({ titulo, atualizadoEm, children }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh bg-papel">
      <header className="bg-piche pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-[680px] items-center gap-2 px-4">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            className="-ml-2 grid size-11 place-items-center rounded-[8px] text-piche-texto hover:bg-white/10"
            aria-label="Voltar"
          >
            <IconeVoltar />
          </button>
          <Link to="/" aria-label="Meio a Meio do Carlinho, página inicial">
            <Marca />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[680px] px-4 pb-16 pt-8">
        <h1 className="text-[28px] font-bold leading-tight">{titulo}</h1>
        <p className="mt-2 text-sm text-poeira">Atualizado em {atualizadoEm}</p>
        <div className="mt-8 space-y-8 text-[17px] leading-relaxed [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1.5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
        <p className="mt-12 flex gap-5 border-t border-linha pt-5 text-sm">
          <Link to="/termos" className="text-poeira underline underline-offset-4 hover:text-tinta">
            Termos de uso
          </Link>
          <Link to="/privacidade" className="text-poeira underline underline-offset-4 hover:text-tinta">
            Política de privacidade
          </Link>
        </p>
      </main>
    </div>
  );
}
