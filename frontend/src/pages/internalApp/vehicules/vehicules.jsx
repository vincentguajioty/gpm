import PageHeader from 'components/common/PageHeader';
import VehiculesTable from './vehiculesTable';

/** Page `/vehicules` : liste des véhicules ({@link VehiculesTable}). */
const Vehicules = () => {
    return (
        <>
            <PageHeader
                preTitle="Véhicules"
                title="Gestion du parc de véhicules"
                className="mb-3"
            />

            <VehiculesTable />
        </>
    );
};

export default Vehicules;
