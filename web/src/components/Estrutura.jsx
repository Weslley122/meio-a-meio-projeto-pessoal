import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSacola } from '../context/SacolaContext';
import { usePedidoAtivo } from '../context/PedidoAtivoContext';
import Marca from './Marca';
import SacolaTremendo from './SacolaTremendo';
import { PontoAviso } from './ui';
import { IconeComanda, IconeLoja, IconeMoto, IconePessoa, IconePrancheta, IconeVoltar } from './icones';
import { primeiroNome } from '../lib/formato';

const ABAS = [
  { para: '/home', nome: 'Loja', Icone: IconeLoja },
  { para: '/pedidos', nome: 'Pedidos', Icone: IconeComanda, tambem: '/pedido/' },
  { para: '/rota', nome: 'Rota', Icone: IconeMoto },
  { para: '/perfil', nome: 'Perfil', Icone: IconePessoa },
];
const ABA_DONO = { para: '/admin', nome: 'Painel', Icone: IconePrancheta };

function useAbas() {
  const { isAdmin } = useAuth();
  return isAdmin ? [...ABAS, ABA_DONO] : ABAS;
}

/** A aba "Pedidos" continua acesa dentro de um pedido (/pedido/3), e "Perfil" dentro de /perfil/editar. */
function estaAtiva(caminho, { para, tambem }) {
  return caminho === para || caminho.startsWith(para + '/') || (tambem && caminho.startsWith(tambem));
}

function BotaoSacola() {
  const { quantidade } = useSacola();
  return (
    <Link
      to="/carrinho"
      className="relative grid size-11 place-items-center rounded-[8px] text-piche-texto hover:bg-white/10"
      aria-label={quantidade ? `Sacola, ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}` : 'Sacola vazia'}
    >
      <SacolaTremendo className="size-6" />
      {quantidade > 0 && (
        <span className="num absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-laranja px-1 text-xs font-bold text-[#171513]">
          {quantidade}
        </span>
      )}
    </Link>
  );
}

/** Barra preta do topo, só no celular/tablet. No computador quem faz esse papel é a coluna da esquerda. */
function Topo({ titulo, voltar }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 bg-piche pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="relative mx-auto flex h-16 max-w-[760px] items-center gap-2 px-4">
        {voltar ? (
          <>
            <button
              type="button"
              onClick={() => (typeof voltar === 'string' ? navigate(voltar) : navigate(-1))}
              className="-ml-2 grid size-11 place-items-center rounded-[8px] text-piche-texto hover:bg-white/10"
              aria-label="Voltar"
            >
              <IconeVoltar />
            </button>
            {/* centralizado na barra, entre a seta e a sacola, sem depender da largura delas */}
            <h1 className="pointer-events-none absolute left-1/2 max-w-[60%] -translate-x-1/2 truncate text-center text-lg font-bold text-piche-texto">
              {titulo}
            </h1>
          </>
        ) : (
          <Link to="/home" aria-label="Meio a Meio do Carlinho, ir para a loja">
            <Marca />
          </Link>
        )}
        <div className="ml-auto">
          <BotaoSacola />
        </div>
      </div>
    </header>
  );
}

/**
 * Abas do pé da tela no celular: barra branca chapada, separada por uma linha.
 * Aba ativa: ícone e nome no laranja de texto. Pedido em andamento: pontinho parado na aba Pedidos.
 */
function Abas() {
  const abas = useAbas();
  const { pathname } = useLocation();
  const { ativo } = usePedidoAtivo();

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-papel pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-[760px] px-1">
        {abas.map((aba) => {
          const { para, nome, Icone } = aba;
          const ativa = estaAtiva(pathname, aba);
          const andamento = para === '/pedidos' && ativo;
          return (
            <li key={para} className="flex-1">
              <Link
                to={para}
                aria-current={ativa ? 'page' : undefined}
                aria-label={andamento ? `${nome}, pedido em andamento` : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 [-webkit-tap-highlight-color:transparent] ${
                  ativa ? 'text-laranja-texto' : 'text-poeira hover:text-tinta'
                }`}
              >
                <span className="relative">
                  <Icone className="size-[22px]" />
                  {andamento && <PontoAviso className="absolute -right-1.5 -top-0.5" />}
                </span>
                <span className="text-[11px] font-bold leading-none">{nome}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Coluna preta da esquerda no computador. */
function Lateral() {
  const abas = useAbas();
  const { usuario } = useAuth();
  const { quantidade } = useSacola();
  const { ativo } = usePedidoAtivo();
  const { pathname } = useLocation();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-piche px-4 py-6 lg:flex">
      <Link to="/home" className="px-2" aria-label="Meio a Meio do Carlinho, ir para a loja">
        <Marca />
      </Link>
      <nav aria-label="Principal" className="mt-10">
        <ul className="space-y-1">
          {[...abas, { para: '/carrinho', nome: 'Sacola', Icone: SacolaTremendo, conta: quantidade }].map((aba) => {
            const { para, nome, Icone, conta } = aba;
            const ativa = estaAtiva(pathname, aba);
            return (
              <li key={para}>
                <Link
                  to={para}
                  aria-current={ativa ? 'page' : undefined}
                  className={`flex h-11 items-center gap-3 rounded-[8px] px-3 text-[15px] font-bold ${
                    ativa ? 'bg-white/10 text-piche-texto' : 'text-piche-poeira hover:bg-white/5 hover:text-piche-texto'
                  }`}
                >
                  <Icone className="size-5" />
                  {nome}
                  {para === '/pedidos' && ativo && <PontoAviso className="ml-auto" />}
                  {conta > 0 && <span className="num ml-auto text-sm">{conta}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto space-y-3 px-3 text-sm text-piche-poeira">
        {usuario && (
          <p>
            Conectado como <span className="font-bold text-piche-texto">{primeiroNome(usuario.nome)}</span>
          </p>
        )}
        <p className="flex gap-4">
          <Link to="/termos" className="hover:text-piche-texto">
            Termos de uso
          </Link>
          <Link to="/privacidade" className="hover:text-piche-texto">
            Privacidade
          </Link>
        </p>
      </div>
    </aside>
  );
}

/**
 * Esqueleto de toda tela logada.
 *   titulo   - nome da tela (no celular vai na barra preta quando há "voltar")
 *   voltar   - true volta uma página; uma string vai pra essa rota
 *   lateral  - conteúdo da coluna direita no computador (a sacola, na loja)
 *   largura  - "estreita" para formulários e telas de leitura
 */
export default function Estrutura({ titulo, voltar, lateral, largura = 'normal', semAbas = false, children }) {
  const navigate = useNavigate();
  const estreita = largura === 'estreita';
  const max = estreita ? 'max-w-[560px]' : 'max-w-[760px] lg:max-w-none';

  return (
    <div className="min-h-dvh lg:pl-60">
      <Topo titulo={titulo} voltar={voltar} />
      <Lateral />

      <div className={lateral ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_320px]' : ''}>
        <main className={`mx-auto w-full px-4 pt-5 lg:px-8 lg:pt-10 ${max} ${semAbas ? 'pb-10' : 'pb-28 lg:pb-12'}`}>
          {/*
            Nas telas de coluna estreita (pedidos, rota, perfil, sacola...) o título fica no centro,
            alinhado com a coluna e com os avisos de tela vazia, que já são centralizados.
            A seta de voltar fica presa na esquerda sem empurrar o título.
          */}
          {titulo && (
            <div
              className={`relative mb-6 items-center gap-3 ${voltar ? 'hidden lg:flex' : 'flex'} ${
                estreita ? 'justify-center text-center' : ''
              }`}
            >
              {voltar && (
                <button
                  type="button"
                  onClick={() => (typeof voltar === 'string' ? navigate(voltar) : navigate(-1))}
                  className={`-ml-2 grid size-10 place-items-center rounded-[8px] hover:bg-tinta/5 ${
                    estreita ? 'absolute left-0' : ''
                  }`}
                  aria-label="Voltar"
                >
                  <IconeVoltar />
                </button>
              )}
              <h1 className={`text-2xl font-bold lg:text-[28px] ${estreita && voltar ? 'px-12' : ''}`}>{titulo}</h1>
            </div>
          )}
          {children}
        </main>

        {lateral && (
          <aside className="hidden border-l border-linha bg-papel lg:block">
            <div className="sticky top-0 max-h-dvh overflow-y-auto p-6">{lateral}</div>
          </aside>
        )}
      </div>

      {!semAbas && <Abas />}
    </div>
  );
}
