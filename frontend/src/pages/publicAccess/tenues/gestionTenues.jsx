import PageHeader from 'components/common/PageHeader';

import TenuesPublicService from 'services/tenuesPublicService';

import TenuesDemandeToken from './demandeToken';
import TenuesAfficherPublic from './afficherTenues';

/**
 * Page `/tenuesPublic` (« Gérer mes éléments de tenue ») : les tenues de la personne une fois authentifiée
 * ({@link TenuesAfficherPublic}), sinon la demande d'un code d'accès ({@link TenuesDemandeToken}).
 */
const GestionTenues = () => {
    return (
        <>
            <PageHeader
                preTitle="Espace public"
                title="Gérer mes éléments de tenue"
                className="mb-3"
            />

            {TenuesPublicService.tenuesPublicToken &&
            TenuesPublicService.tenuesPublicTokenValidUntil &&
            new Date(TenuesPublicService.tenuesPublicTokenValidUntil) > new Date() ? (
                <TenuesAfficherPublic />
            ) : (
                <TenuesDemandeToken />
            )}
        </>
    );
};

export default GestionTenues;
