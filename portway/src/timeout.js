/**
 * Valores de timeout em milissegundos para operações do Portway.
 * @readonly
 * @enum {number}
 */
const Timeout = Object.freeze({
  /** Timeout para requisições initialize() — 10 segundos */
  INITIALIZE: 10000,
  /** Timeout para requisições call() — 60 segundos */
  CALL: 60000,
})

export { Timeout }
