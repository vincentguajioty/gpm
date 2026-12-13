import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/**
 * Carte « Vigilance » : éléments affectés avec une date de retour à surveiller.
 *
 * @param {object} props
 * @param {Array<object>} [props.affectationsFiltered=[]] Affectations concernées.
 */
const AffectationsAvecDates = ({ affectationsFiltered = [] }) => {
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
                        {row.original.dateRetour != null ? (
                            new Date(row.original.dateRetour) < new Date() ? (
                                <SoftBadge bg="danger">
                                    {dayjs(row.original.dateRetour).format('DD/MM/YYYY')}
                                </SoftBadge>
                            ) : (
                                <SoftBadge bg="success">
                                    {dayjs(row.original.dateRetour).format('DD/MM/YYYY')}
                                </SoftBadge>
                            )
                        ) : null}
                        <br />
                        {row.original.notifPersonne == true ? (
                            <SoftBadge
                                bg="info"
                                className="ms-1"
                            >
                                <FontAwesomeIcon icon="bell" />
                            </SoftBadge>
                        ) : (
                            <SoftBadge
                                bg="secondary"
                                className="ms-1"
                            >
                                <FontAwesomeIcon icon="bell-slash" />
                            </SoftBadge>
                        )}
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
                            <i>Aucune date à surveiller</i>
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

export default AffectationsAvecDates;
