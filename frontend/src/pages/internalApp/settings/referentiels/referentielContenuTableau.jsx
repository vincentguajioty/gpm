import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

/**
 * Contenu d'un référentiel en lecture : matériel, quantité, obligatoire ou facultatif, commentaires.
 *
 * @param {object} props
 * @param {Array<object>} props.contenu Matériels du référentiel.
 */
const ReferentielContenuTableau = ({ contenu }) => {
    const colonnes = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Matériel',
        },
        {
            accessorKey: 'quantiteReferentiel',
            header: 'Quantité',
        },
        {
            accessorKey: 'obligatoire',
            header: 'Obligation',
            cell: ({ getValue }) => {
                const value = getValue();
                return value ? (
                    <SoftBadge bg="info">Obligatoire</SoftBadge>
                ) : (
                    <SoftBadge bg="success">Facultatif</SoftBadge>
                );
            },
        },
        {
            accessorKey: 'libelleCategorie',
            header: 'Catégorie',
        },
        {
            accessorKey: 'commentairesReferentiel',
            header: 'Commentaires',
        },
    ];

    return (
        <GPMtable
            columns={colonnes}
            data={contenu}
        />
    );
};

export default ReferentielContenuTableau;
