import { Row, Col } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import SettingsMetierCRUD from 'components/settings/settingsMetierCRUD';
import {
    categoriesDelete,
    etatsLotsDelete,
    etatsMaterielsDelete,
} from 'helpers/deleteModalWarningContent';

import Catalogue from './catalogue';
import CodesBarre from './codesBarre';

import HabilitationService from 'services/habilitationsService';

/**
 * Page `/settingsLotsReserves` (paramétrage « Catalogue commun ») : catalogue du matériel ({@link Catalogue},
 * `catalogue_lecture`), codes barres ({@link CodesBarre}, `codeBarre_lecture`), puis catégories de matériels, états des
 * lots et états des matériels ({@link SettingsMetierCRUD}).
 */
const LotsReservesSettings = () => {
    const listeParametres = [
        {
            cardTitle: 'Catégories de matériels',
            idAccessorForDb: 'idCategorie',
            fields: [
                {
                    dbName: 'idCategorie',
                    type: 'int',
                    displayName: 'idCategorie',
                    showInTable: false,
                    showInForm: false,
                },
                {
                    dbName: 'libelleCategorie',
                    type: 'text',
                    displayName: 'Libellé',
                    showInTable: true,
                    showInForm: true,
                },
            ],
            yupSchema: 'categoriesMateriels',
            boGetRoute: '/settingsMetiers/getCategoriesMateriels',
            boAddRoute: '/settingsMetiers/addCategoriesMateriels',
            boUpdateRoute: '/settingsMetiers/updateCategoriesMateriels',
            boDeleteRoute: '/settingsMetiers/deleteCategoriesMateriels',
            profilGet: 'categories_lecture',
            profilAdd: 'categories_ajout',
            profilUpdate: 'categories_modification',
            profilDelete: 'categories_suppression',
            deleteWarning: categoriesDelete,
        },
        {
            cardTitle: 'Etats des lots',
            idAccessorForDb: 'idLotsEtat',
            fields: [
                {
                    dbName: 'idLotsEtat',
                    type: 'int',
                    displayName: 'idLotsEtat',
                    showInTable: false,
                    showInForm: false,
                },
                {
                    dbName: 'libelleLotsEtat',
                    type: 'text',
                    displayName: 'Libellé',
                    showInTable: true,
                    showInForm: true,
                },
            ],
            yupSchema: 'etatsLots',
            boGetRoute: '/settingsMetiers/getEtatsLots',
            boAddRoute: '/settingsMetiers/addEtatsLots',
            boUpdateRoute: '/settingsMetiers/updateEtatsLots',
            boDeleteRoute: '/settingsMetiers/deleteEtatsLots',
            profilGet: 'etats_lecture',
            profilAdd: 'etats_ajout',
            profilUpdate: 'etats_modification',
            profilDelete: 'etats_suppression',
            deleteWarning: etatsLotsDelete,
        },
        {
            cardTitle: 'Etats des matériels',
            idAccessorForDb: 'idMaterielsEtat',
            fields: [
                {
                    dbName: 'idMaterielsEtat',
                    type: 'int',
                    displayName: 'idMaterielsEtat',
                    showInTable: false,
                    showInForm: false,
                },
                {
                    dbName: 'libelleMaterielsEtat',
                    type: 'text',
                    displayName: 'Libellé',
                    showInTable: true,
                    showInForm: true,
                },
            ],
            yupSchema: 'etatsMateriels',
            boGetRoute: '/settingsMetiers/getEtatsMateriels',
            boAddRoute: '/settingsMetiers/addEtatsMateriels',
            boUpdateRoute: '/settingsMetiers/updateEtatsMateriels',
            boDeleteRoute: '/settingsMetiers/deleteEtatsMateriels',
            profilGet: 'etats_lecture',
            profilAdd: 'etats_ajout',
            profilUpdate: 'etats_modification',
            profilDelete: 'etats_suppression',
            deleteWarning: etatsMaterielsDelete,
        },
    ];

    return (
        <>
            <PageHeader
                preTitle="Attention - Zone de paramétrage"
                title="Catalogue commun"
                className="mb-3"
            />

            <Row>
                {HabilitationService.habilitations['catalogue_lecture'] ? (
                    <Col md={12}>
                        <Catalogue />
                    </Col>
                ) : null}

                {HabilitationService.habilitations['codeBarre_lecture'] ? (
                    <Col md={12}>
                        <CodesBarre />
                    </Col>
                ) : null}

                {listeParametres.map((param) => {
                    if (HabilitationService.habilitations[param.profilGet]) {
                        return (
                            <Col
                                key={param.cardTitle}
                                md={4}
                            >
                                <SettingsMetierCRUD parametre={param} />
                            </Col>
                        );
                    }
                })}
            </Row>
        </>
    );
};

export default LotsReservesSettings;
