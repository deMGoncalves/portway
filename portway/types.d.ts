/**
 * Portway - A lightweight message bus for bidirectional iframe communication.
 * @packageDocumentation
 */

/**
 * Handler function for processing incoming messages.
 *
 * @template TParams - Type of the params object received
 * @template TResult - Type of the result to return
 *
 * @example
 * const handler: PortwayHandler<{ query: string }, SearchResult> = async (params) => {
 *   return await search(params.query)
 * }
 */
export type PortwayHandler<TParams = unknown, TResult = unknown> = (
  params: TParams
) => TResult | Promise<TResult>

/**
 * Message structure used in Portway protocol.
 * @internal
 */
export interface PortwayMessage {
  method: string
  params?: {
    tool?: string
    args?: Record<string, unknown>
    [key: string]: unknown
  }
  result?: unknown
}

/**
 * Portway message bus for host-iframe communication.
 *
 * Use the same class for both client (iframe) and host (parent page) contexts.
 * The context is determined by which methods you call.
 *
 * @example
 * // Client usage (inside iframe)
 * const client = new Portway()
 * const context = await client.initialize<AppContext>()
 * const result = await client.call<SearchResult>('search', { query: 'test' })
 *
 * @example
 * // Host usage (parent page)
 * const host = new Portway()
 * host.on('initialize', () => ({ user: 'Alice', theme: 'dark' }))
 * host.on('search', async ({ query }) => ({ items: await search(query) }))
 */
export declare class Portway {
  /**
   * Requests initialization context from the host.
   * Should be called once when the client iframe loads.
   *
   * @template T - Type of the expected context object
   * @returns Promise that resolves with the context from the host
   * @throws Error with message "Timeout initializing" after 10 seconds
   *
   * @example
   * interface AppContext {
   *   user: { id: number; name: string }
   *   theme: 'light' | 'dark'
   *   permissions: string[]
   * }
   *
   * const context = await client.initialize<AppContext>()
   * console.log(context.user.name) // 'Alice'
   */
  initialize<T = unknown>(): Promise<T>

  /**
   * Calls a tool registered on the host and waits for the result.
   *
   * @template T - Type of the expected result
   * @param tool - Name of the tool to call (must be registered on host with `on()`)
   * @param args - Optional arguments to pass to the tool handler
   * @returns Promise that resolves with the tool's return value
   * @throws Error with message "Timeout calling tool" after 60 seconds
   *
   * @example
   * interface SearchResult {
   *   items: Array<{ id: string; title: string }>
   *   total: number
   * }
   *
   * const result = await client.call<SearchResult>('search', {
   *   query: 'hello',
   *   limit: 10
   * })
   * console.log(result.items) // [{ id: '1', title: '...' }, ...]
   */
  call<T = unknown>(tool: string, args?: Record<string, unknown>): Promise<T>

  /**
   * Registers a handler for incoming messages from clients.
   * Used by the host to respond to `initialize()` and `call()` requests.
   *
   * @template TParams - Type of the params object the handler receives
   * @template TResult - Type of the result the handler returns
   * @param type - Message type to handle ('initialize' or a tool name)
   * @param handler - Function that processes the message and returns a result
   * @returns AbortController that can be used to remove the listener
   *
   * @example
   * // Handle initialization requests
   * host.on('initialize', () => ({
   *   user: { id: 1, name: 'Alice' },
   *   theme: 'dark'
   * }))
   *
   * @example
   * // Handle tool calls with typed params
   * interface SearchParams {
   *   query: string
   *   limit?: number
   * }
   *
   * host.on<SearchParams, SearchResult>('search', async ({ query, limit }) => {
   *   const results = await searchDatabase(query, limit)
   *   return { items: results, total: results.length }
   * })
   *
   * @example
   * // Remove a handler
   * const controller = host.on('search', handler)
   * // Later...
   * controller.abort()
   */
  on<TParams = unknown, TResult = unknown>(
    type: string,
    handler: PortwayHandler<TParams, TResult>
  ): AbortController
}

/**
 * Available message methods for Portway protocol.
 * @readonly
 */
export declare const Methods: Readonly<{
  /** Method type for initialization requests */
  INITIALIZE: 'initialize'
  /** Method type for tool call requests */
  CALL: 'call'
}>

/**
 * DOM event types used by Portway internally.
 * @readonly
 */
export declare const Events: Readonly<{
  /** The postMessage event type */
  MESSAGE: 'message'
}>

/**
 * Timeout values in milliseconds for Portway operations.
 * @readonly
 */
export declare const Timeout: Readonly<{
  /** Timeout for initialize() requests: 10 seconds */
  INITIALIZE: 10000
  /** Timeout for call() requests: 60 seconds */
  CALL: 60000
}>

/**
 * Error messages thrown by Portway operations.
 * @readonly
 */
export declare const Errors: Readonly<{
  /** Error message when initialize() times out */
  TIMEOUT_INITIALIZE: 'Timeout initializing'
  /** Error message when call() times out */
  TIMEOUT_CALL: 'Timeout calling tool'
}>

// Global augmentation for UMD usage
declare global {
  interface Window {
    Portway: typeof Portway
  }

  var Portway: typeof Portway
}
