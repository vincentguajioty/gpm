import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { useEffect, useRef, useState } from 'react';
import { Button, FormControl, InputGroup } from 'react-bootstrap';
import { useTableauContext } from './contexteTableau';

// Délai entre la dernière frappe et le filtrage du tableau
const DELAI_RECHERCHE_MS = 200;

/**
 * Zone de recherche du tableau GPM : filtre toutes les colonnes ({@link useTableauGPM}), 200 ms après la dernière
 * frappe. Lit le tableau dans le `TableauContext` ; utilisé par {@link GPMtable}.
 *
 * @param {object} props
 * @param {string} [props.placeholder='Recherche ...'] Texte d'invite.
 * @param {string} [props.className] Classes du groupe de saisie.
 */
const AdvanceTableSearchBox = ({ placeholder = 'Recherche ...', className }) => {
    const table = useTableauContext();
    const [value, setValue] = useState(table.state.globalFilter || '');
    const minuterieRef = useRef();

    // Minuterie annulée si le tableau disparaît avant la fin du délai
    useEffect(() => () => clearTimeout(minuterieRef.current), []);

    const onChange = (saisie) => {
        clearTimeout(minuterieRef.current);
        minuterieRef.current = setTimeout(
            () => table.setGlobalFilter(saisie || undefined),
            DELAI_RECHERCHE_MS,
        );
    };

    return (
        <InputGroup className={classNames(className, 'position-relative')}>
            <FormControl
                value={value}
                onChange={({ target }) => {
                    setValue(target.value);
                    onChange(target.value);
                }}
                size="sm"
                id="search"
                placeholder={placeholder}
                type="search"
                className="shadow-none"
            />
            <Button
                size="sm"
                variant="outline-secondary"
                className="border-300 hover-border-secondary"
            >
                <FontAwesomeIcon
                    icon="search"
                    className="fs--1"
                />
            </Button>
        </InputGroup>
    );
};

export default AdvanceTableSearchBox;
