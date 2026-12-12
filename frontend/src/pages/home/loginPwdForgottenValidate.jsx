import { useState, useEffect } from 'react';
import { Form, Button } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import IconAlert from 'components/common/IconAlert';

import { Axios } from 'helpers/axios';

// Fin de la réinitialisation par le lien reçu par mail : l'utilisateur choisit son nouveau mot de passe (avant : le
// mot de passe devenait l'identifiant). Le lien ne sert qu'une fois.
const LoginPwdForgottenValidate = ({ token }) => {
    const [displayOption, setDisplayOption] = useState('loading');
    const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setLoading] = useState(false);

    const envoyer = async (motDePasse) => {
        try {
            const response = await Axios.post('pwdReinitValidate', {
                token: token,
                nouveauMotDePasse: motDePasse,
            });
            setMessage(response.data.message || '');
            setDisplayOption(response.data.handleResult);
        } catch (error) {
            setDisplayOption('erreur');
            console.log(error);
        }
    };

    useEffect(() => {
        envoyer(undefined);
    }, []);

    const valider = async (e) => {
        e.preventDefault();
        if (nouveauMotDePasse !== confirmation) {
            setMessage('Les mots de passe ne correspondent pas');
            return;
        }
        setLoading(true);
        await envoyer(nouveauMotDePasse);
        setLoading(false);
    };

    switch (displayOption) {
        case 'loading':
            return <LoaderInfiniteLoop />;

        case 'formulaire':
            return (
                <Form
                    onSubmit={valider}
                    className="mb-3"
                    autoComplete="off"
                >
                    <Form.Group className="mb-3">
                        <Form.Label>Nouveau mot de passe (10 caractères minimum)</Form.Label>
                        <Form.Control
                            type="password"
                            autoComplete="new-password"
                            value={nouveauMotDePasse}
                            onChange={(e) => setNouveauMotDePasse(e.target.value)}
                        />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Confirmer le nouveau mot de passe</Form.Label>
                        <Form.Control
                            type="password"
                            autoComplete="new-password"
                            value={confirmation}
                            onChange={(e) => setConfirmation(e.target.value)}
                        />
                    </Form.Group>
                    {message && <p className="text-danger">{message}</p>}
                    <Button
                        variant="warning"
                        className="mt-3 w-100"
                        type="submit"
                        disabled={isLoading || !nouveauMotDePasse || !confirmation}
                    >
                        {isLoading ? 'Patientez...' : 'Enregistrer le nouveau mot de passe'}
                    </Button>
                </Form>
            );

        case 'reussite':
            return (
                <IconAlert variant="success">
                    Votre mot de passe est modifié. Un email de confirmation va vous être envoyé.
                    Vous pouvez dès à présent vous connecter <a href="/login">ici</a>.
                </IconAlert>
            );

        case 'echec':
            return (
                <IconAlert variant="warning">
                    Ce lien de réinitialisation n'est pas valide : il a expiré (30 minutes) ou a
                    déjà été utilisé. Vous pouvez faire une nouvelle demande, ou vous rapprocher de
                    votre administrateur.
                </IconAlert>
            );

        default:
            return (
                <IconAlert variant="danger">
                    Erreur dans le processus de réinitialisation.
                </IconAlert>
            );
    }
};

export default LoginPwdForgottenValidate;
