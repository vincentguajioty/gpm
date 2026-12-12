const CLE = 'rechargementApresDeploiement';
const DELAI_MS = 10000;

/**
 * Pages chargées à la demande (repris de Neptune) : après un déploiement, un onglet resté ouvert référence des
 * fichiers JS qui n'existent plus (leur nom contient l'empreinte de leur contenu). Vite signale l'échec de leur
 * chargement par l'événement `vite:preloadError` : la page est alors rechargée avec les fichiers de la nouvelle
 * version (l'adresse affichée est déjà celle de la page demandée). Un seul rechargement en 10 secondes : si le
 * chargement échoue encore (réseau coupé…), l'erreur suit son cours et l'écran « La page ne peut pas s'afficher »
 * (`LimiteErreurPage`) propose de réessayer. À appeler une fois, au démarrage (`index.jsx`).
 */
const activerRechargementApresDeploiement = () => {
    window.addEventListener('vite:preloadError', (event) => {
        const precedent = Number(sessionStorage.getItem(CLE));
        if (precedent && Date.now() - precedent < DELAI_MS) {
            return;
        }
        event.preventDefault();
        sessionStorage.setItem(CLE, String(Date.now()));
        window.location.reload();
    });
};

export default activerRechargementApresDeploiement;
