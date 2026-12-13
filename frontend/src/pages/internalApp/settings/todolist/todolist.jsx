import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Row, Col } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';

import { Axios } from 'helpers/axios';

import ToDoListTable from './todolistTable';

/**
 * Page `/teamToDoList` : tâches de l'équipe — une liste par personne, puis les tâches non affectées et les tâches
 * terminées ({@link ToDoListTable}).
 */
const ToDoList = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    // Numéro relevé à chaque enregistrement : toutes les listes de la page se rechargent
    const [versionTaches, setVersionTaches] = useState(0);
    const rechargerTaches = useCallback(() => setVersionTaches((v) => v + 1), []);
    const [personnes, setPersonnes] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/todolist/getPersonsForTDL');
            if (!estActif()) {
                return;
            }
            setPersonnes(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);

    return (
        <>
            <PageHeader
                preTitle="Gestion d'équipe"
                title="Listes de taches - ToDoList"
                className="mb-3"
            />

            <Row>
                <Col md={6}>
                    {readyToDisplay ? (
                        personnes.map((personne) => {
                            return (
                                <ToDoListTable
                                    key={personne.idPersonne}
                                    titreBox={personne.identifiant}
                                    filtre="individual"
                                    idPersonne={personne.idPersonne}
                                    versionTaches={versionTaches}
                                    rechargerTaches={rechargerTaches}
                                />
                            );
                        })
                    ) : (
                        <LoaderInfiniteLoop />
                    )}
                </Col>
                <Col md={6}>
                    <ToDoListTable
                        titreBox="Taches non-affectées"
                        filtre="unaffected"
                        versionTaches={versionTaches}
                        rechargerTaches={rechargerTaches}
                    />
                    <ToDoListTable
                        titreBox="Taches terminées"
                        filtre="finished"
                        versionTaches={versionTaches}
                        rechargerTaches={rechargerTaches}
                    />
                </Col>
            </Row>
        </>
    );
};

export default ToDoList;
