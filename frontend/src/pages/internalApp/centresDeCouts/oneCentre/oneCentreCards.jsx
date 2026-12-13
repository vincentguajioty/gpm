import { useMemo } from 'react';
import { Card } from 'react-bootstrap';

import OneCentreCardsGraph from './oneCentreCardsGraph';
import OneCentreCardsDetails from './oneCentreCardsDetails';

/**
 * Synthèse du budget d'un centre : répartition calculée à partir des opérations et des commandes (entrées,
 * commandes intégrées, opérations hors commandes, commandes validées non intégrées, commandes non validées, reste
 * libre), en graphique ({@link OneCentreCardsGraph}) et en détail ({@link OneCentreCardsDetails}).
 *
 * @param {object} props
 * @param {object} props.centre Centre chargé (`centreDetails`, `operations`, `commandesValideesNonIntegrees`,
 *        `commandesNonValidees`…).
 */
const OneCentreCards = ({ centre }) => {
    // Répartition du budget, calculée à partir du centre (avant : état recopié dans un effet, avec un chargeur)
    const { data, budgetTotalPositif } = useMemo(() => {
        let budgetPositifEntrant = 0;
        let commandesIntegrees = 0;
        let operationsHorsCommandes = 0;
        for (const operation of centre.operations) {
            budgetPositifEntrant += operation.montantEntrant;

            if (operation.idCommande != null) {
                commandesIntegrees = commandesIntegrees + operation.montantSortant;
            } else {
                operationsHorsCommandes = operationsHorsCommandes + operation.montantSortant;
            }
        }

        let commandesValideesNonIntegrees = 0;
        for (const cmd of centre.commandesValideesNonIntegrees) {
            commandesValideesNonIntegrees += cmd.montantTotal;
        }

        let commandesNonValidees = 0;
        for (const cmd of centre.commandesNonValidees) {
            commandesNonValidees += cmd.montantTotal;
        }

        let budgetRestantLibre =
            Math.round(
                (budgetPositifEntrant -
                    commandesIntegrees -
                    operationsHorsCommandes -
                    commandesValideesNonIntegrees -
                    commandesNonValidees) *
                    100,
            ) / 100;
        if (budgetRestantLibre < 0) {
            budgetRestantLibre = 0;
        }

        let finalArray = [
            {
                sectionID: 1,
                sectionName: 'Disponible',
                montant: budgetRestantLibre + commandesNonValidees,
                colorOpacity: 100,
                color: 'success',
                sousSections: [
                    {
                        sousSectionID: 1,
                        sousSectionName: 'Non-engagé',
                        montant: budgetRestantLibre,
                        colorOpacity: 50,
                        color: 'success',
                    },
                    {
                        sousSectionID: 2,
                        sousSectionName: 'Commandes en approche',
                        montant: commandesNonValidees,
                        colorOpacity: 25,
                        color: 'success',
                    },
                ],
            },
            {
                sectionID: 2,
                sectionName: 'Dépensé',
                montant:
                    commandesIntegrees + commandesValideesNonIntegrees + operationsHorsCommandes,
                colorOpacity: 100,
                color: 'warning',
                sousSections: [
                    {
                        sousSectionID: 1,
                        sousSectionName: 'Commandes intégrées',
                        montant: commandesIntegrees,
                        colorOpacity: 75,
                        color: 'warning',
                    },
                    {
                        sousSectionID: 2,
                        sousSectionName: 'Commandes validées non-intégrées',
                        montant: commandesValideesNonIntegrees,
                        colorOpacity: 50,
                        color: 'warning',
                    },
                    {
                        sousSectionID: 3,
                        sousSectionName: 'Hors Commandes',
                        montant: operationsHorsCommandes,
                        colorOpacity: 25,
                        color: 'warning',
                    },
                ],
            },
        ];

        return { data: finalArray, budgetTotalPositif: budgetPositifEntrant };
    }, [centre]);

    return (
        <Card>
            <Card.Body className="d-flex flex-column justify-content-between">
                <OneCentreCardsGraph
                    data={data}
                    soldeActuel={centre.centreDetails.soldeActuel}
                    budgetTotalPositif={budgetTotalPositif}
                />
                <OneCentreCardsDetails data={data} />
            </Card.Body>
        </Card>
    );
};

export default OneCentreCards;
