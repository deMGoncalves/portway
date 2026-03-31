# Changelog

Todas as mudanças notáveis neste projeto serão documentadas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), e o versionamento segue o [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Não lançado]

## [0.1.0] - 2025-01-01

### Adicionado

- Classe `Portway` para comunicação bidirecional entre Shell e Micro APPs via iframe
- Método `initialize()` — Micro APP solicita contexto inicial ao Shell
- Método `call(tool, args)` — Micro APP invoca handlers registrados no Shell
- Método `on(type, handler)` — Shell registra handlers para mensagens dos Micro APPs
- Timeout automático: 10s para `initialize()`, 60s para `call()`
- Definições de tipos TypeScript com suporte a genéricos
- Builds em ESM, CJS e UMD
- Páginas de demo para testes básicos
- Playground interativo com múltiplos Micro APPs em paralelo

### Técnico

- Zero dependências em runtime
- Implementação puramente com Web APIs nativas (`postMessage`, `AbortController`, `Promise`)
- Menos de 2 KB minificado + gzip

[Não lançado]: https://github.com/deMGoncalves/portway/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/deMGoncalves/portway/releases/tag/v0.1.0
