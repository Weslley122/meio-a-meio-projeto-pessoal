import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Estrutura from '../components/Estrutura';
import ProdutoCard from '../components/ProdutoCard';
import ResumoSacola from '../components/ResumoSacola';
import MedidorEntrega from '../components/MedidorEntrega';
import PedidoEmAndamento from '../components/PedidoEmAndamento';
import { Botao, Erro, Esqueleto, Vazio } from '../components/ui';
import { IconeBusca, IconeFechar, IconePino, IconeSeta, IconeVoltar } from '../components/icones';
import { listarProdutos } from '../api/produtos';
import { useAuth } from '../context/AuthContext';
import { useSacola } from '../context/SacolaContext';
import { CATEGORIAS } from '../lib/catalogo';
import { dinheiro } from '../lib/formato';

/** Busca sem ligar para acento nem maiúscula: "agua" acha "Água". */
function semAcento(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Barra preta no pé da tela (celular) com o total e quanto falta pra entrega grátis. */
function BarraSacola() {
  const navigate = useNavigate();
  const { quantidade, subtotal } = useSacola();
  if (quantidade === 0) return null;
  return (
    <>
    {/* espaço para a barra não cobrir os últimos produtos */}
    <div className="h-20 lg:hidden" aria-hidden="true" />
    <div className="fixed inset-x-0 bottom-16 z-20 animate-subir px-3 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="mx-auto flex max-w-[736px] items-center gap-3 rounded-[10px] bg-piche p-3 pl-4">
        <div className="min-w-0 flex-1">
          <MedidorEntrega escuro />
        </div>
        <button
          type="button"
          onClick={() => navigate('/carrinho')}
          className="shrink-0 rounded-[8px] bg-laranja px-3.5 py-2 text-left font-bold leading-tight text-[#171513]"
        >
          <span className="block text-xs">
            Ver sacola ({quantidade})
          </span>
          <span className="num block font-letreiro text-[15px]">{dinheiro(subtotal)}</span>
        </button>
      </div>
    </div>
    </>
  );
}

function CarregandoProdutos() {
  return (
    <div className="space-y-8" aria-label="Carregando produtos">
      {[0, 1].map((i) => (
        <div key={i}>
          <Esqueleto className="mb-4 h-6 w-40" />
          <div className="flex gap-3 overflow-hidden lg:grid lg:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
            {[0, 1, 2, 3].map((j) => (
              <Esqueleto key={j} className="h-[290px] w-[152px] shrink-0 lg:w-auto" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Loja() {
  const { usuario } = useAuth();
  const { sincronizar } = useSacola();
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [categoriaAtual, setCategoriaAtual] = useState(null);
  const [filtro, setFiltro] = useState(null); // categoria aberta em "Ver todos"
  const [barraVisivel, setBarraVisivel] = useState(false);
  const listaCategorias = useRef(null);
  const atalhos = useRef(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro('');
    listarProdutos()
      .then((lista) => {
        if (!ativo) return;
        setProdutos(lista);
        sincronizar(lista); // preço da sacola salva acompanha o catálogo atual
      })
      .catch((e) => ativo && setErro(e.message))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [tentativa, sincronizar]);

  const resultado = useMemo(() => {
    const q = semAcento(busca.trim());
    if (!q) return null;
    return produtos.filter((p) => semAcento(`${p.nome} ${p.descricao || ''}`).includes(q));
  }, [busca, produtos]);

  const prateleiras = useMemo(
    () =>
      CATEGORIAS.map((c) => ({ ...c, produtos: produtos.filter((p) => p.categoria === c.id) })).filter(
        (c) => c.produtos.length > 0,
      ),
    [produtos],
  );

  function irPara(id) {
    setFiltro(null);
    setCategoriaAtual(id);
    document.getElementById('prateleira-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // A barra de categorias acompanha a rolagem: acende a prateleira que está na tela,
  // como nos cardápios dos apps de entrega. Mede no máximo uma vez por quadro de animação.
  useEffect(() => {
    if (resultado || filtro || prateleiras.length === 0) return undefined;
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      // A prateleira conta como "na tela" quando o título passa logo abaixo da barra de categorias.
      const barra = listaCategorias.current?.parentElement;
      const limite = (barra ? barra.getBoundingClientRect().bottom : 120) + 80;
      let atual = null;
      for (const { id } of prateleiras) {
        const el = document.getElementById('prateleira-' + id);
        if (el && el.getBoundingClientRect().top - limite <= 0) atual = id;
      }
      setCategoriaAtual(atual);
    };
    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => {
      window.removeEventListener('scroll', aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, [prateleiras, resultado, filtro]);

  // A barrinha de categorias só desce do topo quando os atalhos grandes saem da tela.
  useEffect(() => {
    const alvo = atalhos.current;
    if (!alvo || typeof IntersectionObserver === 'undefined') return undefined;
    const topo = window.innerWidth >= 1024 ? 0 : 64;
    const observador = new IntersectionObserver(([e]) => setBarraVisivel(!e.isIntersecting), {
      rootMargin: `-${topo}px 0px 0px 0px`,
    });
    observador.observe(alvo);
    return () => observador.disconnect();
  }, [carregando, resultado, filtro]);

  // Leva o botão da categoria acesa para o começo da barra (no celular a barra rola de lado).
  useEffect(() => {
    const lista = listaCategorias.current;
    const botao = categoriaAtual && lista?.querySelector(`[data-categoria="${categoriaAtual}"]`);
    if (botao && lista.scrollWidth > lista.clientWidth) {
      lista.scrollTo({ left: botao.parentElement.offsetLeft - 16, behavior: 'smooth' });
    }
  }, [categoriaAtual]);

  const aberta = filtro && prateleiras.find((c) => c.id === filtro);

  return (
    <Estrutura lateral={<ResumoSacola naLateral />}>
      <h1 className="sr-only">Loja</h1>
      <PedidoEmAndamento />

      <Link
        to="/perfil/editar"
        className="mb-4 flex items-center gap-1.5 text-[15px] text-poeira hover:text-tinta"
        aria-label={`Entregar em ${usuario?.endereco}. Alterar endereço`}
      >
        <IconePino className="size-4 shrink-0" />
        <span className="truncate">
          Entregar em <span className="font-bold text-tinta">{usuario?.endereco}</span>
        </span>
      </Link>

      <div className="relative">
        <IconeBusca className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-tinta" />
        <label htmlFor="busca" className="sr-only">
          Buscar produto
        </label>
        <input
          id="busca"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cerveja, gelo, carvão..."
          className="h-12 w-full rounded-[10px] border-2 border-linha bg-papel pl-11 pr-11 text-[17px] placeholder:text-poeira focus:border-tinta focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {busca && (
          <button
            type="button"
            onClick={() => setBusca('')}
            className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-poeira"
            aria-label="Limpar busca"
          >
            <IconeFechar className="size-5" />
          </button>
        )}
      </div>

      {!resultado && !filtro && !carregando && !erro && (
        <>
          {/* A regra de entrega e pagamento em uma linha, no lugar de um carrossel de avisos. */}
          <p className="mt-3 text-sm text-poeira">
            Entrega grátis a partir de R$ 150 (abaixo disso, R$ 20). Você paga na entrega: Pix, cartão ou dinheiro.
          </p>

          <nav aria-label="Categorias" className="-mx-4 mt-7 lg:mx-0">
            <h2 className="mb-3 px-4 text-xl font-bold lg:px-0">Categorias</h2>
            {/*
              Cada quadrado tem o mesmo desenho: ícone numa caixa fixa e o nome numa área de duas
              linhas, centralizada. Assim ícones e textos ficam na mesma altura em todos, com nome
              de uma linha ("Gelo") ou de duas ("Águas e sucos").
              No computador: sempre 4 colunas (duas fileiras). Com 8 numa fileira, em notebook os
              quadrados ficavam estreitos e os nomes vazavam um para dentro do outro.
            */}
            <ul ref={atalhos} className="rolagem-lateral flex scroll-px-4 gap-2 px-4 lg:grid lg:grid-cols-4 lg:px-0">
              {prateleiras.map(({ id, nome, Icone }) => (
                <li key={id} className="w-[104px] shrink-0 snap-start lg:w-auto">
                  <button
                    type="button"
                    onClick={() => irPara(id)}
                    className="flex w-full flex-col items-center rounded-[10px] border border-linha bg-papel px-1 pb-2.5 pt-3 hover:border-tinta"
                  >
                    <span className="grid size-8 place-items-center">
                      <Icone className="size-7" />
                    </span>
                    <span className="mt-1.5 flex h-[2.5em] w-full items-center justify-center text-center text-[13px] font-bold leading-[1.25] [overflow-wrap:anywhere]">
                      {nome}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}

      {/* Barrinha que desce do topo ao rolar e acende a prateleira da vez. */}
      {!resultado && !filtro && (
        <nav
          aria-label="Ir para a categoria"
          aria-hidden={!barraVisivel}
          className={`fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] z-20 border-b border-linha bg-papel py-2 transition-opacity duration-150 lg:left-60 lg:right-80 lg:top-0 ${
            barraVisivel ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <ul
            ref={listaCategorias}
            className="rolagem-lateral mx-auto flex max-w-[760px] scroll-px-4 gap-2 px-4 lg:max-w-none lg:px-8"
          >
            {prateleiras.map(({ id, nome }) => {
              const acesa = categoriaAtual === id;
              return (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    tabIndex={barraVisivel ? 0 : -1}
                    data-categoria={id}
                    aria-current={acesa ? 'true' : undefined}
                    onClick={() => irPara(id)}
                    className={`flex h-9 items-center rounded-[8px] px-3 text-sm font-bold ${
                      acesa ? 'bg-tinta text-papel' : 'text-poeira hover:text-tinta'
                    }`}
                  >
                    {nome}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="mt-6">
        {carregando && <CarregandoProdutos />}

        {!carregando && erro && (
          <div className="space-y-4">
            <Erro>{erro}</Erro>
            <div className="max-w-60">
              <Botao variante="contorno" onClick={() => setTentativa((n) => n + 1)}>
                Tentar de novo
              </Botao>
            </div>
          </div>
        )}

        {!carregando && !erro && resultado && (
          resultado.length ? (
            <>
              <p className="mb-4 text-poeira" aria-live="polite">
                {resultado.length} {resultado.length === 1 ? 'produto' : 'produtos'} para "{busca.trim()}"
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
                {resultado.map((p) => (
                  <ProdutoCard key={p.id} produto={p} />
                ))}
              </div>
            </>
          ) : (
            <Vazio Icone={IconeBusca} titulo={`Nada encontrado para "${busca.trim()}"`}>
              Tente o nome do produto, como "guaraná" ou "carvão".
            </Vazio>
          )
        )}

        {/* "Ver todos" de uma prateleira: a categoria inteira em grade. */}
        {!carregando && !erro && !resultado && aberta && (
          <section aria-labelledby="titulo-aberta">
            <button
              type="button"
              onClick={() => setFiltro(null)}
              className="mb-3 inline-flex items-center gap-1.5 text-[15px] font-bold text-laranja-texto"
            >
              <IconeVoltar className="size-4" />
              Todas as categorias
            </button>
            <h2 id="titulo-aberta" className="mb-4 flex items-baseline gap-2.5 text-2xl font-bold">
              {aberta.nome}
              <span className="num text-base font-normal text-poeira">{aberta.produtos.length}</span>
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
              {aberta.produtos.map((p) => (
                <ProdutoCard key={p.id} produto={p} />
              ))}
            </div>
          </section>
        )}

        {!carregando && !erro && !resultado && !aberta && (
          <div className="space-y-8">
            {prateleiras.map(({ id, nome, produtos: itens }) => (
              <section
                key={id}
                id={'prateleira-' + id}
                aria-labelledby={'titulo-' + id}
                className="scroll-mt-[calc(8rem+env(safe-area-inset-top))] lg:scroll-mt-16"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 id={'titulo-' + id} className="text-xl font-bold">
                    {nome}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setFiltro(id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex shrink-0 items-center gap-0.5 text-[15px] font-bold text-laranja-texto lg:hidden"
                  >
                    Ver todos ({itens.length})
                    <IconeSeta className="size-4" />
                  </button>
                </div>
                <div className="rolagem-lateral -mx-4 flex scroll-px-4 gap-3 px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] lg:overflow-visible lg:px-0">
                  {itens.map((p) => (
                    <ProdutoCard key={p.id} produto={p} emLinha />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <BarraSacola />
    </Estrutura>
  );
}
