import { Link } from 'react-router-dom';
import Documento from '../components/Documento';
import { ENTREGA_GRATIS_A_PARTIR, TAXA_ENTREGA } from '../lib/catalogo';
import { dinheiro } from '../lib/formato';

/*
  As regras de entrega vêm das mesmas constantes que a sacola usa, então o texto não fica
  desatualizado se o valor mudar. O resto descreve o que o app faz hoje.
*/
export default function Termos() {
  return (
    <Documento titulo="Termos de uso" atualizadoEm="1º de dezembro de 2026">
      <section>
        <p>
          Estes termos valem para quem usa o app do Meio a Meio do Carlinho para fazer pedidos. Ao criar uma conta, você
          concorda com eles e com a{' '}
          <Link to="/privacidade" className="font-bold underline underline-offset-4">
            Política de privacidade
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>Conta</h2>
        <ul>
          <li>Para criar uma conta é preciso ter 18 anos ou mais.</li>
          <li>Você entra com o seu telefone e uma senha. Guarde a senha só para você.</li>
          <li>Ninguém da loja pede sua senha por WhatsApp, ligação ou SMS. Se pedirem, é golpe.</li>
          <li>Mantenha o endereço de entrega atualizado no Perfil. A entrega vai para o endereço da conta.</li>
        </ul>
      </section>

      <section>
        <h2>Bebida alcoólica</h2>
        <p>
          A venda de bebida alcoólica para menores de 18 anos é proibida por lei. Na entrega, a pessoa que recebe pode
          precisar mostrar um documento com foto. Sem isso, a bebida alcoólica não é entregue.
        </p>
      </section>

      <section>
        <h2>Preços e pedidos</h2>
        <ul>
          <li>Vale o preço que aparece no app no momento em que você faz o pedido.</li>
          <li>Depois de enviado, você acompanha o pedido pela aba Pedidos, etapa por etapa.</li>
          <li>
            Você pode cancelar o pedido pelo app, na aba Pedidos, enquanto ele estiver como "Recebido" ou "Separando".
            Depois que ele sai para entrega, só falando com a loja.
          </li>
          <li>Para mudar itens de um pedido já enviado, cancele e faça outro, ou fale com a loja.</li>
        </ul>
      </section>

      <section>
        <h2>Entrega</h2>
        <ul>
          <li>
            Pedidos a partir de {dinheiro(ENTREGA_GRATIS_A_PARTIR)} em produtos têm entrega grátis. Abaixo disso, a
            entrega custa {dinheiro(TAXA_ENTREGA)}.
          </li>
          <li>
            O tempo mostrado na aba Rota é uma estimativa pela distância. Chuva e trânsito podem mudar o tempo real.
          </li>
        </ul>
      </section>

      <section>
        <h2>Pagamento</h2>
        <p>O pagamento é feito na entrega, por Pix, cartão de débito ou crédito na maquininha, ou dinheiro.</p>
      </section>

      <section>
        <h2>Mudanças</h2>
        <p>Se estes termos mudarem, a data no topo muda junto.</p>
      </section>
    </Documento>
  );
}
