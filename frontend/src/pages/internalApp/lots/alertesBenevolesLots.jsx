import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import PageHeader from 'components/common/PageHeader';

import AlertesBenevolesLotsTable from './alertesBenevolesTable';

/**
 * Page `/lotsAlertesBenevoles` : alertes remontées par les bénévoles sur les lots
 * ({@link AlertesBenevolesLotsTable}).
 */
const AlertesBenevolesLots = () => {
    return (
        <>
            <PageHeader
                preTitle="Lots opérationnels"
                title="Alertes remontées par les bénévoles"
                className="mb-3"
            />

            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                >
                    <AlertesBenevolesLotsTable />
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default AlertesBenevolesLots;
