import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';

import { Axios } from 'helpers/axios';

import AffectationDetails from './affectations/affectationDetails';

/**
 * Page `/tenuesAffectation` : affectations des tenues (`tenues/getAffectations`, `getAffectationsRow`), avec le
 * catalogue et les personnes connues, gérées dans {@link AffectationDetails}.
 */
const AffectationsTenues = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [affectations, setAffectations] = useState([]);
    const [affectationsRow, setAffectationsRow] = useState([]);

    const [catalogue, setCatalogue] = useState([]);
    const [personnesExternes, setPersonnesExternes] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getData = await Axios.get('/tenues/getAffectations');
            if (!estActif()) {
                return;
            }
            setAffectations(getData.data);
            getData = await Axios.get('/tenues/getAffectationsRow');
            if (!estActif()) {
                return;
            }
            setAffectationsRow(getData.data);

            getData = await Axios.get('/select/getCatalogueMaterielTenues');
            if (!estActif()) {
                return;
            }
            setCatalogue(getData.data);

            getData = await Axios.get('/tenues/getPersonnesSuggested');
            if (!estActif()) {
                return;
            }
            setPersonnesExternes(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { recharger } = useChargement(initPage);

    return (
        <>
            <PageHeader
                preTitle="Gestion des tenues"
                title="Affectation des tenues"
                className="mb-3"
            />

            {readyToDisplay ? (
                <AffectationDetails
                    affectations={affectations}
                    affectationsRow={affectationsRow}
                    catalogue={catalogue}
                    personnesExternes={personnesExternes}
                    recharger={recharger}
                />
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default AffectationsTenues;
