export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
  'tomato',
  'carrot',
  'lemon',
  'leaf',
  'berry',
  'frost',
  'enamel',
  'kraft',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '247 250 243',
    foreground: '28 48 40',
    card: '255 255 255',
    'card-foreground': '28 48 40',
    muted: '236 243 232',
    'muted-foreground': '96 116 104',
    primary: '19 163 143',
    'primary-foreground': '255 255 255',
    secondary: '214 241 233',
    'secondary-foreground': '12 92 80',
    destructive: '222 74 58',
    'destructive-foreground': '255 255 255',
    success: '74 168 72',
    warning: '240 140 34',
    border: '222 232 220',
    input: '204 220 206',
    ring: '19 163 143',
    overlay: '20 36 30',
    tomato: '232 77 61',
    carrot: '245 140 40',
    lemon: '247 204 64',
    leaf: '92 172 72',
    berry: '160 70 150',
    frost: '226 243 248',
    enamel: '252 253 250',
    kraft: '236 222 194',
  },
  dark: {
    background: '14 26 22',
    foreground: '232 242 236',
    card: '22 38 33',
    'card-foreground': '232 242 236',
    muted: '30 50 44',
    'muted-foreground': '150 176 166',
    primary: '56 200 176',
    'primary-foreground': '8 30 26',
    secondary: '24 64 56',
    'secondary-foreground': '190 236 224',
    destructive: '255 120 104',
    'destructive-foreground': '40 10 8',
    success: '120 200 110',
    warning: '250 170 80',
    border: '38 62 54',
    input: '48 76 66',
    ring: '56 200 176',
    overlay: '0 0 0',
    tomato: '248 110 92',
    carrot: '250 160 70',
    lemon: '250 214 90',
    leaf: '130 200 100',
    berry: '200 120 190',
    frost: '30 56 64',
    enamel: '34 50 45',
    kraft: '70 60 44',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
