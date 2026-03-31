/**
 * @fileoverview Portway - Canal de comunicação entre o Shell e seus Micro APPs via iframe.
 * @module portway
 */

import { Errors } from './errors.js'
import { Events } from './events.js'
import { Methods } from './methods.js'
import { Timeout } from './timeout.js'

/**
 * Função de callback para processar mensagens recebidas.
 * @callback PortwayHandler
 * @param {Object} params - Os parâmetros enviados pelo Micro APP
 * @returns {*|Promise<*>} O resultado a ser retornado ao Micro APP
 */

/**
 * Canal de comunicação Portway entre Shell e Micro APPs via iframe.
 *
 * @class Portway
 * @example
 * // Micro APP (iframe):
 * const app = new Portway()
 * const context = await app.initialize()
 * const result = await app.call('search', { query: 'hello' })
 *
 * @example
 * // Shell (página container):
 * const shell = new Portway()
 * shell.on('initialize', () => ({ user: 'Cleber', tenant: 'acme' }))
 * shell.on('search', ({ query }) => searchDatabase(query))
 */
class Portway {
  /**
   * Invoca um handler registrado no Shell e aguarda o resultado.
   *
   * @template T
   * @param {string} tool - Nome do handler a invocar no Shell
   * @param {Object} [args={}] - Argumentos a passar ao handler
   * @returns {Promise<T>} Promise que resolve com o resultado do handler
   * @throws {Error} Lança "Timeout calling tool" após 60 segundos
   *
   * @example
   * const result = await app.call('search', { query: 'hello', limit: 10 })
   * console.log(result) // { items: [...], total: 42 }
   */
  call(tool, args) {
    globalThis.parent.postMessage({ method: Methods.CALL, params: { tool, args } })

    return new Promise((resolve, reject) => {
      const controller = new AbortController()
      let timeoutId = null

      globalThis.addEventListener(
        Events.MESSAGE,
        (event) => {
          if (event.data.method === Methods.CALL && event.data.params.tool === tool) {
            clearTimeout(timeoutId)
            controller.abort()
            resolve(event.data.result)
          }
        },
        { signal: controller.signal }
      )

      timeoutId = setTimeout(() => {
        controller.abort()
        reject(new Error(Errors.TIMEOUT_CALL))
      }, Timeout.CALL)
    })
  }

  /**
   * Solicita o contexto inicial ao Shell.
   * Deve ser chamado uma vez quando o Micro APP carrega.
   *
   * @template T
   * @returns {Promise<T>} Promise que resolve com o objeto de contexto enviado pelo Shell
   * @throws {Error} Lança "Timeout initializing" após 10 segundos
   *
   * @example
   * const context = await app.initialize()
   * console.log(context) // { user: { id: 1, name: 'Cleber' }, theme: 'dark' }
   */
  initialize() {
    globalThis.parent.postMessage({ method: Methods.INITIALIZE })

    return new Promise((resolve, reject) => {
      const controller = new AbortController()
      let timeoutId = null

      globalThis.addEventListener(
        Events.MESSAGE,
        (event) => {
          if (event.data.method === Methods.INITIALIZE) {
            clearTimeout(timeoutId)
            controller.abort()
            resolve(event.data.result)
          }
        },
        { signal: controller.signal }
      )

      timeoutId = setTimeout(() => {
        controller.abort()
        reject(new Error(Errors.TIMEOUT_INITIALIZE))
      }, Timeout.INITIALIZE)
    })
  }

  /**
   * Registra um handler no Shell para mensagens dos Micro APPs.
   * Usado pelo Shell para responder a requisições de `initialize()` e `call()`.
   *
   * @param {string} type - Tipo da mensagem a tratar ('initialize' ou nome de um handler)
   * @param {PortwayHandler} handler - Função que processa a mensagem recebida
   * @returns {AbortController} AbortController para remover o listener quando necessário
   *
   * @example
   * // Contexto inicial enviado ao Micro APP
   * shell.on('initialize', () => ({ user: 'Cleber', theme: 'dark' }))
   *
   * @example
   * // Handler assíncrono para chamadas do Micro APP
   * shell.on('search', async ({ query }) => {
   *   const results = await fetchSearchResults(query)
   *   return { items: results }
   * })
   *
   * @example
   * // Removendo um handler
   * const controller = shell.on('search', handler)
   * controller.abort()
   */
  on(type, handler) {
    const controller = new AbortController()

    globalThis.addEventListener(
      Events.MESSAGE,
      async (event) => {
        if (event.data.method === type) {
          const result = await handler(event.data.params)
          event.source.postMessage({ ...event.data, result })
        }
      },
      { signal: controller.signal }
    )

    return controller
  }

  /** @internal Registra Portway no globalThis para ambientes sem suporte a módulos */
  static {
    globalThis.Portway = Portway
  }
}

export { Portway }
