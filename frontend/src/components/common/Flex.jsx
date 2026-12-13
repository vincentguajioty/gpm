import classNames from 'classnames';

/**
 * Conteneur flex : raccourci vers les classes utilitaires de Bootstrap (`d-flex`, `justify-content-*`…).
 *
 * @param {object} props
 * @param {string} [props.justifyContent] `start`, `end`, `center`, `between`, `around`, `evenly`.
 * @param {string} [props.alignItems] `start`, `end`, `center`, `baseline`, `stretch`.
 * @param {string} [props.alignContent] Alignement des lignes (avec `wrap`).
 * @param {string} [props.direction] `row`, `column`, `row-reverse`, `column-reverse`.
 * @param {string} [props.wrap] `wrap`, `nowrap`, `wrap-reverse`.
 * @param {boolean} [props.inline] `inline-flex` au lieu de `flex`.
 * @param {string} [props.breakpoint] Flex seulement à partir de ce point de rupture (`sm`, `md`…).
 * @param {string} [props.tag='div'] Balise rendue.
 * @param {string} [props.className] Classes supplémentaires.
 * Autres props : transmises à la balise.
 *
 * @example
 * <Flex justifyContent="between" alignItems="center">…</Flex>
 */
const Flex = ({
    justifyContent,
    alignItems,
    alignContent,
    inline,
    wrap,
    className,
    tag: Tag = 'div',
    children,
    breakpoint,
    direction,
    ...rest
}) => {
    return (
        <Tag
            className={classNames(
                {
                    [`d-${breakpoint ? breakpoint + '-' : ''}flex`]: !inline,
                    [`d-${breakpoint ? breakpoint + '-' : ''}inline-flex`]: inline,
                    [`flex-${direction}`]: direction,
                    [`justify-content-${justifyContent}`]: justifyContent,
                    [`align-items-${alignItems}`]: alignItems,
                    [`align-content-${alignContent}`]: alignContent,
                    [`flex-${wrap}`]: wrap,
                },
                className,
            )}
            {...rest}
        >
            {children}
        </Tag>
    );
};

export default Flex;
