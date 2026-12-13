import { useState } from 'react';
import { Card, Form } from 'react-bootstrap';
import Flex from 'components/common/Flex';

import HabilitationService from 'services/habilitationsService';

import VehiculeProprietesTable from './vehiculeProprietesTable';
import VehiculeProprietesForm from './vehiculeProprietesForm';

/**
 * Carte des propriétés d'un véhicule : en lecture ({@link VehiculeProprietesTable}), ou en modification
 * ({@link VehiculeProprietesForm}) avec `vehicules_modification`.
 *
 * @param {object} props
 * @param {object} props.vehicule Véhicule chargé.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const VehiculeProprietes = ({ vehicule, recharger }) => {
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
                        <div className="p-2 flex-grow-1">Détails du véhicule</div>
                        <div className="p-2">
                            <Form.Check
                                type="switch"
                                id="defaultSwitch"
                                label="Modifier"
                                onChange={handleEdition}
                                checked={modeEdition}
                                disabled={
                                    !HabilitationService.habilitations['vehicules_modification']
                                }
                            />
                        </div>
                    </Flex>
                </Card.Header>
                <Card.Body>
                    {modeEdition ? (
                        <VehiculeProprietesForm
                            vehicule={vehicule}
                            recharger={recharger}
                            setModeEdition={setModeEdition}
                        />
                    ) : (
                        <VehiculeProprietesTable
                            vehicule={vehicule}
                            recharger={recharger}
                        />
                    )}
                </Card.Body>
            </Card>
        </>
    );
};

export default VehiculeProprietes;
