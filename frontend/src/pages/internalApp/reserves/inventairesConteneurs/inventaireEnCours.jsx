import { useEffect, useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Alert } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import dayjs from 'helpers/dates';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';
import socketIO from 'socket.io-client';

import InventaireParcoursManuel from './parcoursManuel';
import { Link } from 'react-router';

/**
 * Page `/inventaireReserveEnCours/:idReserveInventaire` : inventaire d'un conteneur de réserve, partagé en temps
 * réel (socket) entre les participants ({@link InventaireParcoursManuel}). Sans `reserve_modification` : consultation
 * seule. Messages pour une connexion perdue et un inventaire clos.
 */
const ReserveInventaireEnCours = () => {
    let { idReserveInventaire } = useParams();
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [isClosed, setIsClosed] = useState(false);
    const [displaySocketError, setDisplaySocketError] = useState(false);
    const [idConteneur, setIdConteneur] = useState();

    const [detailsInventaire, setDetailsInventaire] = useState([]);
    const [inventaireElements, setInventaireElements] = useState([]);
    const [catalogueCodesBarres, setCatalogueCodesBarres] = useState([]);

    const [socket, setSocket] = useState(undefined);

    const initPageFirstCharge = useCallback(
        async (estActif = () => true) => {
            try {
                const getInventaireDetails = await Axios.post(
                    '/reserves/getOneInventaireForDisplay',
                    {
                        idReserveInventaire: idReserveInventaire,
                    },
                );
                if (!estActif()) {
                    return;
                }
                setDetailsInventaire(getInventaireDetails.data.inventaire);
                setIsClosed(!getInventaireDetails.data.inventaire.inventaireEnCours);
                setIdConteneur(getInventaireDetails.data.inventaire.idConteneur);

                const getInventaireElements = await Axios.post(
                    '/reserves/getAllElementsInventaireEnCours',
                    {
                        idReserveInventaire: idReserveInventaire,
                    },
                );
                if (!estActif()) {
                    return;
                }
                setInventaireElements(getInventaireElements.data);

                const getCatalogueCodeBarres = await Axios.get('/select/getCodesBarreCatalogue');
                if (!estActif()) {
                    return;
                }
                setCatalogueCodesBarres(getCatalogueCodeBarres.data);

                setReadyToDisplay(true);

                const tempSocket = socketIO.connect(window.__ENV__.APP_BACKEND_URL, {
                    withCredentials: true,
                    extraHeaders: {
                        token: HabilitationService.token,
                    },
                });
                await tempSocket.emit('reserve_inventaire_join', 'reserve-' + idReserveInventaire);
                if (!estActif()) {
                    return;
                }
                setSocket(tempSocket);
            } catch (error) {
                console.log(error);
            }
        },
        [idReserveInventaire],
    );
    useChargement(initPageFirstCharge);

    useEffect(() => {
        if (socket) {
            socket.removeAllListeners();

            socket.on('reserve_inventaire_updateYourElement', (data) => {
                let tempArray = [];
                for (const elem of inventaireElements) {
                    if (elem.idReserveElement == data.idReserveElement) {
                        tempArray.push(data);
                    } else {
                        tempArray.push(elem);
                    }
                }
                setInventaireElements(tempArray);
            });

            socket.on('reserve_inventaire_reloadPage', () => {
                location.reload();
            });

            socket.on('reserve_inventaire_validate', () => {
                setIsClosed(true);
            });

            socket.on('connect_error', (error) => {
                console.log(error);
                setDisplaySocketError(!socket.connected);
            });
        }
    }, [socket, inventaireElements]);

    const manageDemandePopullationPrecedente = async () => {
        try {
            await socket.emit('reserve_inventaire_demandePopullationPrecedente', {
                idReserveInventaire: idReserveInventaire,
            });
        } catch (error) {
            console.log(error);
        }
    };

    const validerInventaire = async (commentaire) => {
        try {
            await socket.emit('reserve_inventaire_validate', {
                idReserveInventaire: idReserveInventaire,
                commentaire: commentaire || null,
            });
            setIsClosed(true);
        } catch (e) {
            console.log(e);
        }
    };

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Réserves"
                    title={'Inventaire en cours sur ' + detailsInventaire.libelleConteneur}
                    description={
                        dayjs(detailsInventaire.dateInventaire).format('DD/MM/YYYY') +
                        ' par ' +
                        detailsInventaire.prenomPersonne +
                        ' ' +
                        detailsInventaire.nomPersonne
                    }
                    className="mb-3"
                />

                {displaySocketError ? (
                    <Alert variant="danger">La connexion au serveur est perdue.</Alert>
                ) : null}

                {!HabilitationService.habilitations['reserve_modification'] ? (
                    <Alert variant="warning">
                        De part vos habilitations, vous ne pouvez pas participer à l'inventaire,
                        mais pouvez le consulter.
                    </Alert>
                ) : null}

                {isClosed ? (
                    <Alert variant="success">
                        Inventaire clos. Vous pouvez revenir au conteneur{' '}
                        <Link to={'/reservesConteneurs/' + detailsInventaire.idConteneur}>
                            {detailsInventaire.libelleConteneur}
                        </Link>
                    </Alert>
                ) : (
                    <InventaireParcoursManuel
                        idConteneur={idConteneur}
                        socket={socket}
                        idReserveInventaire={idReserveInventaire}
                        inventaireElements={inventaireElements}
                        catalogueCodesBarres={catalogueCodesBarres}
                        manageDemandePopullationPrecedente={manageDemandePopullationPrecedente}
                        validerInventaire={validerInventaire}
                    />
                )}
            </>
        );
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default ReserveInventaireEnCours;
