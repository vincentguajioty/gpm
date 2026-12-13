import { useEffect } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { configCnilForm } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';

/**
 * Onglet « CNIL » : adresse du référent CNIL et conditions générales d'utilisation
 * (`settingsTechniques/saveCnilConfig`). Une modification remet à zéro l'acceptation des CGU et déconnecte tous les
 * utilisateurs.
 *
 * @param {object} props
 * @param {object} props.config Configuration complète (`settingsTechniques/getConfigForAdmin`).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 * @param {boolean} props.isLoading Enregistrement en cours (boutons désactivés).
 * @param {(enCours: boolean) => void} props.setIsLoading Signale un enregistrement en cours.
 */
const ConfigGeneraleTabCNIL = ({ config, recharger, isLoading, setIsLoading }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: yupResolver(configCnilForm),
    });

    const modifierEnBase = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/settingsTechniques/saveCnilConfig', {
                mailcnil: data.mailcnil,
                cnilDisclaimer: data.cnilDisclaimer,
            });

            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    // Formulaire rempli à l'ouverture puis à chaque nouvelle valeur reçue (avant : fonction appelée par deux effets)
    useEffect(() => {
        setValue('mailcnil', config.mailcnil);
        setValue('cnilDisclaimer', config.cnilDisclaimer);
    }, [config, setValue]);

    return (
        <>
            <Alert variant="warning">
                La modification de l'un de ces élément entrainera une remise à zéro des acceptation
                des CGU pour tous les utilisateurs. Tous les utilisateurs seront déconnectés de la
                plateforme. Lors de leur reconnexion, ils devront accepter les CGU à nouveau.
            </Alert>

            <Form onSubmit={handleSubmit(modifierEnBase)}>
                <Form.Group className="mb-3">
                    <Form.Label>Adresse mail du référent CNIL:</Form.Label>
                    <Form.Control
                        size="sm"
                        type="email"
                        name="mailcnil"
                        id="mailcnil"
                        {...register('mailcnil')}
                    />
                    <small className="text-danger">{errors.mailcnil?.message}</small>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Conditions générales d'utilisation:</Form.Label>
                    <Form.Control
                        size="sm"
                        as="textarea"
                        rows={15}
                        name="cnilDisclaimer"
                        id="cnilDisclaimer"
                        {...register('cnilDisclaimer')}
                    />
                    <small className="text-danger">{errors.cnilDisclaimer?.message}</small>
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
        </>
    );
};

export default ConfigGeneraleTabCNIL;
