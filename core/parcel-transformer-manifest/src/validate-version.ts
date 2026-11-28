const MIN_VERSION = 0
const MAX_VERSION = 65535

const isInvalidVersion = (parts: string[]) =>
  parts.some((part) => {
    if (!/^\d+$/.test(part)) {
      return true
    }
    const num = Number(part)
    return num < MIN_VERSION || num > MAX_VERSION
  })

const validateVersion = (ver: string, maxSize = 3, name = "Browser") => {
  const parts = ver.split(".")
  if (isInvalidVersion(parts)) {
    return `${name} versions must be dot-separated integers between ${MIN_VERSION} and ${MAX_VERSION}`
  }

  if (parts.length > maxSize) {
    return `${name} versions to have at most ${maxSize} dots`
  }

  return undefined
}

export const validateSemanticVersion = (ver: string) =>
  validateVersion(ver, 3, "Semantic")

export const validateBrowserVersion = (ver: string) =>
  validateVersion(ver, 4, "Browser")

// Firefox loads any version string (with a warning), so only the segment count is checked
export const validateGeckoVersion = (ver: string) =>
  ver.split(".").length > 3
    ? "Semantic versions to have at most 3 dots"
    : undefined
