/**
 * @file Constantes de l'application : version (`VITE_VERSION`, fixée à la construction), points de rupture des menus
 * et réglages par défaut du thème (`settings`, valeurs initiales de {@link AppContext}).
 */

export const version = import.meta.env.VITE_VERSION;
export const navbarBreakPoint = 'xl'; // Vertical navbar breakpoint
export const topNavbarBreakpoint = 'lg';
export const settings = {
    isFluid: true,
    isRTL: false,
    isDark: false,
    navbarPosition: 'vertical',
    showBurgerMenu: false, // controls showing vertical nav on mobile
    currency: '€',
    isNavbarVerticalCollapsed: false, // toggle vertical navbar collapse
    navbarStyle: 'transparent',
};
