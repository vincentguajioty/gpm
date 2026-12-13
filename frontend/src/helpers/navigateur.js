/**
 * @file Détection du système et du navigateur, pour les classes posées sur `<html>` (windows, chrome, firefox,
 * safari) qu'utilise le thème. Mêmes règles que la bibliothèque is_js (0.9), qu'elles remplacent.
 */
const versionAppli = () => (navigator.appVersion || '').toLowerCase();
const agent = () => (navigator.userAgent || '').toLowerCase();
const editeur = () => (navigator.vendor || '').toLowerCase();

/** @returns {boolean} Le système est Windows. */
export const estWindows = () => /win/.test(versionAppli());

/** @returns {boolean} Le navigateur est Chrome (bureau ou iOS). */
export const estChrome = () =>
    /google inc/.test(editeur()) && /(?:chrome|crios)\/(\d+)/.test(agent());

/** @returns {boolean} Le navigateur est Firefox (bureau ou iOS). */
export const estFirefox = () => /(?:firefox|fxios)\/(\d+)/.test(agent());

/** @returns {boolean} Le navigateur est Safari. */
export const estSafari = () => /version\/(\d+).+?safari/.test(agent());
