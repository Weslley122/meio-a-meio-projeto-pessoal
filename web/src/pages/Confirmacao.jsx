import { useNavigate, useParams } from 'react-router-dom';
import { Botao } from '../components/ui';
import { IconeCerto } from '../components/icones';

/**
 * O pedido foi feito. Sem promessa de prazo inventada: o tempo estimado de verdade
 * é o da aba Rota, calculado pela distância.
 */
export default function Confirmacao() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <main className="grid min-h-dvh place-items-center bg-chao px-6 py-10">
      <div className="w-full max-w-sm">
        <IconeCerto className="size-10 text-verde" />
        <h1 className="mt-4 text-[28px] font-bold leading-tight">
          Pedido <span className="num">Nº {id}</span> enviado
        </h1>
        <p className="mt-3 text-[17px] text-poeira">
          A loja já recebeu. Na tela do pedido você vê cada etapa, da separação até a entrega.
        </p>
        <div className="mt-8 space-y-3">
          <Botao onClick={() => navigate('/pedido/' + id, { replace: true })}>Acompanhar pedido</Botao>
          <Botao variante="contorno" onClick={() => navigate('/home', { replace: true })}>
            Voltar para a loja
          </Botao>
        </div>
      </div>
    </main>
  );
}
