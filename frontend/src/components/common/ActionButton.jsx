import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';

/**
 * Bouton réduit à une icône, avec une infobulle (ex. actions d'une ligne de tableau : modifier, supprimer).
 *
 * @param {object} props
 * @param {string} props.title Texte de l'infobulle (décrit l'action : le bouton n'a pas de texte).
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} props.icon Icône FontAwesome (ex. `'pen'`).
 * @param {string} [props.placement='top'] Position de l'infobulle (`top`, `bottom`, `left`, `right`).
 * Autres props : transmises au `<Button>` react-bootstrap (ex. `onClick`, `variant`, `className`).
 *
 * @example
 * {HabilitationService.habilitations['catalogue_modification'] ? (
 *     <ActionButton
 *         onClick={() => handleShowOffCanevas(row.original.idMaterielCatalogue)}
 *         icon="pen"
 *         title="Modifier"
 *         variant="action"
 *         className="p-0 me-2"
 *     />
 * ) : null}
 */
const ActionButton = ({ placement = 'top', title, icon, ...rest }) => {
    return (
        <OverlayTrigger
            placement={placement}
            overlay={<Tooltip style={{ position: 'fixed' }}>{title}</Tooltip>}
        >
            <Button {...rest}>
                <FontAwesomeIcon icon={icon} />
            </Button>
        </OverlayTrigger>
    );
};

export default ActionButton;
