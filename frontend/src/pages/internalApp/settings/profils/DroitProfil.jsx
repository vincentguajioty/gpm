import { Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/**
 * Un droit du formulaire d'un profil : interrupteur en mode édition, sinon icône (accordé / refusé), suivis du libellé
 * s'il y en a un (listes de droits ; dans les tableaux, la colonne tient lieu de libellé).
 *
 * @param {object} props
 * @param {string} props.champ Nom du champ (colonne de la table PROFILS), aussi identifiant de l'interrupteur.
 * @param {string|function} [props.libelle] Libellé, ou fonction qui le calcule à l'affichage.
 * @param {boolean} props.modeEdition Interrupteur (true) ou icône (false).
 * @param {object} props.valeurs Valeurs du formulaire (`useWatch`).
 * @param {function} props.setValue `setValue` du formulaire.
 * @param {function} props.getValues `getValues` du formulaire.
 */
const DroitProfil = ({ champ, libelle, modeEdition, valeurs, setValue, getValues }) => {
    const texte = typeof libelle === 'function' ? libelle() : libelle;
    if (modeEdition) {
        return (
            <Form.Check
                id={champ}
                name={champ}
                label={texte}
                type="switch"
                checked={!!valeurs[champ]}
                onChange={() => {
                    setValue(champ, !getValues(champ));
                }}
            />
        );
    }
    const icone = <FontAwesomeIcon icon={valeurs[champ] ? 'check' : 'ban'} />;
    return texte ? (
        <>
            {icone} {texte}
        </>
    ) : (
        icone
    );
};

export default DroitProfil;
