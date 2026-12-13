import { useState, useEffect } from 'react';
import { Offcanvas, Button, Form, Row, Col, FloatingLabel } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { vhfStockForm } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Bouton et panneau d'ajout ou de modification d'un article du stock des transmissions : article du catalogue (un
 * article déjà en stock est grisé, « (déjà en stock) »), fournisseur, quantités, péremption, remarques
 * (`vhf/addVhfStock`, `vhf/updateVhfStock`).
 *
 * @param {object} props
 * @param {number} [props.idVhfStock=0] Article à modifier (0 : nouveau).
 * @param {object|null} [props.element=null] Article déjà chargé.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const TransmissionsStockForm = ({ idVhfStock = 0, element = null, recharger }) => {
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(vhfStockForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        reset();
        setIsLoading(false);
    };
    const [catalogue, setCatalogue] = useState([]);
    const [fournisseurs, setFournisseurs] = useState([]);
    const handleShowOffCanevas = async () => {
        if (idVhfStock > 0) {
            // Copie locale : l'élément reçu en propriété n'est pas modifié
            let elementAModifier = element;
            if (elementAModifier == null) {
                let getElement = await Axios.post('/vhf/getOneVhfStock', {
                    idVhfStock: idVhfStock,
                });
                elementAModifier = getElement.data[0];
            }
            setValue('idMaterielCatalogue', elementAModifier.idMaterielCatalogue);
            setValue('idFournisseur', elementAModifier.idFournisseur);
            setValue('quantiteVhfStock', elementAModifier.quantiteVhfStock);
            setValue('quantiteAlerteVhfStock', elementAModifier.quantiteAlerteVhfStock);
            setValue(
                'peremptionVhfStock',
                elementAModifier.peremptionVhfStock
                    ? new Date(elementAModifier.peremptionVhfStock)
                    : null,
            );
            setValue(
                'peremptionAnticipationVhfStock',
                elementAModifier.peremptionAnticipationVhfStock,
            );
            setValue('commentairesVhfStock', elementAModifier.commentairesVhfStock);
        }

        let getForSelect = await Axios.get('/select/getCatalogueMaterielVhfFull');
        setCatalogue(getForSelect.data);
        getForSelect = await Axios.get('/select/getFournisseurs');
        setFournisseurs(getForSelect.data);

        setShowOffCanevas(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (idVhfStock > 0) {
                await Axios.post('/vhf/updateVhfStock', {
                    idVhfStock: idVhfStock,
                    idMaterielCatalogue: data.idMaterielCatalogue,
                    idFournisseur: data.idFournisseur,
                    quantiteVhfStock: data.quantiteVhfStock,
                    quantiteAlerteVhfStock: data.quantiteAlerteVhfStock,
                    peremptionVhfStock: data.peremptionVhfStock,
                    peremptionAnticipationVhfStock: data.peremptionAnticipationVhfStock,
                    commentairesVhfStock: data.commentairesVhfStock,
                });
            } else {
                await Axios.post('/vhf/addVhfStock', {
                    idMaterielCatalogue: data.idMaterielCatalogue,
                    idFournisseur: data.idFournisseur,
                    quantiteVhfStock: data.quantiteVhfStock,
                    quantiteAlerteVhfStock: data.quantiteAlerteVhfStock,
                    peremptionVhfStock: data.peremptionVhfStock,
                    peremptionAnticipationVhfStock: data.peremptionAnticipationVhfStock,
                    commentairesVhfStock: data.commentairesVhfStock,
                });
            }

            handleCloseOffCanevas();
            recharger();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
            setIsLoading(false);
        }
    };

    // Anticipation imposée par le matériel choisi dans le catalogue : le champ est alors verrouillé (avant : état
    // recopié dans un effet)
    const anticipationImposee =
        valeurs.idMaterielCatalogue > 0
            ? (catalogue.find((item) => item.value == valeurs.idMaterielCatalogue)
                  ?.peremptionAnticipationVHF ?? null)
            : null;
    const lockAnticipation = !!anticipationImposee;
    useEffect(() => {
        if (anticipationImposee) {
            setValue('peremptionAnticipationVhfStock', anticipationImposee);
        }
    }, [anticipationImposee, setValue]);

    // Articles qui ont déjà leur ligne (clé unique en base), sauf celle en cours de modification : grisés, l'ajout finirait
    // en refus
    const optionsCatalogue = catalogue.map((option) =>
        option.idVhfStock && option.idVhfStock != idVhfStock
            ? { ...option, label: option.label + ' (déjà en stock)', isDisabled: true }
            : option,
    );

    return (
        <>
            {idVhfStock > 0 ? (
                <IconButton
                    icon="pen"
                    size="sm"
                    variant="outline-warning"
                    className="me-1"
                    onClick={handleShowOffCanevas}
                />
            ) : (
                <IconButton
                    icon="plus"
                    size="sm"
                    variant="outline-success"
                    className="me-1"
                    onClick={handleShowOffCanevas}
                >
                    Nouvel élément
                </IconButton>
            )}

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {idVhfStock > 0 ? 'Modification' : 'Ajout'} d'un élément dans le stock de
                        consommables transmissions
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Référence du catalogue</Form.Label>
                            <Select
                                id="idMaterielCatalogue"
                                name="idMaterielCatalogue"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun élément selectionné"
                                options={optionsCatalogue}
                                value={catalogue.find(
                                    (c) => c.value === valeurs.idMaterielCatalogue,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idMaterielCatalogue', val.value)
                                        : setValue('idMaterielCatalogue', null)
                                }
                            />
                            <small className="text-danger">
                                {errors.idMaterielCatalogue?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Fournisseur</Form.Label>
                            <Select
                                id="idFournisseur"
                                name="idFournisseur"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun emplacement selectionné"
                                options={fournisseurs}
                                value={fournisseurs.find((c) => c.value === valeurs.idFournisseur)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idFournisseur', val.value)
                                        : setValue('idFournisseur', null)
                                }
                            />
                            <small className="text-danger">{errors.idFournisseur?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Quantités</Form.Label>
                            <Row>
                                <Col md={6}>
                                    <FloatingLabel
                                        controlId="quantiteVhfStock"
                                        label="Quantité présente"
                                        className="mb-3"
                                    >
                                        <Form.Control
                                            size="sm"
                                            type="number"
                                            min="0"
                                            step="1"
                                            name="quantiteVhfStock"
                                            {...register('quantiteVhfStock')}
                                        />
                                        <small className="text-danger">
                                            {errors.quantiteVhfStock?.message}
                                        </small>
                                    </FloatingLabel>
                                </Col>
                                <Col md={6}>
                                    <FloatingLabel
                                        controlId="quantiteAlerteVhfStock"
                                        label="Quantité d'alerte"
                                        className="mb-3"
                                    >
                                        <Form.Control
                                            size="sm"
                                            type="number"
                                            min="0"
                                            step="1"
                                            name="quantiteAlerteVhfStock"
                                            {...register('quantiteAlerteVhfStock')}
                                        />
                                        <small className="text-danger">
                                            {errors.quantiteAlerteVhfStock?.message}
                                        </small>
                                    </FloatingLabel>
                                </Col>
                            </Row>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Date de péremption</Form.Label>
                            <DatePicker
                                selected={valeurs.peremptionVhfStock}
                                onChange={(date) => setValue('peremptionVhfStock', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errors.peremptionVhfStock?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Anticipation de la notification (j)</Form.Label>
                            <Form.Control
                                size="sm"
                                type="number"
                                min="0"
                                step="1"
                                name="peremptionAnticipationVhfStock"
                                id="peremptionAnticipationVhfStock"
                                {...register('peremptionAnticipationVhfStock')}
                                disabled={lockAnticipation}
                            />
                            <small className="text-danger">
                                {errors.peremptionAnticipationVhfStock?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Remarques</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'commentairesVhfStock'}
                                id={'commentairesVhfStock'}
                                {...register('commentairesVhfStock')}
                            />
                            <small className="text-danger">
                                {errors.commentairesVhfStock?.message}
                            </small>
                        </Form.Group>

                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Enregistrer'}
                        </Button>
                    </Form>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
};

export default TransmissionsStockForm;
