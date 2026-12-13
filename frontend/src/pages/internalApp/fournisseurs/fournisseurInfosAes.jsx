import { useEffect, useState } from 'react';
import { Card, Form, Button } from 'react-bootstrap';
import Flex from 'components/common/Flex';
import dayjs from 'helpers/dates';

import HabilitationService from 'services/habilitationsService';
import AesFournisseursService from 'services/aesFournisseursService';

import { Axios } from 'helpers/axios';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { fournisseurUpdateAesDataForm } from 'helpers/yupValidationSchema';

import AesFournisseursUnlock from '../settings/aesFournisseurs/aesFournisseursUnlock';
import AesFournisseursLock from '../settings/aesFournisseurs/aesFournisseursLock';
import { nl2br } from 'helpers/nl2br';

/**
 * Carte « Informations chiffrées » d'un fournisseur (AES), lisible une fois la clé saisie (`AesFournisseursUnlock` /
 * `AesFournisseursLock`), modifiable avec `fournisseurs_modification` (`fournisseurs/updateFournisseurAesData`).
 *
 * @param {object} props
 * @param {object} props.fournisseur Fournisseur affiché (données chiffrées déjà déchiffrées par le backend si la clé
 *        est fournie).
 * @param {Function} props.recharger Recharge la fiche (après modification, verrouillage ou déverrouillage).
 */
const FournisseurInfosAes = ({ fournisseur, recharger }) => {
    const [modeEdition, setModeEdition] = useState(false);
    const handleEdition = () => {
        setModeEdition(!modeEdition);
    };

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: yupResolver(fournisseurUpdateAesDataForm),
    });

    useEffect(() => {
        setValue('aesFournisseur', fournisseur.aesFournisseur);
    }, [fournisseur, setValue]);

    const [isLoading, setIsLoading] = useState(false);
    const modifierEntree = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/fournisseurs/updateFournisseurAesData', {
                idFournisseur: fournisseur.idFournisseur,
                aesFournisseur: data.aesFournisseur,
                aesToken: AesFournisseursService.aesToken,
            });

            setIsLoading(false);
            recharger();
            setModeEdition(false);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Card className="mb-3">
            <Card.Header className="p-2 border-bottom">
                <Flex>
                    <div className="p-2 flex-grow-1">Informations chiffrées</div>
                    <div className="p-2">
                        <Form.Check
                            type="switch"
                            id="defaultSwitch"
                            label="Modifier"
                            onChange={handleEdition}
                            checked={modeEdition}
                            disabled={
                                !HabilitationService.habilitations['fournisseurs_modification']
                            }
                        />
                    </div>
                </Flex>
            </Card.Header>
            <Card.Body>
                {AesFournisseursService.aesTokenValidUntil &&
                dayjs(AesFournisseursService.aesTokenValidUntil) > new Date() ? (
                    <>
                        {modeEdition ? (
                            <Form onSubmit={handleSubmit(modifierEntree)}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Informations chiffrées</Form.Label>
                                    <Form.Control
                                        size="sm"
                                        as="textarea"
                                        rows={10}
                                        name={'aesFournisseur'}
                                        id={'aesFournisseur'}
                                        {...register('aesFournisseur')}
                                    />
                                    <small className="text-danger">
                                        {errors.aesFournisseur?.message}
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
                        ) : (
                            nl2br(fournisseur.aesFournisseur || 'Aucune information chiffrée')
                        )}
                        <AesFournisseursLock recharger={recharger} />
                    </>
                ) : (
                    <AesFournisseursUnlock
                        recharger={recharger}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                    />
                )}
            </Card.Body>
        </Card>
    );
};

export default FournisseurInfosAes;
