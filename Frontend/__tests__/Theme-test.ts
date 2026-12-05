import { theme } from '../src/theme/theme';

describe('theme', () => {
  it('defines the official BYU–Idaho brand palette', () => {
    expect(theme.colors.brand).toEqual({
      blue: '#006EB6',
      black: '#000000',
      white: '#FFFFFF',
      darkBlue: '#214491',
      lightBlue: '#4F9ACF',
      paleBlue: '#A0D4ED',
      gray: '#949598',
    });
  });

  it('provides semantic tokens for future screens and shared controls', () => {
    expect(theme.colors.navigation.selected).toBe(theme.colors.brand.blue);
    expect(theme.colors.button.primary.background).toBe(theme.colors.brand.blue);
    expect(theme.colors.input.background).toBe(theme.colors.surface.default);
    expect(theme.colors.text.primary).toBe(theme.colors.brand.black);
    expect(theme.colors.status.errorBackground).toBeDefined();
  });

  it('provides shared layout tokens for screen and card spacing', () => {
    expect(theme.layout.screenPadding).toBeGreaterThan(0);
    expect(theme.layout.cardRadius).toBeGreaterThan(0);
    expect(theme.layout.controlHeight).toBeGreaterThanOrEqual(44);
  });
});
