-- Phase 1 : mot de passe provisoire (création d'un compte, réinitialisation par un administrateur), à changer à la
-- première connexion. 0 par défaut : les comptes existants ne sont pas concernés (un mot de passe égal à l'identifiant
-- est aussi traité comme provisoire, à la connexion).
ALTER TABLE PERSONNE_REFERENTE ADD COLUMN IF NOT EXISTS motDePasseProvisoire TINYINT(1) NOT NULL DEFAULT 0;

-- Phase 1 : les jetons de réinitialisation étaient des JWT recalculables ; les demandes en cours sont annulées
DELETE FROM RESETPASSWORD;

-- Phase 2 : sessions sans jetons en base (repris de Neptune). Une fuite de la base ne donne plus aucun jeton utilisable.
-- Toutes les sessions sont fermées (chacun se reconnecte une fois).
--   - le jeton d'accès porte le numéro de sa session (sid) : il n'est accepté que si la session existe encore ;
--   - le jeton de renouvellement est reconnu par son empreinte SHA-256 ;
--   - idSessionOrigine regroupe les sessions issues d'une même connexion (renouvellements) : fermer une session les
--     ferme toutes, et un jeton de renouvellement réutilisé hors délai de grâce ferme toute la connexion ;
--   - idSessionSuivante / dateRemplacement : rotation du jeton de renouvellement ;
--   - idDelegant : administrateur connecté au compte (délégation), revérifié à chaque renouvellement ;
--   - navigateur et adresse IP du dernier renouvellement ;
--   - la liste noire disparaît : supprimer la session suffit.
DELETE FROM JWT_SESSIONS;
ALTER TABLE JWT_SESSIONS DROP COLUMN IF EXISTS jwtToken;
ALTER TABLE JWT_SESSIONS DROP COLUMN IF EXISTS jwtRefreshToken;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS idDelegant INT DEFAULT NULL AFTER idPersonne;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS idSessionOrigine INT DEFAULT NULL AFTER idDelegant;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS dateConnexion DATETIME DEFAULT NULL AFTER createdDateTime;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS empreinteRenouvellement CHAR(64) DEFAULT NULL AFTER dateConnexion;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS idSessionSuivante INT DEFAULT NULL;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS dateRemplacement DATETIME DEFAULT NULL;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS navigateur VARCHAR(255) DEFAULT NULL;
ALTER TABLE JWT_SESSIONS ADD COLUMN IF NOT EXISTS adresseIp VARCHAR(45) DEFAULT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ux_sessions_empreinte ON JWT_SESSIONS (empreinteRenouvellement);
CREATE INDEX IF NOT EXISTS ix_sessions_origine ON JWT_SESSIONS (idSessionOrigine);
CREATE INDEX IF NOT EXISTS ix_sessions_delegant ON JWT_SESSIONS (idDelegant);
CREATE INDEX IF NOT EXISTS ix_sessions_validite ON JWT_SESSIONS (refreshValidity);
DROP TABLE IF EXISTS JWT_SESSIONS_BLACKLIST;

-- Phase 4 : secrets MFA au format base32 standard (majuscules, sans espace), attendu par la bibliothèque otpauth.
-- L'ancienne bibliothèque (authenticator) les stockait en minuscules groupées par 4 ; la valeur du secret ne change pas :
-- les codes générés par les applications restent identiques, aucun réenrôlement. Rejouable sans effet.
UPDATE PERSONNE_REFERENTE SET mfaSecret = UPPER(REPLACE(mfaSecret, ' ', '')) WHERE mfaSecret IS NOT NULL;

UPDATE CONFIG SET version = '17.0';
