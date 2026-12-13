import * as schemasYup from 'helpers/yupValidationSchema';
import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Offcanvas, Button, Form, Table, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import SimpleBarReact from 'simplebar-react';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { nl2br } from 'helpers/nl2br';

/**
 * Carte de gestion d'une liste de paramètres métier (lieux, types de lots, fréquences de transmission…), décrite par
 * `parametre` : tableau des entrées, ajout et modification dans un panneau latéral (formulaire validé par le schéma
 * yup `schemasYup[parametre.yupSchema]`), suppression après confirmation. Chaque action n'est proposée qu'avec
 * l'habilitation correspondante ; les données passent par les routes `parametre.bo*Route`.
 *
 * @param {object} props
 * @param {object} props.parametre Description de la liste :
 * @param {string} props.parametre.cardTitle Titre de la carte.
 * @param {string} props.parametre.idAccessorForDb Colonne identifiant d'une entrée (ex. `'idLieu'`).
 * @param {Array<{dbName: string, type: 'int'|'text'|'textLong'|'boolean', displayName: string,
 *        showInTable: boolean, showInForm: boolean}>} props.parametre.fields Colonnes : nom en base, type de saisie,
 *        libellé, affichage dans le tableau et dans le formulaire.
 * @param {string} props.parametre.yupSchema Clé du schéma de validation dans `helpers/yupValidationSchema`.
 * @param {string} props.parametre.boGetRoute Route de lecture (GET).
 * @param {string} props.parametre.boAddRoute Route d'ajout (POST).
 * @param {string} props.parametre.boUpdateRoute Route de modification (POST).
 * @param {string} props.parametre.boDeleteRoute Route de suppression (POST).
 * @param {string} props.parametre.profilAdd Habilitation d'ajout (ex. `'lieux_ajout'`).
 * @param {string} props.parametre.profilUpdate Habilitation de modification.
 * @param {string} props.parametre.profilDelete Habilitation de suppression.
 * @param {React.ReactNode} props.parametre.deleteWarning Avertissement affiché dans la confirmation de suppression.
 *
 * @example
 * // Lieux de stockage (settings/lieux) : une carte par paramètre lisible avec l'habilitation profilGet
 * {listeParametres.map((param) =>
 *     HabilitationService.habilitations[param.profilGet] ? (
 *         <Col key={param.cardTitle} md={12}>
 *             <SettingsMetierCRUD parametre={param} />
 *         </Col>
 *     ) : null,
 * )}
 */
const SettingsMetierCRUD = ({ parametre }) => {
    /*PAGE BASICS*/
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [dataArray, setDataArray] = useState([]);

    const initTable = useCallback(
        async (estActif = () => true) => {
            try {
                const getFromDb = await Axios.get(parametre.boGetRoute);
                if (!estActif()) {
                    return;
                }
                setDataArray(getFromDb.data);

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [parametre],
    );

    useChargement(initTable);

    /* FORM */
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasId, setOffCanevasId] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const validationSchema = schemasYup[parametre.yupSchema];
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(validationSchema),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control: control });
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setOffCanevasId();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async (id) => {
        try {
            setOffCanevasId(id);

            if (id > 0) {
                let oneItemFromArray = dataArray.filter(
                    (ligne) => ligne[parametre.idAccessorForDb] == id,
                )[0];
                for (const property of parametre.fields) {
                    if (property.showInForm) {
                        setValue(property.dbName, oneItemFromArray[property.dbName]);
                    }
                }
            }

            setShowOffCanevas(true);
        } catch (error) {
            console.error(error);
        }
    };
    const ajouterModifierEntree = async () => {
        try {
            setIsLoading(true);

            let dataToPost = {};
            for (const property of parametre.fields) {
                if (property.showInForm) {
                    dataToPost = {
                        ...dataToPost,
                        ...{ [property.dbName]: getValues(property.dbName) },
                    };
                }
            }

            if (offCanevasId > 0) {
                dataToPost = { ...dataToPost, ...{ [parametre.idAccessorForDb]: offCanevasId } };
                await Axios.post(parametre.boUpdateRoute, dataToPost);
            } else {
                await Axios.post(parametre.boAddRoute, dataToPost);
            }

            handleCloseOffCanevas();
            initTable();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalid, setDeleteModalid] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalid();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalid(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post(parametre.boDeleteRoute, {
                [parametre.idAccessorForDb]: deleteModalid,
            });

            initTable();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    /* RENDER */
    return readyToDisplay ? (
        <>
            <Modal
                show={showDeleteModal}
                onHide={handleCloseDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Suppression</Modal.Title>
                    <FalconCloseButton onClick={handleCloseDeleteModal} />
                </Modal.Header>
                <Modal.Body>{parametre.deleteWarning}</Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDeleteModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger"
                        onClick={supprimerEntree}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {offCanevasId > 0 ? 'Modification' : 'Ajout'} d'un paramètre
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        {parametre.fields
                            .filter((column) => column.showInForm == true)
                            .map((column) => {
                                return (
                                    <Form.Group
                                        key={column.dbName}
                                        className="mb-3"
                                    >
                                        <Form.Label>{column.displayName}</Form.Label>
                                        {column.type == 'text' ? (
                                            <Form.Control
                                                size="sm"
                                                type="text"
                                                name={column.dbName}
                                                id={column.dbName}
                                                {...register(column.dbName)}
                                            />
                                        ) : null}
                                        {column.type == 'textLong' ? (
                                            <Form.Control
                                                size="sm"
                                                as="textarea"
                                                rows={3}
                                                name={column.dbName}
                                                id={column.dbName}
                                                {...register(column.dbName)}
                                            />
                                        ) : null}
                                        {column.type == 'int' ? (
                                            <Form.Control
                                                size="sm"
                                                type="number"
                                                step="1"
                                                name={column.dbName}
                                                id={column.dbName}
                                                {...register(column.dbName)}
                                            />
                                        ) : null}
                                        {column.type == 'boolean' ? (
                                            <Form.Check
                                                type="switch"
                                                id={column.dbName}
                                                name={column.dbName}
                                                label="Oui/Non"
                                                checked={!!valeurs[column.dbName]}
                                                onChange={() => {
                                                    setValue(
                                                        column.dbName,
                                                        !getValues(column.dbName),
                                                    );
                                                }}
                                            />
                                        ) : null}
                                        <small className="text-danger">
                                            {errors[column.dbName]?.message}
                                        </small>
                                    </Form.Group>
                                );
                            })}
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Enregistrer'}
                        </Button>
                    </Form>
                </Offcanvas.Body>
            </Offcanvas>

            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                <FalconComponentCard.Header
                    title={parametre.cardTitle}
                ></FalconComponentCard.Header>
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                    className="p-0"
                >
                    <SimpleBarReact style={{ height: '26rem' }}>
                        <Table
                            size="sm"
                            responsive
                        >
                            <thead>
                                <tr>
                                    {parametre.fields
                                        .filter((column) => column.showInTable == true)
                                        .map((column) => {
                                            return (
                                                <th
                                                    key={column.dbName}
                                                    scope="col"
                                                >
                                                    {column.displayName}
                                                </th>
                                            );
                                        })}
                                    <th
                                        className="text-end"
                                        scope="col"
                                    >
                                        {HabilitationService.habilitations[parametre.profilAdd] ? (
                                            <ActionButton
                                                onClick={() => handleShowOffCanevas(0)}
                                                icon="plus"
                                                title="Ajouter"
                                                variant="action"
                                                className="p-0 me-2"
                                            />
                                        ) : null}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataArray.map((data) => {
                                    return (
                                        <tr key={data[parametre.idAccessorForDb]}>
                                            {parametre.fields
                                                .filter((column) => column.showInTable == true)
                                                .map((column) => {
                                                    return (
                                                        <td key={column.dbName}>
                                                            {column.type == 'text'
                                                                ? data[column.dbName]
                                                                : null}
                                                            {column.type == 'textLong'
                                                                ? nl2br(data[column.dbName])
                                                                : null}
                                                            {column.type == 'int'
                                                                ? data[column.dbName]
                                                                : null}
                                                            {column.type == 'boolean' ? (
                                                                data[column.dbName] ? (
                                                                    <FontAwesomeIcon icon="check" />
                                                                ) : null
                                                            ) : null}
                                                        </td>
                                                    );
                                                })}
                                            <td className="text-end">
                                                {HabilitationService.habilitations[
                                                    parametre.profilUpdate
                                                ] ? (
                                                    <ActionButton
                                                        onClick={() =>
                                                            handleShowOffCanevas(
                                                                data[parametre.idAccessorForDb],
                                                            )
                                                        }
                                                        icon="pen"
                                                        title="Modifier"
                                                        variant="action"
                                                        className="p-0 me-2"
                                                    />
                                                ) : null}
                                                {HabilitationService.habilitations[
                                                    parametre.profilDelete
                                                ] ? (
                                                    <ActionButton
                                                        onClick={() =>
                                                            handleShowDeleteModal(
                                                                data[parametre.idAccessorForDb],
                                                            )
                                                        }
                                                        icon="trash"
                                                        title="Supprimer"
                                                        variant="action"
                                                        className="p-0"
                                                    />
                                                ) : null}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    </SimpleBarReact>
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    ) : (
        <FalconComponentCard
            noGuttersBottom
            className="mb-3"
        >
            <FalconComponentCard.Header title={parametre.cardTitle}></FalconComponentCard.Header>
            <FalconComponentCard.Body
                scope={{ ActionButton }}
                noLight
                className="p-0"
            >
                <LoaderInfiniteLoop />
            </FalconComponentCard.Body>
        </FalconComponentCard>
    );
};

export default SettingsMetierCRUD;
