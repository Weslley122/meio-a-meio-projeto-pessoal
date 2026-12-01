import { useSacola } from '../context/SacolaContext';
import { IconeSacolinha } from './icones';

/** Janela em que um ícone recém-criado ainda conta o "adicionar" como dele. */
const RECENTE_MS = 600;

/**
 * Ícone da sacolinha que balança pela alça quando um produto entra na sacola.
 * A "key" é a hora do último adicionar: a cada item novo o React recria o ícone e a animação
 * roda do começo, mesmo com toques rápidos seguidos. Um ícone que aparece depois (a coluna da
 * sacola trocando "vazia" pela lista, por exemplo) ainda balança se o item acabou de entrar;
 * abrir outra tela mais tarde não balança. Tirar item também não.
 */
export default function SacolaTremendo({ className = 'size-6' }) {
  const { adicionadoEm } = useSacola();
  const recente = adicionadoEm > 0 && Date.now() - adicionadoEm < RECENTE_MS;
  return (
    <IconeSacolinha
      key={adicionadoEm}
      className={`${className} origin-[50%_15%] ${recente ? 'animate-tremer' : ''}`}
    />
  );
}
