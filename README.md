# Meio a Meio do Carlinho

App de pedidos para um depósito de bebidas de bairro. O cliente monta a sacola, paga na entrega e
acompanha o pedido em tempo real; o dono recebe os pedidos num painel e avança cada etapa.

![Loja, sacola e acompanhamento do pedido no celular](docs/telas.png)

| Parte | Tecnologia | Pasta |
|---|---|---|
| Back-end | Java 21, Spring Boot 3, Spring Security + JWT, JPA, H2 (ou MySQL) | [`backend`](backend) |
| Front-end | React 18, Vite, Tailwind CSS 4, React Router | [`web`](web) |

## O que dá para fazer

**Cliente:** criar conta (com confirmação de 18+), buscar produtos sem se preocupar com acento,
montar a sacola (que sobrevive a recarregar a página), ver quanto falta para a entrega grátis,
escolher Pix, cartão ou dinheiro na entrega, acompanhar o pedido atualizando sozinho, cancelar
o pedido pelo app enquanto ele não saiu para entrega e ver a distância da loja até ele pelo GPS.

**Dono da loja:** painel com pedidos em aberto, entregues e cancelados, aviso quando chega pedido
novo ou quando um cliente cancela, botão para avançar a etapa, atalho para ligar ou chamar o
cliente no WhatsApp e definição do ponto da loja por GPS ou coordenadas coladas do Google Maps.

![Painel do dono no computador](docs/painel-computador.png)

## Interface

A primeira versão tinha os vícios de tela gerada em série: saudação "Boa noite, Fulano", carrossel
de avisos repetindo o que já estava na tela, ponto laranja pulsando como "ao vivo", etiquetas em
pílula colorida, ícones em quadradinhos laranja, barra de abas com desfoque de vidro e uma promessa
fixa de "chega em 35 a 50 minutos" que nenhum cálculo sustentava. Saiu tudo. O que ficou:

- **Uma cor de destaque, com função.** O laranja do letreiro da loja só marca ação (botão de
  comprar, etiqueta de preço) e o que está em andamento. Pedido entregue fica em cinza, porque já
  acabou; cancelado em vermelho. O resto é preto, branco e cinza, com borda de 1 px no lugar de sombra.
- **Situação do pedido em texto, não em selo.** "Separando" em laranja é mais rápido de ler que uma
  pílula com bolinha piscando, e não disputa atenção com o preço.
- **Movimento só como resposta.** Nada anima sozinho. A sacolinha balança pela alça quando um
  produto entra nela (no topo, no menu e na coluna da sacola), que é o único aviso de que o toque
  funcionou sem cobrir a tela. É a única animação que continua com "reduzir movimento" ligado:
  é pequena, curta e disparada pela própria pessoa.
- **Categorias em grade fixa.** Ícone numa caixa de tamanho fixo e nome numa área de duas linhas,
  então "Gelo" e "Águas e sucos" ficam com ícone na mesma altura. No computador são 4 colunas:
  com 8 numa fileira, em notebook os nomes vazavam um para dentro do outro.
- **Cancelar sem janela por cima.** O primeiro toque abre a confirmação no próprio card ("Não dá
  para desfazer"); o segundo cancela. Some sozinho quando o pedido sai para entrega.
- **Termos de uso e política de privacidade** escritos a partir do que o código faz de verdade:
  endereço cifrado, senha só em hash, GPS usado uma vez e descartado, registros de segurança
  apagados em 30 dias. A regra de entrega nos termos vem das mesmas constantes que a sacola usa.

## Como rodar

Pré-requisitos: JDK 21 (ou mais novo) e Node.js 20 (ou mais novo). Maven não precisa: o wrapper
baixa sozinho.

```bash
npm run dev
```

Um comando só, na raiz: instala as dependências do app web se faltarem, sobe a API (porta 8080),
espera ela responder, sobe o app (porta 5173) e abre o navegador. Ctrl+C encerra os dois.
No Windows, dois cliques em `iniciar.cmd` fazem o mesmo.

Na primeira vez o Maven baixa as dependências da API, então leva alguns minutos; depois sobe em
segundos. O log completo da API fica em `backend/logs/api-dev.log`.

Login do dono para testar o painel: telefone `99999999999`, senha `admin123`
(criado automaticamente na primeira execução, junto com os 30 produtos). Essa senha só vale no
ambiente local: em produção ela vem de `ADMIN_SENHA` e a API avisa no log se subir com a padrão.

**Ou com Docker (API + MySQL, sem instalar Java nem MySQL):**

```bash
cp .env.example .env          # e troque as senhas
docker compose up --build     # API em http://localhost:8080
```

Testes: `cd backend && ./mvnw test`, ou `backend/testar-backend.cmd` no Windows. São três grupos:

- `PedidoServiceTest`: unidade, com Mockito. Cobre a regra de frete nos valores de fronteira, a
  máquina de status do pedido e a proteção contra IDOR.
- `PedidoRepositoryTest`: integração JPA/Hibernate em H2. Cobre o cascade dos itens, a consulta
  derivada do nome do método e o endereço cifrado pelo `@Convert`.
- `SegurancaTest`: ataques reais contra a API (ver abaixo).

## Decisões de projeto

- **A regra de preço mora no servidor.** Entrega grátis a partir de R$ 150, senão R$ 20. O front
  mostra uma prévia, mas quem calcula o valor cobrado é o `PedidoService`.
- **"Tempo real" com consulta periódica, sem WebSocket.** O hook `useRepetir` consulta o servidor de
  tempos em tempos, pausa com a aba escondida e para quando o pedido é entregue. Para o volume de
  uma loja de bairro é suficiente e bem mais simples de manter.
- **JWT com o id do usuário**, não o telefone: trocar o telefone no perfil não derruba a sessão.
- **Segurança testada, não só configurada.** 23 testes automáticos tentam ataques reais (token
  forjado, SQL injection, força bruta, IDOR, virar admin pelo cadastro, preço adulterado) e rodam no
  CI a cada push, junto com CodeQL, `npm audit` e Dependabot. Endereço cifrado com AES-256-GCM,
  senha com BCrypt, logs de segurança prontos para SIEM. Um pentest manual achou uma falha (token de
  admin forjável com a chave de desenvolvimento pública), que foi corrigida e virou teste de
  regressão. O que existe, onde está e o que falta:
  [`SECURITY.md`](SECURITY.md).
- **Segredos por variável de ambiente** (`JWT_SECRET`, `APP_CRIPTO_CHAVE`, `ADMIN_SENHA`, `DB_*`,
  `CORS_ORIGIN`). Sem `JWT_SECRET` a chave é sorteada a cada subida; no perfil `prod` não há padrão
  nenhum e a API não sobe se faltar algum.
- **Acessibilidade:** texto branco no laranja da marca dava 2,9:1 de contraste, então os botões usam
  texto preto (6,4:1); foco visível no teclado; animações desligadas para quem pede menos movimento
  (menos o balanço curto da sacola, explicado em [Interface](#interface)).
- **Ícones e ilustrações próprios** em SVG, sem fotos de marcas (a loja não tem direito de uso).

Mais detalhes em [`web/README.md`](web/README.md) e [`backend/README.md`](backend/README.md).

![Loja no computador](docs/loja-computador.png)

## Próximos passos

- Testes do fluxo de compra no front (Playwright).
- Refresh token com revogação e segundo fator para a conta do dono (ver [`SECURITY.md`](SECURITY.md)).
- Troco para pagamento em dinheiro.
- Notificação no navegador quando o pedido muda de etapa.
