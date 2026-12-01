import { CANCELADO, ETAPAS, ULTIMA_ETAPA } from '../lib/catalogo';

/**
 * A etapa do pedido como texto simples, sem etiqueta colorida.
 * Em andamento chama atenção (laranja de texto); entregue fica quieto (cinza), porque já acabou;
 * cancelado em vermelho de texto.
 */
export default function Situacao({ status }) {
  if (status === CANCELADO) return <span className="text-[15px] font-bold text-erro">Cancelado</span>;
  const entregue = status >= ULTIMA_ETAPA;
  return (
    <span className={`text-[15px] font-bold ${entregue ? 'text-poeira' : 'text-laranja-texto'}`}>
      {ETAPAS[status]?.nome ?? 'Desconhecido'}
    </span>
  );
}
