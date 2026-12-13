import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Flex from 'components/common/Flex';
import SoftBadge from 'components/common/SoftBadge';

/**
 * Contenu d'une entrée du menu latéral : icône, nom et badge facultatif ({@link SoftBadge}).
 *
 * @param {object} props
 * @param {object} props.route Route (`name`, `icon`, `badge` : voir {@link NavbarVerticalMenu}).
 */
const NavbarVerticalMenuItem = ({ route }) => {
    return (
        <Flex alignItems="center">
            {route.icon && (
                <span className="nav-link-icon">
                    <FontAwesomeIcon icon={route.icon} />
                </span>
            )}
            <span className="nav-link-text ps-1">{route.name}</span>
            {route.badge && (
                <SoftBadge
                    pill
                    bg={route.badge.type}
                    className="ms-2"
                >
                    {route.badge.text}
                </SoftBadge>
            )}
        </Flex>
    );
};

export default React.memo(NavbarVerticalMenuItem);
