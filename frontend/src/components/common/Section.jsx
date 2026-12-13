import classNames from 'classnames';
import Background from './Background';
import { Container } from 'react-bootstrap';

/**
 * Section de page (`<section>`) avec un `<Container>`, une couleur ou une image de fond ({@link Background}).
 *
 * @param {object} props
 * @param {React.ReactNode} props.children Contenu.
 * @param {boolean} [props.fluid=false] Conteneur pleine largeur.
 * @param {string} [props.bg] Couleur de fond (`bg-<valeur>`).
 * @param {string} [props.image] Image de fond (et `overlay`, `position`, `video` : voir {@link Background}).
 * @param {string} [props.bgClassName] Classes du fond.
 * @param {string} [props.className] Classes de la section.
 * Autres props : transmises à la `<section>`.
 *
 * @example
 * // Pages de connexion (AuthSimpleLayout)
 * <Section className="py-0">…</Section>
 */
const Section = ({
    fluid = false,
    bg,
    image,
    overlay,
    position,
    video,
    bgClassName,
    className,
    children,
    ...rest
}) => {
    const bgProps = { image, overlay, position, video };
    bgClassName && (bgProps.className = bgClassName);

    return (
        <section
            className={classNames({ [`bg-${bg}`]: bg }, className)}
            {...rest}
        >
            {image && <Background {...bgProps} />}
            <Container fluid={fluid}>{children}</Container>
        </section>
    );
};

export default Section;
