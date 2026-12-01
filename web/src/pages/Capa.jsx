import { Link, useNavigate } from 'react-router-dom';
import Porta from '../components/Porta';
import { Botao } from '../components/ui';

export default function Capa() {
  const navigate = useNavigate();
  return (
    <Porta fotoAlta>
      <h1 className="text-[28px] font-bold leading-tight sm:text-[34px]">
        Cerveja gelada, gelo e mercearia do Meio a Meio, entregues em casa.
      </h1>

      <p className="mt-5 text-[17px] text-poeira">
        Você monta o pedido aqui e paga na entrega, por Pix, cartão ou dinheiro.
      </p>

      <dl className="mt-6 divide-y divide-linha border-y border-linha text-[15px]">
        <div className="flex justify-between gap-4 py-3">
          <dt>Pedido a partir de R$ 150</dt>
          <dd className="font-bold">Entrega grátis</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt>Abaixo de R$ 150</dt>
          <dd className="num font-bold">R$ 20 de entrega</dd>
        </div>
      </dl>

      <div className="mt-8 space-y-3">
        <Botao onClick={() => navigate('/registro')}>Criar conta</Botao>
        <Botao variante="contorno" onClick={() => navigate('/login')}>
          Já tenho conta
        </Botao>
      </div>

      <p className="mt-6 text-sm text-poeira">Venda de bebida alcoólica só para maiores de 18 anos.</p>
      <p className="mt-2 flex gap-4 text-sm">
        <Link to="/termos" className="text-poeira underline underline-offset-4 hover:text-tinta">
          Termos de uso
        </Link>
        <Link to="/privacidade" className="text-poeira underline underline-offset-4 hover:text-tinta">
          Política de privacidade
        </Link>
      </p>
    </Porta>
  );
}
