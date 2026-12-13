import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Table, Card } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import IconButton from 'components/common/IconButton';

import ActionsMassivesService from 'services/actionsMassivesAuthService';

import { Axios } from 'helpers/axios';
import dayjs from 'helpers/dates';

import ActionsMassivesLock from './actionsMassivesLock';
import ActionsMassivesUnlock from './actionsMassivesUnlock';

/**
 * Page `/settingsActionsMassives` : actions massives en base de données, par catégorie, avec leur estimation d'impact
 * et un bouton de lancement après confirmation. Accès protégé par une nouvelle saisie du mot de passe ({@link
 * ActionsMassivesUnlock}), à quitter par {@link ActionsMassivesLock}.
 */
const ActionsMassives = () => {
    const [isLoading, setIsLoading] = useState(false);

    const [actions, setActions] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            if (
                ActionsMassivesService.amTokenValidUntil &&
                dayjs(ActionsMassivesService.amTokenValidUntil) > new Date()
            ) {
                const getData = await Axios.post('/actionsmassives/getAvailableActions', {
                    amToken: ActionsMassivesService.amToken,
                });
                setActions(getData.data);
            }
            if (!estActif()) {
                return;
            }
        } catch (error) {
            console.log(error);
        }
    }, []);

    const lancerUneAction = async (id) => {
        try {
            if (
                ActionsMassivesService.amTokenValidUntil &&
                dayjs(ActionsMassivesService.amTokenValidUntil) > new Date()
            ) {
                let action = actions.filter((action) => action.id == id);
                action = action[0];

                setIsLoading(true);

                await Axios.post(action.endPointBo, {
                    amToken: ActionsMassivesService.amToken,
                });

                setIsLoading(false);
                rechargerPage();
            }
        } catch (error) {
            console.log(error);
        }
    };

    useChargement(initPage);

    // Rechargement complet de la page après un enregistrement (comportement d'origine)
    const rechargerPage = () => location.reload();

    return (
        <>
            <PageHeader
                preTitle="Attention - Zone de paramétrage"
                title="Actions massives en base de données"
                className="mb-3"
            />

            {ActionsMassivesService.amTokenValidUntil &&
            dayjs(ActionsMassivesService.amTokenValidUntil) > new Date() ? (
                <>
                    <center>
                        <ActionsMassivesLock recharger={rechargerPage} />
                    </center>
                    <Card className="mt-3">
                        <Card.Body>
                            <Table
                                size="sm"
                                responsive
                            >
                                <thead>
                                    <tr>
                                        <th>Catégorie</th>
                                        <th>Action</th>
                                        <th>Estimation d'impact</th>
                                        <th>Lancement</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {actions.map((action) => {
                                        return (
                                            <tr key={action.id}>
                                                <td>{action.categorie}</td>
                                                <td>{action.description}</td>
                                                <td>{action.impact}</td>
                                                <td>
                                                    <IconButton
                                                        variant="warning"
                                                        icon="exclamation-triangle"
                                                        size="sm"
                                                        onClick={() => {
                                                            lancerUneAction(action.id);
                                                        }}
                                                        disabled={isLoading}
                                                    >
                                                        {isLoading
                                                            ? 'Chargement'
                                                            : "Lancer l'action"}
                                                    </IconButton>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </>
            ) : (
                <center>
                    <ActionsMassivesUnlock
                        recharger={rechargerPage}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                    />
                </center>
            )}
        </>
    );
};

export default ActionsMassives;
