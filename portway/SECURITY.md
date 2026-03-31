# Política de Segurança

## Versões suportadas

| Versão | Suportada          |
| ------ | ------------------ |
| 0.1.x  | :white_check_mark: |

## Reportando uma vulnerabilidade

Se você encontrou uma vulnerabilidade de segurança no Portway:

1. **Não** abra um issue público
2. Envie os detalhes diretamente por e-mail para o mantenedor
3. Inclua:
   - Descrição da vulnerabilidade
   - Passos para reproduzir
   - Impacto potencial
   - Sugestão de correção (se houver)

## Considerações de segurança

### Validação de origem com `postMessage`

Portway usa `postMessage` para comunicação. No Shell, valide sempre a origem das mensagens:

```javascript
shell.on('initialize', (params, event) => {
  if (event.origin !== 'https://meu-micro-app.example.com') {
    throw new Error('Origem não autorizada')
  }
  return { user, tenant, theme }
})
```

Sem essa validação, qualquer página pode enviar mensagens para o Shell.

### Sandbox do iframe

Use os atributos `sandbox` adequados ao embutir Micro APPs:

```html
<iframe
  src="https://meu-micro-app.example.com"
  sandbox="allow-scripts allow-same-origin"
></iframe>
```

Evite `allow-same-origin` se o Micro APP for de uma origem diferente e não precisar de cookies ou localStorage.

### Content Security Policy

Configure o header CSP para limitar quais origens podem ser embutidas:

```
Content-Security-Policy: frame-src https://meu-micro-app.example.com;
```

### Princípio do menor privilégio

Exponha no Shell apenas os handlers necessários para cada Micro APP. Não registre handlers genéricos que aceitem qualquer ação arbitrária.

## Prazo de resposta

- **Confirmação de recebimento**: até 48 horas
- **Avaliação inicial**: até 1 semana
- **Resolução**: até 30 dias (dependendo da severidade)

Obrigado por ajudar a manter o Portway seguro!
