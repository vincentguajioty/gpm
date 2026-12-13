import { useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import IconAlert from 'components/common/IconAlert';

import { Axios } from 'helpers/axios';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { utilisateurPasswordReinit } from 'helpers/yupValidationSchema';

/**
 * Demande de réinitialisation d'un mot de passe oublié : identifiant et adresse mail (`POST pwdReinitRequest`).
 * La réponse est la même que le compte existe ou non (le serveur ne le révèle pas) ; messages dédiés pour une demande
 * déjà en cours et pour un compte lié à l'annuaire (AD/LDAP), dont le mot de passe ne se gère pas dans GPM.
 */
const LoginPwdForgottenInit = () => {
    const [displayOption, setDisplayOption] = useState('formulaire');
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(utilisateurPasswordReinit),
    });

    const initReset = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('pwdReinitRequest', {
                identifiant: data.identifiant,
                mailPersonne: data.mailPersonne,
            });

            setDisplayOption(response.data.handleResult);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    switch (displayOption) {
        case 'formulaire':
            return (
                <>
                    <Form
                        onSubmit={handleSubmit(initReset)}
                        className="mb-3"
                    >
                        <Form.Group className="mb-3">
                            <Form.Label>Nom d'utilisateur</Form.Label>
                            <Form.Control
                                id="identifiant"
                                name="identifiant"
                                {...register('identifiant')}
                                type="text"
                            />
                            <small className="text-danger">{errors.identifiant?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Email associé</Form.Label>
                            <Form.Control
                                id="mailPersonne"
                                name="mailPersonne"
                                {...register('mailPersonne')}
                                type="text"
                            />
                            <small className="text-danger">{errors.mailPersonne?.message}</small>
                        </Form.Group>
                        <Button
                            variant="warning"
                            className="mt-3 w-100"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Réinitialiser le mot de passe'}
                        </Button>
                    </Form>
                </>
            );

        case 'mailEnvoye':
            // Réponse identique que le compte existe ou non (le serveur ne le révèle plus)
            return (
                <IconAlert variant="success">
                    Si ce nom d'utilisateur correspond à un compte local et que l'adresse est la
                    sienne, un mail contenant un lien (valable 30 minutes) vient de lui être envoyé.
                    Les comptes liés à l'annuaire (AD/LDAP) se gèrent auprès de votre
                    administrateur. Vous pouvez fermer cette page.
                </IconAlert>
            );

        case 'doublon':
            return (
                <IconAlert variant="warning">
                    Une demande de réinitialisation est déjà en cours pour ce compte.
                </IconAlert>
            );

        case 'userAD':
            return (
                <IconAlert variant="warning">
                    Votre compte est lié à un AD/LDAP, vous ne pouvez réinitialiser le mot de passe
                    directement dans l'application. Merci de contacter votre administrateur.
                </IconAlert>
            );

        case 'chargement':
            return <LoaderInfiniteLoop />;

        default:
            return (
                <IconAlert variant="danger">
                    Erreur dans le processus de réinitialisation (compte non-trouvé, envoi d'email
                    en erreur, ...).
                </IconAlert>
            );
    }
};

export default LoginPwdForgottenInit;
