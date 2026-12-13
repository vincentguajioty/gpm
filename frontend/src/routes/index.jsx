import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import AuthSimpleLayout from '../layouts/AuthSimpleLayout';
import PublicLayout from '../layouts/PublicLayout';
import MainLayout from '../layouts/MainLayout';
import ErrorLayout from '../layouts/ErrorLayout';
import ProtectedRoutes from '../components/connexion/protectedRoutes';
import LimiteErreurPage from 'components/common/LimiteErreurPage';
import ChargementPage from 'components/common/ChargementPage';
import Login from 'pages/home/login';
import Logout from 'pages/home/logout';
import LoginCGU from 'pages/home/loginCGU';

// Pages chargées à la demande (lazy) : leur code, et les bibliothèques qu'elles seules utilisent, forment des fichiers
// séparés, téléchargés à la première visite. Chargeur et écran d'erreur : MainLayout et PublicLayout pour leurs pages
// (menu conservé), FalconRoutes pour les autres (erreurs, mot de passe oublié). Restent dans le fichier principal
// les pages de connexion, de déconnexion et des CGU.
const Landing = lazy(() => import('pages/publicAccess/landing'));
const LoginPwdForgotten = lazy(() => import('pages/home/loginPwdForgotten'));
const Error404 = lazy(() => import('pages/errors/Error404'));
const Error500 = lazy(() => import('pages/errors/Error500'));

const DeclarationIncident = lazy(
    () => import('pages/publicAccess/declarationIncidents/declarationIncident'),
);
const TracerConso = lazy(() => import('pages/publicAccess/tracerConso/tracerConso'));
const GererConsommation = lazy(() => import('pages/publicAccess/tracerConso/gererConsommation'));
const GestionTenues = lazy(() => import('pages/publicAccess/tenues/gestionTenues'));

const Home = lazy(() => import('pages/internalApp/home/home'));

const Lots = lazy(() => import('pages/internalApp/lots/lots'));
const LotDetails = lazy(() => import('pages/internalApp/lots/lotsOpe/lotDetails'));
const Sacs = lazy(() => import('pages/internalApp/lots/sacs'));
const Materiels = lazy(() => import('pages/internalApp/lots/materiels'));
const AlertesBenevolesLots = lazy(() => import('pages/internalApp/lots/alertesBenevolesLots'));
const RapportsConso = lazy(() => import('pages/internalApp/lots/rapportsConso'));
const LotInventaireEnCours = lazy(
    () => import('pages/internalApp/lots/inventairesLots/inventaireEnCours'),
);

const Reserves = lazy(() => import('pages/internalApp/reserves/reserves'));
const ConteneurDetails = lazy(
    () => import('pages/internalApp/reserves/conteneurs/conteneurDetails'),
);
const MaterielsReserve = lazy(() => import('pages/internalApp/reserves/materielsReserve'));
const ReserveInventaireEnCours = lazy(
    () => import('pages/internalApp/reserves/inventairesConteneurs/inventaireEnCours'),
);

const Commandes = lazy(() => import('pages/internalApp/commandes/commandes'));
const OneCommande = lazy(() => import('pages/internalApp/commandes/oneCommande/oneCommande'));
const CentresDeCouts = lazy(() => import('pages/internalApp/centresDeCouts/centresDeCouts'));
const OneCentre = lazy(() => import('pages/internalApp/centresDeCouts/oneCentre/oneCentre'));
const Fournisseurs = lazy(() => import('pages/internalApp/fournisseurs/fournisseurs'));
const FournisseurDetails = lazy(() => import('pages/internalApp/fournisseurs/fournisseurDetails'));

const Frequences = lazy(() => import('pages/internalApp/transmissions/frequences'));
const Plans = lazy(() => import('pages/internalApp/transmissions/plans'));
const Equipements = lazy(() => import('pages/internalApp/transmissions/equipements'));
const EquipementVhfDetails = lazy(
    () => import('pages/internalApp/transmissions/equipementDetails'),
);
const TransmissionsStock = lazy(() => import('pages/internalApp/transmissions/transmissionsStock'));
const AlertesBenevolesVhf = lazy(
    () => import('pages/internalApp/transmissions/alertesBenevolesVehicules'),
);

const Vehicules = lazy(() => import('pages/internalApp/vehicules/vehicules'));
const VehiculeDetails = lazy(() => import('pages/internalApp/vehicules/vehiculeDetails'));
const SuiviDesinfections = lazy(() => import('pages/internalApp/vehicules/suiviDesinfections'));
const SuiviMaintenances = lazy(() => import('pages/internalApp/vehicules/suiviMaintenances'));
const AlertesBenevolesVehicules = lazy(
    () => import('pages/internalApp/vehicules/alertesBenevolesVehicules'),
);
const VehiculesStock = lazy(() => import('pages/internalApp/vehicules/vehiculesStock'));

const Tenues = lazy(() => import('pages/internalApp/tenues/tenues'));
const AffectationsSuivi = lazy(() => import('pages/internalApp/tenues/tenuesSuivi'));
const AffectationsTenues = lazy(() => import('pages/internalApp/tenues/affectations'));
const Cautions = lazy(() => import('pages/internalApp/tenues/cautions'));

const ReferentielsSettings = lazy(
    () => import('pages/internalApp/settings/referentiels/referentiels'),
);
const ReferentielDetails = lazy(
    () => import('pages/internalApp/settings/referentiels/referentielDetails'),
);
const LotsReservesSettings = lazy(
    () => import('pages/internalApp/settings/lotsReserves/lotsReserves'),
);
const LieuxSettings = lazy(() => import('pages/internalApp/settings/lieux/lieux'));
const VehiculesSettings = lazy(() => import('pages/internalApp/settings/vehicules/vehicules'));
const TransmissionsSettings = lazy(
    () => import('pages/internalApp/settings/transmissions/transmissions'),
);

const Utilisateurs = lazy(() => import('pages/internalApp/settings/utilisateurs/utilisateurs'));
const UtilisateurDetails = lazy(
    () => import('pages/internalApp/settings/utilisateurs/utilisateurDetails'),
);
const Profils = lazy(() => import('pages/internalApp/settings/profils/profils'));
const Moncompte = lazy(() => import('pages/internalApp/settings/utilisateurs/monCompte'));
const MessagesGeneraux = lazy(
    () => import('pages/internalApp/settings/messagesGeneraux/messagesGeneraux'),
);
const EnvoiMailEquipe = lazy(
    () => import('pages/internalApp/settings/envoiMailEquipe/envoiMailEquipe'),
);
const ToDoList = lazy(() => import('pages/internalApp/settings/todolist/todolist'));

const ConfigGenerale = lazy(
    () => import('pages/internalApp/settings/configGenerale/configGenerale'),
);
const ActionsMassives = lazy(
    () => import('pages/internalApp/settings/actionsMassives/actionsMassives'),
);
const APropos = lazy(() => import('pages/internalApp/settings/aPropos/aPropos'));

/**
 * Déclaration des pages et de leurs adresses (react-router) :
 * - espace public (`PublicLayout`) : `/`, `/incidentPublic`, `/consoPublic`, `/consoPublic/:idConsommation`,
 *   `/tenuesPublic` ;
 * - connexion et déconnexion (`AuthSimpleLayout`) : `/login`, `/logout` ; mot de passe oublié : `/mdpOublie`,
 *   `/mdpOublie/:token` ;
 * - réservées aux utilisateurs connectés ({@link ProtectedRoutes}) : `/cguAtLogin`, puis les pages de l'application
 *   (`MainLayout`), dont l'accès est ensuite réglé par les habilitations (menus, boutons, contrôles du backend) ;
 * - erreurs (`ErrorLayout`) : `errors/404`, `errors/500` ; toute autre adresse mène à `errors/404`.
 * Les entrées des menus sont déclarées à part, dans `routes/siteMaps.js` et `routes/publicSiteMaps.js`.
 */
const FalconRoutes = () => {
    const { pathname } = useLocation();
    return (
        <LimiteErreurPage chemin={pathname}>
            <Suspense fallback={<ChargementPage />}>
                <Routes>
                    <Route element={<AuthSimpleLayout />}>
                        <Route
                            path="/logout"
                            element={<Logout />}
                        />
                    </Route>

                    <Route element={<PublicLayout />}>
                        <Route
                            path="/"
                            element={<Landing />}
                        />
                        <Route
                            path="/incidentPublic"
                            element={<DeclarationIncident />}
                        />
                        <Route
                            path="/consoPublic"
                            element={<TracerConso />}
                        />
                        <Route
                            path="/consoPublic/:idConsommation"
                            element={<GererConsommation />}
                        />
                        <Route
                            path="/tenuesPublic"
                            element={<GestionTenues />}
                        />
                    </Route>

                    <Route element={<AuthSimpleLayout />}>
                        <Route
                            path="/login"
                            element={<Login />}
                        />
                    </Route>

                    <Route
                        path="/mdpOublie"
                        element={<LoginPwdForgotten />}
                    />
                    <Route
                        path="/mdpOublie/:token"
                        element={<LoginPwdForgotten />}
                    />

                    <Route element={<ProtectedRoutes />}>
                        <Route
                            path="/cguAtLogin"
                            element={<LoginCGU />}
                        />

                        <Route element={<MainLayout />}>
                            <Route
                                path="/home"
                                element={<Home />}
                            />

                            <Route
                                path="/lots"
                                element={<Lots />}
                            />
                            <Route
                                path="/lots/:idLot"
                                element={<LotDetails />}
                            />
                            <Route
                                path="/sacs"
                                element={<Sacs />}
                            />
                            <Route
                                path="/lotsMateriel"
                                element={<Materiels />}
                            />
                            <Route
                                path="/lotsAlertesBenevoles"
                                element={<AlertesBenevolesLots />}
                            />
                            <Route
                                path="/rapportsConso"
                                element={<RapportsConso />}
                            />
                            <Route
                                path="/inventaireLotEnCours/:idInventaire"
                                element={<LotInventaireEnCours />}
                            />

                            <Route
                                path="/reservesConteneurs"
                                element={<Reserves />}
                            />
                            <Route
                                path="/reservesConteneurs/:idConteneur"
                                element={<ConteneurDetails />}
                            />
                            <Route
                                path="/reservesMateriels"
                                element={<MaterielsReserve />}
                            />
                            <Route
                                path="/inventaireReserveEnCours/:idReserveInventaire"
                                element={<ReserveInventaireEnCours />}
                            />

                            <Route
                                path="/commandes"
                                element={<Commandes />}
                            />
                            <Route
                                path="/commandes/:idCommande"
                                element={<OneCommande />}
                            />
                            <Route
                                path="/couts"
                                element={<CentresDeCouts />}
                            />
                            <Route
                                path="/couts/:idCentreDeCout"
                                element={<OneCentre />}
                            />
                            <Route
                                path="/fournisseurs"
                                element={<Fournisseurs />}
                            />
                            <Route
                                path="/fournisseurs/:idFournisseur"
                                element={<FournisseurDetails />}
                            />

                            <Route
                                path="/vhfFrequences"
                                element={<Frequences />}
                            />
                            <Route
                                path="/vhfPlans"
                                element={<Plans />}
                            />
                            <Route
                                path="/vhfEquipements"
                                element={<Equipements />}
                            />
                            <Route
                                path="/vhfEquipements/:idVhfEquipement"
                                element={<EquipementVhfDetails />}
                            />
                            <Route
                                path="/vhfStock"
                                element={<TransmissionsStock />}
                            />
                            <Route
                                path="/vhfAlertesBenevoles"
                                element={<AlertesBenevolesVhf />}
                            />

                            <Route
                                path="/vehicules"
                                element={<Vehicules />}
                            />
                            <Route
                                path="/vehicules/:idVehicule"
                                element={<VehiculeDetails />}
                            />
                            <Route
                                path="/vehiculesDesinfections"
                                element={<SuiviDesinfections />}
                            />
                            <Route
                                path="/vehiculesMaintenances"
                                element={<SuiviMaintenances />}
                            />
                            <Route
                                path="/vehiculesAlertesBenevoles"
                                element={<AlertesBenevolesVehicules />}
                            />
                            <Route
                                path="/vehiculesStock"
                                element={<VehiculesStock />}
                            />

                            <Route
                                path="/tenuesCatalogue"
                                element={<Tenues />}
                            />
                            <Route
                                path="/tenuesSuivi"
                                element={<AffectationsSuivi />}
                            />
                            <Route
                                path="/tenuesAffectation"
                                element={<AffectationsTenues />}
                            />
                            <Route
                                path="/tenuesCautions"
                                element={<Cautions />}
                            />

                            <Route
                                path="/settingsReferentiels"
                                element={<ReferentielsSettings />}
                            />
                            <Route
                                path="/settingsReferentiels/:idTypeLot"
                                element={<ReferentielDetails />}
                            />
                            <Route
                                path="/settingsLotsReserves"
                                element={<LotsReservesSettings />}
                            />
                            <Route
                                path="/settingsLieux"
                                element={<LieuxSettings />}
                            />
                            <Route
                                path="/settingsVehicules"
                                element={<VehiculesSettings />}
                            />
                            <Route
                                path="/settingsTransmissions"
                                element={<TransmissionsSettings />}
                            />

                            <Route
                                path="/teamUtilisateurs"
                                element={<Utilisateurs />}
                            />
                            <Route
                                path="/teamUtilisateurs/:idPersonne"
                                element={<UtilisateurDetails />}
                            />
                            <Route
                                path="/teamProfils"
                                element={<Profils />}
                            />
                            <Route
                                path="/monCompte"
                                element={<Moncompte />}
                            />
                            <Route
                                path="/teamMessages"
                                element={<MessagesGeneraux />}
                            />
                            <Route
                                path="/teamMail"
                                element={<EnvoiMailEquipe />}
                            />
                            <Route
                                path="/teamToDoList"
                                element={<ToDoList />}
                            />

                            <Route
                                path="/settingsGeneraux"
                                element={<ConfigGenerale />}
                            />
                            <Route
                                path="/settingsActionsMassives"
                                element={<ActionsMassives />}
                            />
                            <Route
                                path="/settingsFAQ"
                                element={<APropos />}
                            />
                        </Route>
                    </Route>

                    <Route element={<ErrorLayout />}>
                        <Route
                            path="errors/404"
                            element={<Error404 />}
                        />
                        <Route
                            path="errors/500"
                            element={<Error500 />}
                        />
                    </Route>

                    {/* <Navigate to="/errors/404" /> */}
                    <Route
                        path="*"
                        element={
                            <Navigate
                                to="/errors/404"
                                replace
                            />
                        }
                    />
                </Routes>
            </Suspense>
        </LimiteErreurPage>
    );
};

export default FalconRoutes;
