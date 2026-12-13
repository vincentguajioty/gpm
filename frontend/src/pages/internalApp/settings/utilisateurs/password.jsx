import { useState } from 'react';
import { useNavigate } from 'react-router';
import FalconComponentCard from 'components/common/FalconComponentCard';
import { Form, Button } from 'react-bootstrap';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { utilisateurPasswordChange } from 'helpers/yupValidationSchema';

// Changement de son propre mot de passe (le serveur prend le compte dans le jeton). Le changement d'un mot de passe
// provisoire se fait à la connexion (formulaire de connexion), plus ici.
/**
 * Changement du mot de passe : ancien, nouveau (10 caractères au moins), confirmation (`updatePassword`) ; ferme
 * toutes les sessions de l'utilisateur.
 *
 * @param {object} props
 * @param {'box'|'flat'} props.layout Présentation : dans une carte, ou sans cadre.
 * @param {string|false} [props.redirectTarget=false] Adresse ouverte après le changement.
 */
const Password = ({ layout, redirectTarget = false }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [erreurServeur, setErreurServeur] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(utilisateurPasswordChange),
    });

    const navigate = useNavigate();
    const savePassword = async (data) => {
        setIsLoading(true);
        setErreurServeur('');
        try {
            const requeteUpdate = await Axios.post('updatePassword', {
                oldPwd: data.oldPwd,
                newPwd: data.newPwd,
            });

            if (requeteUpdate.status == 201) {
                reset();
                if (redirectTarget) {
                    navigate(redirectTarget);
                }
            }

            setIsLoading(false);
        } catch (e) {
            const statut = e?.response?.status;
            setErreurServeur(
                statut == 403
                    ? 'Ancien mot de passe incorrect'
                    : e?.response?.data?.message || "Le mot de passe n'a pas pu être modifié",
            );
            setIsLoading(false);
            console.log(e);
        }
    };

    if (layout == 'box') {
        return (
            <>
                <FalconComponentCard>
                    <FalconComponentCard.Header title="Modifier mon mot de passe"></FalconComponentCard.Header>
                    <FalconComponentCard.Body>
                        {HabilitationService.habilitations.isActiveDirectory ? (
                            "Merci de mettre à jour votre mot de passe dans l'AD"
                        ) : (
                            <>
                                <center className="mb-2">
                                    <i>Changer ce paramètre va déconnecter toutes vos sessions</i>
                                </center>
                                <Form
                                    onSubmit={handleSubmit(savePassword)}
                                    autoComplete="off"
                                >
                                    <Form.Group className="mb-3">
                                        <Form.Label>Ancien mot de passe</Form.Label>
                                        <Form.Control
                                            type="password"
                                            name="oldPwd"
                                            id="oldPwd"
                                            {...register('oldPwd')}
                                        />
                                        <small className="text-danger">
                                            {errors.oldPwd?.message}
                                        </small>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Nouveau mot de passe</Form.Label>
                                        <Form.Control
                                            type="password"
                                            name="newPwd"
                                            id="newPwd"
                                            {...register('newPwd')}
                                        />
                                        <small className="text-danger">
                                            {errors.newPwd?.message}
                                        </small>
                                    </Form.Group>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Confirmer le nouveau mot de passe</Form.Label>
                                        <Form.Control
                                            type="password"
                                            name="newPwdConfirmed"
                                            id="newPwdConfirmed"
                                            {...register('newPwdConfirmed')}
                                        />
                                        <small className="text-danger">
                                            {errors.newPwdConfirmed?.message}
                                        </small>
                                    </Form.Group>
                                    {erreurServeur && (
                                        <p className="text-danger">{erreurServeur}</p>
                                    )}
                                    <Button
                                        variant="primary"
                                        className="me-2 mb-1"
                                        type="submit"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Patientez...' : 'Modifier'}
                                    </Button>
                                </Form>
                            </>
                        )}
                    </FalconComponentCard.Body>
                </FalconComponentCard>
            </>
        );
    }

    if (layout == 'flat') {
        return (
            <>
                {HabilitationService.habilitations.isActiveDirectory ? (
                    "Merci de mettre à jour votre mot de passe dans l'AD"
                ) : (
                    <Form
                        onSubmit={handleSubmit(savePassword)}
                        autoComplete="off"
                    >
                        <Form.Group className="mb-3">
                            <Form.Label>Ancien mot de passe</Form.Label>
                            <Form.Control
                                type="password"
                                name="oldPwd"
                                id="oldPwd"
                                {...register('oldPwd')}
                            />
                            <small className="text-danger">{errors.oldPwd?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Nouveau mot de passe</Form.Label>
                            <Form.Control
                                type="password"
                                name="newPwd"
                                id="newPwd"
                                {...register('newPwd')}
                            />
                            <small className="text-danger">{errors.newPwd?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Confirmer le nouveau mot de passe</Form.Label>
                            <Form.Control
                                type="password"
                                name="newPwdConfirmed"
                                id="newPwdConfirmed"
                                {...register('newPwdConfirmed')}
                            />
                            <small className="text-danger">{errors.newPwdConfirmed?.message}</small>
                        </Form.Group>
                        {erreurServeur && <p className="text-danger">{erreurServeur}</p>}
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Enregistrer'}
                        </Button>
                    </Form>
                )}
            </>
        );
    }
};

export default Password;
