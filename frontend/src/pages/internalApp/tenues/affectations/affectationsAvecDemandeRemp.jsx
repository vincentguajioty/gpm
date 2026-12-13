import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

import HabilitationService from 'services/habilitationsService';

import AffectationGestionRemplacement from './affectationGestRempl';

/**
 * Carte des demandes de remplacement en cours, à traiter ({@link AffectationGestionRemplacement},
 * `tenues_modification`).
 *
 * @param {object} props
 * @param {Array<object>} [props.affectationsFiltered=[]] Affectations concernées.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationsAvecDemandeRemplacement = ({ affectationsFiltered = [], recharger }) => {
    const colonnesForDetailedDisplay = [
        {
            accessorKey: 'nomPrenomExterne',
            header: 'Personne',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value}
                        {row.original.mailExterne != null ? (
                            <>
                                <br />
                                <SoftBadge bg="info">{row.original.mailExterne}</SoftBadge>
                            </>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'libelleMateriel',
            header: 'Element',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value}
                        <br />
                        Taille: {row.original.taille}
                        <br />
                        {HabilitationService.habilitations['tenues_modification'] &&
                        row.original.demandeBenevoleRemplacement == true ? (
                            <>
                                <AffectationGestionRemplacement
                                    idTenue={row.original.idTenue}
                                    tenue={row.original}
                                    recharger={recharger}
                                />
                                <br />
                            </>
                        ) : null}
                    </>
                );
            },
        },
    ];

    return (
        <>
            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                >
                    {affectationsFiltered.length == 0 ? (
                        <center>
                            <i>Aucune demande en cours</i>
                        </center>
                    ) : null}

                    {affectationsFiltered.length > 0 ? (
                        <GPMtable
                            columns={colonnesForDetailedDisplay}
                            data={affectationsFiltered}
                            topButtonShow={false}
                        />
                    ) : null}
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default AffectationsAvecDemandeRemplacement;
