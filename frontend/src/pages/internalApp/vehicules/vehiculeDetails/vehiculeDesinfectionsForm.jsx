import { useState } from 'react';
import { Form, Modal, Button } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { desinfectionForm } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Bouton et formulaire d'ajout ou de modification d'une désinfection : date, intervenant, type, remarques
 * (`vehicules/addDesinfection`, `vehicules/updateDesinfection`).
 *
 * @param {object} props
 * @param {number|string} props.idVehicule Véhicule.
 * @param {object} [props.desinfection] Désinfection déjà chargée.
 * @param {number} [props.idVehiculesDesinfection=0] Désinfection à modifier (0 : nouvelle).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 * @param {'small'|'large'} props.buttonSize Bouton réduit à une icône (tableaux de bord) ou avec son texte (fiche).
 */
const VehiculeDesinfectionsForm = ({
    idVehicule,
    desinfection,
    idVehiculesDesinfection = 0,
    recharger,
    buttonSize,
}) => {
    const [showEditModal, setShowEditModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(desinfectionForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const [personnes, setPersonnes] = useState([]);
    const [typesDesinfections, setTypesDesinfections] = useState([]);
    const handleCloseEditModal = () => {
        setShowEditModal(false);
        reset();
        setIsLoading(false);
    };
    const handleShowEditModal = async () => {
        if (idVehiculesDesinfection > 0) {
            setValue('dateDesinfection', new Date(desinfection.dateDesinfection));
            setValue('idExecutant', desinfection.idExecutant);
            setValue('remarquesDesinfection', desinfection.remarquesDesinfection);
            setValue('idVehiculesDesinfectionsType', desinfection.idVehiculesDesinfectionsType);
        } else {
            setValue('dateDesinfection', new Date());
            setValue('idExecutant', HabilitationService.habilitations.idPersonne);
        }

        let getData = await Axios.get('/select/getActivePersonnes');
        setPersonnes(getData.data);
        getData = await Axios.get('/select/getTypesDesinfections');
        setTypesDesinfections(getData.data);

        setShowEditModal(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (idVehiculesDesinfection > 0) {
                await Axios.post('/vehicules/updateDesinfection', {
                    idVehicule: idVehicule,
                    idVehiculesDesinfection: idVehiculesDesinfection,
                    dateDesinfection: data.dateDesinfection,
                    idExecutant: data.idExecutant,
                    remarquesDesinfection: data.remarquesDesinfection,
                    idVehiculesDesinfectionsType: data.idVehiculesDesinfectionsType,
                });
            } else {
                await Axios.post('/vehicules/addDesinfection', {
                    idVehicule: idVehicule,
                    dateDesinfection: data.dateDesinfection,
                    idExecutant: data.idExecutant,
                    remarquesDesinfection: data.remarquesDesinfection,
                    idVehiculesDesinfectionsType: data.idVehiculesDesinfectionsType,
                });
            }

            handleCloseEditModal();
            recharger();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            {idVehiculesDesinfection > 0 ? (
                <IconButton
                    icon="pen"
                    size="sm"
                    variant="outline-warning"
                    className="me-1"
                    onClick={handleShowEditModal}
                />
            ) : buttonSize == 'small' ? (
                <IconButton
                    icon="plus"
                    size="sm"
                    variant="outline-success"
                    className="me-1"
                    onClick={handleShowEditModal}
                />
            ) : (
                <IconButton
                    icon="plus"
                    size="sm"
                    variant="outline-success"
                    className="me-1"
                    onClick={handleShowEditModal}
                >
                    Nouvelle désinfection
                </IconButton>
            )}

            <Modal
                show={showEditModal}
                onHide={handleCloseEditModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header closeButton>
                    <Modal.Title>
                        {idVehiculesDesinfection > 0 ? 'Modification' : 'Ajout'} d'une désinfection
                    </Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Date</Form.Label>
                            <DatePicker
                                selected={valeurs.dateDesinfection}
                                onChange={(date) => setValue('dateDesinfection', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errors.dateDesinfection?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Personne ayant fait le relevé</Form.Label>
                            <Select
                                id="idExecutant"
                                name="idExecutant"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucune personne selectionnée"
                                options={personnes}
                                value={personnes.find((c) => c.value === valeurs.idExecutant)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idExecutant', val.value)
                                        : setValue('idExecutant', null)
                                }
                            />
                            <small className="text-danger">{errors.idExecutant?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Type de désinfection</Form.Label>
                            <Select
                                id="idVehiculesDesinfectionsType"
                                name="idVehiculesDesinfectionsType"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun type selectionné"
                                options={typesDesinfections}
                                value={typesDesinfections.find(
                                    (c) => c.value === valeurs.idVehiculesDesinfectionsType,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idVehiculesDesinfectionsType', val.value)
                                        : setValue('idVehiculesDesinfectionsType', null)
                                }
                            />
                            <small className="text-danger">
                                {errors.idVehiculesDesinfectionsType?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Remarques</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name="remarquesDesinfection"
                                id="remarquesDesinfection"
                                {...register('remarquesDesinfection')}
                            />
                            <small className="text-danger">
                                {errors.remarquesDesinfection?.message}
                            </small>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={handleCloseEditModal}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Enregistrer'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
};

export default VehiculeDesinfectionsForm;
