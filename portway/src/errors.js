/**
 * Mensagens de erro lançadas pelo Portway.
 * @readonly
 * @enum {string}
 */
const Errors = Object.freeze({
  /** Erro lançado quando initialize() excede o timeout */
  TIMEOUT_INITIALIZE: 'Timeout initializing',
  /** Erro lançado quando call() excede o timeout */
  TIMEOUT_CALL: 'Timeout calling tool',
})

export { Errors }
