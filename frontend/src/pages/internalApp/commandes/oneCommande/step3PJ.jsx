import { useState } from 'react';
import { Form, Offcanvas, Button, Dropdown } from 'react-bootstrap';
import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import dayjs from 'helpers/dates';
import CardDropdown from 'components/common/CardDropdown';
import Select from 'react-select';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';
import { AxiosUpload } from 'helpers/axiosFileUpload';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { commandeStep3PJCheck } from 'helpers/yupValidationSchema';

/**
 * Étape 3, pièces jointes : documents de la commande (afficher, télécharger), ajout (nom, type ;
 * `commandes/uploadCommandesAttached`), modification de son nom et de son type, suppression sans confirmation
 * (`commande_etreEnCharge`).
 *
 * @param {object} props
 * @param {number|string} props.idCommande Commande.
 * @param {object} props.commande Commande chargée (`detailsCommande`, `materiels`, `documents`, `timeLine`…).
 * @param {boolean} props.forceReadOnly Lecture seule (étape dépassée, ou utilisateur sans rôle à cette étape).
 * @param {boolean} props.avoidDelete Suppression interdite (commande sortie de l'état « Nouveau »).
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 */
const OneCommandeStep3PJ = ({ idCommande, commande, forceReadOnly, avoidDelete, recharger }) => {
    const colonnes = [
        {
            accessorKey: 'nomDocCommande',
            header: 'Nom du document',
        },
        {
            accessorKey: 'libelleTypeDocument',
            header: 'Type',
        },
        {
            accessorKey: 'formatDocCommande',
            header: 'Format',
        },
        {
            accessorKey: 'dateDocCommande',
            header: 'Date',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY HH:mm');
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <CardDropdown>
                        <div className="py-2">
                            {row.original.formatDocCommande == 'pdf' ? (
                                <Dropdown.Item
                                    className="text-info"
                                    onClick={() => {
                                        displayOnePDF(row.original.urlFichierDocCommande);
                                    }}
                                >
                                    Afficher le PDF
                                </Dropdown.Item>
                            ) : null}
                            {['png', 'jpg', 'jpeg'].includes(row.original.formatDocCommande) ? (
                                <Dropdown.Item
                                    className="text-info"
                                    onClick={() => {
                                        displayOnePicture(row.original.urlFichierDocCommande);
                                    }}
                                >
                                    Afficher l'image
                                </Dropdown.Item>
                            ) : null}
                            <Dropdown.Item
                                className="text-success"
                                onClick={() => {
                                    downloadDocument(
                                        row.original.urlFichierDocCommande,
                                        row.original.nomDocCommande,
                                        row.original.formatDocCommande,
                                    );
                                }}
                            >
                                Télécharger
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item
                                className="text-danger"
                                onClick={() => supprimerEntree(row.original.idDocCommande)}
                                disabled={forceReadOnly || avoidDelete}
                            >
                                Supprimer (attention pas de confirmation)
                            </Dropdown.Item>
                        </div>
                    </CardDropdown>
                );
            },
        },
    ];

    /* FORM */
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [file, setFile] = useState(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(commandeStep3PJCheck),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const [typesDocuments, setTypesDocuments] = useState([]);
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async () => {
        const types = await Axios.get('/select/getTypesDocuments');
        setTypesDocuments(types.data);

        setShowOffCanevas(true);
    };

    const onUploadDocument = (e) => {
        setFile(e.target.files[0]);
        setValue('nomDocCommande', e.target.files[0].name);
    };

    const ajouterModifier = async (data) => {
        try {
            setIsLoading(true);

            if (file != null) {
                let formData = new FormData();
                formData.append('file', file);

                const uploadDocumentFormation = await AxiosUpload.post(
                    '/commandes/uploadCommandesAttached?idCommande=' + idCommande,
                    formData,
                );
                let idDocCommande = uploadDocumentFormation.data.idDocCommande;
                setFile(null);

                await Axios.post('/commandes/updateMetaDataCommandes', {
                    idDocCommande: idDocCommande,
                    nomDocCommande: data.nomDocCommande,
                    idTypeDocument: data.idTypeDocument,
                    dateDocCommande: data.dateDocCommande,
                });

                recharger();
                handleCloseOffCanevas();
                reset();
            } else {
                console.log('Aucun fichier chargé');
            }

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    //Ouvrir dans un autre onglet
    const displayOnePDF = async (urlFichierDocCommande) => {
        try {
            let documentData = await Axios.post(
                'getSecureFile/commandes',
                {
                    urlFichierDocCommande: urlFichierDocCommande,
                },
                {
                    responseType: 'blob',
                },
            );

            const file = new Blob([documentData.data], { type: 'application/pdf' });
            const fileURL = URL.createObjectURL(file);
            const pdfWindow = window.open();
            pdfWindow.location.href = fileURL;
        } catch (error) {
            console.log(error);
        }
    };

    const displayOnePicture = async (urlFichierDocCommande) => {
        try {
            let documentData = await Axios.post(
                'getSecureFile/commandes',
                {
                    urlFichierDocCommande: urlFichierDocCommande,
                },
                {
                    responseType: 'blob',
                },
            );

            const fileURL = URL.createObjectURL(documentData.data);
            const pdfWindow = window.open();
            pdfWindow.location.href = fileURL;
        } catch (error) {
            console.log(error);
        }
    };

    const downloadDocument = async (urlFichierDocCommande, libelle, format) => {
        try {
            let documentData = await Axios.post(
                'getSecureFile/commandes',
                {
                    urlFichierDocCommande: urlFichierDocCommande,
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
            link.setAttribute('download', libelle + '.' + format); //or any other extension
            document.body.appendChild(link);
            link.click();

            // clean up "a" element & remove ObjectURL
            document.body.removeChild(link);
            URL.revokeObjectURL(href);
        } catch (error) {
            console.log(error);
        }
    };

    /* DELTE */
    const supprimerEntree = async (idDocCommande) => {
        try {
            await Axios.post('/commandes/dropCommandesDocument', {
                idDocCommande: idDocCommande,
            });
            recharger();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>Document lié à la commande</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifier)}>
                        <Form.Group className="mb-3">
                            <Form.Control
                                size="sm"
                                type="file"
                                name="file"
                                onChange={onUploadDocument}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Nom du document</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="nomDocCommande"
                                id="nomDocCommande"
                                value={valeurs.nomDocCommande}
                                {...register('nomDocCommande')}
                            />
                            <small className="text-danger">{errors.nomDocCommande?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Type de document</Form.Label>
                            <Select
                                id="idTypeDocument"
                                name="idTypeDocument"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun type selectionné"
                                options={typesDocuments}
                                value={typesDocuments.find(
                                    (c) => c.value === valeurs.idTypeDocument,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idTypeDocument', val.value)
                                        : setValue('idTypeDocument', null)
                                }
                            />
                            <small className="text-danger">{errors.idTypeDocument?.message}</small>
                        </Form.Group>

                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Charger'}
                        </Button>
                    </Form>
                </Offcanvas.Body>
            </Offcanvas>

            <div className="mt-2 mb-2">
                <GPMtable
                    columns={colonnes}
                    data={commande.documents}
                    topButtonShow={true}
                    topButton={
                        HabilitationService.habilitations['commande_etreEnCharge'] &&
                        !forceReadOnly ? (
                            <IconButton
                                icon="plus"
                                size="sm"
                                variant="outline-success"
                                onClick={() => {
                                    handleShowOffCanevas(0);
                                }}
                            >
                                Nouveau document
                            </IconButton>
                        ) : null
                    }
                />
            </div>
        </>
    );
};

export default OneCommandeStep3PJ;
