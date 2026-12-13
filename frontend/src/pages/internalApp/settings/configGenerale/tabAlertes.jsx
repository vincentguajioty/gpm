import { useEffect } from 'react';
import { Form, Button } from 'react-bootstrap';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { configAlertesBenevolesForm } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';

/**
 * Onglet « Fonctionnalités bénévoles » : ce que l'espace public permet — alertes sur les lots, véhicules et
 * transmissions, rapports de consommation (validés automatiquement ou non), gestion des tenues
 * (`settingsTechniques/saveAlertesConfig`).
 *
 * @param {object} props
 * @param {object} props.config Configuration complète (`settingsTechniques/getConfigForAdmin`).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 * @param {boolean} props.isLoading Enregistrement en cours (boutons désactivés).
 * @param {(enCours: boolean) => void} props.setIsLoading Signale un enregistrement en cours.
 */
const ConfigGeneraleTabAlertes = ({ config, recharger, isLoading, setIsLoading }) => {
    const {
        handleSubmit,
        formState: { errors },
        setValue,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(configAlertesBenevolesForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const modifierEnBase = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/settingsTechniques/saveAlertesConfig', {
                alertes_benevoles_lots: data.alertes_benevoles_lots,
                alertes_benevoles_vehicules: data.alertes_benevoles_vehicules,
                alertes_benevoles_vhf: data.alertes_benevoles_vhf,
                tenues_benevoles_suivi: data.tenues_benevoles_suivi,
                consommation_benevoles: data.consommation_benevoles,
                consommation_benevoles_auto: data.consommation_benevoles_auto,
            });

            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    // Formulaire rempli à l'ouverture puis à chaque nouvelle valeur reçue (avant : fonction appelée par deux effets)
    useEffect(() => {
        setValue('alertes_benevoles_lots', config.alertes_benevoles_lots);
        setValue('alertes_benevoles_vehicules', config.alertes_benevoles_vehicules);
        setValue('alertes_benevoles_vhf', config.alertes_benevoles_vhf);
        setValue('tenues_benevoles_suivi', config.tenues_benevoles_suivi);
        setValue('consommation_benevoles', config.consommation_benevoles);
        setValue('consommation_benevoles_auto', config.consommation_benevoles_auto);
    }, [config, setValue]);

    return (
        <>
            <Form onSubmit={handleSubmit(modifierEnBase)}>
                <Form.Group className="mb-3">
                    <Form.Label>
                        Les utilisateurs non-authentifiés peuvent remonter des alertes sur:
                    </Form.Label>
                    <Form.Check
                        type="switch"
                        id="alertes_benevoles_lots"
                        name="alertes_benevoles_lots"
                        label="Les lots"
                        checked={!!valeurs.alertes_benevoles_lots}
                        onChange={() => {
                            setValue(
                                'alertes_benevoles_lots',
                                !getValues('alertes_benevoles_lots'),
                            );
                        }}
                    />
                    <small className="text-danger">{errors.alertes_benevoles_lots?.message}</small>
                    <Form.Check
                        type="switch"
                        id="alertes_benevoles_vehicules"
                        name="alertes_benevoles_vehicules"
                        label="Les véhicules"
                        checked={!!valeurs.alertes_benevoles_vehicules}
                        onChange={() => {
                            setValue(
                                'alertes_benevoles_vehicules',
                                !getValues('alertes_benevoles_vehicules'),
                            );
                        }}
                    />
                    <small className="text-danger">
                        {errors.alertes_benevoles_vehicules?.message}
                    </small>
                    <Form.Check
                        type="switch"
                        id="alertes_benevoles_vhf"
                        name="alertes_benevoles_vhf"
                        label="Les transmissions"
                        checked={!!valeurs.alertes_benevoles_vhf}
                        onChange={() => {
                            setValue('alertes_benevoles_vhf', !getValues('alertes_benevoles_vhf'));
                        }}
                    />
                    <small className="text-danger">{errors.alertes_benevoles_vhf?.message}</small>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>
                        Les utilisateurs non-authentifiés peuvent saisir des rapports de
                        consommation sur:
                    </Form.Label>
                    <Form.Check
                        type="switch"
                        id="consommation_benevoles"
                        name="consommation_benevoles"
                        label="Les lots"
                        checked={!!valeurs.consommation_benevoles}
                        onChange={() => {
                            setValue(
                                'consommation_benevoles',
                                !getValues('consommation_benevoles'),
                            );
                        }}
                    />
                    <small className="text-danger">{errors.consommation_benevoles?.message}</small>
                    <Form.Check
                        type="switch"
                        id="consommation_benevoles_auto"
                        name="consommation_benevoles_auto"
                        label="Les rapports sont automatiquement validés"
                        checked={!!valeurs.consommation_benevoles_auto}
                        onChange={() => {
                            setValue(
                                'consommation_benevoles_auto',
                                !getValues('consommation_benevoles_auto'),
                            );
                        }}
                    />
                    <small className="text-danger">
                        {errors.consommation_benevoles_auto?.message}
                    </small>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>
                        Les utilisateurs non-authentifiés peuvent interragir avec leur tenue:
                    </Form.Label>
                    <Form.Check
                        type="switch"
                        id="tenues_benevoles_suivi"
                        name="tenues_benevoles_suivi"
                        label="Accès aux tenues"
                        checked={!!valeurs.tenues_benevoles_suivi}
                        onChange={() => {
                            setValue(
                                'tenues_benevoles_suivi',
                                !getValues('tenues_benevoles_suivi'),
                            );
                        }}
                    />
                    <small className="text-danger">{errors.tenues_benevoles_suivi?.message}</small>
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

export default ConfigGeneraleTabAlertes;
