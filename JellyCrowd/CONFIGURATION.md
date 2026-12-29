# Configuration de Jelly Crowd

Guide de configuration de chaque réglage du plugin. Tout se passe dans **Dashboard → Plugins →
Jelly Crowd**, une page à onglets : **Demandes**, **Quotas utilisateurs**, **Réglages**,
**Notifications**, **Téléchargement**.

> [!NOTE]
> Les fonctions de Jelly Crowd vivent désormais dans [ViewLok](https://github.com/LokLakh-s/ViewLok), une appli
> complète pour Jellyfin, qui reprend les données du plugin : voir
> [Coming from JellyCrowd](https://github.com/LokLakh-s/ViewLok/blob/main/docs/from-jellycrowd.md) (en anglais). Le
> plugin reste maintenu, pour la sécurité et la compatibilité avec les nouvelles versions de Jellyfin.

## Prérequis

- **Aucune dépendance de plugin.** Jelly Crowd injecte lui-même ses liens (**Catalog / Calendar /
  My requests / Dashboard**) et la barre de quota dans l'en-tête de Jellyfin via son propre middleware
  (aucune installation tierce à prévoir).
- Une **clé API TMDB** (v3, gratuite) pour alimenter le catalogue.

## Onglet Réglages

| Réglage | Rôle |
|---|---|
| **Langue** | `Auto` : chaque membre voit les pages et reçoit ses notifications dans la langue de son navigateur (retenue à sa visite suivante) ; ce que lisent les administrateurs (Discord, e-mail, alertes de signalement) suit la langue d'affichage du serveur Jellyfin. `English`/`Français` force la langue des pages et de toutes les notifications. |
| **Clé API TMDB** | Clé v3 TMDB. Obligatoire pour le catalogue (sinon erreur « TMDB non configuré »). |
| **Quota par défaut (Gio)** | Quota disque appliqué à tout utilisateur sans override. `0` = illimité. |
| **Exiger l'approbation admin** | Si coché, les requêtes restent en attente jusqu'à validation. Sinon elles passent directement en `Approuvée`. |
| **Taille estimée film / épisode (Gio)** | Sert au pré-calcul de quota *avant* que la taille réelle soit connue (à la création de requête). |
| **Max de requêtes par période** | Limite de requêtes par utilisateur et par période. `0` = illimité. |
| **Période** | Fenêtre glissante de la limite : Jour / Semaine / Mois. |
| **Rétention de suppression (heures)** | Délai entre la demande de suppression d'un média par l'utilisateur et sa suppression disque effective par la tâche planifiée. |

## Onglet Quotas utilisateurs

Liste tous les utilisateurs Jellyfin avec un champ **quota (Gio)** par utilisateur. Laisser vide pour
utiliser le quota par défaut ; `0` = illimité. L'usage d'un utilisateur = somme des tailles de ses
requêtes satisfaites (`Disponible`), dédupliquée (une saison déjà couverte par la série entière n'est
pas comptée deux fois).

Ce que fait le quota quand il est atteint, selon l'action :

| Action | Comportement |
|---|---|
| **Nouvelle demande** d'un titre absent | Acceptée mais **mise en attente** (`En attente`, drapeau *quota*) ; elle repart **toute seule** dès que de la place se libère. Une demande plus grosse que le quota entier est refusée d'emblée (422) — elle ne pourrait jamais passer. |
| **« Ajouter à ma bibliothèque »** sur un titre déjà présent | **Refusée (422)** si sa taille réelle sur disque ne rentre pas dans ce qu'il reste : le fichier est déjà là, il n'y a rien à attendre. |
| **« Conserver (renouveler) »** une possession qui expire | Autorisé tant que l'usage **ne dépasse pas** le quota (être pile à la limite reste permis). Au-delà, refusé (422) : les possessions expirent alors d'elles-mêmes jusqu'à repasser sous la limite. L'expiration retire la possession, **pas le fichier**. |

## Onglet Notifications

Chaque canal est optionnel (activé dès qu'il est configuré). Événements notifiés : requête **créée**,
**approuvée**, **disponible**.

- **Discord** : *Webhook URL* du salon. Laisser vide pour désactiver.
  - Bloc dépliable **« Discord — events, colors & content »** pour personnaliser :
    - **Events déclencheurs** : cocher quels événements notifient sur Discord (*Created / Approved / Denied / Available*).
    - **Couleur d'embed par event** (sélecteur de couleur).
    - **Contenu de l'embed** : afficher ou non l'affiche, le synopsis, et les champs *Requested by / Status / Season*, et lier (ou non) le titre vers TMDB.
    - **Mention / ping** optionnelle postée au-dessus de l'embed (ex. `<@&ROLE_ID>` pour notifier un rôle, ou `@everyone`).
- **E-mail (SMTP)** : *hôte*, *port* (587 STARTTLS ou 465 SSL), *SSL/TLS*, *identifiants*, *adresse
  d'expéditeur*, *destinataire*. *Accepter un certificat invalide* : uniquement pour un serveur
  auto-hébergé de confiance.
- **Autres canaux** (chacun optionnel, activé dès qu'il est rempli) :
  - **Telegram** : *bot token* (@BotFather) + *chat id*.
  - **ntfy** : *URL serveur* (défaut `https://ntfy.sh`) + *topic* + *token* optionnel.
  - **Gotify** : *URL serveur* + *application token*.
  - **Pushover** : *API token* + *user/group key*.
  - **Slack** : *incoming webhook URL*.
  - **Webhook** : URL recevant un POST JSON `{title, body}`.
- Bouton **Test** par canal : envoie une notification de test (enregistrez d'abord vos réglages).
- Bloc **Signalements (tickets)** — ce qui se passe quand un utilisateur ouvre un signalement :
  - **Alerter chaque administrateur dans sa cloche** (activé par défaut) : le seul canal qui marche sans
    rien configurer ; l'alerte apparaît dans le panneau 🔔 de chaque compte administrateur.
  - **Notifier les autres canaux** (Telegram, ntfy, Gotify, Pushover, Slack, webhook) : ces canaux n'ont
    pas d'interrupteur par événement, celui-ci les couvre tous. Discord et l'e-mail ont le leur dans leur
    propre bloc (*Notifier à la création d'un signalement*).
  - **Rappeler les signalements ouverts tous les (jours)** — `3` par défaut, `0` désactive. Un seul
    **récapitulatif** couvre tous les signalements qui attendent depuis plus longtemps que ce délai
    (« 4 signalements toujours en attente — le plus ancien, X, depuis 9 jours »), au maximum une fois par
    période : un arriéré ne peut pas se transformer en pluie de messages. La tâche planifiée
    *« Jelly Crowd: remind about open reports »* (toutes les heures) s'en charge.

## Onglet Modération

Sous-onglet **Signalements** : la file des tickets ouverts par les utilisateurs — depuis la fiche d'un
titre (*Signaler un problème*), depuis la page Jellyfin d'un film, d'une série, d'une saison ou d'un épisode
(icône ⚠ ou menu ⋮), ou depuis le menu sous leur avatar (signalement **général**, sans titre associé). Un
signalement fait depuis une saison ou un épisode l'indique à côté du titre (« Dark · S2E5 ») ; s'il vient
d'une page Jellyfin, un clic sur le titre ouvre cette page. Filtre **Ouverts / Traités / Tous** avec les compteurs ; les ouverts sont listés **du plus
ancien au plus récent**, c'est l'arriéré que les rappels décrivent. Par ligne : catégorie, auteur, date,
message, puis **Résoudre** (avec une note facultative **envoyée au déclarant**) et **Supprimer**.

Sous-onglet **Avis** : modération des notes/commentaires laissés sur les fiches.

> La file est bornée (500 entrées) : au-delà, les signalements **traités** sont purgés en premier — un
> ticket encore ouvert n'est jamais perdu silencieusement.

## Onglet Téléchargement

Définit comment les requêtes **approuvées** sont satisfaites. **Jelly Crowd se contente d'émettre la
requête** : il ne cherche pas et ne télécharge pas les fichiers — c'est le backend qui s'en charge.

Le **menu déroulant « Download backend »** pilote les réglages affichés :

- **Aucun (file admin manuelle)** : comportement par défaut, rien n'est émis automatiquement.
- **Webhook** : à l'approbation (et une fois la date souhaitée atteinte), Jelly Crowd envoie un
  **POST JSON** de la requête à l'URL configurée.
  - **Webhook URL** : l'URL cible. Le « ? » au survol montre un exemple de requête. Charge utile :

    ```json
    {
      "RequestId": "8f1c…",
      "UserId": "a2b9…",
      "UserName": "alice",
      "TmdbId": 603,
      "MediaType": "movie",
      "Title": "The Matrix",
      "Year": 1999,
      "ReleaseDate": "1999-03-30",
      "Season": null,
      "PosterPath": "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
      "RequestedAt": "2026-06-13T12:00:00Z",
      "DesiredAt": "2026-06-13T12:00:00Z",
      "TmdbUrl": "https://www.themoviedb.org/movie/603"
    }
    ```

    Le payload contient assez d'identité (`TmdbId`, `MediaType`, `Title`, `Year`, `Season`) pour qu'un
    relais le mappe trivialement vers Radarr/Sonarr ou toute automatisation (n8n, script exposé en HTTP…).
  - **Webhook headers** : en-têtes HTTP optionnels, un par ligne au format `Nom: Valeur` (ex. un en-tête
    d'autorisation).
  - **Test backend** : envoie un POST d'exemple à l'URL (enregistrez d'abord).
- **Script local** : Jelly Crowd exécute un **script/exécutable** que tu configures (chemin + arguments
  optionnels) pour chaque requête approuvée, en lui passant la requête en **JSON sur stdin** + des
  variables d'environnement `JELLYCROWD_*` (`TMDBID`, `MEDIATYPE`, `TITLE`, `YEAR`, `SEASON`, `EPISODE`,
  `USER`). À toi d'y brancher ta logique (qBittorrent, SABnzbd, etc.). Bouton **Test backend** = lance le
  script avec un échantillon (titre « Jelly Crowd test »). Sur Windows, pointe vers l'interpréteur
  (ex. chemin `python.exe`, arguments = ton script).
- **Radarr / Sonarr (Servarr)** : connexion directe par **URL + clé API**. Jelly Crowd ajoute le film
  (Radarr) / la série (Sonarr) et **déclenche la recherche** ; Radarr/Sonarr cherchent et téléchargent.
  - Pour chaque service : saisir **URL** (ex. `http://localhost:7878` Radarr, `http://localhost:8989`
    Sonarr) et **clé API** (dans *Settings → General* de Radarr/Sonarr), puis cliquer **Connect** :
    Jelly Crowd liste les **dossiers racine** et **profils de qualité** (et **profils de langue** pour
    Sonarr v3) à choisir dans les menus déroulants. **Enregistrer**.
  - Les **films** passent par Radarr, les **séries** par Sonarr. Comme Sonarr fonctionne en TVDB,
    l'identifiant TVDB est résolu automatiquement depuis TMDB (à défaut via l'identifiant IMDb, puis via le
    lien TMDB que connaît Sonarr). Pour une demande de **saison précise**, seule cette saison est surveillée ;
    sinon toute la série.
  - **TMDB et TVDB ne découpent pas toujours une série de la même façon** : TMDB fait par exemple de
    « Monster: The Lizzie Borden Story » une série à part, TVDB la saison 4 de « Monster (2022) » ; de même
    « Berlin et la Dame à l'hermine » est la saison 2 de « Berlin (2023) ». Jelly Crowd retrouve la série Sonarr
    (lien TVDB ou IMDb de TMDB, lien TMDB connu de Sonarr, ou série de la même « famille » sur TMDB : même début
    de titre et un créateur en commun), puis **compare les dates de diffusion des épisodes** : la saison est
    associée seulement si les épisodes sortent les mêmes jours sous les mêmes numéros. Une série candidate absente
    de Sonarr y est ajoutée sans rien surveiller, le temps de la comparaison, et retirée si elle ne correspond
    pas. La correspondance est conservée (`series-mappings.json`) et revérifiée à chaque envoi ; la demande garde
    la numérotation de TMDB, Sonarr reçoit la sienne (une demande de « série entière » = la ou les saisons
    associées, jamais toute la série). Mise à disposition, quota, suppression et catalogue suivent la saison
    associée ; un exemplaire déposé à la main sous la fiche TMDB de la série reste prioritaire. Si aucune série
    ne correspond, la demande est **bloquée avec un message qui l'explique** (visible par l'admin et au survol
    de « Bloqué »).
  - **Fichier déposé à la main** : si un média demandé est ajouté manuellement (hors Radarr/Sonarr) et
    détecté par Jellyfin, la demande passe **Disponible** et Jelly Crowd demande à Radarr/Sonarr de
    **rescanner** le film/la série depuis le disque (`RescanMovie` / `RescanSeries`), pour qu'ils
    importent le fichier et cessent de le chercher.
  - Bouton **Test backend** : vérifie la connexion aux instances configurées (`system/status`).
  - **Statut de téléchargement en direct** : quand le backend est **Servarr**, la page *Mes demandes*
    interroge la file d'attente de Radarr/Sonarr (`/queue`) toutes les 5 s et affiche sur chaque demande
    approuvée son état réel — *En file d'attente / Téléchargement %/ETA / Import en cours / Téléchargé /
    Problème*. Les films sont rapprochés par identifiant TMDB, les épisodes par TVDB + saison/épisode.
    Pour une demande approuvée **pas encore en téléchargement**, l'état est déduit de l'item lui-même :
    **Pas encore sorti** (non disponible / non diffusé) ou **Manquant** (sorti/diffusé mais sans fichier).
    Ces états-là sont mis en cache ~60 s côté serveur (ils changent lentement). La liste se met aussi à
    jour seule quand une demande passe à *Disponible*, sans recharger la page.

Idempotence : une requête n'est dispatchée qu'une seule fois (horodatage `DispatchedAt`). Une tâche
planifiée **« Jelly Crowd: dispatch downloads »** (toutes les 15 min) rattrape les requêtes dont la date
souhaitée est échue et les éventuels échecs.

### Planification automatique des sorties

Si un film/une série demandé **n'est pas encore sorti**, la requête est automatiquement **planifiée à sa
date de sortie** (TMDB) : le dispatch vers le backend n'a lieu qu'à partir de cette date. La page
**« Mes demandes »** l'indique par un badge **« Planifié pour le … »**. (Pour les séries déjà en cours,
Sonarr gère ensuite l'arrivée des nouveaux épisodes.)

Pour un **film**, la date retenue est sa **sortie vidéo**, pas sa sortie en salle : la plus tôt de ses sorties
numérique et physique (TMDB, tous pays ; une diffusion TV compte comme numérique), à défaut 90 jours après la
sortie en salle — la règle même de Radarr pour la disponibilité « sorti » avec laquelle Jelly Crowd ajoute les
films. Avant cette date, Radarr ne prendrait aucune version : la recherche n'est pas relancée et le film n'est
pas déclaré introuvable. Les dates sont relues à chaque passage de la tâche d'envoi (cache TMDB de 12 h) ; un
film annoncé sans aucune date attend qu'il en ait une.

## Onglet Demandes (file admin)

Liste toutes les requêtes (triées : en attente, approuvées, disponibles, refusées). Par ligne :
**Approuver / Refuser** (pour les demandes en attente), **forcer le statut**, **replanifier** (date
souhaitée) et **Supprimer**. L'approbation déclenche la notification et, si un backend de téléchargement
est configuré et la requête échue, le dispatch.

**Demander au nom d'un utilisateur** : ouvrir un titre dans le **Catalog** (ou le **Calendar**) ; en tant
qu'admin, un sélecteur **« Demander au nom de »** apparaît dans la fiche. Choisir l'utilisateur, puis
utiliser les boutons habituels (film / saison / épisode) : la demande est créée pour cet utilisateur
(approuvée, sans quota/limite).

## Langues et sous-titres

Dans **Configurations → Requêtes → Langues et sous-titres** :

- **Permettre à chacun de choisir sa version préférée** (VO, VF, VOSTFR). Chaque version a son **profil
  Radarr et Sonarr** dans l'onglet **Téléchargement** (« Profil commun » = le profil principal). Si les
  demandeurs d'un même titre ne sont pas d'accord, le titre prend le **profil commun** : choisissez-le pour
  qu'il recherche les deux pistes audio. Sans préférence exprimée, le profil d'un titre existant n'est jamais
  modifié.
- **Langue du doublage et des sous-titres** : code à deux lettres (`fr`, `de`…) ; vide = langue des
  métadonnées du serveur.
- **Ajouter les sous-titres demandés par chacun** : utilise les fournisseurs de sous-titres installés dans
  Jellyfin (par ex. le plugin Open Subtitles, avec son compte). Sans fournisseur, rien n'est ajouté.

Chaque utilisateur règle sa version et ses sous-titres dans l'onglet **Visionnage** de ses préférences ; cela
règle aussi sa langue audio et ses sous-titres dans Jellyfin.

## Comptes enfant

Dans **Groupes → Comptes enfant** : choisissez l'utilisateur, son **âge** et ses **parents** (plusieurs
possibles). L'enfant parcourt un catalogue adapté à son âge et tient une liste d'envies ; ses parents
demandent pour lui depuis « Mes demandes » ou la fiche d'un titre (« Pour : »). Ses demandes utilisent **son
quota** (réglé comme celui de n'importe quel utilisateur, onglet Quotas utilisateurs).

La **durée de rétention** de ce que possèdent les enfants se règle à part : **Requêtes → Expiration pour les
enfants**.

Les anciens groupes « mode enfant » sont convertis automatiquement au démarrage ; il reste à leur désigner des
parents.

## Demandes automatiques et « Continuer à regarder »

- **Proposer la demande automatique de la saison suivante** (Requêtes → Demandes automatiques) : chaque
  utilisateur l'active ensuite dans « Mes demandes ». Le seuil fixe combien d'épisodes peuvent rester.
- **Retirer de « Continuer à regarder »** est toujours disponible : dans le menu ⋮ d'une carte de l'accueil.
  Le retrait vaut pour tous les clients (web, Android TV…), et l'élément revient dès qu'on le relance.
- Le **contrôle parental de Jellyfin** (classification maximale de l'utilisateur) s'applique aussi au
  catalogue et aux demandes Jelly Crowd, sans réglage.

## Guide utilisateur (et comment le remplacer)

L'icône **?** du bandeau (activée dans *Branding → Icônes de l'en-tête*) ouvre un guide hébergé par le
plugin : pas de site externe, pas de second identifiant. Le guide livré avec le plugin décrit Jelly Crowd
**sans nommer aucun serveur** — il est distribué à tout le monde. Ses captures viennent d'une instance de
démonstration neutre (`dev-stack/`), jamais d'un serveur réel.

Une instance qui veut **son** guide (son nom, son ton, ses captures) dépose ses fichiers dans le dossier
de données du plugin :

```
<données Jellyfin>/plugins/Jellyfin.Plugin.JellyCrowd/guide/
├── guide-content.json     # tout le texte, FR + EN, et la liste des captures
└── img/
    ├── guide-catalog.jpg  # les noms sont ceux déclarés dans "images" du JSON
    └── …
```

Ce qui est présent gagne, **fichier par fichier** ; le reste retombe sur la version du plugin. Rien à
refaire après une mise à jour : le dossier de données n'est pas touché. Les fichiers sont lus à chaque
appel (servis sans cache), donc une modification est visible après un simple rechargement de la page.

Forme de `guide-content.json` :

| Clé | Contenu |
|---|---|
| `images` | `{ "catalog": "guide-catalog.jpg", … }` — le nom de fichier dans `img/` pour chaque emplacement |
| `languages` | `{ "fr": {…}, "en": {…} }` — un document par langue : `h1`, `lede`, `steps[]` (avec `figs`), `legend`, `quota`, `library`, `faq[]`, `footer` |

Une langue absente du document n'est pas proposée dans le sélecteur ; un emplacement d'image sans fichier
n'affiche **pas** de cadre vide. Le plus simple pour partir : copier le `guide-content.json` du plugin
(`<votre-jellyfin>/JellyCrowd/Guide/Content`) et l'éditer.

> Les captures d'un guide personnalisé sont servies par le plugin à toute personne qui connaît leur URL,
> comme les images de branding. Ne pas y mettre d'informations que vos utilisateurs ne devraient pas voir.

## Pages utilisateur (bandeau Jellyfin)

- **Catalog** : catalogue TMDB (films/séries), filtres (genres, années, note, tri, **langue d'origine**,
  **pays de production**, et pour les séries le **nombre de saisons**), recherche, fiche détaillée ; bouton **Requête** ouvrant la fiche d'où l'on
  envoie la demande. **★** sur chaque carte/fiche pour suivre un titre ; la bascule **« Ma liste »**
  affiche les titres suivis (watchlist). Une rangée **« Pour vous »** suggère des titres d'après tes
  requêtes et ta watchlist (masquée tant qu'il n'y a pas assez d'historique).
- **Calendar** : **grille mensuelle** des sorties (films et séries confondus, via TMDB) avec navigation
  mois précédent/suivant + « Aujourd'hui » ; les affiches/titres apparaissent dans la case de leur jour de
  sortie, clic → fiche → requête (auto-planifiée à la date de sortie). Les **sorties films** couvrent
  plusieurs régions (ta région + FR, ES, IT, GB, US) ; les **épisodes** sont ceux de tes séries suivies.
- **My requests** : requêtes de l'utilisateur et leur statut, annulation tant qu'en attente, demande de
  suppression d'un média disponible, badge de planification.
- **Barre de quota** (entre la recherche et l'avatar) : usage/quota, dégradé vert→jaune→rouge ; clic →
  « Mes médias ».
- **Menu sous l'avatar** : *Réglages*, puis **« Signaler un problème »** — ouvre un ticket général
  (catégorie + message) adressé aux administrateurs, pour tout ce qui ne concerne pas un titre précis.
  Pour un souci sur un titre, le bouton **⚠ Signaler un problème** de la fiche catalogue pré-remplit le
  média. Dans les deux cas la réponse de l'admin revient dans la 🔔 de l'utilisateur.

> **Sur Jellyfin 12** : le client place dans sa barre ses propres raccourcis (Favoris, une entrée par
> bibliothèque, le menu « Plus »). Ils ne laissent plus de place aux entrées du plugin et poussent le
> bloc de droite hors écran, donc Jelly Crowd les masque — comme il masque déjà les onglets natifs en
> 10.11. Les bibliothèques restent accessibles depuis l'accueil et le menu latéral. Quand un **logo**
> est configuré dans *Branding*, il prend la place du bouton serveur (icône Jellyfin + nom du serveur)
> tout à gauche de la barre, au lieu de s'ajouter à sa droite. Les entrées du plugin sont centrées entre
> ce logo et les icônes de droite. Le menu sous l'avatar est celui de Jellyfin 12 (le plugin ne le
> remplace pas comme en 10.11) : le plugin y ajoute **« Signaler un problème »** sous *Profil /
> Réglages*, puis **SyncPlay** et **Diffuser** — dont les boutons sont retirés du bandeau, comme en
> 10.11 ; les entrées déclenchent les vrais boutons, donc les menus restent ceux de Jellyfin. Le reste
> du menu (profil, réglages, tableau de bord, déconnexion…) est natif.
