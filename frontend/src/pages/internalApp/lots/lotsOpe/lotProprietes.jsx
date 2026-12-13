import { useState } from 'react';
import { Card, Form } from 'react-bootstrap';
import Flex from 'components/common/Flex';

import HabilitationService from 'services/habilitationsService';

import LotProprietesTable from './lotProprietesTable';
import LotProprietesForm from './lotProprietesForm';

/**
 * Carte « Détails du lot » : propriétés en lecture ({@link LotProprietesTable}), ou en modification
 * ({@link LotProprietesForm}) avec `lots_modification`.
 *
 * @param {object} props
 * @param {object} props.lot Lot chargé.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const LotProprietes = ({ lot, recharger }) => {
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
                        <div className="p-2 flex-grow-1">Détails du lot</div>
                        <div className="p-2">
                            <Form.Check
                                type="switch"
                                id="defaultSwitch"
                                label="Modifier"
                                onChange={handleEdition}
                                checked={modeEdition}
                                disabled={
                                    !HabilitationService.habilitations['lots_modification'] ||
                                    lot.lot.inventaireEnCours
                                }
                            />
                        </div>
                    </Flex>
                </Card.Header>
                <Card.Body>
                    {modeEdition ? (
                        <LotProprietesForm
                            lot={lot.lot}
                            setModeEdition={setModeEdition}
                            recharger={recharger}
                        />
                    ) : (
                        <LotProprietesTable
                            lot={lot}
                            recharger={recharger}
                        />
                    )}
                </Card.Body>
            </Card>
        </>
    );
};

export default LotProprietes;
