/**
 * @file Utilitaires du thème Falcon encore utilisés : points de rupture, stockage des réglages du thème, couleurs (pour
 * les graphiques), mise en forme de libellés.
 */

/**
 * @param {*} array Valeur à tester.
 * @returns {boolean} La valeur est un tableau non vide.
 */
export const isIterableArray = (array) => Array.isArray(array) && !!array.length;

/** Points de rupture de la grille (largeurs minimales en pixels, comme le thème). */
export const breakpoints = {
    xs: 0,
    sm: 576,
    md: 768,
    lg: 992,
    xl: 1200,
    xxl: 1540,
};

/**
 * Valeur enregistrée dans le navigateur (réglages du thème), relue en JSON si possible.
 *
 * @param {string} key Clé.
 * @param {*} defaultValue Valeur si la clé est absente (ou vide).
 * @param {Storage} [store=localStorage] Stockage.
 * @returns {*} Valeur enregistrée, ou `defaultValue`.
 */
export const getItemFromStore = (key, defaultValue, store = localStorage) => {
    try {
        return store.getItem(key) === null ? defaultValue : JSON.parse(store.getItem(key));
    } catch {
        return store.getItem(key) || defaultValue;
    }
};

/**
 * Enregistre une valeur dans le navigateur (réglages du thème).
 *
 * @param {string} key Clé.
 * @param {string} payload Valeur (texte).
 * @param {Storage} [store=localStorage] Stockage.
 */
export const setItemToStore = (key, payload, store = localStorage) => store.setItem(key, payload);

/**
 * Composantes rouge, vert, bleu d'une couleur hexadécimale (`#2c7be5` ou forme courte `#03F`).
 *
 * @param {string} hexValue Couleur, avec ou sans `#`.
 * @returns {number[]|null} `[r, g, b]`, ou `null` si la valeur n'est pas une couleur hexadécimale.
 */
const hexToRgb = (hexValue) => {
    let hex;
    hexValue.indexOf('#') === 0 ? (hex = hexValue.substring(1)) : (hex = hexValue);
    // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(
        hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b),
    );
    return result
        ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
        : null;
};

/**
 * Couleur hexadécimale avec transparence, au format CSS `rgba(r,g,b,alpha)` (graphiques).
 *
 * @param {string} [color='#2c7be5'] Couleur hexadécimale.
 * @param {number} [alpha=0.5] Opacité, de 0 à 1.
 * @returns {string}
 *
 * @example
 * // Répartition d'un centre de coûts (oneCentreCardsGraph)
 * color: rgbaColor(getColor(section.color), section.colorOpacity / 100),
 */
export const rgbaColor = (color = colors[0], alpha = 0.5) => `rgba(${hexToRgb(color)},${alpha})`;

/** Palette par défaut du thème (la première sert de couleur par défaut de {@link rgbaColor}). */
const colors = [
    '#2c7be5',
    '#00d97e',
    '#e63757',
    '#39afd1',
    '#fd7e14',
    '#02a8b5',
    '#727cf5',
    '#6b5eae',
    '#ff679b',
    '#f6c343',
];

/**
 * Couleur du thème courant (variable CSS `--falcon-<name>`), pour les graphiques.
 *
 * @param {string} name Nom de la couleur (ex. `'primary'`, `'gray-100'`).
 * @param {HTMLElement} [dom=document.documentElement] Élément où lire la variable.
 * @returns {string} Valeur de la couleur (ex. `'#2c7be5'`).
 */
export const getColor = (name, dom = document.documentElement) => {
    return getComputedStyle(dom).getPropertyValue(`--falcon-${name}`).trim();
};

/**
 * Première lettre en majuscule, tirets remplacés par des espaces (`'mes-lots'` → `'Mes lots'`) : intitulés des
 * groupes du menu latéral.
 *
 * @param {string} str Texte.
 * @returns {string}
 */
export const capitalize = (str) => (str.charAt(0).toUpperCase() + str.slice(1)).replace(/-/g, ' ');

/**
 * Texte en camelCase, sans espaces (`'Mes lots'` → `'mesLots'`) : ancres des titres de {@link FalconComponentCard}.
 *
 * @param {string} str Texte.
 * @returns {string}
 */
export const camelize = (str) => {
    return str.replace(/(?:^\w|[A-Z]|\b\w|\s+)/g, function (match, index) {
        if (+match === 0) return ''; // or if (/\s+/.test(match)) for white spaces
        return index === 0 ? match.toLowerCase() : match.toUpperCase();
    });
};
