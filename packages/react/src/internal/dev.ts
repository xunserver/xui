/*
 * Development-only diagnostics gate. Bundlers replace the literal
 * `process.env.NODE_ENV` below, so production builds drop the warning branch.
 * `process` is undefined in native browser ESM, which is development, so a
 * missing process must not silence the warnings.
 */
declare const process: { env?: { NODE_ENV?: string } } | undefined

export function isDevelopment(): boolean {
  return typeof process === 'undefined' || process.env?.NODE_ENV !== 'production'
}
