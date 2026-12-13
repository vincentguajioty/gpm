import { Lottie } from 'lottie-react';
import infiniteLoop from 'assets/img/animated-icons/infinite-loop.json';

/**
 * Animation de chargement (Lottie, 130 px, centrée), affichée pendant le chargement des données d'une page ou d'un
 * bloc.
 *
 * @example
 * // Liste des fournisseurs
 * {readyToDisplay ? <GPMtable columns={colonnes} data={fournisseurs} … /> : <LoaderInfiniteLoop />}
 */
const LoaderInfiniteLoop = () => {
    return (
        <center>
            <Lottie
                src={infiniteLoop}
                autoplay
                loop={true}
                style={{ height: '130px', width: '130px' }}
            />
        </center>
    );
};

export default LoaderInfiniteLoop;
