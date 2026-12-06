/*
 * Development-only diagnostics gate. Bundlers replace the literal
 * `process.env.NODE_ENV` below, so production builds drop the warning branch.
 */
declare const process: { env: { NODE_ENV?: string } }

export function isDevelopment(): boolean {
  return process.env.NODE_ENV !== 'production'
}
