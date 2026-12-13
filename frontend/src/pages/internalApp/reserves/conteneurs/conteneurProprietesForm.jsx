import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Button, Form, Table } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import Select from 'react-select';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { conteneursUpdateForm } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Modification des propriétés d'un conteneur : libellé, lieu, date du dernier inventaire, fréquence d'inventaire,
 * disponibilité aux bénévoles pour le réapprovisionnement de consommables (`reserves/updateConteneur`).
 *
 * @param {object} props
 * @param {object} props.conteneur Conteneur chargé.
 * @param {(edition: boolean) => void} props.setModeEdition Quitte le mode modification.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const ConteneurProprietesForm = ({ conteneur, setModeEdition, recharger }) => {
    //formulaire d'ajout
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(conteneursUpdateForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const [lieux, setLieux] = useState([]);

    const loadForm = useCallback(
        async (estActif = () => true) => {
            try {
                setIsLoading(true);

                const getData = await Axios.get('/select/getLieux');
                if (!estActif()) {
                    return;
                }
                setLieux(getData.data);

                setValue('idLieu', conteneur.idLieu);
                setValue('libelleConteneur', conteneur.libelleConteneur);
                setValue(
                    'dateDernierInventaire',
                    conteneur.dateDernierInventaire != null
                        ? new Date(conteneur.dateDernierInventaire)
                        : null,
                );
                setValue('frequenceInventaire', conteneur.frequenceInventaire);
                setValue('dispoBenevoles', conteneur.dispoBenevoles ? true : false);

                setIsLoading(false);
            } catch (error) {
                console.log(error);
            }
        },
        [setValue, conteneur],
    );

    useChargement(loadForm);

    const updateConteneur = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/reserves/updateConteneur', {
                idConteneur: conteneur.idConteneur,
                idLieu: data.idLieu,
                libelleConteneur: data.libelleConteneur,
                dateDernierInventaire: data.dateDernierInventaire,
                frequenceInventaire: data.frequenceInventaire,
                dispoBenevoles: data.dispoBenevoles,
            });

            recharger();
            setModeEdition(false);
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    return isLoading ? (
        <LoaderInfiniteLoop />
    ) : (
        <Form onSubmit={handleSubmit(updateConteneur)}>
            <Table
                className="fs--1 mt-3"
                size="sm"
                responsive
            >
                <tbody>
                    <tr>
                        <td
                            className="bg-100"
                            style={{ width: '30%' }}
                        >
                            Libellé
                        </td>
                        <td>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="libelleConteneur"
                                id="libelleConteneur"
                                {...register('libelleConteneur')}
                            />
                            <small className="text-danger">
                                {errors.libelleConteneur?.message}
                            </small>
                        </td>
                    </tr>
                    <tr>
                        <td
                            className="bg-100"
                            style={{ width: '30%' }}
                        >
                            Lieu de stockage
                        </td>
                        <td>
                            <Select
                                id="idLieu"
                                name="idLieu"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun lieu selectionné"
                                options={lieux}
                                value={lieux.find((c) => c.value === valeurs.idLieu)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idLieu', val.value)
                                        : setValue('idLieu', null)
                                }
                            />
                            <small className="text-danger">{errors.idLieu?.message}</small>
                        </td>
                    </tr>
                    <tr>
                        <td
                            className="bg-100"
                            style={{ width: '30%' }}
                        >
                            Date du dernier inventaire
                        </td>
                        <td>
                            <DatePicker
                                selected={valeurs.dateDernierInventaire}
                                onChange={(date) => setValue('dateDernierInventaire', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errors.dateDernierInventaire?.message}
                            </small>
                        </td>
                    </tr>
                    <tr>
                        <td
                            className="bg-100"
                            style={{ width: '30%' }}
                        >
                            Fréquence d'inventaire (jours)
                        </td>
                        <td>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="frequenceInventaire"
                                id="frequenceInventaire"
                                {...register('frequenceInventaire')}
                            />
                            <small className="text-danger">
                                {errors.frequenceInventaire?.message}
                            </small>
                        </td>
                    </tr>
                    <tr>
                        <td
                            className="bg-100"
                            style={{ width: '30%' }}
                        >
                            Disponible aux bénévoles
                        </td>
                        <td>
                            <Form.Check
                                id="dispoBenevoles"
                                name="dispoBenevoles"
                                label="Réappro de consommables"
                                type="switch"
                                checked={!!valeurs.dispoBenevoles}
                                onChange={() => {
                                    setValue('dispoBenevoles', !getValues('dispoBenevoles'));
                                }}
                            />
                            <small className="text-danger">{errors.dispoBenevoles?.message}</small>
                        </td>
                    </tr>
                </tbody>
            </Table>
            <Button
                variant="primary"
                className="me-2 mb-1"
                type="submit"
                disabled={isLoading}
            >
                {isLoading ? 'Patientez...' : 'Enregistrer'}
            </Button>
        </Form>
    );
};

export default ConteneurProprietesForm;
