import { useState, Fragment, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Accordion, Alert, Button, Card } from 'react-bootstrap';
import dayjs from 'helpers/dates';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { Axios } from 'helpers/axios';
import TenuesPublicService from 'services/tenuesPublicService';

import TenuesPretPublic from './demanderPret';
import TenuesEchangePublic from './demanderEchange';

/**
 * Tenues des personnes liées à l'adresse authentifiée (`tenuesPublic/getTenuesDetailsPublic`), une par personne :
 * éléments à restituer, demandes de prêt en cours, prêts, affectations (remplacement demandé ou non) et cautions ;
 * boutons de demande de prêt ({@link TenuesPretPublic}) et de remplacement ({@link TenuesEchangePublic}), et
 * déconnexion (`tenuesPublic/seDeconnecterTenuesPublic`).
 */
const TenuesAfficherPublic = () => {
    const [pageReady, setPageReady] = useState(false);
    const [externesAvecDetails, setExternesAvecDetails] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getFromDb = await Axios.post('/tenuesPublic/getTenuesDetailsPublic', {
                publicToken: TenuesPublicService.tenuesPublicToken,
            });
            if (!estActif()) {
                return;
            }

            setExternesAvecDetails(getFromDb.data);
            setPageReady(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { recharger } = useChargement(initPage);

    const [isLoading, setIsLoading] = useState(false);
    const quitterPage = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/tenuesPublic/seDeconnecterTenuesPublic', {
                publicToken: TenuesPublicService.tenuesPublicToken,
            });

            TenuesPublicService.disconnect();
            location.reload();
        } catch (error) {
            console.log(error);
        }
    };

    if (pageReady) {
        return (
            <>
                <Card className="mb-3">
                    <Card.Body>
                        <Accordion>
                            {externesAvecDetails.map((externe) => {
                                return (
                                    <Fragment key={externe.idExterne}>
                                        <Accordion.Item
                                            eventKey={externe.idExterne}
                                            flush="true"
                                        >
                                            <Accordion.Header>
                                                {externe.nomPrenomExterne}
                                            </Accordion.Header>
                                            <Accordion.Body>
                                                {externe.tenuesWarning.length > 0 ? (
                                                    <>
                                                        <Alert variant="warning">
                                                            <Alert.Heading>
                                                                Eléments à restituer
                                                            </Alert.Heading>
                                                            <ul>
                                                                {externe.tenuesWarning.map(
                                                                    (tenue) => {
                                                                        return (
                                                                            <li key={tenue.idTenue}>
                                                                                {
                                                                                    tenue.libelleMateriel
                                                                                }
                                                                                {tenue.taille
                                                                                    ? ' (' +
                                                                                      tenue.taille +
                                                                                      ')'
                                                                                    : null}
                                                                                {tenue.dateAffectation
                                                                                    ? ', Affectation: ' +
                                                                                      dayjs(
                                                                                          tenue.dateAffectation,
                                                                                      ).format(
                                                                                          'DD/MM/YYYY',
                                                                                      )
                                                                                    : null}
                                                                                {tenue.dateRetour
                                                                                    ? ', Retour prévu: ' +
                                                                                      dayjs(
                                                                                          tenue.dateRetour,
                                                                                      ).format(
                                                                                          'DD/MM/YYYY',
                                                                                      )
                                                                                    : null}
                                                                            </li>
                                                                        );
                                                                    },
                                                                )}
                                                            </ul>
                                                        </Alert>
                                                    </>
                                                ) : null}

                                                {externe.tenues.length > 0 ? (
                                                    <>
                                                        <TenuesPretPublic
                                                            externe={externe}
                                                            recharger={recharger}
                                                        />
                                                        <TenuesEchangePublic
                                                            externe={externe}
                                                            recharger={recharger}
                                                        />
                                                        {externe.tenues.filter(
                                                            (ten) =>
                                                                ten.dateRetour != null &&
                                                                ten.demandeBenevolePret == true,
                                                        ).length > 0 ? (
                                                            <p>
                                                                <u>
                                                                    Mes demandes de prêts en cours
                                                                    d'étude:
                                                                </u>
                                                                <ul>
                                                                    {externe.tenues
                                                                        .filter(
                                                                            (ten) =>
                                                                                ten.dateRetour !=
                                                                                    null &&
                                                                                ten.demandeBenevolePret ==
                                                                                    true,
                                                                        )
                                                                        .map((tenue) => {
                                                                            return (
                                                                                <li
                                                                                    key={
                                                                                        tenue.idTenue
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        tenue.libelleMateriel
                                                                                    }
                                                                                    {tenue.taille
                                                                                        ? ' (' +
                                                                                          tenue.taille +
                                                                                          ')'
                                                                                        : null}
                                                                                    {tenue.dateAffectation
                                                                                        ? ', Demandé du: ' +
                                                                                          dayjs(
                                                                                              tenue.dateAffectation,
                                                                                          ).format(
                                                                                              'DD/MM/YYYY',
                                                                                          )
                                                                                        : null}
                                                                                    {tenue.dateRetour
                                                                                        ? ' Au: ' +
                                                                                          dayjs(
                                                                                              tenue.dateRetour,
                                                                                          ).format(
                                                                                              'DD/MM/YYYY',
                                                                                          )
                                                                                        : null}
                                                                                </li>
                                                                            );
                                                                        })}
                                                                </ul>
                                                            </p>
                                                        ) : null}

                                                        {externe.tenues.filter(
                                                            (ten) =>
                                                                ten.dateRetour != null &&
                                                                ten.demandeBenevolePret == false,
                                                        ).length > 0 ? (
                                                            <p>
                                                                <u>Mes prêts de tenue en cours:</u>
                                                                <ul>
                                                                    {externe.tenues
                                                                        .filter(
                                                                            (ten) =>
                                                                                ten.dateRetour !=
                                                                                    null &&
                                                                                ten.demandeBenevolePret ==
                                                                                    false,
                                                                        )
                                                                        .map((tenue) => {
                                                                            return (
                                                                                <li
                                                                                    key={
                                                                                        tenue.idTenue
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        tenue.libelleMateriel
                                                                                    }
                                                                                    {tenue.taille
                                                                                        ? ' (' +
                                                                                          tenue.taille +
                                                                                          ')'
                                                                                        : null}
                                                                                    {tenue.dateRetour
                                                                                        ? ', Retour prévu: ' +
                                                                                          dayjs(
                                                                                              tenue.dateRetour,
                                                                                          ).format(
                                                                                              'DD/MM/YYYY',
                                                                                          )
                                                                                        : null}
                                                                                </li>
                                                                            );
                                                                        })}
                                                                </ul>
                                                            </p>
                                                        ) : null}

                                                        <p>
                                                            <u>Mes affectations de tenue:</u>
                                                            <ul>
                                                                {externe.tenues
                                                                    .filter(
                                                                        (ten) =>
                                                                            ten.dateRetour == null,
                                                                    )
                                                                    .map((tenue) => {
                                                                        return (
                                                                            <li key={tenue.idTenue}>
                                                                                {
                                                                                    tenue.libelleMateriel
                                                                                }
                                                                                {tenue.taille
                                                                                    ? ' (' +
                                                                                      tenue.taille +
                                                                                      ')'
                                                                                    : null}
                                                                                {tenue.dateRetour
                                                                                    ? ', Retour prévu: ' +
                                                                                      dayjs(
                                                                                          tenue.dateRetour,
                                                                                      ).format(
                                                                                          'DD/MM/YYYY',
                                                                                      )
                                                                                    : null}
                                                                                {tenue.demandeBenevoleRemplacement ? (
                                                                                    <SoftBadge
                                                                                        bg="warning"
                                                                                        className="ms-1"
                                                                                    >
                                                                                        <FontAwesomeIcon
                                                                                            icon={
                                                                                                'exchange-alt'
                                                                                            }
                                                                                        />{' '}
                                                                                        Remplacement
                                                                                        demandé
                                                                                    </SoftBadge>
                                                                                ) : null}
                                                                            </li>
                                                                        );
                                                                    })}
                                                            </ul>
                                                        </p>
                                                    </>
                                                ) : null}

                                                {externe.tenues.length > 0 &&
                                                externe.cautions.length > 0 ? (
                                                    <hr />
                                                ) : null}

                                                {externe.cautions.length > 0 ? (
                                                    <>
                                                        <u>Mes cautions:</u>
                                                        <ul>
                                                            {externe.cautions.map((caution) => {
                                                                return (
                                                                    <li key={caution.idCaution}>
                                                                        {
                                                                            caution.detailsMoyenPaiement
                                                                        }{' '}
                                                                        {caution.montantCaution} €
                                                                        {caution.dateEmissionCaution
                                                                            ? ', Versée le: ' +
                                                                              dayjs(
                                                                                  caution.dateEmissionCaution,
                                                                              ).format('DD/MM/YYYY')
                                                                            : null}
                                                                        {caution.dateExpirationCaution
                                                                            ? ', Fin de validité: ' +
                                                                              dayjs(
                                                                                  caution.dateExpirationCaution,
                                                                              ).format('DD/MM/YYYY')
                                                                            : null}
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    </>
                                                ) : null}
                                            </Accordion.Body>
                                        </Accordion.Item>
                                    </Fragment>
                                );
                            })}
                        </Accordion>
                    </Card.Body>
                </Card>
                <div className="d-grid gap-2 mt-3">
                    <Button
                        variant="info"
                        className="me-2 mb-1"
                        onClick={quitterPage}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Quitter'}
                    </Button>
                </div>
            </>
        );
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default TenuesAfficherPublic;
