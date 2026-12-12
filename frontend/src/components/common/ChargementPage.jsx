import { lazy, Suspense } from 'react';

// Le chargeur habituel (animation Lottie) est lui-même chargé à la demande : la page de connexion, qui ne l'utilise
// pas, n'a pas à télécharger Lottie
const LoaderInfiniteLoop = lazy(() => import('components/loaderInfiniteLoop'));

/**
 * Secours des `<Suspense>` des pages chargées à la demande (routes, mises en page) : le chargeur habituel
 * (`LoaderInfiniteLoop`), affiché dès que son propre fichier est téléchargé (rien avant).
 */
const ChargementPage = () => (
    <Suspense fallback={null}>
        <LoaderInfiniteLoop />
    </Suspense>
);

export default ChargementPage;
