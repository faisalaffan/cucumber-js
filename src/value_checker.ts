export function doesHaveValue<T>(value: T | null | undefined): value is T {
  return !doesNotHaveValue(value)
}

export function doesNotHaveValue<T>(value: T | null | undefined): value is null | undefined {
  return value === null || value === undefined
}

export function valueOrDefault<T>(value: T, defaultValue: T): T {
  if (doesHaveValue(value)) {
    return value
  }
  return defaultValue
}
