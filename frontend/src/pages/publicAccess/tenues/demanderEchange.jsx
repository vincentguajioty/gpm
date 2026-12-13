import { useState } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';

import { Axios } from 'helpers/axios';
import TenuesPublicService from 'services/tenuesPublicService';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { tenuesPublicReplace } from 'helpers/yupValidationSchema';

/**
 * Bouton et modale « Remplacer un élément » : choix d'un élément de tenue affecté et motif
 * (`tenuesPublic/demandeRemplacement`).
 *
 * @param {object} props
 * @param {object} props.externe Personne concernée (`idExterne`, `nomPrenomExterne`, ses affectations…).
 * @param {Function} props.recharger Recharge les tenues après la demande.
 */
const TenuesEchangePublic = ({ recharger, externe }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [showReplaceModal, setShowReplaceModal] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(tenuesPublicReplace),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const handleCloseReplaceModal = () => {
        setShowReplaceModal(false);
        setIsLoading(false);
        reset();
    };
    const handleShowReplaceModal = () => {
        setShowReplaceModal(true);
    };

    const demanderRemplacement = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/tenuesPublic/demandeRemplacement', {
                publicToken: TenuesPublicService.tenuesPublicToken,
                idTenue: data.idTenue,
                motif: data.motif,
            });

            recharger();
            handleCloseReplaceModal();
            reset();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <IconButton
                icon="exchange-alt"
                size="sm"
                variant="warning"
                className="me-1 mb-2"
                onClick={handleShowReplaceModal}
            >
                Remplacer un élément
            </IconButton>

            <Modal
                show={showReplaceModal}
                onHide={handleCloseReplaceModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Demander le remplacement</Modal.Title>
                    <FalconCloseButton onClick={handleCloseReplaceModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit(demanderRemplacement)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Element de tenue:</Form.Label>
                            <Select
                                id="idTenue"
                                name="idTenue"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun élément selectionné"
                                options={externe.tenues}
                                value={externe.tenues.find((c) => c.value === valeurs.idTenue)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idTenue', val.value)
                                        : setValue('idTenue', null)
                                }
                            />
                            <small className="text-danger">{errors.idTenue?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Motif de la demande:</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'motif'}
                                id={'motif'}
                                {...register('motif')}
                            />
                            <small className="text-danger">{errors.motif?.message}</small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Demander le remplacement'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseReplaceModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default TenuesEchangePublic;
