import { useEffect } from 'react';
import { Form } from 'react-bootstrap';
import Select from 'react-select';
import dayjs from 'helpers/dates';

/**
 * Étape 1 du transfert : réserve source, et détails de l'élément choisi.
 *
 * @param {object} props
 * @param {Function} props.setValue `setValue` du formulaire de transfert (react-hook-form).
 * @param {object} props.errors Erreurs du formulaire.
 * @param {object} props.valeurs Valeurs courantes du formulaire.
 * @param {Array<object>} props.reserves Réserves qui contiennent ce matériel.
 */
const TransfertsMaterielsOpeStep1 = ({ setValue, errors, valeurs, reserves }) => {
    useEffect(() => {
        setValue('step', 1);
    }, [setValue]);

    useEffect(() => {
        if (valeurs.idReserveElement > 0) {
            setValue(
                'quantiteReserve',
                reserves.filter((res) => res.idReserveElement == valeurs.idReserveElement)[0]
                    .quantiteReserve,
            );
        } else {
            setValue('quantiteReserve', null);
        }
    }, [valeurs.idReserveElement, reserves, setValue]);

    return (
        <>
            <Form.Group className="mb-3">
                <Form.Label>Source du transfert:</Form.Label>
                <Select
                    id="idReserveElement"
                    name="idReserveElement"
                    size="sm"
                    classNamePrefix="react-select"
                    closeMenuOnSelect={true}
                    isClearable={true}
                    isSearchable={true}
                    placeholder="Aucun élément selectionné"
                    options={reserves}
                    isOptionDisabled={(option) => option.inventaireEnCours}
                    value={reserves.find((c) => c.value === valeurs.idReserveElement)}
                    onChange={(val) =>
                        val != null
                            ? setValue('idReserveElement', val.value)
                            : setValue('idReserveElement', null)
                    }
                />
                <small className="text-danger">{errors.idReserveElement?.message}</small>
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Détails de l'élément selectionné:</Form.Label>
                {valeurs.idReserveElement > 0 ? (
                    <>
                        <Form.Control
                            className="mb-1"
                            size="sm"
                            type="text"
                            value={
                                'Element: ' +
                                reserves.filter(
                                    (res) => res.idReserveElement == valeurs.idReserveElement,
                                )[0].libelleMateriel
                            }
                            disabled
                        />
                        <Form.Control
                            className="mb-1"
                            size="sm"
                            type="text"
                            value={
                                'Conteneur: ' +
                                reserves.filter(
                                    (res) => res.idReserveElement == valeurs.idReserveElement,
                                )[0].libelleConteneur
                            }
                            disabled
                        />
                        <Form.Control
                            className="mb-1"
                            size="sm"
                            type="text"
                            value={
                                'Stock actuel: ' +
                                reserves.filter(
                                    (res) => res.idReserveElement == valeurs.idReserveElement,
                                )[0].quantiteReserve +
                                ' éléments'
                            }
                            disabled
                        />
                        <Form.Control
                            className="mb-1"
                            size="sm"
                            type="text"
                            value={
                                'Péremption: ' +
                                (reserves.filter(
                                    (res) => res.idReserveElement == valeurs.idReserveElement,
                                )[0].peremptionReserve != null
                                    ? dayjs(
                                          reserves.filter(
                                              (res) =>
                                                  res.idReserveElement == valeurs.idReserveElement,
                                          )[0].peremptionReserve,
                                      ).format('DD/MM/YYYY')
                                    : 'Aucune')
                            }
                            disabled
                        />
                    </>
                ) : (
                    ' Selectionnez un élément'
                )}
            </Form.Group>
        </>
    );
};

export default TransfertsMaterielsOpeStep1;
