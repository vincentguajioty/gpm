/**
 * Champs d'un profil, dans l'ordre où ils sont remplis et envoyés au backend (`/profils/addProfil`,
 * `/profils/updateProfil`) : libellé, Bind DN, description, puis tous les droits.
 */
export const CHAMPS_PROFIL = [
    'libelleProfil',
    'LDAP_BINDDN',
    'descriptifProfil',
    'connexion_connexion',
    'annuaire_lecture',
    'annuaire_ajout',
    'annuaire_modification',
    'annuaire_mdp',
    'annuaire_suppression',
    'profils_lecture',
    'profils_ajout',
    'profils_modification',
    'profils_suppression',
    'categories_lecture',
    'categories_ajout',
    'categories_modification',
    'categories_suppression',
    'fournisseurs_lecture',
    'fournisseurs_ajout',
    'fournisseurs_modification',
    'fournisseurs_suppression',
    'typesLots_lecture',
    'typesLots_ajout',
    'typesLots_modification',
    'typesLots_suppression',
    'lieux_lecture',
    'lieux_ajout',
    'lieux_modification',
    'lieux_suppression',
    'lots_lecture',
    'lots_ajout',
    'lots_modification',
    'lots_suppression',
    'sac_lecture',
    'sac_ajout',
    'sac_modification',
    'sac_suppression',
    'catalogue_lecture',
    'catalogue_ajout',
    'catalogue_modification',
    'catalogue_suppression',
    'materiel_lecture',
    'materiel_ajout',
    'materiel_modification',
    'materiel_suppression',
    'messages_ajout',
    'messages_suppression',
    'commande_lecture',
    'commande_ajout',
    'commande_etreEnCharge',
    'commande_abandonner',
    'cout_lecture',
    'cout_ajout',
    'cout_etreEnCharge',
    'cout_supprimer',
    'appli_conf',
    'reserve_lecture',
    'reserve_ajout',
    'reserve_modification',
    'reserve_suppression',
    'reserve_cmdVersReserve',
    'reserve_ReserveVersLot',
    'vhf_canal_lecture',
    'vhf_canal_ajout',
    'vhf_canal_modification',
    'vhf_canal_suppression',
    'vhf_plan_lecture',
    'vhf_plan_ajout',
    'vhf_plan_modification',
    'vhf_plan_suppression',
    'vhf_equipement_lecture',
    'vhf_equipement_ajout',
    'vhf_equipement_modification',
    'vhf_equipement_suppression',
    'vehicules_lecture',
    'vehicules_ajout',
    'vehicules_modification',
    'vehicules_suppression',
    'vehicules_types_lecture',
    'vehicules_types_ajout',
    'vehicules_types_modification',
    'vehicules_types_suppression',
    'maintenance',
    'todolist_perso',
    'todolist_lecture',
    'todolist_modification',
    'contactMailGroupe',
    'tenues_lecture',
    'tenues_ajout',
    'tenues_modification',
    'tenues_suppression',
    'tenuesCatalogue_lecture',
    'tenuesCatalogue_ajout',
    'tenuesCatalogue_modification',
    'tenuesCatalogue_suppression',
    'cautions_lecture',
    'cautions_ajout',
    'cautions_modification',
    'cautions_suppression',
    'etats_lecture',
    'etats_ajout',
    'etats_modification',
    'etats_suppression',
    'notifications',
    'actionsMassives',
    'delegation',
    'commande_valider_delegate',
    'desinfections_lecture',
    'desinfections_ajout',
    'desinfections_modification',
    'desinfections_suppression',
    'typesDesinfections_lecture',
    'typesDesinfections_ajout',
    'typesDesinfections_modification',
    'typesDesinfections_suppression',
    'carburants_lecture',
    'carburants_ajout',
    'carburants_modification',
    'carburants_suppression',
    'vehiculeHealthType_lecture',
    'vehiculeHealthType_ajout',
    'vehiculeHealthType_modification',
    'vehiculeHealthType_suppression',
    'vehiculeHealth_lecture',
    'vehiculeHealth_ajout',
    'vehiculeHealth_modification',
    'vehiculeHealth_suppression',
    'alertesBenevolesLots_lecture',
    'alertesBenevolesLots_affectation',
    'alertesBenevolesLots_affectationTier',
    'alertesBenevolesVehicules_lecture',
    'alertesBenevolesVehicules_affectation',
    'alertesBenevolesVehicules_affectationTier',
    'alertesBenevolesVHF_lecture',
    'alertesBenevolesVHF_affectation',
    'alertesBenevolesVHF_affectationTier',
    'codeBarre_lecture',
    'codeBarre_ajout',
    'codeBarre_modification',
    'codeBarre_suppression',
    'consommationLots_lecture',
    'consommationLots_affectation',
    'consommationLots_supression',
];

/**
 * Description du formulaire des droits d'un profil, affiché par `ProfilDroits` : sections (titre, puis blocs), chaque
 * bloc étant
 * - une liste de droits avec libellé (un paragraphe, droits séparés par un retour à la ligne) : `{ droits: [{ champ,
 *   libelle }], retourFinal }`, `libelle` étant un texte ou une fonction (texte calculé à l'affichage),
 *   `retourFinal` un retour à la ligne après le dernier droit (espacement d'origine conservé) ;
 * - un tableau : `{ entete: [titres des colonnes], lignes }`, chaque ligne étant un titre de groupe (`{ titre }`) ou
 *   un élément (`{ libelle, champs }`, un droit par colonne, `null` pour une cellule vide ; un même droit peut
 *   figurer dans deux colonnes, comme `commande_ajout`, qui vaut aussi pour la modification).
 */
export const SECTIONS_DROITS = [
    {
        titre: "Connexion à l'application:",
        blocs: [
            {
                droits: [{ champ: 'connexion_connexion', libelle: 'Autorisé à se connecter' }],
            },
        ],
    },
    {
        titre: "Administration de l'application:",
        blocs: [
            {
                droits: [
                    {
                        champ: 'appli_conf',
                        libelle: () =>
                            'Modifier la configuration générale de ' + window.__ENV__.APP_NAME,
                    },
                    {
                        champ: 'annuaire_mdp',
                        libelle: 'Réinitialiser les mots de passe des autres utilisateurs',
                    },
                    { champ: 'delegation', libelle: "Se connecter entant qu'autre utilisateur" },
                    { champ: 'maintenance', libelle: 'Se connecter même en mode maintenance' },
                    {
                        champ: 'actionsMassives',
                        libelle: 'Mener des actions massives directement en base',
                    },
                ],
                retourFinal: true,
            },
        ],
    },
    {
        titre: 'Notifications journalières par mail:',
        blocs: [
            {
                droits: [
                    {
                        champ: 'notifications',
                        libelle: 'Autorisé à recevoir les notifications journalières par mail',
                    },
                ],
                retourFinal: true,
            },
        ],
    },
    {
        titre: 'Droits par modules:',
        blocs: [
            {
                entete: ['', 'Lecture', 'Ajout', 'Modification', 'Suppression'],
                lignes: [
                    { titre: 'LOTS OPERATIONNELS' },
                    {
                        libelle: 'Lots',
                        champs: [
                            'lots_lecture',
                            'lots_ajout',
                            'lots_modification',
                            'lots_suppression',
                        ],
                    },
                    {
                        libelle: 'Sacs et emplacements',
                        champs: ['sac_lecture', 'sac_ajout', 'sac_modification', 'sac_suppression'],
                    },
                    {
                        libelle: 'Matériels/Consommables',
                        champs: [
                            'materiel_lecture',
                            'materiel_ajout',
                            'materiel_modification',
                            'materiel_suppression',
                        ],
                    },
                    { titre: 'TRANSMISSIONS' },
                    {
                        libelle: 'Canaux',
                        champs: [
                            'vhf_canal_lecture',
                            'vhf_canal_ajout',
                            'vhf_canal_modification',
                            'vhf_canal_suppression',
                        ],
                    },
                    {
                        libelle: 'Plans de fréquences',
                        champs: [
                            'vhf_plan_lecture',
                            'vhf_plan_ajout',
                            'vhf_plan_modification',
                            'vhf_plan_suppression',
                        ],
                    },
                    {
                        libelle: 'Equipements de transmission et stock',
                        champs: [
                            'vhf_equipement_lecture',
                            'vhf_equipement_ajout',
                            'vhf_equipement_modification',
                            'vhf_equipement_suppression',
                        ],
                    },
                    { titre: 'VEHICULES' },
                    {
                        libelle: 'Véhicules et stock',
                        champs: [
                            'vehicules_lecture',
                            'vehicules_ajout',
                            'vehicules_modification',
                            'vehicules_suppression',
                        ],
                    },
                    {
                        libelle: 'Désinfections',
                        champs: [
                            'desinfections_lecture',
                            'desinfections_ajout',
                            'desinfections_modification',
                            'desinfections_suppression',
                        ],
                    },
                    {
                        libelle: 'Taches de maintenance',
                        champs: [
                            'vehiculeHealth_lecture',
                            'vehiculeHealth_ajout',
                            'vehiculeHealth_modification',
                            'vehiculeHealth_suppression',
                        ],
                    },
                    { titre: 'TENUES' },
                    {
                        libelle: 'Affectations de tenues',
                        champs: [
                            'tenues_lecture',
                            'tenues_ajout',
                            'tenues_modification',
                            'tenues_suppression',
                        ],
                    },
                    {
                        libelle: 'Stock des tenues',
                        champs: [
                            'tenuesCatalogue_lecture',
                            'tenuesCatalogue_ajout',
                            'tenuesCatalogue_modification',
                            'tenuesCatalogue_suppression',
                        ],
                    },
                    {
                        libelle: 'Cautions',
                        champs: [
                            'cautions_lecture',
                            'cautions_ajout',
                            'cautions_modification',
                            'cautions_suppression',
                        ],
                    },
                    { titre: 'PARAMETRES' },
                    {
                        libelle: 'Catégories',
                        champs: [
                            'categories_lecture',
                            'categories_ajout',
                            'categories_modification',
                            'categories_suppression',
                        ],
                    },
                    {
                        libelle: 'Codes Barre',
                        champs: [
                            'codeBarre_lecture',
                            'codeBarre_ajout',
                            'codeBarre_modification',
                            'codeBarre_suppression',
                        ],
                    },
                    {
                        libelle: 'Référentiels',
                        champs: [
                            'typesLots_lecture',
                            'typesLots_ajout',
                            'typesLots_modification',
                            'typesLots_suppression',
                        ],
                    },
                    {
                        libelle: 'Lieux',
                        champs: [
                            'lieux_lecture',
                            'lieux_ajout',
                            'lieux_modification',
                            'lieux_suppression',
                        ],
                    },
                    {
                        libelle: 'Catalogue',
                        champs: [
                            'catalogue_lecture',
                            'catalogue_ajout',
                            'catalogue_modification',
                            'catalogue_suppression',
                        ],
                    },
                    {
                        libelle: 'Types de véhicules',
                        champs: [
                            'vehicules_types_lecture',
                            'vehicules_types_ajout',
                            'vehicules_types_modification',
                            'vehicules_types_suppression',
                        ],
                    },
                    {
                        libelle: 'Types de désinfections',
                        champs: [
                            'typesDesinfections_lecture',
                            'typesDesinfections_ajout',
                            'typesDesinfections_modification',
                            'typesDesinfections_suppression',
                        ],
                    },
                    {
                        libelle: 'Types de taches de maintenance',
                        champs: [
                            'vehiculeHealthType_lecture',
                            'vehiculeHealthType_ajout',
                            'vehiculeHealthType_modification',
                            'vehiculeHealthType_suppression',
                        ],
                    },
                    {
                        libelle: 'Carburants et pneumatiques',
                        champs: [
                            'carburants_lecture',
                            'carburants_ajout',
                            'carburants_modification',
                            'carburants_suppression',
                        ],
                    },
                    {
                        libelle: 'Etats',
                        champs: [
                            'etats_lecture',
                            'etats_ajout',
                            'etats_modification',
                            'etats_suppression',
                        ],
                    },
                ],
            },
        ],
    },
    {
        titre: 'Droits sur les modules publiques:',
        blocs: [
            {
                entete: ['', 'Lecture', 'Traitement', 'Affecter à un tier', 'Suppression'],
                lignes: [
                    { titre: 'ALERTES BENEVOLES' },
                    {
                        libelle: 'Lots',
                        champs: [
                            'alertesBenevolesLots_lecture',
                            'alertesBenevolesLots_affectation',
                            'alertesBenevolesLots_affectationTier',
                            null,
                        ],
                    },
                    {
                        libelle: 'Véhicules',
                        champs: [
                            'alertesBenevolesVehicules_lecture',
                            'alertesBenevolesVehicules_affectation',
                            'alertesBenevolesVehicules_affectationTier',
                            null,
                        ],
                    },
                    {
                        libelle: 'Transmissions',
                        champs: [
                            'alertesBenevolesVHF_lecture',
                            'alertesBenevolesVHF_affectation',
                            'alertesBenevolesVHF_affectationTier',
                            null,
                        ],
                    },
                    { titre: 'CONSOMMATION DES BENEVOLES' },
                    {
                        libelle: 'Rapports de consommation',
                        champs: [
                            'consommationLots_lecture',
                            'consommationLots_affectation',
                            null,
                            'consommationLots_supression',
                        ],
                    },
                ],
            },
        ],
    },
    {
        titre: 'Commandes et finances:',
        blocs: [
            {
                entete: [
                    'COMMANDES',
                    'Lecture',
                    'Ajout',
                    'Modification',
                    'Valideur universel',
                    'Etre en charge',
                    'Abandonner Supprimer',
                ],
                lignes: [
                    {
                        libelle: 'Commandes',
                        champs: [
                            'commande_lecture',
                            'commande_ajout',
                            'commande_ajout',
                            'commande_valider_delegate',
                            'commande_etreEnCharge',
                            'commande_abandonner',
                        ],
                    },
                    {
                        libelle: 'Fournisseurs',
                        champs: [
                            'fournisseurs_lecture',
                            'fournisseurs_ajout',
                            'fournisseurs_modification',
                            null,
                            null,
                            'fournisseurs_suppression',
                        ],
                    },
                    {
                        libelle: 'Centres de coûts',
                        champs: [
                            'cout_lecture',
                            'cout_ajout',
                            'cout_ajout',
                            null,
                            'cout_etreEnCharge',
                            'cout_supprimer',
                        ],
                    },
                ],
            },
        ],
    },
    {
        titre: 'Réserves section opérationnel:',
        blocs: [
            {
                entete: [
                    'RESERVE',
                    'Lecture',
                    'Ajout',
                    'Modification',
                    'Supprimer',
                    'Intégrer du matériel dans la réserve suite à une commande',
                    "Sortir du matériel de la réserve pour l'intégrer à un lot",
                ],
                lignes: [
                    {
                        libelle: 'Conteneurs et matériels',
                        champs: [
                            'reserve_lecture',
                            'reserve_ajout',
                            'reserve_modification',
                            'reserve_suppression',
                            'reserve_cmdVersReserve',
                            'reserve_ReserveVersLot',
                        ],
                    },
                ],
            },
        ],
    },
    {
        titre: "Gestion d'équipe:",
        blocs: [
            {
                entete: [
                    'GESTION EQUIPE',
                    'Lecture',
                    'Ajout',
                    'Modification',
                    'Modification de sa propre liste',
                    'Supprimer',
                ],
                lignes: [
                    {
                        libelle: 'Annuaire',
                        champs: [
                            'annuaire_lecture',
                            'annuaire_ajout',
                            'annuaire_modification',
                            null,
                            'annuaire_suppression',
                        ],
                    },
                    {
                        libelle: 'Profils',
                        champs: [
                            'profils_lecture',
                            'profils_ajout',
                            'profils_modification',
                            null,
                            'profils_suppression',
                        ],
                    },
                    {
                        libelle: 'Messages généraux',
                        champs: [null, 'messages_ajout', null, null, 'messages_suppression'],
                    },
                    {
                        libelle: 'Messages mails',
                        champs: [null, 'contactMailGroupe', null, null, null],
                    },
                    {
                        libelle: 'ToDoList',
                        champs: [
                            'todolist_lecture',
                            null,
                            'todolist_modification',
                            'todolist_perso',
                            null,
                        ],
                    },
                ],
            },
        ],
    },
];
