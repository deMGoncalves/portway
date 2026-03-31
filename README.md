# Portway

> Canal de comunicação entre o Shell e seus Micro APPs — simples, tipado e sem dependências.

[![npm version](https://img.shields.io/npm/v/portway.svg)](https://www.npmjs.com/package/portway)
[![bundle size](https://img.shields.io/bundlephobia/minzip/portway)](https://bundlephobia.com/package/portway)
[![license](https://img.shields.io/npm/l/portway.svg)](https://github.com/deMGoncalves/portway/blob/main/LICENSE)

---

## O problema

Arquiteturas de Micro APPs exigem que aplicações independentes — cada uma rodando em seu próprio iframe — se comuniquem com o Shell de forma confiável. A API nativa `postMessage` resolve o transporte, mas deixa tudo por sua conta: handshake, serialização, correlação de respostas, timeouts e limpeza de listeners.

O resultado é sempre o mesmo: código frágil, duplicado e difícil de testar espalhado por múltiplos times.

**Portway resolve isso.**

---

## Como funciona

```
┌─────────────────────────────────────────────────────────────┐
│  SHELL (página container)                                   │
│                                                             │
│  const shell = new Portway()                                │
│  shell.on('initialize', () => ({ user, tenant, theme }))   │
│  shell.on('navigate', ({ path }) => router.push(path))      │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  MICRO APP (iframe)                                 │    │
│  │                                                     │    │
│  │  const app = new Portway()                          │    │
│  │  const { user } = await app.initialize()            │    │
│  │  await app.call('navigate', { path: '/dashboard' }) │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

O **Micro APP** (iframe) envia requisições. O **Shell** (página pai) registra handlers e responde. Portway cuida do handshake, do timeout e da limpeza automaticamente.

---

## Instalação

```bash
npm install portway
```

---

## Micro APP — dentro do iframe

O Micro APP usa dois métodos: `initialize()` para receber o contexto inicial do Shell, e `call()` para invocar ações registradas nele.

```html
<!DOCTYPE html>
<html>
  <body>
    <div id="app">Carregando...</div>

    <script type="module">
      import { Portway } from 'portway'

      const app = new Portway()

      // 1. Solicita contexto ao Shell ao iniciar
      const { user, tenant, theme } = await app.initialize()

      document.getElementById('app').textContent = `Olá, ${user.name}`

      // 2. Chama ações registradas no Shell
      const results = await app.call('search', { query: 'portway', limit: 10 })

      console.log(results) // → { items: [...], total: 42 }
    </script>
  </body>
</html>
```

### API do Micro APP

| Método             | Descrição                                                             |
| ------------------ | --------------------------------------------------------------------- |
| `initialize()`     | Solicita contexto inicial ao Shell. Retorna `Promise<T>`. Timeout: 10s. |
| `call(tool, args)` | Invoca um handler registrado no Shell. Retorna `Promise<T>`. Timeout: 60s. |

---

## Shell — página container

O Shell registra handlers para cada mensagem que seus Micro APPs podem enviar.

```html
<!DOCTYPE html>
<html>
  <body>
    <!-- Embute o Micro APP -->
    <iframe
      id="micro-app"
      src="https://meu-micro-app.example.com"
      sandbox="allow-scripts allow-same-origin"
    ></iframe>

    <script type="module">
      import { Portway } from 'portway'

      const shell = new Portway()

      // Contexto enviado ao Micro APP ao inicializar
      shell.on('initialize', () => ({
        user: { id: 1, name: 'Cleber', email: 'cleber@example.com' },
        tenant: { id: 'acme', plan: 'enterprise' },
        theme: 'dark',
        locale: 'pt-BR',
        permissions: ['read', 'write', 'admin'],
      }))

      // Handlers para ações do Micro APP
      shell.on('navigate', ({ path }) => {
        window.history.pushState({}, '', path)
      })

      shell.on('search', async ({ query, limit }) => {
        const res = await fetch(`/api/search?q=${query}&limit=${limit}`)
        return res.json()
      })

      shell.on('notify', ({ message, type }) => {
        showToast(message, type) // seu sistema de notificações
      })

      // Removendo um handler quando necessário
      const handler = shell.on('search', () => {})
      handler.abort()
    </script>
  </body>
</html>
```

### API do Shell

| Método              | Descrição                                                         |
| ------------------- | ----------------------------------------------------------------- |
| `on(type, handler)` | Registra um handler para um tipo de mensagem. Retorna `AbortController`. |

---

## Fluxo completo

```
MICRO APP (iframe)                       SHELL (container)
      │                                         │
      │  ──── initialize ──────────────────►    │
      │  ◄──── { user, tenant, theme } ──────   │
      │                                         │
      │  ──── call('search', { query }) ──────► │
      │  ◄──── { items, total } ──────────────  │
      │                                         │
      │  ──── call('navigate', { path }) ─────► │
      │  ◄──── undefined ─────────────────────  │
      │                                         │
```

---

## TypeScript

Portway é totalmente tipado. Use genéricos para tipar o contexto e os retornos de cada chamada.

```typescript
import { Portway } from 'portway'

interface ShellContext {
  user: { id: number; name: string }
  tenant: { id: string; plan: string }
  theme: 'light' | 'dark'
  locale: string
  permissions: string[]
}

interface SearchResult {
  items: { id: string; title: string }[]
  total: number
}

const app = new Portway()

const context = await app.initialize<ShellContext>()
// context.user, context.tenant, context.theme — totalmente tipados

const results = await app.call<SearchResult>('search', { query: 'portway' })
// results.items, results.total — totalmente tipados
```

---

## Tratamento de erros

```javascript
try {
  const context = await app.initialize()
} catch (error) {
  if (error.message === 'Timeout initializing') {
    // Shell não respondeu em 10 segundos
  }
}

try {
  const results = await app.call('search', { query: 'test' })
} catch (error) {
  if (error.message === 'Timeout calling tool') {
    // Handler do Shell não respondeu em 60 segundos
  }
}
```

### Timeouts

| Operação       | Timeout     |
| -------------- | ----------- |
| `initialize()` | 10 segundos |
| `call()`       | 60 segundos |

---

## Segurança

### Validação de origem

Valide a origem das mensagens no Shell para evitar requisições de iframes não autorizados:

```javascript
shell.on('initialize', (params, event) => {
  if (event.origin !== 'https://meu-micro-app.example.com') {
    throw new Error('Origem não autorizada')
  }
  return { user, tenant, theme }
})
```

### Sandbox do iframe

```html
<iframe
  src="https://meu-micro-app.example.com"
  sandbox="allow-scripts allow-same-origin"
></iframe>
```

### Content Security Policy

```
Content-Security-Policy: frame-src https://meu-micro-app.example.com;
```

---

## Suporte a navegadores

Portway usa apenas Web APIs nativas:

- `postMessage` / evento `message`
- `Promise`
- `AbortController`

Funciona em todos os navegadores modernos.

---

## Bundle size

| Formato   | Tamanho | Gzipped |
| --------- | ------- | ------- |
| ES Module | 1.74 KB | 0.63 KB |
| CommonJS  | 1.34 KB | 0.60 KB |
| UMD       | 1.54 KB | 0.70 KB |

Zero dependências em runtime.

---

## Playground

Um demo interativo com múltiplos Micro APPs rodando em paralelo:

```bash
bun run playground
```

Abre `http://localhost:5174/playground/index.html`

```
┌──────────────────────────────────────────────────────────────┐
│  SHELL: Dashboard                              [Log de Msgs]  │
├──────────────────────────────┬───────────────────────────────┤
│  MICRO APP ALPHA (iframe)    │  MICRO APP BETA (iframe)      │
│  ┌────────────────────────┐  │  ┌────────────────────────┐   │
│  │  Contador: 5           │  │  │  Contador: 12          │   │
│  │  [+] [-]               │  │  │  [+] [-]               │   │
│  │  [Notificar Shell]     │  │  │  [Notificar Shell]     │   │
│  └────────────────────────┘  │  └────────────────────────┘   │
└──────────────────────────────┴───────────────────────────────┘
```

Cada Micro APP mantém estado isolado — o Shell gerencia a comunicação sem que os apps se conheçam.

---

## Licença

[MIT](LICENSE) © [Cleber de Moraes Goncalves](https://github.com/deMGoncalves)
