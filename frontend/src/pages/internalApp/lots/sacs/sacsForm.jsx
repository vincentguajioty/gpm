import { useState } from 'react';
import { Offcanvas, Button, Form } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { sacsFormSchema } from 'helpers/yupValidationSchema';

/**
 * Bouton et panneau d'ajout ou de modification d'un sac : libellé, lot, fournisseur, taille, couleur
 * (`sacs/addSacs`, `sacs/updateSacs`).
 *
 * @param {object} props
 * @param {number} [props.idSac=0] Sac à modifier (0 : nouveau sac).
 * @param {number|null} [props.idLot=null] Lot proposé pour un nouveau sac.
 * @param {object|null} [props.element=null] Sac déjà chargé.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const SacsForm = ({ idSac = 0, idLot = null, element = null, recharger }) => {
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
        resolver: yupResolver(sacsFormSchema),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        reset();
        setIsLoading(false);
    };
    const [fournisseurs, setFournisseurs] = useState([]);
    const [lots, setLots] = useState([]);
    const handleShowOffCanevas = async () => {
        if (idSac > 0) {
            // Copie locale : l'élément reçu en propriété n'est pas modifié
            let elementAModifier = element;
            if (elementAModifier == null) {
                let getElement = await Axios.post('/sacs/getOneSac', {
                    idSac: idSac,
                });
                elementAModifier = getElement.data[0];
            }

            setValue('idSac', elementAModifier.idSac);
            setValue('libelleSac', elementAModifier.libelleSac);
            setValue('idLot', elementAModifier.idLot);
            setValue('taille', elementAModifier.taille);
            setValue('couleur', elementAModifier.couleur);
            setValue('idFournisseur', elementAModifier.idFournisseur);
        }

        if (idLot != null && idLot > 0) {
            setValue('idLot', idLot);
        }

        let getForSelect = await Axios.get('/select/getFournisseurs');
        setFournisseurs(getForSelect.data);
        getForSelect = await Axios.get('/select/getLotsFull');
        setLots(getForSelect.data);

        setShowOffCanevas(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (idSac > 0) {
                await Axios.post('/sacs/updateSacs', {
                    idSac: idSac,
                    libelleSac: data.libelleSac,
                    idLot: data.idLot,
                    taille: data.taille,
                    couleur: data.couleur,
                    idFournisseur: data.idFournisseur,
                });
            } else {
                await Axios.post('/sacs/addSacs', {
                    libelleSac: data.libelleSac,
                    idLot: data.idLot,
                    taille: data.taille,
                    couleur: data.couleur,
                    idFournisseur: data.idFournisseur,
                });
            }

            handleCloseOffCanevas();
            recharger();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            {idSac > 0 ? (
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
                    Nouveau sac
                </IconButton>
            )}

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {idSac > 0 ? 'Modification' : 'Ajout'} d'un sac
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Libellé du sac</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="libelleSac"
                                id="libelleSac"
                                {...register('libelleSac')}
                            />
                            <small className="text-danger">{errors.libelleSac?.message}</small>
                        </Form.Group>

                        {idLot == null ? (
                            <Form.Group className="mb-3">
                                <Form.Label>Lot de rattachement</Form.Label>
                                <Select
                                    id="idLot"
                                    name="idLot"
                                    size="sm"
                                    classNamePrefix="react-select"
                                    closeMenuOnSelect={true}
                                    isClearable={true}
                                    isSearchable={true}
                                    isDisabled={isLoading || idLot > 0}
                                    placeholder="Aucun lot selectionné"
                                    options={lots}
                                    isOptionDisabled={(option) => option.inventaireEnCours}
                                    value={lots.find((c) => c.value === valeurs.idLot)}
                                    onChange={(val) =>
                                        val != null
                                            ? setValue('idLot', val.value)
                                            : setValue('idLot', null)
                                    }
                                />
                                <small className="text-danger">{errors.idLot?.message}</small>
                            </Form.Group>
                        ) : null}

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
                            <Form.Label>Taille</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="taille"
                                id="taille"
                                {...register('taille')}
                            />
                            <small className="text-danger">{errors.taille?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Couleur</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="couleur"
                                id="couleur"
                                {...register('couleur')}
                            />
                            <small className="text-danger">{errors.couleur?.message}</small>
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

export default SacsForm;
