import { Link } from 'react-router-dom';
import { usePedidoAtivo } from '../context/PedidoAtivoContext';
import { ETAPAS } from '../lib/catalogo';
import { IconeSeta } from './icones';

/** Atalho para o pedido em andamento, no topo da loja. Um card comum, sem destaque piscando. */
export default function PedidoEmAndamento() {
  const { ativo } = usePedidoAtivo();
  if (!ativo) return null;
  const etapa = ETAPAS[ativo.status];

  return (
    <Link
      to={'/pedido/' + ativo.id}
      className="mb-5 flex items-center gap-3 rounded-[10px] border border-linha bg-papel px-4 py-3 hover:border-tinta"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          Pedido Nº {ativo.id}: <span className="text-laranja-texto">{etapa?.nome.toLowerCase()}</span>
        </span>
        <span className="block truncate text-sm text-poeira">{etapa?.detalhe}</span>
      </span>
      <IconeSeta className="size-5 shrink-0 text-poeira" />
    </Link>
  );
}
