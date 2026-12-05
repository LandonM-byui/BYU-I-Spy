const brand = {
  blue: '#006EB6',
  black: '#000000',
  white: '#FFFFFF',
  darkBlue: '#214491',
  lightBlue: '#4F9ACF',
  paleBlue: '#A0D4ED',
  gray: '#949598',
} as const;

export const theme = {
  layout: {
    screenPadding: 20,
    cardRadius: 16,
    controlHeight: 48,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    spacing: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
    },
  },
  colors: {
    brand,
    text: {
      primary: brand.black,
      secondary: '#444444',
      inverse: brand.white,
      link: brand.blue,
    },
    background: {
      canvas: '#F7F9FA',
      subtle: '#EFF6FA',
    },
    surface: {
      default: brand.white,
      muted: '#EFF6FA',
    },
    border: {
      default: brand.gray,
      divider: '#D7D8DA',
      focus: brand.blue,
    },
    button: {
      primary: { background: brand.blue, text: brand.white },
      secondary: { background: brand.darkBlue, text: brand.white },
    },
    navigation: {
      background: brand.white,
      divider: brand.paleBlue,
      selected: brand.blue,
      unselected: '#4A4A4A',
    },
    input: {
      background: brand.white,
      text: brand.black,
      placeholder: '#5D5E60',
      border: brand.gray,
      focusBorder: brand.blue,
    },
    status: {
      success: '#1F7A4D',
      warning: '#8A5A00',
      error: '#B42318',
      errorBackground: '#FDECEC',
    },
  },
} as const;
