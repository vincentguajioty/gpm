import { Accordion, Alert } from 'react-bootstrap';

import SacsContent from '../sacs/sacsContent';
import SacsForm from '../sacs/sacsForm';
import LotReferentielImport from './lotReferentielImport';

/**
 * Sacs d'un lot, chacun avec ses emplacements et son matériel ({@link SacsContent}) ; ajout d'un sac
 * ({@link SacsForm}) et import du référentiel ({@link LotReferentielImport}). Messages d'aide pour un lot sans sac ou
 * sans matériel.
 *
 * @param {object} props
 * @param {number|string} props.idLot Lot.
 * @param {number|null} [props.idTypeLot=null] Type (référentiel) du lot, pour l'import.
 * @param {Array<object>} props.sacs Sacs du lot.
 * @param {number} [props.qttMateriel=0] Nombre de matériels du lot.
 * @param {boolean} props.inventaireEnCours Un inventaire est en cours (lot non modifiable).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const LotSacs = ({
    idLot,
    idTypeLot = null,
    sacs,
    qttMateriel = 0,
    inventaireEnCours,
    recharger,
}) => {
    return (
        <>
            {sacs.length == 0 ? (
                <Alert
                    className="mb-3"
                    variant="info"
                >
                    Il semblerait que votre lot ne contienne aucun sac. Pour commencer, créer des
                    sacs et emplacements. Vous pourrez ensuite y ajouter vos matériels.
                </Alert>
            ) : null}
            {qttMateriel == 0 && sacs.length > 0 && idTypeLot > 0 ? (
                <Alert
                    className="mb-3"
                    variant="info"
                >
                    Il semblerait que votre lot ne contienne aucun matériel.
                    <br />
                    Astuce: vous pouvez commencer à populer votre lot en{' '}
                    <LotReferentielImport
                        idLot={idLot}
                        idTypeLot={idTypeLot}
                        recharger={recharger}
                    />
                </Alert>
            ) : null}
            <Accordion className="mb-3">
                {sacs.map((sac, i) => {
                    return (
                        <Accordion.Item
                            key={sac.idSac}
                            eventKey={i}
                            flush="true"
                        >
                            <Accordion.Header>{sac.libelleSac}</Accordion.Header>
                            <Accordion.Body>
                                <SacsContent
                                    idSac={sac.idSac}
                                    lockIdSac={sac.idSac}
                                    inventaireEnCours={inventaireEnCours}
                                    fullDisplay={false}
                                />
                            </Accordion.Body>
                        </Accordion.Item>
                    );
                })}
            </Accordion>

            <SacsForm
                idLot={idLot}
                recharger={recharger}
            />
        </>
    );
};

export default LotSacs;
