import { useState, useEffect } from 'react';
import { Form } from 'react-bootstrap';

/**
 * Cases à cocher des états de centre de coûts (ouvert, futur, clos, selon les dates d'ouverture et de fermeture) :
 * la liste filtrée est renvoyée au parent.
 *
 * @param {object} props
 * @param {Array<object>} props.centresArray Centres de coûts.
 * @param {(centres: Array<object>) => void} props.setCentresArrayFiltered Reçoit les centres retenus.
 */
const CentresDeCoutsFilter = ({ centresArray, setCentresArrayFiltered }) => {
    const [displayEnCours, setDisplayEnCours] = useState(true);
    const [displayFutur, setDisplayFutur] = useState(false);
    const [displayClos, setDisplayClos] = useState(false);

    useEffect(() => {
        let tempArray = [];

        if (displayEnCours) {
            for (const centre of centresArray.filter(
                (centre) => centre.statutOuverture == '1 - Ouvert',
            )) {
                tempArray.push(centre);
            }
        }

        if (displayFutur) {
            for (const centre of centresArray.filter(
                (centre) => centre.statutOuverture == '2 - Futur',
            )) {
                tempArray.push(centre);
            }
        }

        if (displayClos) {
            for (const centre of centresArray.filter(
                (centre) => centre.statutOuverture == '3 - Clos',
            )) {
                tempArray.push(centre);
            }
        }

        setCentresArrayFiltered(tempArray);
    }, [centresArray, displayEnCours, displayFutur, displayClos, setCentresArrayFiltered]);

    return (
        <>
            <Form.Check
                id="displayEnCours"
                name="displayEnCours"
                checked={displayEnCours}
                onChange={() => {
                    setDisplayEnCours(!displayEnCours);
                }}
                type="switch"
                label="1 - Ouvert"
            />
            <Form.Check
                id="displayFutur"
                name="displayFutur"
                checked={displayFutur}
                onChange={() => {
                    setDisplayFutur(!displayFutur);
                }}
                type="switch"
                label="2 - Futur"
            />
            <Form.Check
                id="displayClos"
                name="displayClos"
                checked={displayClos}
                onChange={() => {
                    setDisplayClos(!displayClos);
                }}
                type="switch"
                label="3 - Clos"
            />
        </>
    );
};

export default CentresDeCoutsFilter;
