type UnknownProps = Record<string, unknown>

function isEventHandler(key: string, value: unknown): value is (...args: never[]) => unknown {
  return /^on[A-Z]/.test(key) && typeof value === 'function'
}

function mergeClassNames(base: unknown, override: unknown): string | undefined {
  const merged = [base, override].filter(
    (value): value is string => typeof value === 'string' && value.length > 0,
  )
  return merged.length > 0 ? merged.join(' ') : undefined
}

function mergeStyles(base: unknown, override: unknown): UnknownProps | undefined {
  if (base === undefined && override === undefined) return undefined
  return {
    ...(typeof base === 'object' && base !== null ? base : {}),
    ...(typeof override === 'object' && override !== null ? override : {}),
  }
}

export function mergeProps<Base extends UnknownProps, Override extends UnknownProps>(
  base: Base,
  override: Override,
): Base & Override {
  const result: UnknownProps = { ...base }

  for (const [key, value] of Object.entries(override)) {
    if (key === 'className') {
      result[key] = mergeClassNames(result[key], value)
      continue
    }
    if (key === 'style') {
      result[key] = mergeStyles(result[key], value)
      continue
    }
    const existing = result[key]
    if (isEventHandler(key, value) && isEventHandler(key, existing)) {
      result[key] = (...args: never[]) => {
        existing(...args)
        value(...args)
      }
      continue
    }
    result[key] = value
  }

  return result as Base & Override
}
