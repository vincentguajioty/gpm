import { useCallback, useState } from 'react';
import { Form, Button, Modal, Alert } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import GPMtable from 'components/gpmTable/gpmTable';

import { Axios } from 'helpers/axios';
import useChargement from 'hooks/useChargement';

/**
 * Carte « Je reconditionne » : pour chaque matériel utilisé, choix de la réserve d'où il est remplacé (ou
 * « Reconditionnement impossible ») (`consommation_updateRecond`), puis validation avec un commentaire
 * (`consommation_terminerReconditionnement`).
 *
 * @param {object} props
 * @param {import('socket.io-client').Socket} props.socket Connexion temps réel au salon de la consommation : les
 *        modifications des autres participants arrivent sans recharger.
 * @param {number|string} props.idConsommation Rapport de consommation.
 * @param {object} props.consommation Rapport (`consommation`, `elements`…).
 */
const GestionReappro = ({ socket, idConsommation, consommation }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [conteneurs, setConteneurs] = useState([]);

    const colonnes = [
        { accessorKey: 'libelleLot', header: 'Lot' },
        { accessorKey: 'libelleMateriel', header: 'Matériel' },
        { accessorKey: 'quantiteConsommation', header: 'Quantité' },
        { accessorKey: 'reconditionnement', header: 'Reconditionnement' },
    ];
    // Conteneurs publics proposés pour le reconditionnement
    const chargerConteneurs = useCallback(async (estActif = () => true) => {
        const reponse = await Axios.get('/select/getConteneursPublics');
        if (estActif()) {
            setConteneurs(reponse.data);
        }
    }, []);
    const { chargementInitial } = useChargement(chargerConteneurs);

    const updateReconditionnementState = async (idConsommationMateriel, idConteneur) => {
        try {
            await socket.emit('consommation_updateRecond', {
                idConsommation: idConsommation,
                idConsommationMateriel: idConsommationMateriel,
                idConteneur: idConteneur || null,
            });
        } catch (error) {
            console.log(error);
        }
    };

    // Lignes du tableau, construites à chaque rendu à partir de la consommation, une fois les conteneurs chargés
    // (avant : état recopié dans deux effets)
    const lignes = chargementInitial
        ? []
        : consommation.elements.map((item) => ({
              libelleLot: item.libelleLot,
              libelleMateriel: item.libelleMateriel,
              quantiteConsommation: item.quantiteConsommation,
              reconditionnement: (
                  <>
                      <Form.Select
                          size="sm"
                          value={item.idConteneur || 0}
                          onChange={(e) => {
                              updateReconditionnementState(
                                  item.idConsommationMateriel,
                                  e.target.value || null,
                              );
                          }}
                      >
                          <option
                              key="0"
                              value="0"
                          >
                              --- Reconditionnement impossible ---
                          </option>
                          {conteneurs.map((item) => {
                              return (
                                  <option
                                      key={item.value}
                                      value={item.value}
                                  >
                                      {item.label}
                                  </option>
                              );
                          })}
                      </Form.Select>
                  </>
              ),
          }));

    /* FIN CONSOMMATION */
    const [showFinishModal, setShowFinishModal] = useState(false);
    const [commentaire, setCommentaire] = useState();
    const handleCloseFinishModal = () => {
        setShowFinishModal(false);
        setIsLoading(false);
    };
    const handleShowFinishModal = () => {
        setShowFinishModal(true);
        setCommentaire(consommation.consommation.commentairesConsommation);
    };

    const finirLaConso = async () => {
        try {
            setIsLoading(true);

            await socket.emit('consommation_terminerReconditionnement', {
                idConsommation: idConsommation,
                commentairesConsommation: commentaire,
            });
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <Modal
                show={showFinishModal}
                onHide={handleCloseFinishModal}
                backdrop="static"
                size="lg"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Valider la saisie</Modal.Title>
                    <FalconCloseButton onClick={handleCloseFinishModal} />
                </Modal.Header>
                <Modal.Body>
                    <Alert>
                        Vous êtes sur le point de valider la saisie qui ne pourra plus être modifiée
                        par la suite.
                    </Alert>
                    <Form.Control
                        size="sm"
                        as="textarea"
                        placeholder="Zone de commentaires"
                        value={commentaire}
                        rows={5}
                        name={'commentaire'}
                        id={'commentaire'}
                        onChange={(e) => {
                            setCommentaire(e.target.value);
                        }}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseFinishModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="success"
                        onClick={finirLaConso}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Valider'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <FalconComponentCard>
                <FalconComponentCard.Header title="Je reconditionne" />
                <FalconComponentCard.Body>
                    <GPMtable
                        columns={colonnes}
                        data={lignes}
                        topButtonShow={false}
                    />
                    <div className="d-grid gap-2 mt-3">
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            onClick={handleShowFinishModal}
                            disabled={isLoading || chargementInitial}
                        >
                            {isLoading || chargementInitial
                                ? 'Patientez...'
                                : "Reconditionnement terminé, envoyer à l'équipe logistique"}
                        </Button>
                    </div>
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default GestionReappro;
