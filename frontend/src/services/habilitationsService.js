const getItemFromStorage = (itemName) => {
    const local = localStorage.getItem(itemName);
    if (local) {
        return local;
    }

    const session = sessionStorage.getItem(itemName);
    if (session) {
        return session;
    }

    return undefined;
};

const setItemToStorage = (itemName, itemValue, seSouvenir) => {
    if (seSouvenir == '1') {
        localStorage.setItem(itemName, itemValue);
    } else {
        sessionStorage.setItem(itemName, itemValue);
    }
};

const removeItemFromStorages = (itemName) => {
    localStorage.removeItem(itemName);
    sessionStorage.removeItem(itemName);
};

// Dernières valeurs lues des habilitations (évite de relire le JSON à chaque accès tant qu'il n'a pas changé)
const cacheJson = {};
const lireJson = (itemName) => {
    const brut = getItemFromStorage(itemName);
    if (!cacheJson[itemName] || cacheJson[itemName].brut !== brut) {
        cacheJson[itemName] = { brut: brut, valeur: brut ? JSON.parse(brut) : undefined };
    }
    return cacheJson[itemName].valeur;
};

const CLES_SESSION = ['habilitations', 'token', 'tokenValidUntil', 'refreshToken'];
const CLES_INITIALES = [
    'habilitationsInitial',
    'tokenInitial',
    'tokenValidUntilInitial',
    'refreshTokenInitial',
    'delegationActive',
];

/**
 * Session de l'utilisateur dans le navigateur : jetons, date de fin du jeton d'accès, habilitations (droits et identité
 * renvoyés par le backend), et session initiale mise de côté pendant une délégation. Stockage local si « Se souvenir de
 * moi » est coché, sinon stockage de session.
 *
 * Les valeurs sont TOUJOURS relues dans le stockage (repris de Neptune) : le backend remplace le jeton de
 * renouvellement à chaque renouvellement ; quand un autre onglet a renouvelé (stockage local partagé), cet onglet doit
 * utiliser les nouveaux jetons au lieu de présenter un jeton déjà remplacé (ce qui fermerait la connexion).
 *
 * Les habilitations ne servent qu'à l'affichage : chaque droit est vérifié par le backend.
 */
const HabilitationService = {
    get seSouvenir() {
        return getItemFromStorage('seSouvenir');
    },

    get habilitations() {
        return lireJson('habilitations');
    },
    get token() {
        return getItemFromStorage('token');
    },
    get tokenValidUntil() {
        return getItemFromStorage('tokenValidUntil');
    },
    get refreshToken() {
        return getItemFromStorage('refreshToken');
    },

    get habilitationsInitial() {
        return lireJson('habilitationsInitial');
    },
    get tokenInitial() {
        return getItemFromStorage('tokenInitial');
    },
    get tokenValidUntilInitial() {
        return getItemFromStorage('tokenValidUntilInitial');
    },
    get refreshTokenInitial() {
        return getItemFromStorage('refreshTokenInitial');
    },

    get delegationActive() {
        return getItemFromStorage('delegationActive');
    },

    // Appelé en premier à la connexion : les valeurs d'une session précédente sont effacées des deux stockages
    // (le stockage local, lu en priorité, masquerait sinon une nouvelle session non mémorisée)
    setSeSouvenir: function (seSouvenir) {
        for (const cle of ['seSouvenir', ...CLES_SESSION, ...CLES_INITIALES]) {
            removeItemFromStorages(cle);
        }
        setItemToStorage('seSouvenir', seSouvenir ? '1' : '0', seSouvenir ? '1' : '0');
    },

    setHabilitations: function (hab) {
        setItemToStorage('habilitations', JSON.stringify(hab), this.seSouvenir);
    },
    setToken: function (tok) {
        setItemToStorage('token', tok, this.seSouvenir);
    },
    setTokenValidUntil: function (timeLimit) {
        setItemToStorage('tokenValidUntil', timeLimit, this.seSouvenir);
    },
    setRefreshToken: function (tok) {
        setItemToStorage('refreshToken', tok, this.seSouvenir);
    },

    saveBeforeDelegate: function () {
        setItemToStorage(
            'habilitationsInitial',
            JSON.stringify(this.habilitations),
            this.seSouvenir,
        );
        setItemToStorage('tokenInitial', this.token, this.seSouvenir);
        setItemToStorage('tokenValidUntilInitial', this.tokenValidUntil, this.seSouvenir);
        setItemToStorage('refreshTokenInitial', this.refreshToken, this.seSouvenir);
        setItemToStorage('delegationActive', 1, this.seSouvenir);
    },

    backToInitialSession: function () {
        const initiales = {
            habilitations: getItemFromStorage('habilitationsInitial'),
            token: this.tokenInitial,
            tokenValidUntil: this.tokenValidUntilInitial,
            refreshToken: this.refreshTokenInitial,
        };
        for (const cle of CLES_SESSION) {
            if (initiales[cle] !== undefined) {
                setItemToStorage(cle, initiales[cle], this.seSouvenir);
            }
        }
        for (const cle of CLES_INITIALES) {
            removeItemFromStorages(cle);
        }
    },

    disconnect: function () {
        localStorage.clear();
        sessionStorage.clear();
    },
};

export default HabilitationService;
