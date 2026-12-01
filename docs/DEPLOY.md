# Deploy de demonstração

Este guia sobe uma versão **de demonstração** para mostrar o projeto no ar (ex.: link no currículo).
Não é um deploy de produção para clientes reais — ver [limites](#o-que-este-demo-não-é) no fim.

**Arquitetura:** API (Docker + H2) no Render; app web (estático) no Render ou Cloudflare Pages.
Os dois com HTTPS incluso e sem cartão.

```
navegador ──HTTPS──> app web (estático)  ──HTTPS──> API (Render)  ──> H2 em memória
```

---

## Jeito rápido: Blueprint (recomendado)

O arquivo [`render.yaml`](../render.yaml) descreve os dois serviços. O Render lê esse arquivo e
cria a API e o app web de uma vez, já apontando um para o outro.

1. Abra https://render.com/deploy?repo=https://github.com/Weslley122/meio-a-meio-projeto-pessoal
   e entre com o GitHub (o plano free não pede cartão). Se o Render pedir, libere o acesso dele
   a este repositório.
2. Dê um nome ao Blueprint (qualquer um) e preencha **ADMIN_SENHA**: é a senha do Painel do dono
   (telefone `99999999999`). O Render só pergunta essa vez.
3. **Deploy Blueprint.** A API leva alguns minutos na primeira vez (compila o jar no Docker);
   o app web, cerca de 1 minuto.

O que o Blueprint já resolve sozinho:

| Variável | Valor |
|---|---|
| `JWT_SECRET`, `APP_CRIPTO_CHAVE` | gerados pelo Render: 256 bits em Base64, o formato que as duas pedem |
| `CORS_ORIGIN` | `https://meio-a-meio-carlinho.onrender.com` |
| `VITE_API_URL` | `https://meio-a-meio-carlinho-api.onrender.com/api` (entra no build e na CSP) |
| `SERVER_FORWARDHEADERSSTRATEGY` | `framework`: a API lê o IP real que o proxy repassa, senão todo visitante teria o mesmo IP e o limite de login por IP bloquearia um por causa do outro |

Também cria a regra que faz `/pedidos` ou `/termos` abertos direto entregarem o app (no Render
o `web/public/_redirects` não vale; ele é do Netlify e do Cloudflare) e os cabeçalhos
`frame-ancestors 'none'`, `nosniff` e `no-referrer`.

**Endereços:** app em https://meio-a-meio-carlinho.onrender.com e API em
https://meio-a-meio-carlinho-api.onrender.com (teste: `/api/produtos` devolve os 30 produtos).
Os endereços saem do nome de cada serviço no `render.yaml`. Se o Render acrescentar um sufixo
porque o nome já existe, troque `CORS_ORIGIN` na API e `VITE_API_URL` no app web pelos
endereços que ele mostrar e faça um novo deploy do app web.

> Se a build falhar, copie o log e mande para o Claude: ele lê e corrige.

---

## Jeito manual (sem Blueprint)

Mesmo resultado, criando cada serviço à mão. Gere as duas chaves com
`openssl rand -base64 32` (uma para `JWT_SECRET`, outra para `APP_CRIPTO_CHAVE`) e não as
coloque no código nem no Git: elas vão só nas variáveis de ambiente do Render.

**API:** **New → Web Service**, este repositório, **Root Directory** `backend`, runtime Docker,
instância Free. Variáveis: `JWT_SECRET`, `APP_CRIPTO_CHAVE`, `ADMIN_SENHA`,
`SERVER_FORWARDHEADERSSTRATEGY=framework` e `CORS_ORIGIN` (por enquanto
`https://exemplo.temporario`). Guarde a URL que o Render der.

**App web:** **New → Static Site**, **Root Directory** `web`, **Build Command**
`npm ci && npm run build`, **Publish Directory** `dist`. Variável `VITE_API_URL` = URL da API
**com `/api` no fim**. Em **Redirects/Rewrites**, adicione `/*` → `/index.html` (Rewrite).

**Ligar os dois:** na API, troque `CORS_ORIGIN` pela URL do app web, **sem `/` no fim**.

---

## Alternativa para o front: Cloudflare Pages

Se preferir separar o app web do Render (build mais rápido, não "dorme"):
em https://pages.cloudflare.com → conecte o repo → **Root** `web`, **Build** `npm ci && npm run build`,
**Output** `dist`, variável `VITE_API_URL` igual à de cima. O `_redirects` já funciona lá também.
Depois, no Passo 3, use a URL do Cloudflare no `CORS_ORIGIN`.

---

## Domínio próprio

Um endereço como `meioameiodocarlinho.com.br` passa mais confiança que `onrender.com`.

1. Registre o domínio. Para `.com.br`, o registro é no https://registro.br (pede CPF ou CNPJ).
2. **App web:** no Render, abra o Static Site → **Settings → Custom Domains → Add**, digite
   `www.seudominio.com.br` e crie no DNS o registro `CNAME` que o Render mostrar.
   (No Cloudflare Pages: **Custom domains → Set up a domain**.)
3. **API (opcional):** repita na API com `api.seudominio.com.br`. Se fizer isso, troque
   `VITE_API_URL` para `https://api.seudominio.com.br/api` e faça um novo deploy do app web.
4. Troque `CORS_ORIGIN` da API para `https://www.seudominio.com.br` (sem `/` no fim).
5. O HTTPS do domínio novo sai sozinho, em alguns minutos, depois que o DNS propagar.

## O que este demo NÃO é

- **Os dados reiniciam.** O H2 vive na memória do contêiner; a cada restart (e o plano free
  "dorme" após 15 min sem uso), contas e pedidos de teste somem e o catálogo é recriado. Para
  portfólio, tudo bem. Para a loja de verdade, troque por um banco gerenciado (Postgres/MySQL) e
  ative o perfil `prod`.
- **Primeiro acesso é lento.** Depois de dormir, a API leva ~1 min para voltar no plano free.
- **Não use dados pessoais reais.** Sem banco persistente, backup e as obrigações de LGPD
  resolvidas, o demo é para dados fictícios. Ver `SECURITY.md`.

## Quando virar produção de verdade

1. Banco gerenciado + perfil `prod` (`SPRING_PROFILES_ACTIVE=prod`), que exige todas as variáveis.
2. Backup do banco.
3. LGPD: base legal e exclusão a pedido. As páginas `/privacidade` e `/termos` já existem no app;
   revise o texto com o dono da loja e acrescente CNPJ e um contato oficial.
4. Plano pago (ou outro host) para a API não dormir.
