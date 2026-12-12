import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';
import ProfilDroits from './ProfilDroits';

const ProfilRecapDroitsUtilisateur = ({ idPersonne }) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [displayForbiddenMessage, setDisplayForbiddenMessage] = useState(false);

    const [profil, setProfil] = useState([]);

    const initComponent = useCallback(
        async (estActif = () => true) => {
            try {
                if (
                    HabilitationService.habilitations['idPersonne'] != idPersonne &&
                    !HabilitationService.habilitations['annuaire_lecture']
                ) {
                    setDisplayForbiddenMessage(true);
                } else {
                    const getProfil = await Axios.post('/settingsUtilisateurs/getOneUser', {
                        idPersonne: idPersonne,
                    });
                    setProfil(getProfil.data[0]);
                    setReadyToDisplay(true);
                }
                if (!estActif()) {
                    return;
                }
            } catch (error) {
                console.log(error);
            }
        },
        [idPersonne],
    );

    useChargement(initComponent);

    if (displayForbiddenMessage) {
        return "Vous n'êtes pas habilité à consulter le profil d'une autre personne";
    } else {
        if (readyToDisplay) {
            return (
                <ProfilDroits
                    modeEdition={false}
                    valeurs={profil}
                />
            );
        } else {
            return <LoaderInfiniteLoop />;
        }
    }
};

export default ProfilRecapDroitsUtilisateur;
