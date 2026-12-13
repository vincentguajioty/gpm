import { useState } from 'react';
import { Card, Form, Offcanvas, Button, Dropdown } from 'react-bootstrap';
import Flex from 'components/common/Flex';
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
import { vhfEquipementsAttachedForm } from 'helpers/yupValidationSchema';

/**
 * Carte « Pièces jointes » d'un équipement radio : afficher, télécharger, ajouter (nom, type ;
 * `vhf/uploadEquipementsAttached`, `vhf_equipement_ajout`), modifier le nom et le type, supprimer sans confirmation.
 *
 * @param {object} props
 * @param {object} props.equipement Équipement chargé (`documents`).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const EquipementVhfPJ = ({ equipement, recharger }) => {
    const colonnes = [
        {
            accessorKey: 'nomDocVHF',
            header: 'Nom du document',
        },
        {
            accessorKey: 'libelleTypeDocument',
            header: 'Type',
        },
        {
            accessorKey: 'formatDocVHF',
            header: 'Format',
        },
        {
            accessorKey: 'dateDocVHF',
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
                            {row.original.formatDocVHF == 'pdf' ? (
                                <Dropdown.Item
                                    className="text-info"
                                    onClick={() => {
                                        displayOnePDF(row.original.urlFichierDocVHF);
                                    }}
                                >
                                    Afficher le PDF
                                </Dropdown.Item>
                            ) : null}
                            {['png', 'jpg', 'jpeg'].includes(row.original.formatDocVHF) ? (
                                <Dropdown.Item
                                    className="text-info"
                                    onClick={() => {
                                        displayOnePicture(row.original.urlFichierDocVHF);
                                    }}
                                >
                                    Afficher l'image
                                </Dropdown.Item>
                            ) : null}
                            <Dropdown.Item
                                className="text-success"
                                onClick={() => {
                                    downloadDocument(
                                        row.original.urlFichierDocVHF,
                                        row.original.nomDocVHF,
                                        row.original.formatDocVHF,
                                    );
                                }}
                            >
                                Télécharger
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item
                                className="text-danger"
                                onClick={() => supprimerEntree(row.original.idDocVHF)}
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
        resolver: yupResolver(vhfEquipementsAttachedForm),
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
        setValue('nomDocVHF', e.target.files[0].name);
    };

    const ajouterModifier = async (data) => {
        try {
            setIsLoading(true);

            if (file != null) {
                let formData = new FormData();
                formData.append('file', file);

                const uploadDocumentFormation = await AxiosUpload.post(
                    '/vhf/uploadEquipementsAttached?idVhfEquipement=' + equipement.idVhfEquipement,
                    formData,
                );
                let idDocVHF = uploadDocumentFormation.data.idDocVHF;
                setFile(null);

                await Axios.post('/vhf/updateMetaDataEquipements', {
                    idDocVHF: idDocVHF,
                    nomDocVHF: data.nomDocVHF,
                    idTypeDocument: data.idTypeDocument,
                    dateDocVHF: data.dateDocVHF,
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
    const displayOnePDF = async (urlFichierDocVHF) => {
        try {
            let documentData = await Axios.post(
                'getSecureFile/vhfEquipements',
                {
                    urlFichierDocVHF: urlFichierDocVHF,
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

    const displayOnePicture = async (urlFichierDocVHF) => {
        try {
            let documentData = await Axios.post(
                'getSecureFile/vhfEquipements',
                {
                    urlFichierDocVHF: urlFichierDocVHF,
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

    const downloadDocument = async (urlFichierDocVHF, libelle, format) => {
        try {
            let documentData = await Axios.post(
                'getSecureFile/vhfEquipements',
                {
                    urlFichierDocVHF: urlFichierDocVHF,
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
    const supprimerEntree = async (idDocVHF) => {
        try {
            await Axios.post('/vhf/dropEquipementsDocument', {
                idDocVHF: idDocVHF,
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
                    <Offcanvas.Title>Document lié à un équipement radio</Offcanvas.Title>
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
                                name="nomDocVHF"
                                id="nomDocVHF"
                                value={valeurs.nomDocVHF}
                                {...register('nomDocVHF')}
                            />
                            <small className="text-danger">{errors.nomDocVHF?.message}</small>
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

            <Card className="mb-3">
                <Card.Header className="p-2 border-bottom">
                    <Flex>
                        <div className="p-2 flex-grow-1">Pièces jointes</div>
                    </Flex>
                </Card.Header>
                <Card.Body>
                    <GPMtable
                        columns={colonnes}
                        data={equipement.documents}
                        topButtonShow={true}
                        topButton={
                            HabilitationService.habilitations['vhf_equipement_ajout'] ? (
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
                </Card.Body>
            </Card>
        </>
    );
};

export default EquipementVhfPJ;
