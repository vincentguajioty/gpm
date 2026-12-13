import { useState } from 'react';
import { Card, Form } from 'react-bootstrap';
import Flex from 'components/common/Flex';

import HabilitationService from 'services/habilitationsService';

import ConteneurProprietesTable from './conteneurProprietesTable';
import ConteneurProprietesForm from './conteneurProprietesForm';

/**
 * Carte « Détails du conteneur » : propriétés en lecture ({@link ConteneurProprietesTable}), ou en modification
 * ({@link ConteneurProprietesForm}) avec `reserve_modification`.
 *
 * @param {object} props
 * @param {object} props.conteneur Conteneur chargé.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const ConteneurProprietes = ({ conteneur, recharger }) => {
    const [modeEdition, setModeEdition] = useState(false);
    const handleEdition = () => {
        if (!modeEdition) {
            initForm();
        }
        setModeEdition(!modeEdition);
    };

    const initForm = async () => {};

    return (
        <>
            <Card className="mb-3">
                <Card.Header className="p-2 border-bottom">
                    <Flex>
                        <div className="p-2 flex-grow-1">Détails du conteneur</div>
                        <div className="p-2">
                            <Form.Check
                                type="switch"
                                id="defaultSwitch"
                                label="Modifier"
                                onChange={handleEdition}
                                checked={modeEdition}
                                disabled={
                                    !HabilitationService.habilitations['reserve_modification'] ||
                                    conteneur.conteneur.inventaireEnCours
                                }
                            />
                        </div>
                    </Flex>
                </Card.Header>
                <Card.Body>
                    {modeEdition ? (
                        <ConteneurProprietesForm
                            conteneur={conteneur.conteneur}
                            setModeEdition={setModeEdition}
                            recharger={recharger}
                        />
                    ) : (
                        <ConteneurProprietesTable
                            conteneur={conteneur}
                            recharger={recharger}
                        />
                    )}
                </Card.Body>
            </Card>
        </>
    );
};

export default ConteneurProprietes;
