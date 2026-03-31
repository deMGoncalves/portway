/**
 * Métodos de mensagem disponíveis no protocolo Portway.
 * @readonly
 * @enum {string}
 */
const Methods = Object.freeze({
  /** Método usado pelo Micro APP para solicitar contexto inicial ao Shell */
  INITIALIZE: 'initialize',
  /** Método usado pelo Micro APP para invocar um handler no Shell */
  CALL: 'call',
})

export { Methods }
