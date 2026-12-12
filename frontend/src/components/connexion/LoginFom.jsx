import { useState, useRef } from 'react';
import { Link, Navigate } from 'react-router';
import { Button, Form } from 'react-bootstrap';
import ReCAPTCHA from 'react-google-recaptcha';

import HabilitationService from 'services/habilitationsService';
import ConfigurationService from 'services/configurationService';

import { Axios } from 'helpers/axios';

const LoginForm = ({ hasLabel = false }) => {
    // State
    const [identifiant, setIdentifiant] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [mfa, setMfa] = useState('');
    const [reCaptchaToken, setReCaptchaToken] = useState('');

    const [loginStatus, setLoginStatus] = useState(false);
    const [redirectToCGU, setRedirectToCGU] = useState(false);
    const [erreurDeConnexion, setErreurDeConnexion] = useState(false);
    // Champ MFA affiché quand le serveur le demande, une fois le mot de passe validé
    const [showFMA, setShowFMA] = useState(false);
    // Mot de passe provisoire : le serveur demande d'en choisir un nouveau avant d'ouvrir la session
    const [changementMotDePasse, setChangementMotDePasse] = useState(false);
    const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
    const [confirmationMotDePasse, setConfirmationMotDePasse] = useState('');
    const [messageServeur, setMessageServeur] = useState('');
    const recaptchaRef = useRef(null);

    const [seSouvenir, setSeSouvenir] = useState(window.__ENV__.LOGIN_REMEMBER_DEFAULT);

    const [isLoading, setIsLoading] = useState(false);

    // Handler
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (changementMotDePasse && nouveauMotDePasse !== confirmationMotDePasse) {
            setMessageServeur('Les mots de passe ne correspondent pas');
            return;
        }
        try {
            setIsLoading(true);
            setErreurDeConnexion(false);
            setMessageServeur('');
            const response = await Axios.post('login', {
                identifiant: identifiant,
                motDePasse: motDePasse,
                mfa: mfa,
                reCaptchaToken: reCaptchaToken,
                nouveauMotDePasse: changementMotDePasse ? nouveauMotDePasse : undefined,
            });

            // Un jeton reCAPTCHA ne sert qu'une fois : la case est à cocher de nouveau après chaque tentative
            if (recaptchaRef.current) {
                recaptchaRef.current.reset();
            }
            setReCaptchaToken('');

            if (response.data.auth !== true) {
                setLoginStatus(false);
                if (response.data.mfaRequis) {
                    setShowFMA(true);
                    setMessageServeur(response.data.message || '');
                } else if (response.data.changementMotDePasse) {
                    setChangementMotDePasse(true);
                    setMessageServeur(response.data.message || '');
                } else {
                    setErreurDeConnexion(true);
                }
                setIsLoading(false);
            } else {
                HabilitationService.setSeSouvenir(seSouvenir);
                HabilitationService.setToken(response.data.token);
                HabilitationService.setTokenValidUntil(response.data.tokenValidUntil);
                HabilitationService.setRefreshToken(response.data.refreshToken);
                HabilitationService.setHabilitations(response.data.habilitations);

                if (response.data.disclaimerAccept == true) {
                    setLoginStatus(true);
                } else {
                    setRedirectToCGU(true);
                }
            }
        } catch (e) {
            if (recaptchaRef.current) {
                recaptchaRef.current.reset();
            }
            setReCaptchaToken('');
            if (e.response && e.response.status === 429) {
                // Limitation de débit : trop de tentatives échouées depuis cette adresse
                setMessageServeur(
                    (e.response.data && e.response.data.message) ||
                        'Trop de tentatives, veuillez réessayer plus tard',
                );
            } else {
                setErreurDeConnexion(true);
            }
            setIsLoading(false);
            console.log(e);
        }
    };

    return (
        <>
            <Form
                onSubmit={handleSubmit}
                className="mb-3"
            >
                <Form.Group className="mb-3">
                    {hasLabel && <Form.Label>Nom d'utilisateur</Form.Label>}
                    <Form.Control
                        placeholder={!hasLabel ? 'Identifiant' : ''}
                        value={identifiant}
                        name="identifiant"
                        onChange={(e) => setIdentifiant(e.target.value)}
                        readOnly={changementMotDePasse}
                        type="text"
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    {hasLabel && <Form.Label>Mot de passe</Form.Label>}
                    <Form.Control
                        placeholder={!hasLabel ? 'Mot de passe' : ''}
                        value={motDePasse}
                        name="motDePasse"
                        onChange={(e) => setMotDePasse(e.target.value)}
                        readOnly={changementMotDePasse}
                        type="password"
                    />
                </Form.Group>

                {changementMotDePasse ? (
                    <>
                        <Form.Group className="mb-3">
                            {hasLabel && <Form.Label>Nouveau mot de passe</Form.Label>}
                            <Form.Control
                                placeholder={
                                    !hasLabel ? 'Nouveau mot de passe (10 caractères minimum)' : ''
                                }
                                value={nouveauMotDePasse}
                                name="nouveauMotDePasse"
                                onChange={(e) => setNouveauMotDePasse(e.target.value)}
                                type="password"
                                autoComplete="new-password"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            {hasLabel && <Form.Label>Confirmer le nouveau mot de passe</Form.Label>}
                            <Form.Control
                                placeholder={!hasLabel ? 'Confirmer le nouveau mot de passe' : ''}
                                value={confirmationMotDePasse}
                                name="confirmationMotDePasse"
                                onChange={(e) => setConfirmationMotDePasse(e.target.value)}
                                type="password"
                                autoComplete="new-password"
                            />
                        </Form.Group>
                    </>
                ) : null}

                {showFMA ? (
                    <Form.Group className="mb-3">
                        {hasLabel && <Form.Label>Code MFA</Form.Label>}
                        <Form.Control
                            placeholder={!hasLabel ? 'Code MFA' : ''}
                            value={mfa}
                            name="mfa"
                            onChange={(e) => setMfa(e.target.value)}
                            type="text"
                        />
                    </Form.Group>
                ) : null}

                <Form.Group className="mb-3">
                    <Form.Check
                        type="switch"
                        id="seSouvenir"
                        name="seSouvenir"
                        label="Rester connecté"
                        checked={seSouvenir}
                        onChange={() => {
                            setSeSouvenir(!seSouvenir);
                        }}
                    />
                </Form.Group>

                {window.__ENV__.APP_RECAPTCHA_ENABLED ? (
                    <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey={window.__ENV__.APP_RECAPTCHA_SITEKEY}
                        onChange={(token) => setReCaptchaToken(token)}
                        onExpired={() => setReCaptchaToken('')}
                    />
                ) : null}

                <Form.Group>
                    {erreurDeConnexion && (
                        <>
                            <center>Echec de la connexion</center>
                        </>
                    )}
                    {messageServeur && (
                        <>
                            <center>{messageServeur}</center>
                        </>
                    )}
                    <Button
                        type="submit"
                        color="primary"
                        className="mt-3 w-100"
                        disabled={
                            !identifiant ||
                            !motDePasse ||
                            isLoading ||
                            (changementMotDePasse &&
                                (!nouveauMotDePasse || !confirmationMotDePasse)) ||
                            (window.__ENV__.APP_RECAPTCHA_ENABLED && !reCaptchaToken)
                        }
                    >
                        {isLoading
                            ? 'Chargement ...'
                            : changementMotDePasse
                              ? 'Changer le mot de passe et se connecter'
                              : 'Se connecter'}
                    </Button>
                </Form.Group>

                {loginStatus && (
                    <Navigate
                        replace
                        to="/home"
                    />
                )}
                {redirectToCGU && (
                    <Navigate
                        replace
                        to="/cguAtLogin"
                    />
                )}
            </Form>

            {ConfigurationService.config['resetPassword'] ? (
                <center>
                    <Link to="/mdpOublie">Mot de passe oublié</Link>
                </center>
            ) : null}
        </>
    );
};

export default LoginForm;
