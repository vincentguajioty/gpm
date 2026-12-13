import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Link } from 'react-router';

import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';

import { Axios } from 'helpers/axios';

/**
 * Bloc « Commandes à valider » de l'accueil : commandes en attente de la validation de l'utilisateur
 * (`commandes/getCommandesToApprouveOnePerson`), à accepter (`commandes/approuverCommande`) ou rejeter
 * (`commandes/rejeterCommande`) directement.
 */
const CommandesTableHomePage = () => {
    const [commandes, setCommandes] = useState([]);

    const colonnes = [
        {
            accessorKey: 'nomCommande',
            header: 'Nom de la commande',
            cell: ({ row }) => {
                return (
                    <Link to={'/commandes/' + row.original.idCommande}>
                        {row.original.nomCommande}
                    </Link>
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
            accessorKey: 'libelleCentreDecout',
            header: 'Centre de couts',
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                let rejectPossible = row.original.verificationContraintes.possiblesMovesTo.filter(
                    (move) => move.idEtat == 1,
                )[0].passagePossible;
                let approuvePossible = row.original.verificationContraintes.possiblesMovesTo.filter(
                    (move) => move.idEtat == 3,
                )[0].passagePossible;

                return (
                    <>
                        <IconButton
                            disabled={!approuvePossible}
                            icon="check"
                            variant={approuvePossible ? 'success' : 'outline-success'}
                            onClick={() => {
                                accepter(row.original.idCommande);
                            }}
                            size="sm"
                            className="me-1 mb-1"
                        >
                            Accepter
                        </IconButton>
                        <br />
                        <IconButton
                            disabled={!rejectPossible}
                            icon="ban"
                            variant={rejectPossible ? 'warning' : 'outline-warning'}
                            onClick={() => {
                                rejeter(row.original.idCommande);
                            }}
                            size="sm"
                            className="me-1 mb-1"
                        >
                            Rejeter
                        </IconButton>
                    </>
                );
            },
        },
    ];

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getData = await Axios.get('/commandes/getCommandesToApprouveOnePerson');
            if (!estActif()) {
                return;
            }
            setCommandes(getData.data);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const rejeter = async (idCommande) => {
        try {
            await Axios.post('/commandes/rejeterCommande', {
                idCommande: idCommande,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    const accepter = async (idCommande) => {
        try {
            await Axios.post('/commandes/approuverCommande', {
                idCommande: idCommande,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    const { recharger } = useChargement(initPage);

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
                    <GPMtable
                        columns={colonnes}
                        data={commandes}
                        topButtonShow={true}
                        topButton={<h5>Commandes à valider</h5>}
                    />
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default CommandesTableHomePage;
