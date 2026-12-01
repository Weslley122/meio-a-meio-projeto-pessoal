import { Link } from 'react-router-dom';
import Documento from '../components/Documento';

/*
  Cada frase aqui descreve o que o código faz de verdade. Se mudar o que o app guarda
  (campos do Usuario, logs em Auditoria, localStorage), atualize este texto e a data.
*/
export default function Privacidade() {
  return (
    <Documento titulo="Política de privacidade" atualizadoEm="1º de dezembro de 2026">
      <section>
        <p>
          Esta página explica quais dados o app do Meio a Meio do Carlinho guarda, para que servem e o que você pode
          fazer com eles, seguindo a Lei Geral de Proteção de Dados (Lei 13.709/2018).
        </p>
      </section>

      <section>
        <h2>O que guardamos</h2>
        <ul>
          <li>Nome, telefone e endereço de entrega, que você informa ao criar a conta.</li>
          <li>Sua senha, guardada só como um código embaralhado (hash). Ninguém da loja consegue ler a senha.</li>
          <li>Seus pedidos: itens, valores, forma de pagamento, data e etapa da entrega.</li>
        </ul>
      </section>

      <section>
        <h2>Localização</h2>
        <p>
          O app só pede sua localização quando você toca em "Usar minha localização" na aba Rota. Ela é usada uma vez
          para calcular a distância até a loja e não fica guardada.
        </p>
      </section>

      <section>
        <h2>Para que usamos</h2>
        <ul>
          <li>Separar e entregar seus pedidos no endereço da conta.</li>
          <li>Falar com você sobre um pedido, por ligação ou WhatsApp, no telefone da conta.</li>
          <li>Proteger sua conta contra acesso indevido.</li>
        </ul>
        <p>Não vendemos seus dados e não usamos para propaganda.</p>
      </section>

      <section>
        <h2>Quem vê</h2>
        <p>
          Só a loja: o dono vê nome, telefone, endereço e pedidos para fazer a entrega. Os dados ficam nos servidores
          contratados para hospedar o app e não são repassados a mais ninguém, a não ser por ordem da Justiça.
        </p>
      </section>

      <section>
        <h2>Como protegemos</h2>
        <ul>
          <li>O endereço é guardado cifrado no banco de dados.</li>
          <li>A conexão entre seu aparelho e o app é cifrada (HTTPS).</li>
          <li>Depois de várias senhas erradas seguidas, a conta fica bloqueada por um tempo.</li>
        </ul>
      </section>

      <section>
        <h2>Registros de segurança</h2>
        <p>
          O app anota entradas na conta, tentativas com senha errada e alterações de dados, com o número da conta e o
          endereço de internet (IP) de onde veio o acesso. Nesses registros o telefone aparece mascarado. Eles servem
          para investigar abusos e são apagados depois de 30 dias.
        </p>
      </section>

      <section>
        <h2>No seu aparelho</h2>
        <p>
          O navegador guarda a sua sacola e uma chave de acesso que vale por 12 horas, para você não precisar entrar a
          cada visita. Sair da conta apaga as duas. O app não usa cookies de propaganda nem ferramentas de análise de
          terceiros.
        </p>
      </section>

      <section>
        <h2>Seus direitos</h2>
        <ul>
          <li>
            Ver e corrigir seus dados a qualquer momento, em{' '}
            <Link to="/perfil/editar" className="font-bold underline underline-offset-4">
              Perfil, Editar dados
            </Link>
            .
          </li>
          <li>
            Pedir uma cópia dos seus dados ou a exclusão da conta. Para isso, fale com a loja. Os pedidos já feitos
            podem ser mantidos pelo tempo que a lei fiscal exigir.
          </li>
        </ul>
      </section>

      <section>
        <h2>Mudanças</h2>
        <p>Se esta política mudar, a data no topo muda junto.</p>
      </section>
    </Documento>
  );
}
