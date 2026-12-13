import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import FalconComponentCard from 'components/common/FalconComponentCard';
import { Form, Button, Alert } from 'react-bootstrap';
import Select from 'react-select';
import IconButton from 'components/common/IconButton';

import { Axios } from 'helpers/axios';
import useChargement from 'hooks/useChargement';
import HabilitationService from 'services/habilitationsService';
import { fermerSessionDeleguee } from 'helpers/delegation';

import { useForm, useWatch } from 'react-hook-form';

/**
 * Attente.
 *
 * @param {number} ms Durée, en millisecondes.
 * @returns {Promise<void>}
 */
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Carte des accès d'un utilisateur (`annuaire_modification`) : profils, liaison à l'annuaire (AD/LDAP) ou non,
 * réinitialisation du mot de passe d'un compte local (mot de passe provisoire affiché une seule fois, sessions
 * fermées), et délégation (`delegation` : connexion en tant que cet utilisateur, puis accueil).
 *
 * @param {object} props
 * @param {object} props.personne Utilisateur chargé (`settingsUtilisateurs/getOneUser`).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const UtilisateurAccess = ({ personne, recharger }) => {
    const { handleSubmit, setValue, control } = useForm();
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const [profils, setProfils] = useState([]);
    // Rechargé avec la fiche : après recharger(), le parent fournit une nouvelle personne
    const charger = useCallback(
        async (estActif = () => true) => {
            const getData = await Axios.get('/profils/getProfils');
            if (!estActif()) return;
            setProfils(getData.data);
            setValue('profils', personne.profils);
        },
        [personne.profils, setValue],
    );
    useChargement(charger);

    const unlinkAD = async () => {
        try {
            await Axios.post('settingsUtilisateurs/unlinkAD', {
                idPersonne: personne.idPersonne,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    const linkAD = async () => {
        try {
            await Axios.post('settingsUtilisateurs/linkAD', {
                idPersonne: personne.idPersonne,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    // Réinitialisation par l'administrateur : mot de passe provisoire aléatoire, affiché une seule fois, que
    // l'utilisateur devra changer à sa prochaine connexion (avant : mot de passe = identifiant)
    const [resetFeedBack, setResetFeedBack] = useState();
    const [motDePasseProvisoire, setMotDePasseProvisoire] = useState();
    const resetPassword = async () => {
        try {
            setResetFeedBack();
            setMotDePasseProvisoire();
            const response = await Axios.post('settingsUtilisateurs/pwdReinitAdmin', {
                idPersonne: personne.idPersonne,
            });
            setMotDePasseProvisoire(response.data.motDePasseProvisoire);
            setResetFeedBack(response.data.handleResult);
        } catch (error) {
            setResetFeedBack('echec');
            console.log(error);
        }
    };
    const renderResetFeedback = () => {
        switch (resetFeedBack) {
            case 'userAD':
                return (
                    <Alert variant="warning">
                        Cet utilisateur est rattaché à l'AD, son mot de passe ne peut donc pas être
                        réinitialisé.
                    </Alert>
                );

            case 'reussite':
                return (
                    <Alert variant="success">
                        <p>
                            Mot de passe réinitialisé et sessions de l'utilisateur fermées. Mot de
                            passe provisoire, affiché une seule fois, à lui communiquer :
                        </p>
                        <p className="text-center fs-1 font-monospace user-select-all">
                            {motDePasseProvisoire}
                        </p>
                        <p className="mb-0">
                            Il devra choisir un nouveau mot de passe à sa prochaine connexion.
                        </p>
                    </Alert>
                );

            case 'echec':
                return (
                    <Alert variant="danger">Erreur technique lors de la réinitialisation.</Alert>
                );

            default:
                return null;
        }
    };

    const updateProfils = async (data) => {
        try {
            await Axios.post('settingsUtilisateurs/updateProfils', {
                idPersonne: personne.idPersonne,
                profils: data.profils,
            });

            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    const navigate = useNavigate();
    const [delegationLoading, setDelegationLoading] = useState(false);
    const delegation = async () => {
        try {
            setDelegationLoading(true);
            HabilitationService.saveBeforeDelegate();

            const response = await Axios.post('settingsUtilisateurs/delegate', {
                idPersonne: personne.idPersonne,
            });

            if (!response.data.auth == true) {
                await fermerSessionDeleguee();
                setDelegationLoading(false);
            } else {
                HabilitationService.setToken(response.data.token);
                HabilitationService.setTokenValidUntil(response.data.tokenValidUntil);
                HabilitationService.setRefreshToken(response.data.refreshToken);
                HabilitationService.setHabilitations(response.data.habilitations);

                sessionStorage.setItem('homeNeedRefresh', 1);

                await sleep(1000);
                navigate('/home');
            }
        } catch (error) {
            console.log(error);
            await fermerSessionDeleguee();
            setDelegationLoading(false);
            location.reload();
        }
    };

    return (
        <>
            <FalconComponentCard>
                <FalconComponentCard.Header title="Accès et profils"></FalconComponentCard.Header>
                <FalconComponentCard.Body>
                    {personne.isActiveDirectory ? (
                        <>
                            <Alert variant="info">
                                Ce compte est lié à l'AD. La gestion des profils et du mot de passe
                                est faite directement dans l'AD.
                            </Alert>

                            <Form.Group className="mb-3">
                                <Form.Label>Profils actifs récupérés de l'AD:</Form.Label>
                                <Select
                                    id="profils"
                                    name="profils"
                                    size="sm"
                                    className="mb-2"
                                    closeMenuOnSelect={false}
                                    placeholder="Ajoutez des balises ici"
                                    options={profils}
                                    isMulti
                                    classNamePrefix="react-select"
                                    value={valeurs.profils}
                                    onChange={(selected) => setValue('profils', selected)}
                                    isDisabled={true}
                                />
                            </Form.Group>
                            <IconButton
                                icon="unlink"
                                variant="warning"
                                onClick={unlinkAD}
                            >
                                Délier de l'AD
                            </IconButton>
                        </>
                    ) : (
                        <>
                            <Alert variant="secondary">Compte local</Alert>
                            <IconButton
                                icon="link"
                                variant="info"
                                onClick={linkAD}
                                className="me-1 mb-1"
                            >
                                Lier à l'AD
                            </IconButton>
                            <IconButton
                                icon="key"
                                variant="info"
                                onClick={resetPassword}
                                className="me-1 mb-1"
                            >
                                Réinitialiser le mot de passe
                            </IconButton>
                            {renderResetFeedback()}
                            <hr />
                            <Form onSubmit={handleSubmit(updateProfils)}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Profils actifs:</Form.Label>
                                    <Select
                                        id="profils"
                                        name="profils"
                                        size="sm"
                                        className="mb-2"
                                        closeMenuOnSelect={false}
                                        placeholder="Ajoutez des balises ici"
                                        options={profils}
                                        isMulti
                                        classNamePrefix="react-select"
                                        value={valeurs.profils}
                                        onChange={(selected) => setValue('profils', selected)}
                                    />
                                </Form.Group>
                                <Button
                                    variant="primary"
                                    className="me-2 mb-1"
                                    size="sm"
                                    type="submit"
                                    disabled={
                                        !HabilitationService.habilitations['annuaire_modification']
                                    }
                                >
                                    Appliquer
                                </Button>
                            </Form>
                        </>
                    )}

                    {HabilitationService.habilitations['delegation'] &&
                    !HabilitationService.delegationActive ? (
                        <>
                            <hr />
                            <IconButton
                                icon="user-secret"
                                variant="outline-warning"
                                onClick={delegation}
                                className="me-1 mb-1"
                                disabled={delegationLoading}
                            >
                                {delegationLoading ? 'Chargement ...' : 'Se connecter entant que'}
                            </IconButton>
                        </>
                    ) : null}
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default UtilisateurAccess;
