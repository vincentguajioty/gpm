-- Phase 1 : mot de passe provisoire (création d'un compte, réinitialisation par un administrateur), à changer à la
-- première connexion. 0 par défaut : les comptes existants ne sont pas concernés (un mot de passe égal à l'identifiant
-- est aussi traité comme provisoire, à la connexion).
ALTER TABLE PERSONNE_REFERENTE ADD COLUMN motDePasseProvisoire TINYINT(1) NOT NULL DEFAULT 0;

-- Phase 1 : les jetons de réinitialisation étaient des JWT recalculables ; les demandes en cours sont annulées
DELETE FROM RESETPASSWORD;

UPDATE CONFIG SET version = '17.0';
