/*
 * Development-only diagnostics gate.
 *
 * The literal `process.env.NODE_ENV` expression is required so Vite, Next, and
 * other bundlers can statically replace it with "production" or
 * "development". XUI is consumed through a bundler; a no-bundler native ESM
 * browser is not a supported target.
 */
declare const process: { env: { NODE_ENV?: string } }

export function isDevelopment(): boolean {
  return process.env.NODE_ENV !== 'production'
}
