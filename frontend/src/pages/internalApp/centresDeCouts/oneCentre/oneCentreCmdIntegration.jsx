import { useState, Fragment } from 'react';

import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import IconButton from 'components/common/IconButton';
import SoftBadge from 'components/common/SoftBadge';

import { Axios } from 'helpers/axios';

/**
 * Onglet « Commandes à intégrer » : commandes imputées au centre et pas encore passées au livre de comptes ; « Intégrer
 * la commande » (`centresCouts/integrerCommande`) ou « Refuser la commande » (`centresCouts/refuserCommande`).
 *
 * @param {object} props
 * @param {number|string} props.idCentreDeCout Centre de coûts.
 * @param {Array<object>} props.commandes Commandes à intégrer.
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 * @param {boolean} props.tabInReadOnly Lecture seule : l'utilisateur n'est pas gérant actif du centre.
 */
const OneCentreCommandesAIntegrer = ({ idCentreDeCout, commandes, recharger, tabInReadOnly }) => {
    const colonnes = [
        {
            accessorKey: 'nomCommande',
            header: 'Titre',
        },
        {
            accessorKey: 'nomFournisseur',
            header: 'Fournisseur',
        },
        {
            accessorKey: 'dates',
            header: 'Dates',
            cell: ({ row }) => {
                return (
                    <>
                        {row.original.dateCreation ? (
                            <>
                                <SoftBadge className="mb-1">
                                    Crée le {dayjs(row.original.dateCreation).format('DD/MM/YYYY')}
                                </SoftBadge>
                                <br />
                            </>
                        ) : null}
                        {row.original.dateValidation ? (
                            <>
                                <SoftBadge className="mb-1">
                                    Validée le{' '}
                                    {dayjs(row.original.dateValidation).format('DD/MM/YYYY')}
                                </SoftBadge>
                                <br />
                            </>
                        ) : null}
                        {row.original.datePassage ? (
                            <SoftBadge className="mb-1">
                                Passée le {dayjs(row.original.datePassage).format('DD/MM/YYYY')}
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'montantTotal',
            header: 'Montant',
            cell: ({ getValue }) => {
                const value = getValue();
                return value + ' €';
            },
        },
        {
            accessorKey: 'libelleEtat',
            header: 'Etat',
        },
        {
            accessorKey: 'affectees',
            header: 'Gerants',
            cell: ({ getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value.map((affecte) => {
                            return (
                                <Fragment key={affecte.value}>
                                    <SoftBadge
                                        bg="info"
                                        className="me-1 mb-1"
                                    >
                                        {affecte.label}
                                    </SoftBadge>
                                    <br />
                                </Fragment>
                            );
                        })}
                    </>
                );
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                if (!tabInReadOnly) {
                    return (
                        <>
                            <IconButton
                                className="me-1 mb-1"
                                size="sm"
                                variant="success"
                                icon="check"
                                disabled={isLoading}
                                onClick={() => {
                                    integrerCmd(row.original.idCommande);
                                }}
                            >
                                Intégrer la commande
                            </IconButton>
                            <br />
                            <IconButton
                                className="me-1 mb-1"
                                size="sm"
                                variant="outline-danger"
                                icon="ban"
                                disabled={isLoading}
                                onClick={() => {
                                    refuserCmd(row.original.idCommande);
                                }}
                            >
                                Refuser la commande
                            </IconButton>
                        </>
                    );
                }
            },
        },
    ];

    const [isLoading, setIsLoading] = useState(false);

    const integrerCmd = async (idCommande) => {
        try {
            setIsLoading(true);

            await Axios.post('/centresCouts/integrerCommande', {
                idCommande: idCommande,
                idCentreDeCout: idCentreDeCout,
            });

            recharger();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const refuserCmd = async (idCommande) => {
        try {
            setIsLoading(true);

            await Axios.post('/centresCouts/refuserCommande', {
                idCommande: idCommande,
                idCentreDeCout: idCentreDeCout,
            });

            recharger();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <GPMtable
                columns={colonnes}
                data={commandes}
                topButtonShow={false}
            />
        </>
    );
};

export default OneCentreCommandesAIntegrer;
