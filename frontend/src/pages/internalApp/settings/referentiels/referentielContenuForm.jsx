import { useCallback, useState } from 'react';
import { Row, Col, Table, Form, Button } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';
import useChargement from 'hooks/useChargement';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { referentielUpdateForm } from 'helpers/yupValidationSchema';

/**
 * Modification d'un référentiel : libellé, puis pour chaque matériel du catalogue (par catégorie) quantité,
 * obligation et commentaires (`referentiels/updateReferentiel`).
 *
 * @param {object} props
 * @param {object} props.referentiel Référentiel chargé.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const ReferentielContenuForm = ({ referentiel, recharger }) => {
    const [formReady, setFormReady] = useState(false);
    const [catalogue, setCatalogue] = useState([]);

    //form
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: yupResolver(referentielUpdateForm),
    });

    // Rechargé à chaque nouveau référentiel fourni par le parent (après recharger())
    const initForm = useCallback(
        async (estActif = () => true) => {
            const getData = await Axios.post('/referentiels/getCatalogueForReferentielForm', {
                idTypeLot: referentiel.idTypeLot,
            });
            if (!estActif()) return;
            setCatalogue(getData.data);

            setValue('libelleTypeLot', referentiel.libelleTypeLot);

            setFormReady(true);
        },
        [referentiel, setValue],
    );
    useChargement(initForm);

    const updateValueForQtt = (i, newValue) => {
        let tempArray = catalogue.map((item, j) =>
            i == j ? { ...item, quantiteReferentiel: newValue } : item,
        );
        setCatalogue(tempArray);
    };
    const updateValueForObligation = (i, newValue) => {
        let tempArray = catalogue.map((item, j) =>
            i == j ? { ...item, obligatoire: newValue } : item,
        );
        setCatalogue(tempArray);
    };
    const updateValueForComments = (i, newValue) => {
        let tempArray = catalogue.map((item, j) =>
            i == j ? { ...item, commentairesReferentiel: newValue } : item,
        );
        setCatalogue(tempArray);
    };

    const enregistrerModifs = async (data) => {
        try {
            setIsLoading(true);
            setFormReady(false);

            await Axios.post('/referentiels/updateReferentiel', {
                idTypeLot: referentiel.idTypeLot,
                libelleTypeLot: data.libelleTypeLot,
                catalogue: catalogue.filter((item) => item.quantiteReferentiel > 0),
            });

            recharger();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    if (formReady) {
        return (
            <Form onSubmit={handleSubmit(enregistrerModifs)}>
                <Row>
                    <Col
                        md={12}
                        className="mb-2"
                    >
                        <Form.Group className="mb-3">
                            <Form.Label>Libellé du référentiel</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="libelleTypeLot"
                                id="libelleTypeLot"
                                {...register('libelleTypeLot')}
                            />
                            <small className="text-danger">{errors.libelleTypeLot?.message}</small>
                        </Form.Group>
                    </Col>

                    <Col
                        md={12}
                        className="mb-2"
                    >
                        <Table
                            responsive
                            size="sm"
                        >
                            <thead>
                                <tr>
                                    <th scope="col">Catégorie</th>
                                    <th scope="col">Matériel</th>
                                    <th scope="col">Quantité</th>
                                    <th scope="col">Obligation</th>
                                    <th scope="col">Commentaires</th>
                                </tr>
                            </thead>
                            <tbody>
                                {catalogue.map((item, i) => {
                                    return (
                                        <tr key={item.idMaterielCatalogue}>
                                            <td>{item.libelleCategorie}</td>
                                            <td>{item.libelleMateriel}</td>
                                            <td>
                                                <Form.Group className="mb-3">
                                                    <Form.Control
                                                        size="sm"
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        name={
                                                            item.idMaterielCatalogue +
                                                            'quantiteReferentiel'
                                                        }
                                                        id={
                                                            item.idMaterielCatalogue +
                                                            'quantiteReferentiel'
                                                        }
                                                        value={item.quantiteReferentiel}
                                                        onChange={(e) => {
                                                            updateValueForQtt(i, e.target.value);
                                                        }}
                                                    />
                                                </Form.Group>
                                            </td>
                                            <td>
                                                <Form.Group className="mb-3">
                                                    <Form.Select
                                                        size="sm"
                                                        id={
                                                            item.idMaterielCatalogue + 'obligatoire'
                                                        }
                                                        name={
                                                            item.idMaterielCatalogue + 'obligatoire'
                                                        }
                                                        value={item.obligatoire}
                                                        onChange={(e) => {
                                                            updateValueForObligation(
                                                                i,
                                                                e.target.value,
                                                            );
                                                        }}
                                                    >
                                                        <option
                                                            value="0"
                                                            key="0"
                                                        >
                                                            Facultatif
                                                        </option>
                                                        <option
                                                            value="1"
                                                            key="1"
                                                        >
                                                            Obligatoire
                                                        </option>
                                                    </Form.Select>
                                                </Form.Group>
                                            </td>
                                            <td>
                                                <Form.Group className="mb-3">
                                                    <Form.Control
                                                        size="sm"
                                                        type="text"
                                                        name={
                                                            item.idMaterielCatalogue +
                                                            'Commentaires'
                                                        }
                                                        id={
                                                            item.idMaterielCatalogue +
                                                            'Commentaires'
                                                        }
                                                        value={item.commentairesReferentiel}
                                                        onChange={(e) => {
                                                            updateValueForComments(
                                                                i,
                                                                e.target.value,
                                                            );
                                                        }}
                                                    />
                                                </Form.Group>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    </Col>
                    <Col
                        md={12}
                        className="mb-2"
                    >
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Enregistrer'}
                        </Button>
                    </Col>
                </Row>
            </Form>
        );
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default ReferentielContenuForm;
