# Contribuindo com o Portway

Obrigado pelo interesse em contribuir! Este documento traz as diretrizes para quem quer colaborar com o projeto.

## Código de Conduta

Ao participar, você concorda em seguir o [Código de Conduta](CODE_OF_CONDUCT.md).

## Como contribuir

### Reportando bugs

Antes de abrir um issue, verifique se o problema já foi reportado.

Ao criar um bug report, inclua:

- **Título claro** descrevendo o problema
- **Passos para reproduzir**
- **Comportamento esperado** vs comportamento atual
- **Ambiente** (browser, OS, versão do Portway)
- **Código de exemplo** se aplicável

### Sugerindo features

Sugestões são bem-vindas! Ao propor uma feature:

1. Verifique se já existe uma issue similar
2. Descreva o caso de uso e a motivação
3. Explique como beneficia outros usuários
4. Considere compatibilidade com versões anteriores

### Pull Requests

1. **Fork** o repositório
2. **Crie uma branch** a partir de `main`:
   ```bash
   git checkout -b feature/nome-da-feature
   ```
3. **Faça as alterações** seguindo os padrões do projeto
4. **Teste** suas mudanças
5. **Commit** com mensagens claras e descritivas:
   ```bash
   git commit -m "feat: adiciona validação de origem no Shell"
   ```
6. **Abra um Pull Request** para `main`

## Setup de desenvolvimento

```bash
# Clone o repositório
git clone https://github.com/deMGoncalves/portway.git
cd portway

# Instale as dependências
bun install

# Build
bun run build

# Rode o demo básico
bun run dev

# Rode o playground interativo
bun run playground
```

## Padrões de código

### Estilo

- Use ES modules (`import`/`export`)
- Prefira `const` a `let`
- Nomes significativos, sem abreviações
- Máximo um nível de indentação por método
- Sem cláusulas `else` — use early returns
- Arquivos com menos de 50 linhas
- Máximo 3 parâmetros por função

### Nomenclatura

- **Arquivos**: `kebab-case.js`
- **Classes**: `PascalCase`
- **Funções/Métodos**: `camelCase`
- **Constantes**: `UPPER_SNAKE_CASE`

### Commits

Siga o padrão [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — Nova funcionalidade
- `fix:` — Correção de bug
- `docs:` — Apenas documentação
- `style:` — Formatação, sem mudança de lógica
- `refactor:` — Refatoração sem correção de bug nem feature
- `test:` — Adição ou atualização de testes
- `chore:` — Tarefas de manutenção

## Estrutura do projeto

```
portway/
├── src/
│   ├── index.js        # Exports públicos
│   ├── portway.js      # Classe principal
│   ├── methods.js      # Constantes de métodos
│   ├── events.js       # Constantes de eventos
│   ├── timeout.js      # Valores de timeout
│   └── errors.js       # Mensagens de erro
├── dist/               # Arquivos compilados
├── demo/               # Demo básico
├── playground/         # Demo com múltiplos Micro APPs
├── types.d.ts          # Definições TypeScript
└── package.json
```

## Antes de enviar o PR

1. Build passa: `bun run build`
2. Linter passa: `bun run lint`
3. Demo e playground funcionam corretamente

## Dúvidas?

Abra uma issue — toda pergunta é bem-vinda.
