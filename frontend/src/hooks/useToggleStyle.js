import { useEffect, useState } from 'react';

/**
 * Feuilles du thème selon le sens d'écriture (`theme.css`/`user.css` ou leur version `.rtl`, chargées depuis
 * `public/css`) et classe `dark` sur `<html>` selon le mode nuit. Utilisé une fois, par `Main.jsx`.
 *
 * @param {boolean} isRTL Écriture de droite à gauche.
 * @param {boolean} isDark Mode nuit.
 * @param {Function} configDispatch Répartiteur de la configuration du thème (action `REFRESH` au changement de mode).
 * @returns {{isLoaded: boolean}} `isLoaded` : la feuille du sens courant est chargée.
 */
const useToggleStylesheet = (isRTL, isDark, configDispatch) => {
    // Sens d'écriture (RTL ou non) pour lequel la feuille du thème est chargée : à chaque changement de sens, la page
    // attend le chargement de la nouvelle feuille (état dérivé, repris de Neptune et suiviMSC)
    const [sensCharge, setSensCharge] = useState(null);

    useEffect(() => {
        Array.from(document.getElementsByClassName('theme-stylesheet')).forEach((link) =>
            link.remove(),
        );
        const link = document.createElement('link');
        link.href = `${import.meta.env.BASE_URL}css/theme${isRTL ? '.rtl' : ''}.css`;
        link.type = 'text/css';
        link.rel = 'stylesheet';
        link.className = 'theme-stylesheet';

        const userLink = document.createElement('link');
        userLink.href = `${import.meta.env.BASE_URL}css/user${isRTL ? '.rtl' : ''}.css`;
        userLink.type = 'text/css';
        userLink.rel = 'stylesheet';
        userLink.className = 'theme-stylesheet';

        link.onload = () => {
            setSensCharge(isRTL);
        };

        document.getElementsByTagName('head')[0].appendChild(link);
        document.getElementsByTagName('head')[0].appendChild(userLink);
        document.getElementsByTagName('html')[0].setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    }, [isRTL]);

    useEffect(() => {
        document.documentElement.classList[isDark ? 'add' : 'remove']('dark');
        configDispatch({
            type: 'REFRESH',
        });
    }, [isDark, configDispatch]);

    return { isLoaded: sensCharge === isRTL };
};

export default useToggleStylesheet;
