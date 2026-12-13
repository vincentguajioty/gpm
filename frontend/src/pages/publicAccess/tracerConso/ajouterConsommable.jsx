import { useState, useEffect, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Form, Button } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import FalconComponentCard from 'components/common/FalconComponentCard';
import Select from 'react-select';
import dynamicSort from 'helpers/dynamicSort';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { consommationPubliqueAjoutMateriel } from 'helpers/yupValidationSchema';

/**
 * Carte « J'ai utilisé du matériel » : matériel (catalogue public, les plus utilisés en premier), lot d'où il
 * vient (raccourcis vers les lots déjà cités dans le rapport), quantité ; envoyé aux participants
 * (`consommation_addElement`).
 *
 * @param {object} props
 * @param {import('socket.io-client').Socket} props.socket Connexion temps réel au salon de la consommation : les
 *        modifications des autres participants arrivent sans recharger.
 * @param {number|string} props.idConsommation Rapport de consommation.
 * @param {Array<{value: number, label: string}>} [props.lotsImpactes=[]] Lots déjà cités dans le rapport.
 */
const AjouterConsommable = ({ socket, idConsommation, lotsImpactes = [] }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [catalogue, setCatalogue] = useState([]);
    const [catalogueQuickSelect, setCatalogueQuickSelect] = useState([]);
    const [lots, setLots] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getForSelect = await Axios.get('/select/getPublicCatalogueMateriel');
            if (!estActif()) {
                return;
            }
            setCatalogue(getForSelect.data);
            setCatalogueQuickSelect(
                getForSelect.data
                    .filter((elem) => elem.frequenceRapportConso >= 10)
                    .sort(dynamicSort('-frequenceRapportConso'))
                    .slice(0, 5),
            );

            getForSelect = await Axios.get('/select/getLotsPublics');
            if (!estActif()) {
                return;
            }
            setLots(getForSelect.data);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(consommationPubliqueAjoutMateriel),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    useChargement(initPage);

    useEffect(() => {
        setValue('idLot', null);
    }, [valeurs.idMaterielCatalogue, setValue]);
    useEffect(() => {
        setValue('quantiteConsommation', null);
    }, [valeurs.idLot, setValue]);

    const ajouterConso = async (data) => {
        try {
            setIsLoading(true);

            await socket.emit('consommation_addElement', {
                idConsommation: idConsommation,
                idMaterielCatalogue: data.idMaterielCatalogue,
                idLot: data.idLot,
                quantiteConsommation: data.quantiteConsommation,
            });

            reset();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <FalconComponentCard>
            <FalconComponentCard.Header title="J'ai utilisé du matériel" />
            <FalconComponentCard.Body>
                {isLoading ? (
                    <LoaderInfiniteLoop />
                ) : (
                    <Form onSubmit={handleSubmit(ajouterConso)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Qu'avez-vous utilisé ?</Form.Label>
                            <Select
                                id="idMaterielCatalogue"
                                name="idMaterielCatalogue"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun élément selectionné"
                                options={catalogue}
                                value={catalogue.find(
                                    (c) => c.value === valeurs.idMaterielCatalogue,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idMaterielCatalogue', val.value)
                                        : setValue('idMaterielCatalogue', null)
                                }
                            />
                            <small className="text-danger">
                                {errors.idMaterielCatalogue?.message}
                            </small>
                            {valeurs.idMaterielCatalogue == null
                                ? catalogueQuickSelect.map((cat) => {
                                      return (
                                          <Button
                                              key={cat.value}
                                              className="mt-1 me-1"
                                              variant="outline-info"
                                              size="sm"
                                              onClick={() => {
                                                  setValue('idMaterielCatalogue', cat.value);
                                              }}
                                          >
                                              {cat.label}
                                          </Button>
                                      );
                                  })
                                : null}
                        </Form.Group>

                        {valeurs.idMaterielCatalogue && valeurs.idMaterielCatalogue > 0 ? (
                            <>
                                <Form.Group className="mb-3">
                                    <Form.Label>Où l'avez vous pris ?</Form.Label>
                                    <Select
                                        id="idLot"
                                        name="idLot"
                                        size="sm"
                                        classNamePrefix="react-select"
                                        closeMenuOnSelect={true}
                                        isClearable={true}
                                        isSearchable={false}
                                        isDisabled={isLoading}
                                        placeholder="Aucun emplacement selectionné"
                                        options={lots}
                                        value={lots.find((c) => c.value === valeurs.idLot)}
                                        onChange={(val) =>
                                            val != null
                                                ? setValue('idLot', val.value)
                                                : setValue('idLot', null)
                                        }
                                    />
                                    <small className="text-danger">{errors.idLot?.message}</small>
                                    {valeurs.idLot == null
                                        ? lotsImpactes.map((lot) => {
                                              return (
                                                  <Button
                                                      key={lot.value}
                                                      className="mt-1 me-1"
                                                      variant="outline-info"
                                                      size="sm"
                                                      onClick={() => {
                                                          setValue('idLot', lot.value);
                                                      }}
                                                  >
                                                      {lot.label}
                                                  </Button>
                                              );
                                          })
                                        : null}
                                </Form.Group>

                                {valeurs.idLot && valeurs.idLot > 0 ? (
                                    <>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Quelle quantité ?</Form.Label>
                                            <Form.Control
                                                size="sm"
                                                type="number"
                                                min="1"
                                                name="quantiteConsommation"
                                                id="quantiteConsommation"
                                                {...register('quantiteConsommation')}
                                            />
                                            <small className="text-danger">
                                                {errors.quantiteConsommation?.message}
                                            </small>
                                            {valeurs.quantiteConsommation == null
                                                ? [1, 2, 5, 10].map((value) => {
                                                      return (
                                                          <Button
                                                              key={value}
                                                              className="mt-1 me-1"
                                                              variant="outline-info"
                                                              size="sm"
                                                              onClick={() => {
                                                                  setValue(
                                                                      'quantiteConsommation',
                                                                      value,
                                                                  );
                                                              }}
                                                          >
                                                              {value}
                                                          </Button>
                                                      );
                                                  })
                                                : null}
                                        </Form.Group>

                                        {valeurs.quantiteConsommation &&
                                        valeurs.quantiteConsommation > 0 ? (
                                            <div className="d-grid gap-2 mt-3">
                                                <Button
                                                    variant="primary"
                                                    className="me-2 mb-1"
                                                    type="submit"
                                                    disabled={isLoading}
                                                >
                                                    {isLoading ? 'Patientez...' : 'Ajouter'}
                                                </Button>
                                            </div>
                                        ) : null}
                                    </>
                                ) : null}
                            </>
                        ) : null}
                    </Form>
                )}
            </FalconComponentCard.Body>
        </FalconComponentCard>
    );
};

export default AjouterConsommable;
