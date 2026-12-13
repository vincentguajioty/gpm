import { useState, useEffect, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Offcanvas, Button, Form, Modal, Table, Row, Col } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';
import { catalogueDelete } from 'helpers/deleteModalWarningContent';
import GPMtable from 'components/gpmTable/gpmTable';
import SoftBadge from 'components/common/SoftBadge';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { catalogueForm, catalogueMergeForm } from 'helpers/yupValidationSchema';
import { nl2br } from 'helpers/nl2br';

/**
 * Bouton d'export du catalogue du matériel : fichier généré (`settingsMetiers/genererExportCatalogueMateriel`) puis
 * téléchargé.
 */
const CatalogueExport = () => {
    const [isLoading, setIsLoading] = useState(false);

    const requestExport = async () => {
        try {
            setIsLoading(true);

            let fileRequest = await Axios.get('/settingsMetiers/genererExportCatalogueMateriel');

            let documentData = await Axios.post(
                'getSecureFile/temp',
                {
                    fileName: fileRequest.data.fileName,
                },
                {
                    responseType: 'blob',
                },
            );

            // create file link in browser's memory
            const href = URL.createObjectURL(documentData.data);

            // create "a" HTML element with href to file & click
            const link = document.createElement('a');
            link.href = href;
            link.setAttribute('download', fileRequest.data.fileName); //or any other extension
            document.body.appendChild(link);
            link.click();

            // clean up "a" element & remove ObjectURL
            document.body.removeChild(link);
            URL.revokeObjectURL(href);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <IconButton
            icon="download"
            size="sm"
            variant="outline-info"
            onClick={requestExport}
            className="me-1"
            disabled={isLoading}
        >
            {isLoading ? 'Génération en cours' : 'Télécharger un état des lieux complet'}
        </IconButton>
    );
};

/**
 * Comparaison, champ par champ, des deux éléments du catalogue à fusionner (à supprimer / à garder) ; les différences
 * à vérifier sont surlignées en jaune.
 *
 * @param {object} props
 * @param {number|null} [props.idMaterielCatalogueDELETE=null] Élément qui sera supprimé.
 * @param {number|null} [props.idMaterielCatalogueKEEP=null] Élément gardé.
 * @param {Array<object>} [props.catalogueEnrichi=[]] Catalogue avec les usages de chaque élément.
 */
const ComparaisonDeuxItems = ({
    idMaterielCatalogueDELETE = null,
    idMaterielCatalogueKEEP = null,
    catalogueEnrichi = [],
}) => {
    // Matériels comparés, retrouvés dans le catalogue (avant : états recopiés dans un effet)
    const elementDelete = catalogueEnrichi.find(
        (item) => item.idMaterielCatalogue == idMaterielCatalogueDELETE,
    );
    const elementKeep = catalogueEnrichi.find(
        (item) => item.idMaterielCatalogue == idMaterielCatalogueKEEP,
    );

    if (
        idMaterielCatalogueDELETE != null &&
        elementDelete &&
        idMaterielCatalogueKEEP != null &&
        elementKeep
    ) {
        return (
            <Table
                className="fs--1 mt-3"
                size="sm"
                bordered
                responsive
            >
                <tr bgcolor="yellow">
                    <th colSpan={3}>
                        <center>
                            Les éléments en jaune nécessitent une vérification manuelle.
                        </center>
                    </th>
                </tr>
                <tr>
                    <th></th>
                    <th>Element à supprimer</th>
                    <th>Element à garder</th>
                </tr>
                <tr>
                    <th>Référence technique</th>
                    <td>{elementDelete.idMaterielCatalogue}</td>
                    <td>{elementKeep.idMaterielCatalogue}</td>
                </tr>
                <tr>
                    <th>Catégorie</th>
                    <td>{elementDelete.libelleCategorie}</td>
                    <td>{elementKeep.libelleCategorie}</td>
                </tr>
                <tr>
                    <th>Module</th>
                    <td>
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementDelete.modules_ope ? 'success' : 'secondary'}
                        >
                            Opérationnel (lots et réserves)
                        </SoftBadge>
                        <br />
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementDelete.modules_vehicules ? 'success' : 'secondary'}
                        >
                            Véhicules
                        </SoftBadge>
                        <br />
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementDelete.modules_tenues ? 'success' : 'secondary'}
                        >
                            Tenues
                        </SoftBadge>
                        <br />
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementDelete.modules_vhf ? 'success' : 'secondary'}
                        >
                            Transmissions
                        </SoftBadge>
                    </td>
                    <td>
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementKeep.modules_ope ? 'success' : 'secondary'}
                        >
                            Opérationnel (lots et réserves)
                        </SoftBadge>
                        <br />
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementKeep.modules_vehicules ? 'success' : 'secondary'}
                        >
                            Véhicules
                        </SoftBadge>
                        <br />
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementKeep.modules_tenues ? 'success' : 'secondary'}
                        >
                            Tenues
                        </SoftBadge>
                        <br />
                        <SoftBadge
                            className="me-1 mb-1"
                            bg={elementKeep.modules_vhf ? 'success' : 'secondary'}
                        >
                            Transmissions
                        </SoftBadge>
                    </td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Disponible bénévoles</th>
                    <td>{elementDelete.disponibleBenevolesConso ? 'Oui' : 'Non'}</td>
                    <td>{elementKeep.disponibleBenevolesConso ? 'Oui' : 'Non'}</td>
                </tr>
                <tr>
                    <th>Commentaires</th>
                    <td>{nl2br(elementDelete.commentairesMateriel)}</td>
                    <td>{nl2br(elementKeep.commentairesMateriel)}</td>
                </tr>
                <tr>
                    <th>Fournisseur</th>
                    <td>{elementDelete.nomFournisseur}</td>
                    <td>{elementKeep.nomFournisseur}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Sterilite</th>
                    <td>{elementDelete.sterilite ? 'Oui' : 'Non'}</td>
                    <td>{elementKeep.sterilite ? 'Oui' : 'Non'}</td>
                </tr>
                <tr>
                    <th>Taille</th>
                    <td>{elementDelete.taille}</td>
                    <td>{elementKeep.taille}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Anticipation forcée de la péremption dans les lots</th>
                    <td>{elementDelete.peremptionAnticipationOpe} j</td>
                    <td>{elementKeep.peremptionAnticipationOpe} j</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Anticipation forcée de la péremption dans les réserves</th>
                    <td>{elementDelete.peremptionAnticipationRes} j</td>
                    <td>{elementKeep.peremptionAnticipationRes} j</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Anticipation forcée de la péremption dans le stock tenues</th>
                    <td>{elementDelete.peremptionAnticipationTenues} j</td>
                    <td>{elementKeep.peremptionAnticipationTenues} j</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Anticipation forcée de la péremption dans le stock transmissions</th>
                    <td>{elementDelete.peremptionAnticipationVHF} j</td>
                    <td>{elementKeep.peremptionAnticipationVHF} j</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Anticipation forcée de la péremption dans le stock véhicules</th>
                    <td>{elementDelete.peremptionAnticipationVehicule} j</td>
                    <td>{elementKeep.peremptionAnticipationVehicule} j</td>
                </tr>
                <tr>
                    <th>Nombre de codes barres liés</th>
                    <td>{elementDelete.nbCodesBarres}</td>
                    <td>{elementKeep.nbCodesBarres}</td>
                </tr>
                <tr>
                    <th>Nombre d'apparitions dans les commandes</th>
                    <td>{elementDelete.nbCommandes}</td>
                    <td>{elementKeep.nbCommandes}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Nombre d'apparitions dans les lots opérationnels</th>
                    <td>{elementDelete.nbLotsOpe}</td>
                    <td>{elementKeep.nbLotsOpe}</td>
                </tr>
                <tr>
                    <th>Nombre d'apparitions dans les inventaires de lots</th>
                    <td>{elementDelete.nbInventairesLots}</td>
                    <td>{elementKeep.nbInventairesLots}</td>
                </tr>
                <tr>
                    <th>Nombre d'apparitions dans les consommations bénévoles</th>
                    <td>{elementDelete.nbConsommationLots}</td>
                    <td>{elementKeep.nbConsommationLots}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Nombre d'apparitions dans les référentiels</th>
                    <td>{elementDelete.nbReferentiels}</td>
                    <td>{elementKeep.nbReferentiels}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Nombre d'apparitions dans les réserves</th>
                    <td>{elementDelete.nbReserves}</td>
                    <td>{elementKeep.nbReserves}</td>
                </tr>
                <tr>
                    <th>Nombre d'apparitions dans les inventaires de réserve</th>
                    <td>{elementDelete.nbInventairesReserves}</td>
                    <td>{elementKeep.nbInventairesReserves}</td>
                </tr>
                <tr>
                    <th>Nombre d'apparitions dans les affectations de tenues</th>
                    <td>{elementDelete.nbTenuesAffectees}</td>
                    <td>{elementKeep.nbTenuesAffectees}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Nombre d'apparitions dans le stock de tenues</th>
                    <td>{elementDelete.nbTenuesStock}</td>
                    <td>{elementKeep.nbTenuesStock}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Nombre d'apparitions dans le stock de véhicules</th>
                    <td>{elementDelete.nbVehiculesStock}</td>
                    <td>{elementKeep.nbVehiculesStock}</td>
                </tr>
                <tr bgcolor="yellow">
                    <th>Nombre d'apparitions dans le stock de transmissions</th>
                    <td>{elementDelete.nbVHFStock}</td>
                    <td>{elementKeep.nbVHFStock}</td>
                </tr>
            </Table>
        );
    } else {
        return (
            <>
                <i className="mb-3">
                    Selectionnez deux éléments dans les listes ci-dessus
                    <br />
                </i>
            </>
        );
    }
};

/**
 * Catalogue commun du matériel : libellé, catégorie, modules où il est utilisé (lots et réserves, véhicules, tenues,
 * transmissions) avec les quantités en stock, fournisseur, stérilité, taille, conditionnement, anticipation des
 * péremptions par module, commentaires ; ajout, modification et suppression selon `catalogue_*`, fusion de deux
 * éléments ({@link ComparaisonDeuxItems}, `settingsMetiers/mergeCatalogueItems`) et export ({@link CatalogueExport}).
 */
const Catalogue = () => {
    /*PAGE BASICS*/
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [catalogue, setCatalogue] = useState([]);
    const [catalogueFiltered, setCatalogueFiltered] = useState([]);
    const [categories, setCategories] = useState([]);
    const [fournisseurs, setFournisseurs] = useState([]);

    const initTable = useCallback(async (estActif = () => true) => {
        try {
            let getFromDb = await Axios.get('/settingsMetiers/getCatalogueMateriel');
            if (!estActif()) {
                return;
            }
            setCatalogue(getFromDb.data);
            setCatalogueFiltered(getFromDb.data);

            getFromDb = await Axios.get('/select/getCategoriesMateriels');
            if (!estActif()) {
                return;
            }
            setCategories(getFromDb.data);

            getFromDb = await Axios.get('/select/getFournisseurs');
            if (!estActif()) {
                return;
            }
            setFournisseurs(getFromDb.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initTable);

    /* TABLE FOR DISPLAY */
    const colonnes = [
        {
            accessorKey: 'idMaterielCatalogue',
            header: '#',
        },
        {
            accessorKey: 'libelleMateriel',
            header: 'Libellé et dispo bénévole',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        <SoftBadge
                            className="mt-1 me-1"
                            bg={row.original.disponibleBenevolesConso ? 'warning' : 'success'}
                        >
                            <FontAwesomeIcon
                                icon={row.original.disponibleBenevolesConso ? 'check' : 'lock'}
                            />
                        </SoftBadge>
                        {value}{' '}
                        {row.original.taille ? ' (taille ' + row.original.taille + ')' : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'libelleCategorie',
            header: 'Catégorie',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value}
                        <br />
                        {row.original.modules_ope ? (
                            <SoftBadge
                                className="me-1 mb-1"
                                bg={'success'}
                            >
                                Opérationnel (lots et réserves)
                            </SoftBadge>
                        ) : null}
                        {row.original.modules_vehicules ? (
                            <SoftBadge
                                className="me-1 mb-1"
                                bg={'success'}
                            >
                                Véhicules
                            </SoftBadge>
                        ) : null}
                        {row.original.modules_tenues ? (
                            <SoftBadge
                                className="me-1 mb-1"
                                bg={'success'}
                            >
                                Tenues
                            </SoftBadge>
                        ) : null}
                        {row.original.modules_vhf ? (
                            <SoftBadge
                                className="me-1 mb-1"
                                bg={'success'}
                            >
                                Transmissions
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'peremptionAnticipationOpe',
            header: 'Anticipation de péremption',
            cell: ({ row }) => {
                return (
                    <>
                        {row.original.peremptionAnticipationOpe != null ? (
                            <>
                                Lots: {row.original.peremptionAnticipationOpe}j<br />
                            </>
                        ) : null}
                        {row.original.peremptionAnticipationRes != null ? (
                            <>
                                Réserves: {row.original.peremptionAnticipationRes}j<br />
                            </>
                        ) : null}
                        {row.original.peremptionAnticipationVehicule != null ? (
                            <>
                                Véhicules: {row.original.peremptionAnticipationVehicule}j<br />
                            </>
                        ) : null}
                        {row.original.peremptionAnticipationTenues != null ? (
                            <>
                                Tenues: {row.original.peremptionAnticipationTenues}j<br />
                            </>
                        ) : null}
                        {row.original.peremptionAnticipationVHF != null ? (
                            <>
                                Transmissions: {row.original.peremptionAnticipationVHF}j<br />
                            </>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'commentairesMateriel',
            header: 'Commentaires',
            cell: ({ getValue }) => {
                const value = getValue();
                return nl2br(value);
            },
        },
        {
            accessorKey: 'nbCodesBarre',
            header: 'Codes barre liés',
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        {HabilitationService.habilitations['catalogue_modification'] ? (
                            <ActionButton
                                onClick={() =>
                                    handleShowOffCanevas(row.original.idMaterielCatalogue)
                                }
                                icon="pen"
                                title="Modifier"
                                variant="action"
                                className="p-0 me-2"
                            />
                        ) : null}
                        {HabilitationService.habilitations['catalogue_suppression'] ? (
                            <ActionButton
                                onClick={() =>
                                    handleShowDeleteModal(row.original.idMaterielCatalogue)
                                }
                                icon="trash"
                                title="Supprimer"
                                variant="action"
                                className="p-0"
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    /* FORM */
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasIdMaterielCatalogue, setOffCanevasIdMaterielCatalogue] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(catalogueForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control: control });
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setOffCanevasIdMaterielCatalogue();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async (idMaterielCatalogue) => {
        try {
            setOffCanevasIdMaterielCatalogue(idMaterielCatalogue);

            if (idMaterielCatalogue > 0) {
                let oneItemFromArray = catalogue.filter(
                    (ligne) => ligne.idMaterielCatalogue == idMaterielCatalogue,
                )[0];
                setValue('libelleMateriel', oneItemFromArray.libelleMateriel);
                setValue('idCategorie', oneItemFromArray.idCategorie);
                setValue('taille', oneItemFromArray.taille);
                setValue('sterilite', oneItemFromArray.sterilite);
                setValue('conditionnementMultiple', oneItemFromArray.conditionnementMultiple);
                setValue('commentairesMateriel', oneItemFromArray.commentairesMateriel);
                setValue('idFournisseur', oneItemFromArray.idFournisseur);
                setValue('peremptionAnticipationOpe', oneItemFromArray.peremptionAnticipationOpe);
                setValue('peremptionAnticipationRes', oneItemFromArray.peremptionAnticipationRes);
                setValue(
                    'peremptionAnticipationVehicule',
                    oneItemFromArray.peremptionAnticipationVehicule,
                );
                setValue(
                    'peremptionAnticipationTenues',
                    oneItemFromArray.peremptionAnticipationTenues,
                );
                setValue('peremptionAnticipationVHF', oneItemFromArray.peremptionAnticipationVHF);
                setValue(
                    'disponibleBenevolesConso',
                    oneItemFromArray.disponibleBenevolesConso ? true : false,
                );

                if (oneItemFromArray.modules_ope) {
                    setValue('module', 'modules_ope');
                }
                if (oneItemFromArray.modules_vehicules) {
                    setValue('module', 'modules_vehicules');
                }
                if (oneItemFromArray.modules_tenues) {
                    setValue('module', 'modules_tenues');
                }
                if (oneItemFromArray.modules_vhf) {
                    setValue('module', 'modules_vhf');
                }
            } else {
                setValue('module', 'modules_ope');
            }

            setShowOffCanevas(true);
        } catch (error) {
            console.error(error);
        }
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (offCanevasIdMaterielCatalogue > 0) {
                await Axios.post('/settingsMetiers/updateCatalogueMateriel', {
                    idMaterielCatalogue: offCanevasIdMaterielCatalogue,
                    libelleMateriel: data.libelleMateriel,
                    idCategorie: data.idCategorie,
                    taille: data.taille,
                    sterilite: data.sterilite,
                    conditionnementMultiple: data.conditionnementMultiple,
                    commentairesMateriel: data.commentairesMateriel,
                    idFournisseur: data.idFournisseur,
                    peremptionAnticipationOpe:
                        data.module == 'modules_ope' ? data.peremptionAnticipationOpe : null,
                    peremptionAnticipationRes:
                        data.module == 'modules_ope' ? data.peremptionAnticipationRes : null,
                    peremptionAnticipationVehicule:
                        data.module == 'modules_vehicules'
                            ? data.peremptionAnticipationVehicule
                            : null,
                    peremptionAnticipationTenues:
                        data.module == 'modules_tenues' ? data.peremptionAnticipationTenues : null,
                    peremptionAnticipationVHF:
                        data.module == 'modules_vhf' ? data.peremptionAnticipationVHF : null,
                    disponibleBenevolesConso: data.disponibleBenevolesConso || 0,
                });
            } else {
                await Axios.post('/settingsMetiers/addCatalogueMateriel', {
                    libelleMateriel: data.libelleMateriel,
                    idCategorie: data.idCategorie,
                    taille: data.taille,
                    sterilite: data.sterilite,
                    conditionnementMultiple: data.conditionnementMultiple,
                    commentairesMateriel: data.commentairesMateriel,
                    idFournisseur: data.idFournisseur,
                    peremptionAnticipationOpe:
                        data.module == 'modules_ope' ? data.peremptionAnticipationOpe : null,
                    peremptionAnticipationRes:
                        data.module == 'modules_ope' ? data.peremptionAnticipationRes : null,
                    peremptionAnticipationVehicule:
                        data.module == 'modules_vehicules'
                            ? data.peremptionAnticipationVehicule
                            : null,
                    peremptionAnticipationTenues:
                        data.module == 'modules_tenues' ? data.peremptionAnticipationTenues : null,
                    peremptionAnticipationVHF:
                        data.module == 'modules_vhf' ? data.peremptionAnticipationVHF : null,
                    disponibleBenevolesConso: data.disponibleBenevolesConso || 0,
                    modules_ope: data.module == 'modules_ope' ? true : false,
                    modules_vehicules: data.module == 'modules_vehicules' ? true : false,
                    modules_tenues: data.module == 'modules_tenues' ? true : false,
                    modules_vhf: data.module == 'modules_vhf' ? true : false,
                });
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
    const [deleteModalIdMaterielCatalogue, setDeleteModalIdMaterielCatalogue] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdMaterielCatalogue();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdMaterielCatalogue(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/settingsMetiers/deleteCatalogueMateriel', {
                idMaterielCatalogue: deleteModalIdMaterielCatalogue,
            });

            initTable();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    /* MERGE MODAL */
    const [warningMergeAccepted, setWarningMergeAccepted] = useState(false);
    const [showMergeModal, setShowMergeModal] = useState(false);
    const [catalogueEnrichi, setCatalogueEnrichi] = useState([]);
    const {
        handleSubmit: handleSubmitMerge,
        formState: { errors: errorsMerge },
        setValue: setValueMerge,
        reset: resetMerge,
        control: controlMerge,
        getValues: getValuesMerge,
    } = useForm({
        resolver: yupResolver(catalogueMergeForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursMerge = useWatch({ control: controlMerge });

    const handleCloseMergeModal = () => {
        setShowMergeModal(false);
        setIsLoading(false);
        resetMerge();
        setCatalogueEnrichi([]);
        setWarningMergeAccepted(false);
    };
    const handleShowMergeModal = async () => {
        try {
            setShowMergeModal(true);
            setIsLoading(true);

            let getFromDb = await Axios.get('/settingsMetiers/getCatalogueEnrichi');
            setCatalogueEnrichi(getFromDb.data);

            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    const mergeCatalogue = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/settingsMetiers/mergeCatalogueItems', {
                idMaterielCatalogueDELETE: data.idMaterielCatalogueDELETE,
                idMaterielCatalogueKEEP: data.idMaterielCatalogueKEEP,
            });

            initTable();
            handleCloseMergeModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        if (
            getValuesMerge('idMaterielCatalogueDELETE') == getValuesMerge('idMaterielCatalogueKEEP')
        ) {
            setValueMerge('alerteISO', true);
        } else {
            setValueMerge('alerteISO', false);
        }
    }, [
        valeursMerge.idMaterielCatalogueDELETE,
        valeursMerge.idMaterielCatalogueKEEP,
        getValuesMerge,
        setValueMerge,
    ]);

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
                <Modal.Body>{catalogueDelete}</Modal.Body>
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

            <Modal
                show={showMergeModal}
                onHide={handleCloseMergeModal}
                backdrop="static"
                keyboard={false}
                size="lg"
            >
                <Modal.Header>
                    <Modal.Title>Fusionner deux éléments du catalogue</Modal.Title>
                    <FalconCloseButton onClick={handleCloseMergeModal} />
                </Modal.Header>
                <Modal.Body>
                    {!warningMergeAccepted ? (
                        <>
                            <p>
                                <center>
                                    <b>PREREQUIS</b>
                                </center>
                            </p>
                            <p>
                                Ce formulaire permet de fusionner deux éléments du catalogue. Il va
                                vous falloir sélectionner un élément à garder, et un à supprimer.
                                Ces éléments sont utilisés dans différents modules. Le comportement
                                de la fusion est le suivant:
                                <br />
                                <br />
                                Les éléments suivants seront automatiquement migrés, aucun prérequis
                                nécessaire:
                                <ul>
                                    <li>
                                        Les codes barre: tous les codes barre de l'élément à
                                        supprimer seront rattachés à l'élément à garder.
                                    </li>
                                    <li>
                                        Les éléments commandés: toutes les itérations de commande de
                                        l'élément à supprimer seront portées par l'élément à garder.
                                    </li>
                                    <li>
                                        Contenus d'inventaires de lots opérationnels et réserves:
                                        les quantités des deux éléments seront sommées et la date de
                                        péremption la moins grande sera gardée. L'inventaire
                                        n'affichera donc qu'un seul item (celui à garder) qui
                                        correspondra à l'agrégat précédemment expliqué de cet item à
                                        garder et de celui à supprimer.
                                    </li>
                                    <li>
                                        Rapports de consommation: toutes les itérations dans les
                                        rapports bénévoles de l'élément à supprimer seront portées
                                        par l'élément à garder. Si l'élément à garder figure déjà
                                        dans le rapport, aucun agrégat ne sera fait et la ligne
                                        apparaitra donc deux fois.
                                    </li>
                                    <li>
                                        Les affectations de tenues: toutes les itérations de tenues
                                        affectées liées à l'élément à supprimer seront portées par
                                        l'élément à garder.
                                    </li>
                                </ul>
                                Les éléments suivants doivent être gérés{' '}
                                <u>manuellement avant d'effectuer la fusion</u>:
                                <ul>
                                    <li>
                                        Elements présents dans les lots opérationnels et réserves:
                                        un même lot/sac/emplacement ne peut pas contenir plusieurs
                                        item identiques. Tous les éléments sélectionnés comme étant
                                        à supprimer seront migrés vers l'élément à garder: il
                                        convient donc de s'assurer qu'il n'y ait pas déjà, dans le
                                        même lot/sac/emplacement, les éléments à supprimer et à
                                        garder qui coexistent. Si c'est le cas, il faut gérer la
                                        transition manuellement. La réflexion est la même pour les
                                        réserves et les conteneurs.
                                    </li>
                                    <li>
                                        Les référentiels: tout comme pour les lots et réserves, les
                                        référentiels contiennent des éléments du catalogue, et ne
                                        peuvent contenir plusieurs fois le même élément. Il faut
                                        donc s'assurer en amont que l'élément à supprimer et
                                        l'élément à garder n'apparaissent pas tous les deux dans le
                                        même référentiel afin d'éviter leur colision lors de la
                                        fusion.
                                    </li>
                                    <li>
                                        Elements présents dans le stock des tenues, véhicules,
                                        transmissions: tout comme pour les lots et réserves, les
                                        stocks ne peuvent contenir plusieurs fois le même élément.
                                        Il faut donc s'assurer en amont que l'élément à supprimer et
                                        l'élément à garder n'apparaissent pas tous les deux dans les
                                        stocks afin d'éviter leur colision lors de la fusion.
                                    </li>
                                </ul>
                                Si ces éléments ne sont pas gérés manuellement, ils mettront la
                                fusion en échec. Il vous faudra alors refaire une passe sur ces
                                prérequis et ré-executer la fusion.
                                <br />
                                <br />
                                Avant de valider la fusion de deux éléments un tableau comparatif
                                des deux éléments est affiché. Vérifiez bien les points d'attention
                                surlignés en jaune avant de valider.
                            </p>

                            <IconButton
                                icon="check"
                                size="sm"
                                variant="success"
                                className="me-1"
                                onClick={() => {
                                    setWarningMergeAccepted(true);
                                }}
                            >
                                J'ai compris, continuer vers le formulaire
                            </IconButton>
                        </>
                    ) : (
                        <>
                            <p>
                                <small className="text-danger">
                                    {errorsMerge.alerteISO?.message}
                                </small>
                            </p>

                            {isLoading ? (
                                <LoaderInfiniteLoop />
                            ) : (
                                <Form onSubmit={handleSubmitMerge(mergeCatalogue)}>
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>
                                                    Item à{' '}
                                                    <b>
                                                        <u>supprimer</u>
                                                    </b>
                                                    :
                                                </Form.Label>
                                                <Select
                                                    id="idMaterielCatalogueDELETE"
                                                    name="idMaterielCatalogueDELETE"
                                                    size="sm"
                                                    classNamePrefix="react-select"
                                                    closeMenuOnSelect={true}
                                                    isClearable={true}
                                                    isSearchable={true}
                                                    isDisabled={isLoading}
                                                    placeholder="Selectionner un matériel"
                                                    options={catalogueEnrichi}
                                                    value={catalogueEnrichi.find(
                                                        (c) =>
                                                            c.value ===
                                                            valeursMerge.idMaterielCatalogueDELETE,
                                                    )}
                                                    onChange={(val) =>
                                                        val != null
                                                            ? setValueMerge(
                                                                  'idMaterielCatalogueDELETE',
                                                                  val.value,
                                                              )
                                                            : setValueMerge(
                                                                  'idMaterielCatalogueDELETE',
                                                                  null,
                                                              )
                                                    }
                                                />
                                                <small className="text-danger">
                                                    {errorsMerge.idMaterielCatalogueDELETE?.message}
                                                </small>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>
                                                    Item à{' '}
                                                    <b>
                                                        <u>garder</u>
                                                    </b>
                                                    :
                                                </Form.Label>
                                                <Select
                                                    id="idMaterielCatalogueKEEP"
                                                    name="idMaterielCatalogueKEEP"
                                                    size="sm"
                                                    classNamePrefix="react-select"
                                                    closeMenuOnSelect={true}
                                                    isClearable={true}
                                                    isSearchable={true}
                                                    isDisabled={isLoading}
                                                    placeholder="Selectionner un matériel"
                                                    options={catalogueEnrichi}
                                                    value={catalogueEnrichi.find(
                                                        (c) =>
                                                            c.value ===
                                                            valeursMerge.idMaterielCatalogueKEEP,
                                                    )}
                                                    onChange={(val) =>
                                                        val != null
                                                            ? setValueMerge(
                                                                  'idMaterielCatalogueKEEP',
                                                                  val.value,
                                                              )
                                                            : setValueMerge(
                                                                  'idMaterielCatalogueKEEP',
                                                                  null,
                                                              )
                                                    }
                                                />
                                                <small className="text-danger">
                                                    {errorsMerge.idMaterielCatalogueKEEP?.message}
                                                </small>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Form.Label>Comparaison:</Form.Label>

                                    <ComparaisonDeuxItems
                                        idMaterielCatalogueDELETE={
                                            valeursMerge.idMaterielCatalogueDELETE
                                        }
                                        idMaterielCatalogueKEEP={
                                            valeursMerge.idMaterielCatalogueKEEP
                                        }
                                        catalogueEnrichi={catalogueEnrichi}
                                    />

                                    <p>
                                        <small className="text-danger">
                                            {errorsMerge.alerteISO?.message}
                                        </small>
                                    </p>

                                    <Button
                                        variant="warning"
                                        className="me-2 mb-1"
                                        type="submit"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Patientez...' : 'Fusionner'}
                                    </Button>
                                </Form>
                            )}
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseMergeModal}
                    >
                        Annuler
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
                        {offCanevasIdMaterielCatalogue > 0 ? 'Modification' : 'Ajout'} d'un item
                        dans le catalogue commun
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        {offCanevasIdMaterielCatalogue == 0 ? (
                            <Form.Group className="mb-3">
                                <Form.Label>Modules concernés par ce matériel:</Form.Label>
                                <Form.Check
                                    key="modules_ope"
                                    type="radio"
                                    id={`radio-modules_ope`}
                                    label="Opérationnel"
                                    name="radio"
                                    checked={valeurs.module == 'modules_ope'}
                                    onChange={() => setValue('module', 'modules_ope')}
                                />
                                <Form.Check
                                    key="modules_vehicules"
                                    type="radio"
                                    id={`radio-modules_vehicules`}
                                    label="Véhicules"
                                    name="radio"
                                    checked={valeurs.module == 'modules_vehicules'}
                                    onChange={() => setValue('module', 'modules_vehicules')}
                                />
                                <Form.Check
                                    key="modules_tenues"
                                    type="radio"
                                    id={`radio-modules_tenues`}
                                    label="Tenues"
                                    name="radio"
                                    checked={valeurs.module == 'modules_tenues'}
                                    onChange={() => setValue('module', 'modules_tenues')}
                                />
                                <Form.Check
                                    key="modules_vhf"
                                    type="radio"
                                    id={`radio-modules_vhf`}
                                    label="Transmissions"
                                    name="radio"
                                    checked={valeurs.module == 'modules_vhf'}
                                    onChange={() => setValue('module', 'modules_vhf')}
                                />
                                <small className="text-danger">{errors.module?.message}</small>
                            </Form.Group>
                        ) : null}

                        <Form.Group className="mb-3">
                            <Form.Label>Libellé</Form.Label>
                            <Form.Control
                                type="text"
                                id="libelleMateriel"
                                name="libelleMateriel"
                                {...register('libelleMateriel')}
                            />
                            <small className="text-danger">{errors.libelleMateriel?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Catégorie</Form.Label>
                            <Select
                                id="idCategorie"
                                name="idCategorie"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucune catégorie selectionnée"
                                options={categories}
                                value={categories.find((c) => c.value === valeurs.idCategorie)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idCategorie', val.value)
                                        : setValue('idCategorie', null)
                                }
                            />
                            <small className="text-danger">{errors.idCategorie?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Taille</Form.Label>
                            <Form.Control
                                type="text"
                                id="taille"
                                name="taille"
                                {...register('taille')}
                            />
                            <small className="text-danger">{errors.taille?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Conditionnement</Form.Label>
                            <Form.Control
                                type="text"
                                id="conditionnementMultiple"
                                name="conditionnementMultiple"
                                {...register('conditionnementMultiple')}
                            />
                            <small className="text-danger">
                                {errors.conditionnementMultiple?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Stérilité</Form.Label>
                            <Form.Check
                                type="switch"
                                id="sterilite"
                                name="sterilite"
                                label="Une date de péremption est obligatoire pour ce matériel"
                                checked={!!valeurs.sterilite}
                                onChange={() => {
                                    setValue('sterilite', !getValues('sterilite'));
                                }}
                            />
                            <small className="text-danger">{errors.sterilite?.message}</small>
                            {valeurs.sterilite ? (
                                <>
                                    {valeurs.module == 'modules_ope' ? (
                                        <>
                                            <Form.Label>
                                                Anticipation de la péremption dans les lots (jours)
                                            </Form.Label>
                                            <Form.Control
                                                type="number"
                                                min="0"
                                                step="1"
                                                id="peremptionAnticipationOpe"
                                                name="peremptionAnticipationOpe"
                                                {...register('peremptionAnticipationOpe')}
                                            />
                                            <small className="text-danger">
                                                {errors.peremptionAnticipationOpe?.message}
                                            </small>
                                            <br />
                                            <Form.Label>
                                                Anticipation de la péremption dans les réserves
                                                (jours)
                                            </Form.Label>
                                            <Form.Control
                                                type="number"
                                                min="0"
                                                step="1"
                                                id="peremptionAnticipationRes"
                                                name="peremptionAnticipationRes"
                                                {...register('peremptionAnticipationRes')}
                                            />
                                            <small className="text-danger">
                                                {errors.peremptionAnticipationRes?.message}
                                            </small>
                                        </>
                                    ) : null}

                                    {valeurs.module == 'modules_vehicules' ? (
                                        <>
                                            <Form.Label>
                                                Anticipation de la péremption pour les véhicules
                                                (jours)
                                            </Form.Label>
                                            <Form.Control
                                                type="number"
                                                min="0"
                                                step="1"
                                                id="peremptionAnticipationVehicule"
                                                name="peremptionAnticipationVehicule"
                                                {...register('peremptionAnticipationVehicule')}
                                            />
                                            <small className="text-danger">
                                                {errors.peremptionAnticipationVehicule?.message}
                                            </small>
                                        </>
                                    ) : null}

                                    {valeurs.module == 'modules_tenues' ? (
                                        <>
                                            <Form.Label>
                                                Anticipation de la péremption pour les tenues
                                                (jours)
                                            </Form.Label>
                                            <Form.Control
                                                type="number"
                                                min="0"
                                                step="1"
                                                id="peremptionAnticipationTenues"
                                                name="peremptionAnticipationTenues"
                                                {...register('peremptionAnticipationTenues')}
                                            />
                                            <small className="text-danger">
                                                {errors.peremptionAnticipationTenues?.message}
                                            </small>
                                        </>
                                    ) : null}

                                    {valeurs.module == 'modules_vhf' ? (
                                        <>
                                            <Form.Label>
                                                Anticipation de la péremption pour les transmissions
                                                (jours)
                                            </Form.Label>
                                            <Form.Control
                                                type="number"
                                                min="0"
                                                step="1"
                                                id="peremptionAnticipationVHF"
                                                name="peremptionAnticipationVHF"
                                                {...register('peremptionAnticipationVHF')}
                                            />
                                            <small className="text-danger">
                                                {errors.peremptionAnticipationVHF?.message}
                                            </small>
                                        </>
                                    ) : null}
                                </>
                            ) : null}
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Fournisseur de prédilection</Form.Label>
                            <Select
                                id="idFournisseur"
                                name="idFournisseur"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={false}
                                isDisabled={isLoading}
                                placeholder="Aucun fournisseur selectionné"
                                options={fournisseurs}
                                value={fournisseurs.find((c) => c.value === valeurs.idFournisseur)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idFournisseur', val.value)
                                        : setValue('idFournisseur', null)
                                }
                            />
                            <small className="text-danger">{errors.idFournisseur?.message}</small>
                        </Form.Group>

                        {valeurs.module == 'modules_ope' ? (
                            <Form.Group className="mb-3">
                                <Form.Label>Accessible hors connexion</Form.Label>
                                <Form.Check
                                    type="switch"
                                    id="disponibleBenevolesConso"
                                    name="disponibleBenevolesConso"
                                    label="Matériel disponible pour les rapports de consommation"
                                    checked={!!valeurs.disponibleBenevolesConso}
                                    onChange={() => {
                                        setValue(
                                            'disponibleBenevolesConso',
                                            !getValues('disponibleBenevolesConso'),
                                        );
                                    }}
                                />
                                <small className="text-danger">
                                    {errors.disponibleBenevolesConso?.message}
                                </small>
                            </Form.Group>
                        ) : null}

                        {valeurs.module == 'modules_tenues' ? (
                            <Form.Group className="mb-3">
                                <Form.Label>Accessible hors connexion</Form.Label>
                                <Form.Check
                                    type="switch"
                                    id="disponibleBenevolesConso"
                                    name="disponibleBenevolesConso"
                                    label="Matériel disponible pour les demandes de prêts"
                                    checked={!!valeurs.disponibleBenevolesConso}
                                    onChange={() => {
                                        setValue(
                                            'disponibleBenevolesConso',
                                            !getValues('disponibleBenevolesConso'),
                                        );
                                    }}
                                />
                                <small className="text-danger">
                                    {errors.disponibleBenevolesConso?.message}
                                </small>
                            </Form.Group>
                        ) : null}

                        <Form.Group className="mb-3">
                            <Form.Label>Commentaires</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'commentairesMateriel'}
                                id={'commentairesMateriel'}
                                {...register('commentairesMateriel')}
                            />
                            <small className="text-danger">
                                {errors.commentairesMateriel?.message}
                            </small>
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
                </Offcanvas.Body>
            </Offcanvas>

            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                <FalconComponentCard.Header title="Catalogue du matériel"></FalconComponentCard.Header>
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                >
                    <Row>
                        <Col md={12}>
                            <GPMtable
                                columns={colonnes}
                                data={catalogueFiltered}
                                topButtonShow={true}
                                topButton={
                                    <>
                                        {HabilitationService.habilitations['catalogue_ajout'] ? (
                                            <IconButton
                                                icon="plus"
                                                size="sm"
                                                variant="outline-success"
                                                className="me-1"
                                                onClick={() => handleShowOffCanevas(0)}
                                            >
                                                Nouvel élément
                                            </IconButton>
                                        ) : null}
                                        {HabilitationService.habilitations[
                                            'catalogue_modification'
                                        ] ? (
                                            <IconButton
                                                icon="code-branch"
                                                size="sm"
                                                variant="outline-info"
                                                className="me-1"
                                                onClick={handleShowMergeModal}
                                            >
                                                Fusionner
                                            </IconButton>
                                        ) : null}
                                        <CatalogueExport />
                                    </>
                                }
                            />
                        </Col>
                    </Row>
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    ) : (
        <FalconComponentCard
            noGuttersBottom
            className="mb-3"
        >
            <FalconComponentCard.Header title="Catalogue du matériel"></FalconComponentCard.Header>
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

export default Catalogue;
