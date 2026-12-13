import { Form, Row, Col } from 'react-bootstrap';
import dayjs from 'helpers/dates';

/**
 * Étape 3 du transfert : récapitulatif de la source (réserve) et de la cible (lot, sac, emplacement), avec les
 * quantités.
 *
 * @param {object} props
 * @param {object} props.valeurs Valeurs du formulaire.
 * @param {object} props.elementMateriel Matériel du lot (cible).
 * @param {Array<object>} props.reserves Réserves (source).
 */
const TransfertsMaterielsOpeRecap = ({ valeurs, elementMateriel, reserves }) => {
    // Péremption retenue après le transfert : la plus proche des deux (avant : état recopié dans un effet)
    const calculerPeremptionCible = () => {
        let perMatos = elementMateriel.peremption;
        let perReserve = reserves.filter(
            (res) => res.idReserveElement == valeurs.idReserveElement,
        )[0].peremptionReserve;

        if (perMatos == null && perReserve == null) {
            return 'Aucune';
        }

        if (perMatos == null && perReserve != null) {
            return dayjs(perReserve).format('DD/MM/YYYY');
        }

        if (perMatos != null && perReserve == null) {
            return dayjs(perMatos).format('DD/MM/YYYY');
        }

        if (perMatos != null && perReserve != null) {
            if (new Date(perMatos) < new Date(perReserve)) {
                return dayjs(perMatos).format('DD/MM/YYYY');
            } else {
                return dayjs(perReserve).format('DD/MM/YYYY');
            }
        }
    };
    const peremptionCible = calculerPeremptionCible();

    return (
        <>
            <Row>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label>Source</Form.Label>
                        {valeurs.idReserveElement > 0 ? (
                            <>
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        'Réserve: ' +
                                        reserves.filter(
                                            (res) =>
                                                res.idReserveElement == valeurs.idReserveElement,
                                        )[0].libelleConteneur
                                    }
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        'Stock actuel: ' +
                                        reserves.filter(
                                            (res) =>
                                                res.idReserveElement == valeurs.idReserveElement,
                                        )[0].quantiteReserve +
                                        ' éléments'
                                    }
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={'Transfert de: ' + valeurs.qttTransfert + ' éléments'}
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        'Stock après réapro: ' +
                                        (reserves.filter(
                                            (res) =>
                                                res.idReserveElement == valeurs.idReserveElement,
                                        )[0].quantiteReserve -
                                            valeurs.qttTransfert) +
                                        ' éléments'
                                    }
                                    disabled
                                />
                            </>
                        ) : (
                            ' Selectionnez un élément'
                        )}
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label>Cible</Form.Label>
                        {valeurs.idReserveElement > 0 ? (
                            <>
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        elementMateriel.libelleLot +
                                        ' > ' +
                                        elementMateriel.libelleSac +
                                        ' > ' +
                                        elementMateriel.libelleEmplacement
                                    }
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        'Quantité actuel: ' + elementMateriel.quantite + ' éléments'
                                    }
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        'Quantité après réappro: ' +
                                        (parseInt(elementMateriel.quantite) +
                                            parseInt(valeurs.qttTransfert)) +
                                        ' éléments'
                                    }
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={
                                        'Péremption: ' +
                                        (elementMateriel.peremption != null
                                            ? dayjs(elementMateriel.peremption).format('DD/MM/YYYY')
                                            : 'Aucune')
                                    }
                                    disabled
                                />
                                <Form.Control
                                    className="mb-1"
                                    size="sm"
                                    type="text"
                                    value={'Péremption après réappro: ' + peremptionCible}
                                    disabled
                                />
                            </>
                        ) : (
                            ' Selectionnez un élément'
                        )}
                    </Form.Group>
                </Col>
            </Row>
        </>
    );
};

export default TransfertsMaterielsOpeRecap;
