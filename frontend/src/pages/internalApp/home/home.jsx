import SoftBadge from 'components/common/SoftBadge';
import { Axios } from 'helpers/axios';
import useChargement from 'hooks/useChargement';
import { useCallback, useState } from 'react';
import { Row, Col, Alert } from 'react-bootstrap';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';

import HabilitationService from 'services/habilitationsService';

import CalendrierGeneral from './calendrierGeneral';
import LotsTable from '../lots/lotsOpe/lotsTable';
import VehiculesTable from '../vehicules/vehiculesTable';
import AlertesBenevolesLotsTable from '../lots/alertesBenevolesTable';
import AlertesBenevolesVehiculesTable from '../vehicules/alertesBenevolesTable';
import AlertesBenevolesVhfTable from '../transmissions/alertesBenevolesTable';
import ToDoListTable from '../settings/todolist/todolistTable';
import CommandesTableHomePage from '../commandes/commandesTableHomePage';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import CheckList from './checkList';
import { nl2br } from 'helpers/nl2br';

/**
 * Page `/home` : messages généraux, puis les blocs choisis pour l'utilisateur (`getIndividualHomePageDetails`,
 * selon ses habilitations) : lots et véhicules dont il a la charge, alertes des bénévoles (lots, véhicules,
 * transmissions), commandes à valider, sa ToDoList, calendrier général ({@link CalendrierGeneral}) et état du parc
 * ({@link CheckList}). Au premier affichage après la connexion, la page est rechargée une fois (drapeau
 * `homeNeedRefresh`) pour construire le menu avec les droits de l'utilisateur.
 */
const Home = () => {
    const [pageReadyToDisplay, setPageReadyToDisplay] = useState(false);
    const [modulesToDisplay, setModulesToDisplay] = useState([]);

    const [messagesGeneraux, setMessagesGeneraux] = useState([]);

    const [versionTaches, setVersionTaches] = useState(0);
    const rechargerTaches = useCallback(() => setVersionTaches((v) => v + 1), []);
    // Rechargement complet demandé (droits modifiés…) : la barre de navigation est reconstruite
    const initPage = useCallback(async (estActif = () => true) => {
        if (sessionStorage.getItem('homeNeedRefresh') != 0) {
            sessionStorage.setItem('homeNeedRefresh', 0);
            location.reload();
            return;
        }
        try {
            let getMessages = await Axios.get('/messagesGeneraux/getAllMessages');
            if (!estActif()) return;
            setMessagesGeneraux(getMessages.data);

            let getModules = await Axios.get('/getIndividualHomePageDetails');
            if (!estActif()) return;
            setModulesToDisplay(getModules.data);

            setPageReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);
    useChargement(initPage);

    return (
        <>
            <h2 className="mb-3">Bienvenue {HabilitationService.habilitations.prenomPersonne} !</h2>

            {pageReadyToDisplay ? (
                <Row>
                    <Col md={12}>
                        {messagesGeneraux.map((message) => {
                            return (
                                <Alert
                                    key={message.idMessage}
                                    variant={message.couleurMessageType}
                                >
                                    {nl2br(message.corpsMessage)} (par: {message.prenomPersonne}{' '}
                                    {message.nomPersonne})
                                    {message.isPublic ? (
                                        <SoftBadge
                                            className="ms-1"
                                            bg="primary"
                                        >
                                            Visibilité publique
                                        </SoftBadge>
                                    ) : null}
                                </Alert>
                            );
                        })}
                    </Col>
                    <Col md={8}>
                        {modulesToDisplay.lotsEnCharge ? (
                            <LotsTable
                                filterUserAffected={true}
                                alternativeTitle="Lots dont j'ai la charge"
                                displayLibelleLotsEtat={false}
                                displayIdentifiant={false}
                                displayNbAlertesEnCours={false}
                                displayActions={false}
                            />
                        ) : null}

                        {modulesToDisplay.vehiculesEnCharge ? (
                            <VehiculesTable
                                filterUserAffected={true}
                                alternativeTitle="Véhicules dont j'ai la charge"
                                displayLibelleType={false}
                                displayIdentifiant={false}
                                displayImmatriculation={false}
                                displayMarqueModele={false}
                                displayNbAlertesEnCours={false}
                                displayActions={false}
                            />
                        ) : null}

                        {modulesToDisplay.alertesLots ? (
                            <FalconComponentCard
                                noGuttersBottom
                                className="mb-3"
                            >
                                <FalconComponentCard.Body
                                    scope={{ ActionButton }}
                                    noLight
                                >
                                    <AlertesBenevolesLotsTable
                                        filterForHomePage={true}
                                        boxTitle="Alertes bénévoles sur les lots (nouvelles ou qui me sont affectées)"
                                        displayNomDeclarant={false}
                                        displayDateCreationAlerte={false}
                                    />
                                </FalconComponentCard.Body>
                            </FalconComponentCard>
                        ) : null}

                        {modulesToDisplay.alertesVehicules ? (
                            <FalconComponentCard
                                noGuttersBottom
                                className="mb-3"
                            >
                                <FalconComponentCard.Body
                                    scope={{ ActionButton }}
                                    noLight
                                >
                                    <AlertesBenevolesVehiculesTable
                                        filterForHomePage={true}
                                        boxTitle="Alertes bénévoles sur les véhicules (nouvelles ou qui me sont affectées)"
                                        displayNomDeclarant={false}
                                        displayDateCreationAlerte={false}
                                    />
                                </FalconComponentCard.Body>
                            </FalconComponentCard>
                        ) : null}

                        {modulesToDisplay.alertesVHF ? (
                            <FalconComponentCard
                                noGuttersBottom
                                className="mb-3"
                            >
                                <FalconComponentCard.Body
                                    scope={{ ActionButton }}
                                    noLight
                                >
                                    <AlertesBenevolesVhfTable
                                        filterForHomePage={true}
                                        boxTitle="Alertes bénévoles sur les transmissions (nouvelles ou qui me sont affectées)"
                                        displayNomDeclarant={false}
                                        displayDateCreationAlerte={false}
                                    />
                                </FalconComponentCard.Body>
                            </FalconComponentCard>
                        ) : null}

                        {modulesToDisplay.calendrier ? (
                            <CalendrierGeneral
                                peremptionsLots={true}
                                peremptionsReserves={true}
                                inventairesPassesLots={true}
                                inventairesPassesReserves={true}
                                inventairesFutursLots={true}
                                inventairesFutursReserves={true}
                                commandesLivraisons={true}
                                vehiculesMntPonctuelles={true}
                                vehiculesMntRegPassees={true}
                                vehiculesMntRegFutures={true}
                                vehiculesDesinfectionsPassees={true}
                                vehiculesDesinfectionsFutures={true}
                                tenuesAffectations={true}
                                tenuesRetours={true}
                                cautionsEmissions={true}
                                cautionsExpirations={true}
                                toDoListOwn={true}
                                toDoListAll={true}
                            />
                        ) : null}
                    </Col>

                    <Col md={4}>
                        {modulesToDisplay.checkListParc ? <CheckList /> : null}

                        {modulesToDisplay.commandesAValider ? <CommandesTableHomePage /> : null}

                        {modulesToDisplay.maToDo ? (
                            <ToDoListTable
                                titreBox="Ma ToDoList"
                                displayFullDescription={false}
                                displayAllActions={false}
                                filtre="individual"
                                idPersonne={HabilitationService.habilitations.idPersonne}
                                versionTaches={versionTaches}
                                rechargerTaches={rechargerTaches}
                            />
                        ) : null}
                    </Col>
                </Row>
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default Home;
