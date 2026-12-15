const HEX_COLOR = /^#[0-9a-f]{6}$/i
const HEX_DIGITS_PER_CHANNEL = 2
const RED_OFFSET = 1
const GREEN_OFFSET = 3
const BLUE_OFFSET = 5
const CHANNEL_MAX = 255
const LUMINANCE_FLARE = 0.05

const RED_WEIGHT = 0.2126
const GREEN_WEIGHT = 0.7152
const BLUE_WEIGHT = 0.0722

const SRGB_LINEAR_THRESHOLD = 0.04045
const SRGB_LINEAR_SLOPE = 12.92
const SRGB_GAMMA_OFFSET = 0.055
const SRGB_GAMMA_SCALE = 1.055
const SRGB_GAMMA = 2.4

export function contrastRatio(foreground: string, background: string): number {
  const foregroundLuminance = relativeLuminance(foreground)
  const backgroundLuminance = relativeLuminance(background)
  const lighter = Math.max(foregroundLuminance, backgroundLuminance)
  const darker = Math.min(foregroundLuminance, backgroundLuminance)
  return (lighter + LUMINANCE_FLARE) / (darker + LUMINANCE_FLARE)
}

function relativeLuminance(hexColor: string): number {
  if (!HEX_COLOR.test(hexColor)) {
    throw new RangeError(`Expected a six-digit hex color, received ${hexColor}`)
  }
  return (
    RED_WEIGHT * linearChannel(hexColor, RED_OFFSET) +
    GREEN_WEIGHT * linearChannel(hexColor, GREEN_OFFSET) +
    BLUE_WEIGHT * linearChannel(hexColor, BLUE_OFFSET)
  )
}

function linearChannel(hexColor: string, offset: number): number {
  return toLinear(parseInt(hexColor.slice(offset, offset + HEX_DIGITS_PER_CHANNEL), 16) / CHANNEL_MAX)
}

function toLinear(srgbChannel: number): number {
  return srgbChannel <= SRGB_LINEAR_THRESHOLD
    ? srgbChannel / SRGB_LINEAR_SLOPE
    : ((srgbChannel + SRGB_GAMMA_OFFSET) / SRGB_GAMMA_SCALE) ** SRGB_GAMMA
}
