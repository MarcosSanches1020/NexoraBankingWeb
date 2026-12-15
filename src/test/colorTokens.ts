const HEX_COLOR = /^#[0-9a-f]{6}$/

export function readColorToken(stylesheet: string, token: string): string {
  const declaration = new RegExp(`(?<![\\w-])${token}\\s*:\\s*([^;]+);`).exec(stylesheet)
  const rawValue = declaration?.[1]
  if (rawValue === undefined) {
    throw new Error(`Token ${token} is not declared`)
  }

  const value = rawValue.trim().toLowerCase()
  if (!HEX_COLOR.test(value)) {
    throw new Error(`Token ${token} is not a six-digit hex color: ${value}`)
  }
  return value
}
