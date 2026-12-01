// Sobe o projeto inteiro com um comando só: `npm run dev` na raiz (ou dois cliques em iniciar.cmd).
//
// 1. Confere Node e Java 21+.
// 2. Instala as dependências do app web se faltarem.
// 3. Sobe a API (Spring Boot, porta 8080) e espera ela responder.
// 4. Sobe o app web (Vite, porta 5173) e abre o navegador.
// Ctrl+C encerra os dois, inclusive o Java que o Maven abre por baixo.
//
// Sem dependências: só Node. O log completo da API vai para backend/logs/api-dev.log;
// no terminal aparecem só avisos e erros, para não afogar quem está abrindo o projeto.
//
// Portas ocupadas? PORTA_API=8081 PORTA_WEB=5174 npm run dev
// Sem abrir o navegador: npm run dev -- --sem-navegador

import { spawn, spawnSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { connect } from 'node:net';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const BACKEND = join(RAIZ, 'backend');
const WEB = join(RAIZ, 'web');
const WINDOWS = process.platform === 'win32';
const PORTA_API = Number(process.env.PORTA_API) || 8080;
const PORTA_WEB = Number(process.env.PORTA_WEB) || 5173;
const API = `http://127.0.0.1:${PORTA_API}/api/produtos`;
const APP = `http://localhost:${PORTA_WEB}`;
const ABRIR_NAVEGADOR = !process.argv.includes('--sem-navegador');

const cor = (n) => (t) => (process.stdout.isTTY ? `\x1b[${n}m${t}\x1b[0m` : t);
const negrito = cor(1);
const cinza = cor(90);
const vermelho = cor(31);
const etiquetaApi = cor(36)('[api]');
const etiquetaWeb = cor(35)('[web]');

const filhos = [];

function sair(mensagem, codigo = 1) {
  if (mensagem) console.error('\n' + vermelho(mensagem) + '\n');
  encerrarTudo();
  process.exit(codigo);
}

/** Mata o processo e tudo o que ele abriu (o mvnw abre um java.exe por baixo). */
function encerrarTudo() {
  for (const filho of filhos) {
    if (filho.exitCode !== null || !filho.pid) continue;
    try {
      if (WINDOWS) spawnSync('taskkill', ['/pid', String(filho.pid), '/T', '/F'], { stdio: 'ignore' });
      else process.kill(-filho.pid, 'SIGTERM');
    } catch {
      /* já tinha saído */
    }
  }
}

process.on('SIGINT', () => {
  console.log('\nEncerrando API e app web...');
  sair('', 0);
});
process.on('SIGTERM', () => sair('', 0));

/**
 * Roda um comando do sistema. No Windows os .cmd precisam passar pelo cmd.exe; o caminho vai
 * completo e entre aspas, porque com NoDefaultCurrentDirectoryInExePath ligado o cmd não acha
 * um .cmd na pasta atual só pelo nome.
 */
function abrir(comando, args, opcoes) {
  const extras = { ...opcoes, detached: !WINDOWS };
  if (!WINDOWS) return spawn(comando, args, extras);
  const linha = [`"${comando}"`, ...args].join(' ');
  return spawn('cmd.exe', ['/d', '/s', '/c', `"${linha}"`], { ...extras, windowsVerbatimArguments: true });
}

function versaoJava(binario) {
  const r = spawnSync(binario, ['-version'], { encoding: 'utf8' });
  if (r.error) return null;
  const m = /version "(\d+)(?:\.(\d+))?/.exec(r.stderr + r.stdout);
  if (!m) return null;
  const maior = Number(m[1]);
  return maior === 1 ? Number(m[2]) : maior; // "1.8" é o Java 8
}

/** Procura um Java 21+: JAVA_HOME, depois o do PATH, depois as pastas de instalação comuns no Windows. */
function acharJava() {
  const candidatos = [];
  if (process.env.JAVA_HOME) candidatos.push({ home: process.env.JAVA_HOME });
  candidatos.push({ home: null });
  if (WINDOWS) {
    for (const base of ['Eclipse Adoptium', 'Java', 'Microsoft', 'Zulu']) {
      const pasta = join(process.env.ProgramFiles || 'C:\\Program Files', base);
      if (!existsSync(pasta)) continue;
      for (const nome of readdirSync(pasta).sort().reverse()) candidatos.push({ home: join(pasta, nome) });
    }
  }
  for (const { home } of candidatos) {
    const binario = home ? join(home, 'bin', WINDOWS ? 'java.exe' : 'java') : 'java';
    if (home && !existsSync(binario)) continue;
    const versao = versaoJava(binario);
    if (versao && versao >= 21) return { home, versao };
  }
  return null;
}

/** Alguém já escuta nessa porta? (tenta conectar em vez de ocupar, assim vale para IPv4 e IPv6) */
function portaOcupada(porta) {
  return new Promise((resolve) => {
    const s = connect({ port: porta, host: 'localhost' });
    s.setTimeout(1000);
    s.once('connect', () => (s.destroy(), resolve(true)));
    s.once('error', () => resolve(false));
    s.once('timeout', () => (s.destroy(), resolve(false)));
  });
}

async function respondendo(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return r.ok;
  } catch {
    return false;
  }
}

function instalacaoWebOk() {
  if (!existsSync(join(WEB, 'node_modules', 'vite', 'bin', 'vite.js'))) return false;
  const r = spawnSync(process.execPath, [join(WEB, 'scripts', 'verificar-instalacao.cjs')], { cwd: WEB, stdio: 'ignore' });
  return r.status === 0;
}

function instalarWeb() {
  console.log('Instalando as dependências do app web (só na primeira vez, 1 a 3 minutos)...');
  const r = WINDOWS
    ? spawnSync('cmd.exe', ['/d', '/s', '/c', 'npm install --no-fund --no-audit'], { cwd: WEB, stdio: 'inherit' })
    : spawnSync('npm', ['install', '--no-fund', '--no-audit'], { cwd: WEB, stdio: 'inherit' });
  if (r.status !== 0 || !instalacaoWebOk()) {
    sair('A instalação do app web não terminou. Apague a pasta web/node_modules e rode de novo.');
  }
}

/** Repassa a saída de um processo com etiqueta; "filtro" decide o que aparece no terminal. */
function repassar(fluxo, etiqueta, { filtro = () => true, arquivo } = {}) {
  createInterface({ input: fluxo }).on('line', (linha) => {
    arquivo?.write(linha + '\n');
    if (filtro(linha)) console.log(`${etiqueta} ${linha}`);
  });
}

async function subirApi(java) {
  if (await respondendo(API)) {
    console.log(`${etiquetaApi} Já tem uma API do Meio a Meio respondendo na porta ${PORTA_API}; vou usar essa.`);
    return;
  }
  if (await portaOcupada(PORTA_API)) {
    sair(`A porta ${PORTA_API} está ocupada por outro programa. Feche-o ou rode com outra porta:\n  PORTA_API=8081 npm run dev`);
  }

  mkdirSync(join(BACKEND, 'logs'), { recursive: true });
  const caminhoLog = join(BACKEND, 'logs', 'api-dev.log');
  const log = createWriteStream(caminhoLog);
  // SERVER_PORT e CORS_ORIGIN são lidos pelo Spring (application.properties).
  const env = { ...process.env, SERVER_PORT: String(PORTA_API), CORS_ORIGIN: APP };
  if (java.home) {
    env.JAVA_HOME = java.home;
    env.PATH = join(java.home, 'bin') + (WINDOWS ? ';' : ':') + env.PATH;
  }

  console.log(`${etiquetaApi} Subindo a API com Java ${java.versao}. Na primeira vez o Maven baixa tudo, pode levar alguns minutos.`);
  console.log(`${etiquetaApi} ${cinza('Log completo: backend/logs/api-dev.log')}`);

  const api = WINDOWS
    ? abrir(join(BACKEND, 'mvnw.cmd'), ['-q', 'spring-boot:run'], { cwd: BACKEND, env })
    : abrir('sh', ['mvnw', '-q', 'spring-boot:run'], { cwd: BACKEND, env });
  filhos.push(api);

  // No terminal, só o que importa: erro, aviso da própria aplicação e falha do Maven.
  // Os avisos de "chave/senha de desenvolvimento" são esperados aqui; viram uma linha só, sem alarde
  // (completos continuam no log).
  const avisoDeDev = /evento=(jwt_chave_temporaria|cripto_chave_padrao|senha_padrao_admin)/;
  let avisouDev = false;
  const importante = (l) => {
    if (avisoDeDev.test(l)) {
      if (!avisouDev) console.log(`${etiquetaApi} ${cinza('Modo de desenvolvimento: chaves e senha de teste (normal na sua máquina).')}`);
      avisouDev = true;
      return false;
    }
    return /\b(ERROR|WARN)\b.*(meioameio|SEGURANCA)|APPLICATION FAILED|BUILD FAILURE|\[ERROR\]|Caused by/.test(l);
  };
  repassar(api.stdout, etiquetaApi, { filtro: importante, arquivo: log });
  repassar(api.stderr, etiquetaApi, { filtro: importante, arquivo: log });

  const inicio = Date.now();
  let ultimoAviso = inicio;
  while (!(await respondendo(API))) {
    if (api.exitCode !== null) sair(`A API parou antes de ficar pronta. Veja o fim de ${caminhoLog}`);
    if (Date.now() - inicio > 10 * 60_000) sair(`A API não respondeu em 10 minutos. Veja ${caminhoLog}`);
    if (Date.now() - ultimoAviso > 20_000) {
      ultimoAviso = Date.now();
      console.log(`${etiquetaApi} ${cinza(`ainda subindo... ${Math.round((Date.now() - inicio) / 1000)} s`)}`);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  console.log(`${etiquetaApi} Pronta em http://localhost:${PORTA_API} (${Math.round((Date.now() - inicio) / 1000)} s).`);

  api.on('exit', (codigo) => sair(`A API parou (código ${codigo}). Veja ${caminhoLog}`));
}

function subirWeb() {
  const args = [join(WEB, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', String(PORTA_WEB), '--strictPort'];
  if (ABRIR_NAVEGADOR) args.push('--open');
  const web = spawn(process.execPath, args, {
    cwd: WEB,
    detached: !WINDOWS,
    // O proxy /api do Vite (vite.config.js) aponta para a API desta execução.
    env: { ...process.env, API_PROXY: `http://127.0.0.1:${PORTA_API}` },
  });
  filhos.push(web);
  // A saída de "pronto" do Vite é trocada pelo resumo abaixo; erros e avisos dele continuam aparecendo.
  let pronto = false;
  createInterface({ input: web.stdout }).on('line', (linha) => {
    const limpa = linha.replace(/\x1b\[[0-9;]*m/g, '');
    if (!pronto && /Local:/.test(limpa)) {
      pronto = true;
      mostrarResumo();
    } else if (pronto && limpa.trim() && !/Network:|press h/.test(limpa)) {
      console.log(`${etiquetaWeb} ${linha}`);
    }
  });
  repassar(web.stderr, etiquetaWeb);
  web.on('exit', (codigo) => sair(`O app web parou (código ${codigo}).`));
}

function mostrarResumo() {
  console.log(`
${negrito('Meio a Meio do Carlinho está no ar:')} ${APP}
  Entrar como dono da loja:  telefone ${negrito('99999999999')}, senha ${negrito('admin123')}
  Ou crie uma conta de cliente na própria tela.
  ${cinza('Ctrl+C encerra tudo.')}
`);
}

// ---------------------------------------------------------------------------

const [maiorNode] = process.versions.node.split('.').map(Number);
if (maiorNode < 20) sair(`Precisa do Node.js 20 ou mais novo (este é o ${process.versions.node}).`);

const java = acharJava();
if (!java) {
  sair(
    'Não achei o Java 21 ou mais novo.\n' +
      (WINDOWS
        ? 'Instale com:  winget install --id EclipseAdoptium.Temurin.21.JDK --exact'
        : 'Instale um JDK 21 (por exemplo, Temurin: https://adoptium.net) e rode de novo.'),
  );
}

if (await portaOcupada(PORTA_WEB)) {
  sair(
    `A porta ${PORTA_WEB} já está em uso (talvez o app web já esteja aberto em outra janela).\n` +
      `Feche a outra janela ou rode com outra porta:  PORTA_WEB=5174 npm run dev`,
  );
}

if (!instalacaoWebOk()) instalarWeb();

await subirApi(java);
subirWeb();
