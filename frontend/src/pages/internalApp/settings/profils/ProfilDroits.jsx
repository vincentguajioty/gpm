import { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import DroitProfil from './DroitProfil';
import { SECTIONS_DROITS } from './droitsProfil';

/**
 * Clé d'un bloc : son premier droit (chaque droit n'apparaît que dans un bloc).
 *
 * @param {object} bloc Bloc de `SECTIONS_DROITS`.
 * @returns {string}
 */
const cleBloc = (bloc) =>
    bloc.droits?.[0].champ ?? bloc.lignes.find((ligne) => ligne.champs).champs.find(Boolean);

/**
 * Droits d'un profil, dans le formulaire de création / modification : sections décrites par `SECTIONS_DROITS`
 * (listes de droits avec libellé, tableaux par module), séparées par un trait.
 *
 * @param {object} props
 * @param {boolean} props.modeEdition Interrupteurs (true) ou icônes (false).
 * @param {object} props.valeurs Valeurs du formulaire (`useWatch`).
 * @param {function} props.setValue `setValue` du formulaire.
 * @param {function} props.getValues `getValues` du formulaire.
 */
const ProfilDroits = ({ modeEdition, valeurs, setValue, getValues }) => {
    const formulaire = { modeEdition, valeurs, setValue, getValues };
    return SECTIONS_DROITS.map((section, i) => (
        <Fragment key={section.titre}>
            {i > 0 && <hr />}
            <h6>{section.titre}</h6>
            {section.blocs.map((bloc) =>
                bloc.droits ? (
                    // Bloc et non paragraphe : les interrupteurs (mode édition) sont des <div>, interdits dans un <p>
                    // (même marge que la règle p du thème)
                    <div
                        key={cleBloc(bloc)}
                        className="mb-3"
                    >
                        {bloc.droits.map((droit, k) => (
                            <Fragment key={droit.champ}>
                                {k > 0 && <br />}
                                <DroitProfil
                                    {...formulaire}
                                    champ={droit.champ}
                                    libelle={droit.libelle}
                                />
                            </Fragment>
                        ))}
                        {bloc.retourFinal && <br />}
                    </div>
                ) : (
                    <Table
                        key={cleBloc(bloc)}
                        responsive
                        size="sm"
                    >
                        <thead>
                            <tr>
                                {bloc.entete.map((titre) => (
                                    <th key={titre}>{titre}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {bloc.lignes.map((ligne) =>
                                ligne.titre ? (
                                    <tr key={ligne.titre}>
                                        <th>{ligne.titre}</th>
                                        {bloc.entete.slice(1).map((colonne) => (
                                            <th key={colonne}></th>
                                        ))}
                                    </tr>
                                ) : (
                                    <tr key={ligne.libelle}>
                                        <td>{ligne.libelle}</td>
                                        {/* Une cellule par droit de la ligne, sous la colonne de même rang */}
                                        {bloc.entete
                                            .slice(1, ligne.champs.length + 1)
                                            .map((colonne, k) => (
                                                <td key={colonne}>
                                                    {ligne.champs[k] && (
                                                        <DroitProfil
                                                            {...formulaire}
                                                            champ={ligne.champs[k]}
                                                        />
                                                    )}
                                                </td>
                                            ))}
                                    </tr>
                                ),
                            )}
                        </tbody>
                    </Table>
                ),
            )}
        </Fragment>
    ));
};

export default ProfilDroits;
