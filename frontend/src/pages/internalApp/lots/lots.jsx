import PageHeader from 'components/common/PageHeader';

import LotsTable from './lotsOpe/lotsTable';

/** Page `/lots` : liste des lots opérationnels ({@link LotsTable}). */
const Lots = () => {
    return (
        <>
            <PageHeader
                preTitle="Lots opérationnels"
                title="Lots"
                className="mb-3"
            />

            <LotsTable />
        </>
    );
};

export default Lots;
