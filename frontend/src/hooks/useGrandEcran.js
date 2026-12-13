import { useEffect, useState } from 'react';
import { breakpoints } from 'helpers/utils';

/**
 * Grand écran : largeur de la fenêtre (barre de défilement comprise) au moins égale au point de rupture `lg` de
 * Bootstrap ({@link breakpoints}).
 */
const REQUETE = `(min-width: ${breakpoints.lg}px)`;

/**
 * Vrai sur grand écran (`lg` et plus), suivi en direct lors du redimensionnement de la fenêtre.
 *
 * @returns {boolean}
 *
 * @example
 * const grandEcran = useGrandEcran();
 */
const useGrandEcran = () => {
    const [grandEcran, setGrandEcran] = useState(() => window.matchMedia(REQUETE).matches);

    useEffect(() => {
        const media = window.matchMedia(REQUETE);
        const mettreAJour = () => setGrandEcran(media.matches);
        media.addEventListener('change', mettreAJour);
        mettreAJour();
        return () => media.removeEventListener('change', mettreAJour);
    }, []);

    return grandEcran;
};

export default useGrandEcran;
