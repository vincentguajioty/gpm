import { Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Flex from './Flex';
import classNames from 'classnames';

/**
 * Entrée d'un {@link DropdownFilter}, cochée quand elle correspond au filtre courant.
 *
 * @param {object} props
 * @param {string} props.filter Valeur de l'entrée.
 * @param {string} props.currentFilter Filtre courant.
 * @param {string} [props.className] Classes supplémentaires.
 * @param {React.ReactNode} props.children Libellé.
 * Autres props : transmises au `<Dropdown.Item>` (ex. `onClick`).
 */
const DropdownItemFilter = ({ filter, currentFilter, className, children, ...rest }) => {
    return (
        <Dropdown.Item
            as={Flex}
            justifyContent="between"
            className={classNames('cursor-pointer', className, {
                active: filter === currentFilter,
            })}
            {...rest}
        >
            <>{children}</>
            {filter === currentFilter && (
                <FontAwesomeIcon
                    icon="check"
                    transform="down-4 shrink-4"
                />
            )}
        </Dropdown.Item>
    );
};

/**
 * Menu déroulant de choix d'un filtre parmi une liste (ex. vue jour / semaine / mois d'un calendrier), avec le
 * filtre courant affiché sur le bouton.
 *
 * @param {object} props
 * @param {string[]} props.filters Valeurs proposées (affichées avec une majuscule initiale).
 * @param {(filtre: string) => void} props.handleFilter Appelée avec la valeur choisie.
 * @param {string} [props.currentFilter] Filtre courant (coché dans la liste).
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} props.icon Icône du bouton.
 *
 * @example
 * // Calendrier général de l'accueil (calendrierGeneral)
 * <DropdownFilter filters={viewName} currentFilter={currentFilter} handleFilter={handleFilter} icon="sort" />
 */
const DropdownFilter = ({ filters, handleFilter, currentFilter, icon }) => {
    return (
        <Dropdown
            className="font-sans-serif me-2"
            style={{ '--falcon-dropdown-content': 'none' }}
        >
            <Dropdown.Toggle
                variant="falcon-default"
                className="text-600 dropdown-caret-none"
                size="sm"
            >
                {currentFilter && <span className="me-2">{currentFilter}</span>}
                <FontAwesomeIcon icon={icon} />
            </Dropdown.Toggle>

            <Dropdown.Menu className="border py-2">
                {filters.map((filter) => (
                    <DropdownItemFilter
                        currentFilter={currentFilter}
                        onClick={() => {
                            handleFilter(filter);
                        }}
                        filter={filter}
                        className="text-capitalize"
                        key={filter}
                    >
                        {filter}
                    </DropdownItemFilter>
                ))}
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default DropdownFilter;
