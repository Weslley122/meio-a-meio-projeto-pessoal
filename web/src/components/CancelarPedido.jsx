import { useState } from 'react';
import { cancelarPedido } from '../api/pedidos';
import { useAviso } from '../context/AvisoContext';
import { usePedidoAtivo } from '../context/PedidoAtivoContext';
import { podeCancelar } from '../lib/catalogo';

/**
 * Cancela o pedido na hora, sem falar com a loja. Como não tem volta, o primeiro toque só abre
 * a confirmação ali mesmo (sem janela por cima); o segundo cancela.
 * Some sozinho quando o pedido já saiu para entrega.
 *   aoCancelar(pedidoAtualizado) - a tela troca o pedido pela versão cancelada
 */
export default function CancelarPedido({ pedido, aoCancelar, className = '' }) {
  const avisar = useAviso();
  const { atualizar: atualizarPedidoAtivo } = usePedidoAtivo();
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (!podeCancelar(pedido)) return null;

  async function cancelar() {
    setEnviando(true);
    try {
      const atualizado = await cancelarPedido(pedido.id);
      avisar(`Pedido Nº ${pedido.id} cancelado.`);
      atualizarPedidoAtivo(); // tira o pontinho da aba e o card da loja
      aoCancelar?.(atualizado);
    } catch (e) {
      avisar(e.message, 'erro');
      setConfirmando(false);
    } finally {
      setEnviando(false);
    }
  }

  if (!confirmando) {
    return (
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className={`text-[15px] font-bold text-erro underline decoration-2 underline-offset-4 ${className}`}
      >
        Cancelar pedido
      </button>
    );
  }

  return (
    <div role="group" aria-label={`Cancelar o pedido Nº ${pedido.id}`} className={className}>
      <p className="text-[15px] font-bold">Cancelar o pedido Nº {pedido.id}? Não dá para desfazer.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={cancelar}
          disabled={enviando}
          className="min-h-11 rounded-[8px] bg-erro px-4 text-[15px] font-bold text-white disabled:opacity-50"
        >
          {enviando ? 'Cancelando...' : 'Sim, cancelar'}
        </button>
        <button
          type="button"
          onClick={() => setConfirmando(false)}
          disabled={enviando}
          className="min-h-11 rounded-[8px] border-2 border-tinta px-4 text-[15px] font-bold"
        >
          Manter pedido
        </button>
      </div>
    </div>
  );
}
