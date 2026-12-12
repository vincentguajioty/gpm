import { Tabs, Tab } from 'react-bootstrap';

import HabilitationService from 'services/habilitationsService';

import OneCentreLivre from './oneCentreLivre';
import OneCentreProprietes from './oneCentreProps';
import OneCentreCommandesAIntegrer from './oneCentreCmdIntegration';
import OneCentreCommandesRefusees from './oneCentreCmdRejet';
import OneCommandePJ from './oneCentrePJ';
import OneCentreExport from './oneCentreExport';
import SoftBadge from 'components/common/SoftBadge';

const OneCentreTabs = ({ idCentreDeCout, centre, recharger }) => {
    // Droits de l'utilisateur connecté sur ce centre, déduits de la liste des gestionnaires (avant : états recopiés
    // dans deux effets)
    const gestionnaireSelected = centre.gestionnaires.filter(
        (personne) => personne.idPersonne == HabilitationService.habilitations.idPersonne,
    );
    const mesDroits = gestionnaireSelected.length == 1 ? gestionnaireSelected[0] : false;
    const tabInReadOnly = !(mesDroits && mesDroits.actif == true);

    return (
        <Tabs
            defaultActiveKey="livre"
            transition={true}
        >
            <Tab
                eventKey="livre"
                title="Livre de comptes"
                className="border-bottom border-x p-3"
            >
                <OneCentreLivre
                    idCentreDeCout={idCentreDeCout}
                    centre={centre}
                    recharger={recharger}
                    tabInReadOnly={tabInReadOnly}
                    mesDroits={mesDroits}
                />
            </Tab>
            <Tab
                eventKey="cmdToDo"
                title={
                    <>
                        Commandes à intégrer
                        {centre.commandesAIntegrer.length > 0 ? (
                            <SoftBadge
                                bg="danger"
                                className="ms-1"
                            >
                                {centre.commandesAIntegrer.length}
                            </SoftBadge>
                        ) : null}
                    </>
                }
                className="border-bottom border-x p-3"
            >
                <OneCentreCommandesAIntegrer
                    idCentreDeCout={idCentreDeCout}
                    commandes={centre.commandesAIntegrer}
                    recharger={recharger}
                    tabInReadOnly={tabInReadOnly}
                />
            </Tab>
            <Tab
                eventKey="cmdRefusees"
                title={
                    <>
                        Commandes refusées
                        {centre.commandesRefusees.length > 0 ? (
                            <SoftBadge
                                bg="danger"
                                className="ms-1"
                            >
                                {centre.commandesRefusees.length}
                            </SoftBadge>
                        ) : null}
                    </>
                }
                className="border-bottom border-x p-3"
            >
                <OneCentreCommandesRefusees
                    idCentreDeCout={idCentreDeCout}
                    commandes={centre.commandesRefusees}
                    recharger={recharger}
                    tabInReadOnly={tabInReadOnly}
                />
            </Tab>
            <Tab
                eventKey="pj"
                title="Pièces jointes"
                className="border-bottom border-x p-3"
            >
                <OneCommandePJ
                    idCentreDeCout={idCentreDeCout}
                    documents={centre.documents}
                    recharger={recharger}
                />
            </Tab>
            <Tab
                eventKey="props"
                title="Propriétés et gestionnaires"
                className="border-bottom border-x p-3"
            >
                <OneCentreProprietes
                    idCentreDeCout={idCentreDeCout}
                    centre={centre}
                    recharger={recharger}
                />
            </Tab>
            <Tab
                eventKey="export"
                title="Export"
                className="border-bottom border-x p-3"
            >
                <OneCentreExport idCentreDeCout={idCentreDeCout} />
            </Tab>
        </Tabs>
    );
};

export default OneCentreTabs;
