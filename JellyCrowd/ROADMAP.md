# Roadmap — Jelly Crowd

Plugin Jellyfin (Overseerr-like) : catalogue TMDB + requêtes en file admin + quotas disque par utilisateur.
Cible : **Jellyfin 10.11.x / .NET 9**. Implémentation milestone par milestone.

Légende : ☐ à faire · ☑ fait · ◐ en cours

---

## 📍 État actuel — au 2026-07-01

- **Dépôt source (privé)** : **`LokLakh-s/JellyCrowd`**, plugin sous **`JellyCrowd/`**. Push via **git WSL** (SSH `github-perso`).
- **Distribution (publique)** : le manifeste d'installation + les zips de release vivent dans le dépôt **public `LokLakh-s/jellycrowd-dist`** (+ ses docs publiques en anglais). URL à ajouter dans Jellyfin :
  `https://raw.githubusercontent.com/LokLakh-s/jellycrowd-dist/main/manifest.json`. Un push sur `main` **coupe une release** (runner self-hosted) qui publie zip + manifest sur le dépôt dist via le secret `DIST_TOKEN`.
- **Version publiée** : dernière **`v0.68.10.0`**. Branche `main`, CI verte.
- **Fait (code, M0→M6)** : catalogue TMDB enrichi (filtres double-sliders genres/années/notes, tri, survol, fiche complète avec affiche + liens TMDB/IMDb, clic dispo → fiche Jellyfin, **scroll infini + rangées de catégories/plateformes**) ; requêtes en file admin **par saison**, **annulables tant que Pending**, avec **date souhaitée** optionnelle (`DesiredAt`) ; quotas disque par user (overrides, barre d'usage dégradée vert→rouge, refus 403/bouton grisé) ; **limite de requêtes par période** ; disponibilité **temps réel** (`IRequestReconciler` sur `ItemAdded`/`ItemRemoved` + tâche planifiée de secours) ; **« Mes médias » + suppression disque** après rétention, **multi-user aware** (tâche) ; **notifications Discord (embeds) + e-mail SMTP (MailKit, 465/587)** avec boutons de test ; **réglage de langue admin** (auto/en/fr) ; **logo** ; **page admin à onglets** (Demandes/Quotas/Réglages/Notifs/**Téléchargement**) ; **manifest de dépôt** (MAJ auto).
- **Fait (code, M7)** : **téléchargement auto des requêtes** — onglet « Téléchargement » avec sélecteur de
  backend piloté par menu déroulant : **Webhook** (POST JSON + tooltip d'exemple), **Radarr/Sonarr**
  (URL + clé API, dropdowns dossier/profil via « Connect », résolution TMDB→TVDB, recherche déclenchée).
  Déclenchement à l'approbation + tâche de secours, idempotent (`DispatchedAt`). **Auto-planification**
  des sorties futures à leur date (`RequestScheduling`) + badge « Planifié pour le … ».
- **Fait (code, M8)** : onglet **« Calendar »** (sorties à venir, films+séries, groupées par date).
- **UI auto-hébergée** : Jelly Crowd injecte son shell (`header.js`) dans `index.html` via son **propre middleware** (`IStartupFilter`, au moment de la requête — aucun plugin tiers) et **héberge ses propres pages** dans un overlay à onglets. Liens header (Catalog/Calendar/My requests) rendus comme les onglets natifs Jellyfin.
- **En cours / prochaine action** : essentiellement les **vérifs en conditions réelles** (voir ci-dessous).
  Côté code, pas de milestone ouvert ; pistes futures dans « Hors périmètre ».
- **Bloqué côté agent (à faire par l'utilisateur — vérifs live)** : shell/onglets + thème ; suppression
  (destructif, rétention courte) ; notifications (Discord/e-mail) ; séries par saison ; **chaîne *arr**
  (Radarr/Sonarr : Connect → ajout + recherche) ; **webhook** (avec un récepteur) ; **Calendar** (liste
  des sorties + requête auto-planifiée).

### Ce qui tourne déjà (vérifié en CI)
- Pipeline complet : **CI** (`build.yml` : restore → build Release → `dotnet test` → tests JS `node --test` → package `.zip`) + **Release** (`release.yml` : versionning auto par mot-clé de commit `[major]`/`[minor]`/patch → tag + GitHub Release).
- Backend TMDB : `TmdbClient`/`ITmdbClient`, `TmdbResponseParser`, `CatalogController` (`/JellyCrowd/Catalog/Trending|Search|Details`), DI via `PluginServiceRegistrator`.
- Frontend : `Web/catalog.html|js|css` + `Web/strings/{en,fr}.json`, servis par `WebController` (`/JellyCrowd/Web/...`), logique pure testée dans `Web/catalog.lib.js` (+ `tests/js/`).
- Injection web : `WebInjectionMiddleware` (via `WebInjectionStartupFilter : IStartupFilter`) sert `index.html` avec le `<script src="…/header.js">` ajouté avant `</body>`, en lecture seule à la requête (aucun plugin tiers) ; `header.js` héberge le shell + les pages (overlay à onglets).

### Faits à se rappeler en reprenant (IMPORTANT)
- **SDK .NET disponible en local** → **builder/tester en local AVANT de pousser** :
  `cd JellyCrowd && dotnet build -c Release` puis `dotnet test -c Release` + `node --test tests/js/*.test.js`.
  ⚠️ Un changement sous `Web/**` exige un build **propre** (`rm -rf obj/Release bin/Release`), sinon la ressource
  embarquée (`header.js`/…) reste périmée.
- **Toujours `git pull --rebase` après un push** : la Release pousse un commit `chore(release): vX.Y.Z.W [skip ci]` + tag annoté sur `main`.
- **Analyseurs très stricts** (`TreatWarningsAsErrors`, `AllEnabledByDefault`, StyleCop, Nullable) → écrire défensivement du premier coup (chaque itération = un aller-retour CI).
- **Dépendances plugin** : **aucune**. Jelly Crowd injecte son interface lui-même via un `IStartupFilter` + middleware (`WebInjectionMiddleware`) qui sert `index.html` avec le `<script>` ajouté avant `</body>` au moment de la requête — en lecture seule (pas de patch disque), donc survit aux mises à jour du client web.
- **Versioning 4 cellules** `major.minor.patch.revision` par mot-clé de commit (`[major]` / `[minor]` / `[revision]`|`[hotfix]`|`[build]`, défaut = patch) ; `[skip release]` pour un commit **sans release** (ex. docs).
- Règles projet (anglais, indentation 2, i18n suit la langue Jellyfin, tests obligatoires par fonctionnalité) : voir `CLAUDE.md`.

---

## M0 — Scaffolding & build  ☑

Objectif : un plugin vide qui **compile et se charge** dans Jellyfin 10.11, avec une page de config admin.

- ☑ Structure du dépôt + fichiers racine (`CLAUDE.md`, `ROADMAP.md`, `README.md`, `LICENSE`, `.gitignore`).
- ☑ Projet .NET : `.sln`, `.csproj` (net9.0), `Directory.Build.props`, `.editorconfig`, `jellyfin.ruleset`.
- ☑ `build.yaml` (manifest plugin : guid, `targetAbi 10.11.0.0`, framework `net9.0`, artefact dll).
- ☑ `Plugin.cs` (`BasePlugin<PluginConfiguration>`, `IHasWebPages`) + `PluginConfiguration.cs` + `configPage.html`.
- ☑ CI GitHub : build `Release` + tests + package `.zip` + workflow Release (versionning auto).
- ☑ **Vérif** : build Release OK en CI ; release `v0.1.x` produite. *(Chargement réel dans le Dashboard : à confirmer avec la vérif M1 live.)*

## M1 — Catalogue TMDB  ◐ (code fait, reste la vérif live)

Objectif : parcourir et chercher le catalogue TMDB depuis une page user.

- ☑ `TmdbClient`/`ITmdbClient` (HttpClient, clé API depuis la config) + `TmdbResponseParser` (testé).
- ☑ `CatalogController` : `Trending`, `Search`, `Details/{type}/{id}` (auth, langue, 400/404/503) + tests.
- ☑ Champ clé API TMDB dans la page de config admin.
- ☑ Assets page user `catalog` (HTML/JS/CSS) + i18n en/fr, servis par `WebController` (testé).
- ☑ **Enregistrement Plugin Pages** (`PluginPageRegistrationService` par réflexion, tolérant à l'absence) + logique JS pure testée (`node:test`).
- ☐ **Vérif (instance live — à faire par l'utilisateur)** :
  1. Installer **File Transformation** (dépôt `https://www.iamparadox.dev/jellyfin/plugins/manifest.json`). *(Plugin Pages n'est plus requis.)*
  2. Installer Jelly Crowd (`.zip` de la release v0.1.4), renseigner la **clé TMDB** dans la config du plugin.
  3. Vérifier que la page « Jelly Crowd » apparaît et liste films/séries (browse + recherche).
  4. Si les onglets/pages n'apparaissent pas : vérifier que **File Transformation** est installé, lire le log `WebInjectionService`, et ajuster les sélecteurs DOM dans `Web/header.js` si besoin.

## M2 — Requêtes (file d'attente admin)  ◐ (code fait, reste la vérif live)

Objectif : créer des requêtes et les gérer côté admin.

- ☑ `IRequestStore` + `JsonRequestStore` — **store JSON** (fichier atomique dans le data path du plugin), choisi plutôt que SQLite pour éviter une dépendance native (volume de requêtes faible). Champs : id, userId, tmdbId, type, titre, poster, statut, dates, décideur.
- ☑ `RequestsController` : `Create`/`Mine` (user, `DefaultAuthorization`), `All`/`Approve`/`Deny` (admin, `RequiresElevation`). Doublon → 409, invalide → 400, introuvable → 404. + `ICurrentUserAccessor` (sur `IAuthorizationContext`). Tests nominal + erreurs.
- ☑ Bouton « Demander » sur les cartes du catalogue + page user « Mes requêtes » (`requests.html`/`requests.js`), logique pure (`statusLabelKey`) testée dans `tests/js`.
- ☑ File d'approbation dans la page de config admin (liste des `Pending` + Approuver/Refuser), i18n.
- ☐ **Vérif (instance live)** : un user crée une requête depuis le catalogue, l'admin la voit dans la config et l'approuve/refuse, le statut se met à jour dans « Mes requêtes ».

## M3 — Disponibilité bibliothèque  ◐ (code fait, reste la vérif live)

Objectif : savoir ce qui existe déjà et résoudre automatiquement les requêtes satisfaites.

- ☑ `ILibraryMatcher`/`LibraryMatcher` : recherche d'un item par `HasAnyProviderId[Tmdb]` via `ILibraryManager.GetItemList` (movie→`Movie`, tv→`Series`). Tests (Moq).
- ☑ Flag `Available` renseigné sur les résultats du catalogue (`CatalogController` enrichit Trending/Search/Details). Le badge + le modal l'affichent déjà.
- ☑ `ReconcileTask` (`IScheduledTask`, intervalle 6 h, auto-découverte) : passe les requêtes `Approved` en `Available` quand le média est en biblio. Tests.
- ☐ **Vérif (instance live)** : un titre déjà présent apparaît « Disponible » dans le catalogue ; après ajout d'un média demandé en biblio, la tâche planifiée « Jelly Crowd: reconcile requests » le bascule en `Available`.

## M4 — Quotas disque par utilisateur  ◐ (code fait, reste la vérif live)

Objectif : limiter l'occupation disque par user et bloquer au-delà.

- ☑ `LibraryMatcher.GetSizeBytes` : taille fichier d'un film, ou somme des tailles d'épisodes d'une série.
- ☑ `QuotaService` : usage = Σ tailles des requêtes `Available` du user ; `CanRequestAsync` = usage réel + estimations des requêtes en cours + estimation de la nouvelle ≤ quota ; override user sinon défaut ; 0 = illimité. Tests.
- ☑ Config : `QuotaOverrides` (par user) + défaut + estimations ; édités via la page admin (liste des users + Gio).
- ☑ `QuotaController` : `GET /JellyCrowd/Quota/Me` (usage du user courant).
- ☑ Enforcement à la création (`RequestsController.Create` → **403** si dépassement). Test.
- ☑ Affichage usage/quota côté user (barre sur « Mes requêtes ») + feedback « Quota dépassé » sur le bouton Demander. Helpers `formatBytes`/`quotaPercent` testés.
- ☐ **Vérif (instance live)** : régler un quota bas pour un user, vérifier la barre d'usage, et qu'une requête au-delà du quota est refusée (403 → « Quota dépassé »).

## M5 — Finition & distribution  ☑

- ☑ Accès direct : page de config dans la nav du dashboard admin (`EnableInMainMenu`), à onglets (Demandes / Quotas / Réglages / Notifications).
- ☑ **Manifest de dépôt plugin** (`manifest.json`, peuplé à chaque release) + **logo** + doc d'install (MAJ auto).
- ☑ i18n FR/EN.
- ☑ **Notifications** (créée / approuvée / disponible) → Discord + e-mail (SMTP).
- ☑ **Limite de requêtes par période**, **séries par saison**, **« Mes médias » + suppression disque** (rétention), **réconciliation temps réel** (ItemAdded), **liens/quota dans le bandeau** (File Transformation).
- ☐ **Vérif (instance live)** : install via dépôt, suppression (rétention courte), header, saisons.

## M6 — Catalogue avancé  ☑

Objectif : un catalogue « Netflix-like » plus riche.

- ☑ **Scroll infini** : pagination TMDB (`page`) côté `Discover`/`Trending` + chargement au scroll (IntersectionObserver) côté catalogue.
- ☑ **Rangées de catégories** intercalées : carrousels « Top plateformes », « Best Sci-Fi », etc. (TMDB `with_watch_providers` + `watch_region`) ; clic sur une plateforme → filtre par plateforme.
- ☑ Endpoints/contrats : `with_watch_providers`, `watch_region`, `GET /JellyCrowd/Catalog/Providers` ; UI en grille continue + rangées.
- ☐ **Vérif (instance live)** : scroll infini fluide, rangées peuplées, filtre par plateforme.

## M7 — Téléchargement automatique des requêtes (Servarr / scripts custom)  ☑ *(livré)*

> **Livré** (tous les points ci-dessous) : `IDownloadClient` + `DownloadDispatcher` (idempotent, `DispatchedAt`) ; backends `ServarrDownloadClient` (Radarr/Sonarr, par saison, monitoring N27), `ScriptDownloadClient`, `WebhookDownloadClient` ; onglet admin *Download* ; `DownloadDispatchTask` (dispatch différé + auto-retry N26) ; erreurs surfacées (`DispatchError`) ; purge en cascade (N19) + purge vérifiée (N18). Builders de payload purs et testés.

Objectif : déclencher **automatiquement le téléchargement** d'une requête une fois **approuvée** (et à partir de sa **date souhaitée** `DesiredAt`), via un backend configurable — **Radarr/Sonarr** ou un **script/webhook custom** — puis laisser la réconciliation existante basculer la requête en `Available` quand le média arrive en biblio.

Socle déjà en place : champ **`DesiredAt`** sur les requêtes (date souhaitée, défaut « maintenant »), réconciliation temps réel sur `ItemAdded`, notifications.

- ☐ **Abstraction** `IDownloadClient` (+ `Models/DownloadTarget`) avec un orchestrateur qui prend une requête approuvée et la dispatche au backend configuré. `NoopDownloadClient` par défaut (comportement actuel : file admin manuelle).
- ☐ **Config admin** (nouvel onglet « Téléchargement ») : sélecteur de backend (Aucun / Servarr / Script / Webhook) + réglages :
  - Servarr : URL + clé API **Radarr** (films) et **Sonarr** (séries), **dossier racine** + **profil de qualité** (listés via leur API), option *monitor/search now*.
  - Script : chemin d'un exécutable + gabarit d'arguments ; la requête est passée en **JSON sur stdin** et/ou variables d'environnement.
  - Webhook : URL POST + en-têtes optionnels ; corps = la requête (JSON).
- ☐ **Implémentations** : `RadarrSonarrDownloadClient` (lookup par `tmdbId` film ; série par `tmdbId`/`tvdbId`, **par saison** via `DesiredAt`/`Season`), `CustomScriptDownloadClient`, `WebhookDownloadClient`. Builders de payload **purs et testés**.
- ☐ **Déclenchement** : à l'approbation **si** `DesiredAt <= now`, sinon une **tâche planifiée** (`DownloadDispatchTask`) ramasse les requêtes `Approved` dont `DesiredAt` est échu et non encore dispatchées. Suivi via un champ `DispatchedAt` (idempotent, pas de double envoi).
- ☐ **États & notifs** : nouvel événement de notification « en téléchargement » (dispatch) ; la bascule `Available` reste pilotée par la réconciliation quand Servarr/le script a importé le fichier.
- ☐ **Erreurs** : backend injoignable / lookup introuvable / script en échec → log + statut requête inchangé (reste `Approved`, re-tentée au prochain passage de la tâche) ; surfaçage dans la file admin.
- ☐ **Tests** : builders de payload (Radarr/Sonarr/JSON script/webhook), mapping TMDB→cible, logique d'éligibilité (`DesiredAt`/`DispatchedAt`), contrôleur/tâche avec fakes. Côté JS : réglages d'onglet si UI testable.
- ☐ **Vérif (instance live)** : configurer Radarr/Sonarr (ou un script), approuver une requête (date du jour) → l'item est ajouté côté Servarr/script ; à l'import en biblio, la requête passe `Available`. Tester aussi une **date future** (dispatch différé par la tâche).

**Avancement** :

- ☑ **Phase 1 — socle + Webhook** : champ `DispatchedAt`, abstraction `IDownloadClient`, `DownloadDispatcher` (résolution du backend actif + éligibilité `DesiredAt`/`DispatchedAt`), `WebhookDownloadClient` (POST JSON + en-têtes), déclenchement à l'approbation + `DownloadDispatchTask` (15 min), onglet admin « Téléchargement » (sélecteur de backend piloté par menu déroulant + bouton Test), `DownloadController`. Tests purs (builder/éligibilité/headers) + dispatcher + contrôleur + store.
- ☑ **Auto-planification à la sortie** : `RequestScheduling.ResolveDesiredAt` cale `DesiredAt` sur la date de sortie quand le média n'est pas encore sorti ; indicateur « Planifié pour le … » sur « Mes demandes ».
- ◐ **Phase 2 — Radarr + Sonarr** : client `ServarrDownloadClient` (lookup + add + search, résolution TMDB→TVDB pour Sonarr) + menus déroulants dossiers/profils auto-remplis. **PROCHAINE ÉTAPE**.

## M8 — Calendrier des sorties  ◐ (code fait, reste la vérif live)

Objectif : un onglet **« Calendar »** (entre Catalog et My requests) affichant un **calendrier des sorties**
à venir, films et séries confondus, depuis TMDB.

- ☑ Backend : `CatalogController.Calendar` — sorties à venir (`movie/upcoming` + `tv/on_the_air`) **ou**,
  avec `from`/`to`, toutes les sorties d'une plage via `discover` par date (`GetReleasesAsync`, films+séries,
  2 pages/type) ; filtre/ordonne (`CalendarPlanner.OrderUpcoming`/`OrderByDate`, purs + testés), croise la biblio.
- ☑ UI : `calendar.html`/`calendar.js` — **grille mensuelle** (lundi→dimanche) avec navigation mois
  précédent/suivant + « Aujourd'hui », affiches/titres dans la case du jour de sortie, clic → fiche (modal)
  avec requête/saisons/quota. Entrée de nav dans `header.js` entre Catalog et My requests.
- ☑ i18n (en/fr) + logique pure testée (`groupByReleaseDate` + `buildMonthMatrix` JS ; `CalendarPlanner` C#).
- ☐ **Vérif (instance live)** : la grille mensuelle se peuple, navigation entre mois OK, clic → fiche →
  requête (auto-planifiée à la date de sortie via `RequestScheduling`).

## M9 — Watchlists  ◐ (code fait, reste la vérif live)

Objectif : permettre à un utilisateur de **suivre des titres** (liste d'envies) sans forcément les demander.

- ☑ Modèle `WatchlistEntry` + `IWatchlistStore`/`JsonWatchlistStore` (par user) ; `WatchlistController`
  (`GET` mine, `POST` add, `POST Remove`) ; DI ; tests (store + contrôleur).
- ☑ Bouton **★** sur les cartes du catalogue et dans la fiche (catalogue + calendrier).
- ☑ **« Ma liste »** : bascule dans le catalogue (section) qui affiche les titres suivis, d'où l'on
  ouvre la fiche pour demander.
- ☐ (Option, plus tard) notif quand un titre suivi devient disponible / sort.
- ☐ **Vérif (instance live)** : ★ ajoute/retire ; « Ma liste » affiche les titres suivis.

## M10 — Recommandations personnalisées  ◐ (code fait, reste la vérif live)

Objectif : suggérer des titres à partir de l'historique de visionnage Jellyfin et/ou des requêtes.

- ☑ Source : TMDB `recommendations` à partir des **requêtes + watchlist** de l'utilisateur (graines),
  agrégation par fréquence (`RecommendationAggregator`, pur + testé), exclusion de ce qui est déjà
  demandé/suivi, croisement biblio. `CatalogController.Recommendations`.
- ☑ Rangée **« Pour vous »** en tête du catalogue (auto-masquée sans graines/résultats) ; logique pure testée.
- ☐ (Plus tard) inclure aussi l'historique de visionnage Jellyfin comme graines.
- ☐ **Vérif (instance live)** : après quelques requêtes/★, la rangée « Pour vous » se peuple.

## M11 — Backend « script local »  ◐ (code fait, reste la vérif live)

Réévalué : les **clients de téléchargement directs** (qBittorrent, Transmission, Deluge, SABnzbd, NZBGet)
attendent un **magnet/torrent ou un NZB** que Jelly Crowd **ne peut pas produire** (pas d'indexeur) — c'est
le rôle de **Radarr/Sonarr** (M7), déjà couvert. Les implémenter directement sortirait du cadre. À la place :

- ☑ Backend **« script local »** (`ScriptDownloadClient`) : exécute un exécutable/script configuré pour
  chaque requête approuvée, requête en **JSON sur stdin** + variables `JELLYCROWD_*`. L'admin y branche sa
  propre logique (qBittorrent, SABnzbd…). Abstraction `IProcessRunner` (testable) + `ProcessRunner`.
  Option dans l'onglet « Téléchargement » + bouton Test. Tests (runner simulé + IsConfigured).
- ☐ **Vérif (instance live)** : configurer un script, approuver une requête → le script reçoit le JSON.
- **Hors périmètre** : clients de téléchargement directs sans indexeur (utiliser Servarr ou le script).

## M12 — Canaux de notification additionnels  ◐ (code fait, reste la vérif live)

Objectif : élargir au-delà de Discord/SMTP, via une abstraction de notification.

- ☑ Abstraction `ITextNotifier` (titre+corps) + canaux : **Telegram**, **ntfy**, **Gotify**,
  **Pushover**, **Slack**, **webhook générique** ; branchés dans `NotificationService` (événements +
  bouton Test via `NotificationsController.Test/{channel}`). Tests (handler stub par canal + IsConfigured).
- ☑ Onglet Notifications : champs par canal + bouton Test par canal.
- ☐ **Vérif (instance live)** : configurer un canal, bouton Test, puis recevoir une notif d'événement.

## M13 — Gestion admin des demandes  ◐ (code fait, reste la vérif live)

Objectif : donner à l'admin la main sur les demandes (au-delà d'approuver/refuser).

- ☑ **Supprimer** une demande (n'importe laquelle) ; **éditer** statut + saison/épisode + date souhaitée.
- ☑ **Créer une demande pour un autre utilisateur** : sélecteur admin **« Demander au nom de »**
  directement sur la fiche du catalogue/calendrier (s'applique aux boutons film/saison/épisode) —
  bypass quota/limite, statut Approuvé (déclenche le dispatch).
- ☑ Endpoints admin (`RequiresElevation`) : `Requests/{id}/Delete`, `Requests/{id}/Edit`,
  `Requests/ForUser` ; store `AdminUpdateAsync` ; UI : suppr/statut/date dans l'onglet Demandes +
  sélecteur « au nom de » dans le modal (admin uniquement) ; tests.
- ☐ **Vérif (instance live)** : supprimer/éditer une demande ; créer une demande pour un autre user.

## M14 — Granularité épisode  ◐ (code fait, reste la vérif live)

Objectif : demander un **épisode** seul, garder le bouton **saison entière** (pas série entière), et un
**calendrier par épisode**.

- ☑ **Partie A — Requêtes épisode** : champ `Episode` (demande + dédup par épisode) ; endpoint
  `Catalog/Episodes/{tmdbId}/{season}` (TMDB, dates de diffusion) ; fiche série = liste d'épisodes
  (bouton par épisode) + bouton « Demander la saison » qui, si la saison a des épisodes non sortis,
  crée **une demande par épisode planifiée à sa date de diffusion** (sinon une demande de saison).
  Affichage `S2E3` dans Mes demandes + file admin. Tests (parser/dédup/contrôleur).
- ☐ **Partie B — Calendrier par épisode** : la grille mensuelle liste les **épisodes** des **séries
  suivies** (demandées ou en biblio) + sorties de films. Récupération par série (pas d'endpoint global
  TMDB) ; bornage aux séries suivies de l'utilisateur. Logique pure testée + vérif live.
- ⚠️ Limite connue : la réconciliation/disponibilité reste **au niveau série** (un épisode passe
  `Available` quand la série est en biblio) ; matching par épisode = amélioration future.

---

## Feuille de route détaillée — vers la 1.0.0, puis 2.0.0 / 3.0.0

> Issu des notes manuelles de Victor + brainstorm, mis en forme en étapes de dev.
> Tags de version = **estimations** : chaque milestone = un bump **mineur** (`[minor]`) ;
> la **`v1.0.0`** sera coupée (`[major]`) une fois l'ensemble **M15→M29** livré.
> Milestones ordonnés par **priorité** (valeur + déblocage).
>
> **État (2026-06-25)** : **M1→M27 + M29 livrés** (dont **M7** dl automatique Servarr/script/webhook,
> **M27.A** quotas adaptatifs, **M27.B** expiration par âge). Les **lots 1, 2 et 3** de patches de finition
> sont **bouclés** (Notes de Victor + **N15–N36**) : agrégation des saisons, suppression en cascade
> multi-backends + purge vérifiée/retry, auto-retry des dispatches bloqués, monitoring multi-saisons
> Sonarr, quota provisoire, *Ma bibliothèque* arborescente, related media, chips de filtre, casting trié
> IMDb + réalisateur/scénariste cliquables, quota par user & Retry admin, etc.
> **Reste pour la 1.0** : **M28** (réactivité/exactitude quota temps réel ; Notes 9/10), la **suite de
> tests e2e/non-régression** (Note 11) et la **stabilisation v1.0** (responsive/a11y final, doc utilisateur,
> polish). **N23** (config dans « Server ») classé **non faisable** via l'API plugin.
> Sous-points reportés : calendrier épisodes (M24.B), canaux stable/nightly (M26.2).
>
> **Audit 2026-06-25** : traductions EN/FR complètes (198 clés ⇄, 0 `t()` orpheline) ; **routes** OK (aucune
> route cassée ; 1 endpoint mort `GET Catalog/Trending` — non câblé front) ; **bugs** : aucun critique repéré
> (faux positif « conflit de route Notifications » : préfixes partagés mais templates distincts = valide) ;
> **tests manquants** (priorité) : `PlaybackActivityEntryPoint` (0 test — reste, nécessite un mock lourd
> d'`ISessionManager`/`SessionInfo` ; son cœur pur `AdaptiveQuotaCalculator` est couvert). Comblés depuis :
> `DeletionTask` (média partagé), `QuotaService` (dédup titre + champs adaptatifs), `RequestReconciler`
> (revert). **348 tests verts.**

### M15 — Téléchargement : correctifs & échecs  ☑ *(livré)*

Objectif : fiabiliser la chaîne de fulfillment (bug bloquant en tête).

- ☑ **Bug bloquant** (saison aux champs vides chez Prowlarr) : `ServarrPayload.BuildSeriesAdd` **monitore explicitement la saison demandée** + `addOptions.searchForMissingEpisodes = true`, et **évite volontairement** `monitor: none` (qui démonitorait la saison voulue → recherche vide). L'échec terrain initial était une **config Sonarr** (corrigée).
- ☑ État **« Bloqué »** distinct (badge rouge sur une requête approuvée portant une `DispatchError`, raison au survol) + action **« relancer la recherche »** (user) : `MoviesSearch`/`SeasonSearch`/`SeriesSearch` côté Radarr/Sonarr (ou ré-envoi pour webhook/script), erreur effacée au succès.
- ⤳ *Optionnel (hors périmètre 1.0, non bloquant)* : **poller la progression depuis rdt-client** plutôt que Radarr/Sonarr. Gain marginal (la file Radarr/Sonarr expose déjà la progression), matching flou par nom, et nécessite l'URL + l'auth du rdt-client interne. À faire seulement sur demande.

### M16 — Permissions, rôles & règles d'auto-approbation  ☑ *(livré)*

Objectif : faire de JellyCrowd un vrai outil **multi-utilisateur**.

- ☑ **Activer/désactiver les requêtes** par utilisateur ou par rôle ; catalogue réservable à certains.
- ☑ **Plafonds par utilisateur/rôle** (quota disque, nombre de requêtes/période) en surcharge du global.
- ☑ **Règles d'auto-approbation** : **taille < X Go** + **utilisateurs de confiance** + **critère genre** (liste de genres TMDB qui restreint l'auto-approbation par taille ; les utilisateurs de confiance la contournent).

### M17 — Notifications utilisateur & centre de notifications  ☑ *(livré)*

Objectif : prévenir **le demandeur** (aujourd'hui tout part vers les canaux admin uniquement).

- ☑ **Cloche** dans le bandeau, **juste à gauche du quota**, avec **pastille rouge + compteur** (style Facebook).
- ☑ Menu déroulant = **journal de notifications** de l'utilisateur, **effaçable** : *clear all* + **bouton « × » par item** (UI).
  - ☑ **Borné** : plafond par utilisateur (50) + TTL (30 j).
- ☑ Notifier le demandeur sur **Approved / Denied / Available / Échec** (`NotificationEvent.Failed` émis au **premier** échec de dispatch, in-app + canaux perso).
- ☑ **Préférences de notif par utilisateur** (son propre canal : e-mail perso, topic ntfy, etc.) en plus de l'in-app.
- ☑ **Notifications du navigateur** (issue #28) : chaque nouvelle entrée de la cloche s'affiche aussi en notification
  système tant qu'un onglet Jellyfin est ouvert. Greffé sur le rafraîchissement de la cloche (15 s, aucune requête en
  plus), avec la permission que le client web de Jellyfin demande déjà pour ses propres notifications. Par appareil,
  actif par défaut, coupé ou rallumé depuis Préférences › *Sur cet appareil*. Le premier rafraîchissement d'un onglet
  ne fait que s'armer (ce qui était déjà dans la cloche reste sur la pastille) ; jamais par-dessus une vidéo en
  cours (affiché après) ; au-delà de 3 d'un coup, un résumé « N notifications de plus ».

### M18 — Diagnostic & santé  ☑ *(livré)*

Objectif : tuer 90 % du support « mauvaise config » d'un plugin self-hosted.

- ☑ Onglet **Diagnostic** : **clé TMDB**, **File Transformation**, **joignabilité du backend** (Radarr/Sonarr/webhook/script), **accès en écriture** au dossier, et **check indexer** (≥ 1 indexer activé côté Radarr/Sonarr).
- ☑ Surfacer chaque échec avec un message clair + piste de résolution.
- ☑ **Empreinte disque du plugin** : taille de chaque store + total + **estimation de croissance** (~/utilisateur · ~/mois d'après les requêtes des 30 derniers jours).

### M19 — Robustesse données & sécurité  ☑ *(livré)*

Objectif : le « non-fonctionnel » qui sépare une 0.x d'une 1.0.

- ☑ **Verrouillage concurrent** des stores JSON (SemaphoreSlim) + **versionnage de schéma + migrations** (`VersionedJsonFile` : enveloppe `{ schemaVersion, items }`, lecture rétro-compatible du format legacy, hook de migration).
- ◑ **Export / sauvegarde** des **requêtes** fait ; **config exclue volontairement** du bundle (pas de secrets).
- ☑ **Cache TMDB & affiches** (respecter les quotas d'API, réduire la latence).
- ☑ **États vides & erreurs gracieuses** partout (backend down, réseau, 0 résultat).
- ☑ **Passe sécurité** : auth/élévation sur chaque endpoint + anti-XSS (`textContent`) + pas de fuite de clé + **rate-limit HTTP** (limiteur glissant par utilisateur sur les écritures, configurable, admins exemptés) en plus du cap requêtes/période.

### M20 — Finition du shell & navigation  ☑ *(livré)*

Objectif : que les écrans du plugin se fondent dans l'UI native de Jellyfin.

- ☑ Logo JellyCrowd **plus grand** dans le titre de chaque onglet.
- ☑ Liens d'onglets (Catalog / Calendar / My requests / My media) plus **ressemblants aux liens natifs** du bandeau Jellyfin, et **centrés**.
- ☑ Remplacer la **croix** de fermeture par une **flèche de retour** cohérente avec Jellyfin, **du même côté**.
- ☑ Afficher le **badge utilisateur** dans le bandeau des écrans du plugin (là où se trouve la croix aujourd'hui).

### M21 — « Mes médias » enrichi & liens cliquables  ☑ *(livré)*

- ☑ Afficher la **taille** de chaque média dans *My media* + y ajouter la **barre de quota**.
- ☑ Afficher le **temps restant avant suppression** sur les médias en *Deletion requested*.
- ☑ Rendre **cliquable** chaque média de *My media* et chaque requête *Available* → ouvre le média dans Jellyfin.

### M22 — Cycle de vie des requêtes  ☑ *(livré)*

- ☑ Tant qu'une requête est **Approved**, l'utilisateur peut la **supprimer** — en s'assurant qu'elle n'est plus traitée par Prowlarr/Sonarr/Radarr + RDT (annulation propagée en amont).
- ☑ Afficher sur chaque requête la **date/heure de la demande** et la **date/heure de mise à disposition** dans Jellyfin.
- ☑ Quand une requête est **Approved + Downloaded** (téléchargée, en attente de scan Jellyfin), refléter un statut « disponible dans < 2 min » : l'état live `completed` (fichier présent côté Radarr/Sonarr, requête encore Approved) s'affiche « Téléchargé · dispo dans <2 min ».

### M23 — Propriété partagée des médias  ☑ *(livré)*

Objectif : un même média peut « appartenir » à plusieurs utilisateurs, avec quota et suppression cohérents.

- ☑ Un utilisateur peut **s'ajouter un média déjà disponible** (déjà demandé par un autre) à ses médias, avec **avertissement** qu'il compte dans son quota.
- ☑ Modèle de **propriété multi-utilisateur** d'un même média.
- ☑ Sur demande de suppression par un propriétaire : retirer **son** appartenance en fin de délai + **décrémenter son quota** ; le média n'est **réellement supprimé** que s'il n'appartient **plus à personne** à la fin du délai.
- ☑ Pouvoir **annuler une demande de suppression** tant qu'on est à **plus d'une minute** de l'échéance ; le quota n'est pas décrémenté tant que le média « appartient » encore.

### M24 — Catalogue & Calendrier  ☑ *(livré)*

- ☑ Bouton **« Voir plus → »** sur chaque sous-section de *Browse* (For you, Netflix, Apple TV, …) pour n'afficher que les médias de cette sous-section.
- ☑ **« Demander toute la saga »** via les **collections TMDB** (toute la franchise en un clic).
- ☑ Le **calendrier** affiche aussi les **épisodes de séries** : épisodes (saison en cours) des séries **demandées + suivies (watchlist)** qui diffusent dans le mois affiché.

### M25 — Communauté : commentaires & signalements  ◑ *(livré en partie)*

- ☑ **Commentaires** sur chaque film/série du catalogue, dans le **popup, sous le Synopsis**.
- ☑ **Avis internes (notes + texte) visibles sur la fiche native Jellyfin** (film/série) : panneau « Reviews » injecté via `header.js` (déclenché sur navigation, défensif, gated par CommentsEnabled) — moyenne + saisie 1–10 + liste anonymisée. *(M25.2 — à vérifier en live)*
- ☑ **Signalements** : un utilisateur signale un souci sur un média (mauvaise VF, sous-titres manquants…) → **file admin** dédiée. *(Étendu en M33 : tickets généraux + notifications admin + rappels.)*
- ☑ Modération admin des commentaires/signalements (masquer/supprimer).

### M26 — Observabilité & canaux de version  ◑ *(livré : `v0.30.0`, M26.2 reporté)*

- ☑ **Logging global** : journal d'activité interne (`IActivityLog` / `JsonActivityLog`) — événements de requêtes (cycle de vie) + dispatch téléchargement (succès/échec).
- ☑ **Rotation & rétention des logs** : borne par cap récent (2000 entrées) + fenêtre de rétention (30 j) avec purge à chaque écriture — jamais de log non borné.
- ☑ Onglet **Logs** dans le panel admin avec **recherche par terme** + **filtres** (catégorie / niveau).
- ☐ Logique de canaux **« stable » / « nightly »** (idéalement automatique côté CI/release). *(reporté — M26.2)*

### M27 — Quotas adaptatifs & expiration des médias  ☑ *(A & B livrés)*

> Le quota fixe (`DefaultUserQuotaBytes` + surcharges `QuotaOverrides`) reste la base ; le pan adaptatif
> se branche **par-dessus** et est **désactivé par défaut**.

#### A. Quotas adaptatifs (hystérésis) — **option globale désactivable**  ☑ *(livré 2026-06-22)*

- ☑ **Interrupteur global** on/off (`AdaptiveQuotaEnabled`). Désactivé = comportement actuel (quota fixe) + aucun suivi d'activité collecté.
- ☑ **Paliers en POURCENTAGES du quota de base** (paramétrables — pas de Go en dur) : **plancher** `AdaptiveFloorPercent` (déf. **40 %**), **base** = **100 %** (le quota override/défaut), **plafond actif** `AdaptiveCeilingPercent` (déf. **200 %**). Changer le quota par défaut **rescale** tout le monde automatiquement.
- ☑ **Hystérésis** : montée **rapide** au plafond dès qu'actif ; descente **conditionnelle** via sursis (jamais de chute directe au plancher pour un utilisateur récompensé).
- ☑ **Sursis (probation)** : un utilisateur récompensé devenu inactif (> `AdaptiveInactivityDays`, déf. 30 j) est mis en sursis — son quota courant est **gelé** (`FrozenQuotaBytes`) pendant `AdaptiveProbationDays` (déf. 14 j).
- ☑ **Notification** aux transitions (déblocage bonus, mise en sursis, bonus restauré, retour au standard) via le centre de notif + canaux opt-in (catégorie quota).
- ☑ **Validation = 2 critères CUMULATIFS** sur la fenêtre (`AdaptiveWindowDays`, déf. 14 j) : **Volume** (`AdaptiveMinMinutes`, déf. **180 min**) **ET** **Régularité** (`AdaptiveMinActiveDays`, déf. **3 jours** distincts ; un jour compte s'il atteint ≥ 5 min).
- ☑ **Récompense historique** : échec du sursis → retour au **base** (100 %), **pas** au plancher. Le plancher ne concerne que les utilisateurs **jamais récompensés** et durablement inactifs.
- ☑ **Brique de suivi d'activité — MAISON** : `PlaybackActivityEntryPoint` s'abonne aux événements `ISessionManager` (start/progress/stopped) et estime les minutes (delta horloge entre pings, plafonné à 5 min). Pas de dépendance externe. Historique à partir de l'activation.
- ☑ **Borné** : `JsonUserActivityStore` ne stocke que des **agrégats** (minutes/jour sur fenêtre glissante élaguée à 60 j, dernier vu, palier, état de sursis + gel), **jamais** les ticks bruts.
- ☑ **Cœur pur & testé** : `AdaptiveQuotaCalculator` (scaling octets + machine à états) couvert par 11 tests unitaires (322 tests verts au total). Évaluation périodique horaire en tâche de fond.
- ☑ **Visibilité utilisateur** : badge palier/sursis (★ bonus / ▼ réduit / ⏳ sursis · Nj) + compte à rebours dans la **barre de quota** (`header.js`), `QuotaInfo` expose `Tier`/`InProbation`/`ProbationEndsUtc`.
- ☑ **Réglages admin** : section dédiée dans l'onglet *Settings* (interrupteur + 7 champs paramétrables, masqués tant que désactivé).
- ◻️ *Reste optionnel* : surfacer le palier dans la table des quotas **admin** + une ligne dédiée dans les **logs** (M26) — non bloquant pour la 1.0.

#### B. Expiration automatique des médias par âge  ☑ *(livré)*

- ☑ **Délai d'expiration configurable** (global `MediaExpiryDays`, **`0` = infini**). *(Surcharge par user/rôle : non fait — option future.)*
- ☑ Le **décompte démarre quand le média devient `Available`** (ou au dernier *claim*/renouvellement).
- ☑ À expiration → l'appartenance **lapse** (libère le quota) via `DeletionTask.ExpireOwnershipsAsync` ; le fichier reste géré par le pipeline de suppression on-demand + propriété partagée (M23).
- ☑ **Avertissement** : *My library* affiche « Expire dans … » + bouton **« Conserver (renouveler) »** (reset du compteur). À l'expiration effective, **notification** « média expiré » au propriétaire (catégorie quota/expiration).
- ☑ **Tâche planifiée** idempotente (`DeletionTask`) balayant les `Available` dont l'âge dépasse le délai (bornée).

### M28 — Réactivité de l'UI & exactitude temps réel du quota  ◐ *(périmètre 1.0 — réactivité front livrée)*

> Investigation (2026-06-20) : l'enforcement est **déjà** raisonnablement sûr — `CanRequestAsync`
> compte les requêtes **en vol** (Pending/Approved) via des **estimations** (`EstimateBytes`), donc
> l'exploit « enchaîner des requêtes pour dépasser » est en grande partie **déjà bloqué au niveau
> décision**. La lenteur perçue est surtout un **problème d'affichage** : la barre de quota
> (`header.js → buildQuota`) ne fetch `JellyCrowd/Quota/Me` **qu'une fois à la construction**,
> sans refresh après action ni polling. La taille **réelle** d'un titre n'est connue qu'après le
> **scan Jellyfin** (`item.Size`) + reconcile (debounce 20 s, fallback 15 min) — borné par la
> cadence de scan de Jellyfin, **pas** par un cache du plugin (il n'y en a aucun).

- ☑ **Rafraîchir la barre de quota** immédiatement après chaque **création / annulation / claim / suppression** et au **changement de vue** : `header.js` expose `window.jellyCrowdRefreshQuota` (refetch + maj en place), appelé par catalog/requests/mymedia après chaque action et par `showView`.
- ☑ **Léger polling** : le tick de *Mes demandes* (2 s) rafraîchit le quota à chaque transition de statut (signature) → la barre suit les requêtes en vol sans force-refresh.
- ☑ **Reconcile plus rapide (Note 9)** : debounce `LibraryEventEntryPoint` ramené **20 s → 5 s** → Approved→Available bascule plus vite après l'import.
- ☑ **Pastille notif plus rapide (Note 10)** : `refreshBellBadge` passe **30 s → 15 s** + rafraîchie au changement de vue (`window.jellyCrowdRefreshBell`).
- ☑ **Anti-exploit / enforcement** : recompute atomique du *committed* via le mutex du store + estimations en vol (`CanRequestAsync`) + cap requêtes/période (M16) ; estimations configurables (film 5 Go / épisode 1 Go). *(Déjà en place ; documenté.)*
- ◻️ *Reste* : scan ciblé optionnel de la bibliothèque après import (réduire la latence de la taille réelle) — non bloquant 1.0.

### M29 — Avis & notes (style IMDb) — évolution des commentaires  ☑ *(livré)*

> Transforme le **système de commentaires existant** (M25 : `MediaComment` / `JsonMediaCommentStore` /
> `CommentsController` / `buildCommentsSection`) en **système d'avis noté**, interne. Principe directeur :
> **ne pas se transformer en réseau social** — pas de fil social, pas de pseudos exposés.

- ☑ **Note par avis** : note 1–10 (étoiles) + texte optionnel.
- ☑ **Moyenne interne** affichée sur chaque média : moyenne des notes serveur + nombre de votes (popup catalogue + fiche native via M25.2).
- ☑ **Anonymat** : les non-admins ne voient pas l'auteur ; l'admin peut l'exposer via `ShowReviewAuthors` (sinon anonyme).
- ☑ **Un seul avis par user et par média** (modifiable).
- ☑ **Migration** des commentaires existants (texte sans note → exclus de la moyenne).
- ☑ **Modération admin** (masquer / supprimer) ; l'avis masqué sort de la moyenne.
- ☑ **Borné** : plafond par titre (M25) ; moyenne = agrégat recalculé.
- ☑ **Anti-réseau-social** : pas de threads/likes/profils — note + avis anonyme + moyenne.

### Patches de finition pré-1.0 (lot juin 2026)

> Issu des tests live (ex-`TESTS.TODO.md`) + Notes de Victor. Correctifs & polish sur l'existant
> (pas de nouveau milestone), à clôturer avant la stabilisation v1.0.

#### A. Livrés *(à revérifier en live)*

- ☑ **Popup catalogue** : refonte (cast, ~980 px, avis vertical, survol des étoiles, **Report** sur la ligne du titre, zone Request **sous l'affiche**, **séries** = sélecteur de saisons pleine largeur) ; **média dispo** ouvre le popup (bouton **Détails** partout) avec **Open in Jellyfin** + **Add to my library** ; **« Demander la saga »** = aperçu + confirmation ; menus déroulants lisibles (fond sombre).
- ☑ **Dispatch & requêtes** : **dispatch idempotent** (fin du flapping « Blocked / 400 already exists ») ; **annulation** retire le grab de la **file Radarr** (stoppe RDT) puis supprime ; un média **Available** efface l'erreur de dispatch ; **retry-search** admin opt-in (off par défaut) ; **taille de DL** affichée pendant le téléchargement ; polling 3 s → 2 s.
- ☑ **Notifications** : **opt-in e-mail par catégorie** (dispo released/unreleased, décisions, quota/expiration) ; **emoji de statut** par notif ; **packaging MailKit/MimeKit** (les e-mails repartent).
- ☑ **Logs** : recherche (**Entrée** + live débounce) ; nouvelles entrées **admin** (config sauvegardée) et **user** (prefs, suppression, claim).
- ☑ **Diagnostic** : **Radarr/Sonarr** comptés séparément + **Prowlarr** configurable (URL/clé, API v1) ; 1ʳᵉ colonne élargie.
- ☑ **Admin/config** : **persistance** `AutoApproveGenres` + `QuotaOverrides` (collections rendues settables) ; **accès plugin par utilisateur** (exemption de config mode) ; config mode **rend le bandeau natif** aux non-admins ; **annonce** mise à jour en direct (+ ✓).
- ☑ **Mobile / responsive** : overlay **verrouille le scroll de fond** ; listes *Mes demandes*/*Ma bibliothèque* **wrappent** ; **tableaux admin** scrollables ; navbar « My library » sur une ligne ; panneau notifs pleine largeur ; annonce sur sa propre ligne ; genres complets ; **calendrier Mois/Semaine/Jour** + barre de nav qui wrappe.

#### B. À faire *(reliquat pré-1.0)*

**Bugs (re-test live KO) :**

- ☑ **Boutons admin noirs** — re-corrigé : règles **préfixées `#JellyCrowdConfigPage`** (spécificité ID) → Approve vert, Deny/Delete rouge, **boutons Test bleu Jellyfin**. *(Notes 1, 2 ; à revérifier)*
- ☑ **Tableau User quotas, 1ʳᵉ ligne** — re-corrigé : **toutes** les lignes affichent un cercle d'initiales (plus aucune photo) → uniformes. *(à revérifier ; sinon capture)*
- ☑ **Popup mobile portrait** — re-corrigé : modal clampé (`width/max-width:100%`, `overflow-x:hidden`, padding réduit) + `content` en `min-width:0`. *(à revérifier en portrait)*
- ☑ **Taille de DL** — corrigé : affichée en **Go décimaux** (/1000) pour coller à RDT (c'était la même taille en unités différentes).

**UI / UX (Notes de Victor) :**

- ☑ **Note 2** — boutons *Test* en **bleu Jellyfin** (couvert par le correctif boutons admin).
- ☑ **Note 3** — écran **My requests** : clic sur titre/jaquette ouvre le **popup** du média (modal du catalogue partagé via `window.jellyCrowdOpenDetail`). *(côté écran admin config : non applicable, pas d'infra modal)*
- ☑ **Note 4** — requêtes **Unreleased/planifiées** : affichent **Sortie : …** + **Prochaine tentative : …** sous le titre.
- ☑ **Notes 5/8** — popup : **release date** (méta), **réalisateur** + **titre original** (ligne crédits), liens **TMDB/IMDb entre synopsis et cast**. *(cast déjà fait)*
- ☑ **Note 6** — **acteurs + réalisateur cliquables** → catalogue filtré par personne (filmographie). Backend : `withPeople` sur Discover (`with_people`), ids TMDB sur cast + réalisateurs ; front : clic cast/réalisateur → `applyPersonFilter` (titre « Filmography of … », Reset efface).
- ☑ **Note 7** — **curseur pointer** sur le logo/home + **état hover** (brightness + underline) sur le bloc *My library*.
- ☑ **Note 13** — l'écran **admin Requests** affiche le badge **Downloading** (+ %) via `Requests/All/DownloadStatus`.
- ☑ **Note 12** — option admin **« Show review author names to everyone »** (`ShowReviewAuthors`, off par défaut) ; sinon les avis restent anonymes pour les non-admins.
- ☑ **Calendrier** — le bouton **Today** ouvre un **sélecteur de date** (input date natif) pour sauter à n'importe quelle date.
- ☑ **M25.2** (fiche native) — **slider → étoiles** (avec survol), **textarea multiligne**, panneau inséré **plus haut** (en tête du contenu de la fiche, près du synopsis).
- ☑ **M16 (genres)** — champ texte remplacé par un **menu déroulant des genres TMDB** (movie+tv fusionnés) + **pastilles supprimables** ; persiste dans `AutoApproveGenres`.
- ☑ **Note 14** — **disclaimer** sous le titre « Mes demandes » expliquant que la progression/disponibilité n'est pas temps réel (un média peut être lisible dans Jellyfin avant d'être marqué *Available* ici).

**Nouvelles trouvailles (lot 2 — live 2026-06-22) :**

- ☑ **Bug épisodes faussement « Disponible ».** Demander une saison (HotD S3, seul l'ép. 1 sorti) marquait **les 10 épisodes Disponibles** dès que la série existait dans Jellyfin : le réconciliateur matchait la **série** par TMDB id, pas l'**épisode**. Corrigé — `ILibraryMatcher.FindEpisodeItemId(seriesTmdbId, season, episode)` (filtre `ParentIndexNumber`/`IndexNumber` sous la série) ; `RequestReconciler` l'utilise pour toute requête tv avec saison/épisode. 2 tests de non-régression.
- ☑ **Bug notifs e-mail à l'admin pour les demandes on-behalf.** La **boîte ops** (`NotificationEmailTo`) recevait **tous** les événements de **tous** les utilisateurs (d'où 10 mails pour HotD), alors que les notifs d'une requête appartiennent à son **propriétaire** (déjà livrées sur ses canaux perso). Corrigé — gating par événement comme Discord (`EmailNotify{Created,Approved,Denied,Available}`), défauts : **Created on**, le reste **off** ; toggles dans l'onglet *Settings*. *(Couvre une partie de N15 côté bruit de notifs ; l'agrégation reste à faire.)*
- ☑ **N15 — Agrégation des demandes de saison en cours.** Dans *Mes demandes*, les requêtes par épisode d'une même saison (TmdbId+Season) sont **regroupées en une seule ligne** « … · Saison N » : compteur **{dispo}/{total} épisodes**, **date du prochain épisode** (date de sortie future la plus proche parmi les épisodes manquants), badge de statut agrégé, **Cancel / Retry groupés** (sur tous les épisodes), et badges de progression DL gérés via `data-req-ids`. Le suivi par épisode reste **backend**. Le flot de fausses notifs *Available* était déjà réglé (matching épisode-exact, lot 2). *(Une seule notif « saison dispo » = amélioration future possible.)*
- ☑ **N16 — Titres cliquables dans le menu « Demander la saga ».** Chaque film du récap de saga est **cliquable** (`jellycrowd-link` → `openModal(p)`) et ouvre son propre popup.
- ☑ **N17 — Section « Related media » en bas du popup média.** Bande **Related media** en bas du popup : recommandations TMDB (`GET Catalog/Related/{type}/{id}`, dispo enrichie via `ExecuteAsync`), **vignettes cliquables** (`renderCard`) qui ouvrent leur propre popup en fermant l'actuel. Scroll horizontal.
- ☑ **N18 — Purge vérifiée + retry (intégrité de suppression).** `IDownloadClient.PurgeAsync`/`IDownloadDispatcher.PurgeAsync` renvoient désormais un **succès/échec**. `DeletionTask` ne **finalise** la suppression (delete Jellyfin + retrait de la requête) **qu'une fois la purge backend confirmée** ; sinon (backend down) la requête **reste flaggée et est réessayée** au prochain passage horaire. Garde-fou : au-delà de `rétention + 7 j`, suppression quand même (un backend retiré ne bloque jamais éternellement). Test ajouté.
- ☑ **N19 — Suppression en cascade multi-backends.** *(Livré — voir N19/N30 plus haut : purge Radarr/Sonarr + fichiers + file RDT via `PurgeAsync`.)*
- ☑ **N20 — Sortie du filtre « par acteur ».** Corrigé via N21 (barre de filtres actifs visible avec croix) + une **recherche efface désormais le filtre personne** (intention neuve). Le retour au catalogue normal est fiable.
- ☑ **N21 — Vignette de filtre actif + croix de reset.** Barre `#jcActiveFilters` au-dessus du feed : **une pastille par filtre actif** (personne 👤, recherche, watchlist ★, genres, années, note, tri, plateforme, langue, pays) avec une **croix** qui retire ce filtre-là ; le bouton *Reset* (efface tout) passe en **rouge** (`jellycrowd-chip-danger`).

**Nouvelles trouvailles (lot 3 — tests v0.57.1, live 2026-06-24) :**

- ☑ **N22 — Bandeau annonce multi-lignes.** Le texte d'annonce **wrappe sur 3 lignes max** (clamp) au lieu d'une seule ligne tronquée, dans la limite de `40vw` (et déjà sur sa propre ligne pleine largeur en mobile). Plus de troncature agressive.
- 🚫 **N23 — Accès config dans la section « Server ».** **Non faisable proprement** via l'API plugin. La page est déjà `EnableInMainMenu = true` + `MenuIcon` (`Plugin.cs`) → elle apparaît donc **dans le menu principal du dashboard** (pas seulement sous *My Plugins*). `PluginPageInfo` (Jellyfin 10.11) n'expose **aucun contrôle de section/ordre** : forcer la rubrique « Server » en haut exigerait une injection DOM dans le dashboard (fragile, comme le header) — écarté. *(État optimal atteint avec l'API dispo.)*
- ☑ **N24 — Quota visible par utilisateur (admin).** L'onglet *User quotas* affiche une colonne **Usage** (utilisé / quota en Gio, + palier adaptatif) par utilisateur, via le nouvel endpoint admin `GET JellyCrowd/Quota/All` (`UserQuotaInfoDto`).
- ☑ **N25 — Bouton Retry par requête (admin).** Bouton **Retry** sur chaque requête `Approved` de l'onglet *Requests* admin → `POST {id}/Retry` (relance la recherche backend). Le endpoint Retry autorise désormais l'**admin à relancer n'importe quelle requête** (y compris on-behalf ; avant : 404 si pas propriétaire).
- ☑ **N26 — Auto-retry des dispatches bloqués.** `IDownloadDispatcher.RetryStuckAsync` (appelé par `DownloadDispatchTask` toutes les 5 min) relance automatiquement la recherche des requêtes `Approved` déjà dispatchées mais jamais devenues `Available` (indexeurs morts, grab échoué) — back-off **6 h**, abandon après **14 j** (relance manuelle au-delà). Plus besoin de relancer à la main. 3 tests.
- ☑ **N27 — Requête multi-saisons : monitorer TOUTES les saisons.** Quand la série est déjà dans Sonarr, le dispatch **monitore la saison demandée** (mute le tableau `seasons`, `PUT /series/{id}` via `UpdateSeriesAsync`) **avant** `SeasonSearch` — sinon les saisons ajoutées après la 1ʳᵉ restaient non-monitorées et ne se téléchargeaient pas (cas Hannibal). 2 tests.
- ☑ **N28 — Quota théorique à la demande.** ~~`GetUsageAsync` compte les requêtes **en vol** (`Pending`/`Approved`) à l'estimation… en plus de la taille réelle des `Available` ; la barre reflète le provisoire immédiatement.~~ **Annulé par N38** : l'affichage ne compte plus que les `Available` à leur taille réelle.
- ☑ **N29 — *Ma bibliothèque* arborescente (série → saison → épisode).** Les séries s'affichent en **arbre dépliable** (caret ▶/▼) : série › saisons › épisodes, **bouton supprimer à chaque niveau** (série entière / saison / épisode — flag toutes les requêtes couvertes, avec *Keep* + compte à rebours si déjà flaggé). Les films restent en lignes simples. DTO `MediaUsageDto` enrichi de `Episode`.
- ☑ **N19 / N30 — Cascade de suppression complète.** Quand `DeletionTask` supprime un média qui n'appartient **plus à personne**, il appelle d'abord `IDownloadDispatcher.PurgeAsync` → `IDownloadClient.PurgeAsync` : **Radarr** (delete movie + fichiers + sortie de file RDT) ou **Sonarr** (delete **série entière** + fichiers + file via `DeleteSeriesAsync`/`ParseSeriesQueueRecordIds`), puis suppression Jellyfin/disque (`MediaDeleter`). Une re-demande repart donc propre. `CancelAsync` (annulation user d'une saison) ne supprime **toujours pas** la série entière. *(Prowlarr ne stocke aucun média par titre → rien à purger ; RDT couvert par `removeFromClient`.)* 3 tests.
- ☑ **N31 — Unreleased multi-demandeurs : appartenance à tous.** Le réconciliateur promeut désormais en `Available` **toute** requête active sur un titre présent en bibliothèque — `Approved` **et** `Pending` (avant : `Approved` seulement, donc un co-demandeur encore en attente d'approbation n'héritait jamais de l'appartenance). Tout le monde possède le média à la mise à dispo, sans re-téléchargement (propriété partagée). Test ajouté.
- ☑ **N32 — « Add to my library » conditionnel.** La fiche Jellyfin n'injecte le bouton *Add to my library* **que si l'utilisateur ne possède pas déjà** le titre (vérif via `Requests/Mine` : aucune requête `Available` non en suppression sur ce TMDB id/type) ; sinon le bouton est masqué. Repli sûr (affiché) si la vérif échoue, le 409 du claim restant le garde-fou.
- ☑ **N33 — Fond ramené sur Home à l'ouverture d'un volet.** À chaque **ouverture fraîche** d'un volet, la page derrière l'overlay est envoyée sur **Home** (`sendBackgroundHome`, via le bouton home natif), avec un drapeau `suppressHashClose` (timer 200 ms) pour que cette navigation ne ferme pas notre overlay. Résultat : fermer le volet (×, Échap, re-clic, nav) ramène sur Home.
- ☑ **N34 — Popup série après disponibilité partielle.** Une série utilise **toujours** le sélecteur de saisons (pleine largeur), même quand elle est déjà partiellement en bibliothèque : on liste toutes les saisons (les manquantes restent demandables), + un lien **Ouvrir dans Jellyfin** si dispo. Seuls les **films** disponibles gardent le flux « Add to my library ». (Avant : `item.Available` au niveau série basculait sur le flux film → impossible de demander les autres saisons.)
- ☑ **N35 — Casting trié + Réalisateur & Scénariste cliquables.** Le casting est trié par **ordre de générique** TMDB (`order`, comme IMDb) ; la ligne crédits affiche **Réalisateur** *et* **Scénariste** (`Writers` parsé depuis `credits.crew` — job/department Writing/Screenplay/Story), tous **cliquables** → filmographie. Modèle `CatalogItem.Writers` ; 2 tests.
- ☑ **N36 — Alignement vertical navbar.** La cloche de notif et le bandeau d'annonce reçoivent `align-self:center` (comme la barre de quota) pour être centrés verticalement dans la barre comme les liens nav (ils paraissaient un poil trop bas). *(À reverifier en live ; capture si l'écart persiste.)*
- ☑ **N37 — Récupération des téléchargements bloqués (stall).** Option admin **« Auto-recover stalled downloads »** (off par défaut, onglet *Download*) : `ServarrStalledRecovery` (via `DownloadDispatchTask`, ~5 min) repère les grabs sans progression depuis `StalledRecoveryMinutes` (déf. **60**) avec `StallTracker`, les **blocklist + retire du client** (RDT) puis **relance la recherche** → Radarr/Sonarr prennent un **autre release**. 5 tests. *(Cas signalé : torrent RDT en stall, jamais téléchargé après 2 h.)*
- ☑ **N38 — Le quota ne s'incrémente qu'à la mise à dispo (taille réelle).** `GetUsageAsync` ne compte plus que les requêtes **`Available`** à leur **taille réelle** sur disque ; les requêtes en vol (`Pending`/`Approved`) ne pèsent **plus** sur l'affichage (annule N28). L'**empreinte théorique** (5 Go/film, 1 Go/épisode) reste **uniquement dans le code**, dans `CanRequestAsync`, où elle sert toujours de garde-fou : si une nouvelle requête ferait dépasser le quota, elle est **mise en attente** (held pending) jusqu'à libération. Tests mis à jour (affichage ignore l'en-vol ; le garde-fou compte toujours l'en-vol). **Bonus** : `catalog.js requestSeason` refuse une saison sans numéro exploitable (évitait une requête « série entière » Season=null → monitorage de toutes les saisons dans Sonarr).
- ☑ **Bandeau annonce → icône + popover + markdown.** Le bandeau inline (rogné/coupé) est remplacé par une **icône 📣** dans le header ouvrant un **popover** (28em) qui rend le **markdown** (gras/italique/souligné/barré/listes/retours), en-tête coloré par niveau, **point rouge** si annonce non lue (localStorage), édition admin dans le popover.
- ☑ **N39a — Liens hypertexte markdown dans l'annonce.** `mdInline` rend aussi `[texte](url)` : liens extraits en sentinelles **avant** la passe d'emphase (un `_`/`*` dans l'URL n'est plus cassé), **seuls** `http(s)`/`mailto` autorisés (un `[x](javascript:…)` reste du texte), href avec guillemets neutralisés, `target=_blank rel=noopener`. L'emphase fonctionne dans le libellé.
- ☑ **N39b — Onglet « Modération » (admin).** Nouvel onglet admin (ajouté à la navbar dès que le statut admin est résolu, via `ensureModerationTab`) → page `moderation.html`/`moderation.js` listant **toutes** les critiques internes (lien TMDB, auteur, note, texte, date, badge « masquée ») avec **Masquer/Afficher** (toggle) et **Supprimer**. Backend : `GET JellyCrowd/Comments/All` + `POST .../{id}/Show` (admin), `IMediaCommentStore.GetAllAsync`, DTO `ModeratedReviewDto`. 2 tests.
- ☑ **N39c — CI : versioning 4 cellules.** `release.yml` gère désormais `major.minor.patch.revision` ; mot-clé **`[revision]`** (ou `[hotfix]`/`[build]`) → bump de la **4ᵉ** cellule en restant sur la ligne `x.y.z` ; `[patch]`/défaut → 3ᵉ cellule (4ᵉ remise à 0). La version n'est plus forcée à `.0`. (Avant : seule la 3ᵉ cellule bougeait, la 4ᵉ toujours `.0`.)
- ☑ **N40a — Titre de la critique stocké à la création.** `MediaComment.Title` (+ `CommentDto.Title`) capturé au POST (catalog.js + reviews de la fiche native), backfillé sur ré-édition ; la page Modération affiche le **vrai titre** (repli « Film/Série #id » pour les anciennes critiques sans titre).
- ☑ **N40b — Liens header optionnels (Discord + soutien).** Deux icônes admin-activables à **gauche** du header, juste après le logo, centrées en hauteur (`insertHeaderLinks`, idempotent) : **Discord** (lien d'invitation) puis **Soutien** (pièces → page de don). Off par défaut ; config `DiscordInviteEnabled`/`DiscordInviteUrl` + `SupportLinkEnabled`/`SupportLinkUrl` (page admin), exposées via `Settings/Language` **uniquement si activées**. SVG inline (CSP-safe). **Style (retour live)** : boutons natifs `paper-icon-button-light headerButton`, **verts** (#4caf50) et plus grands (24px) comme les boutons de droite, groupés juste après le logo.
- ☑ **N40c — Onglet « Appartenance » (admin).** Onglet admin (via `ensureAdminTabs`, à côté de Modération) → `ownership.html`/`ownership.js` : qui possède quel média. `GET JellyCrowd/Requests/Ownerships` (admin) regroupe les requêtes `Available` par scope exact (film / saison / épisode) avec la liste des propriétaires (nom + depuis quand) ; affiche poster, badge de scope (S3/S2E5), compteur, filtre client (titre/utilisateur). DTO `MediaOwnershipDto`/`OwnerDto`. 1 test.

**Réactivité / temps réel → relève de M28 :**

- ☑ **Note 9** — reconcile plus rapide après import (debounce 20 s → 5 s) + barre de quota rafraîchie sur transition de statut (M28).
- ☑ **Note 10** — pastille notif rafraîchie plus souvent (15 s) + au changement de vue (M28).

**Tests → relève de la stabilisation v1.0 :**

- ☐ **Note 11** — suite de **non-régression** (workflows, boutons, liens, affichages) — voir « Stratégie de tests e2e ».

### 🏁 v1.0.0 — Stabilisation

Objectif : passer le cap qualité avant de coller un « 1.0 ».

- ☑ **Responsive / mobile + accessibilité** : passe a11y/clavier — overlay & popup média `role=dialog`/`aria-modal`/`aria-label` (focus mis sur la croix à l'ouverture, Échap ferme) ; nav = vrais `<button>` ; barre de quota et cartes catalogue `role=button`+`tabindex`+Entrée/Espace. Indicateur de focus `:focus-visible` sur tous les contrôles (clavier/télécommande TV), tailles tactiles élargies sur `pointer: coarse`, et **piège de focus complet** dans la modale (Tab/Shift+Tab cyclent dans le dialogue, focus restauré à la fermeture).
- ☑ **Doc utilisateur** — [`GETTING_STARTED.md`](GETTING_STARTED.md) (anglais), en plus de `CONFIGURATION.md` (admin). *(Captures à ajouter par l'utilisateur.)*
- ☑ **Tests e2e & non-régression** : logique JS critique extraite vers `catalog.lib.js` et **testée** (jsdom — piège de focus modale, badges de statut, libellés de téléchargement), **intégration HTTP WireMock.Net** (Radarr/Sonarr + TMDB, flux dispatch/rescan sur de vraies sockets) et **smoke Playwright** (login → catalogue TMDB → modale). Voir stratégie ci-dessous.
- ☑ **Pan statistiques & ticketing (M30–M33)** — livré : watchtime par bibliothèque, classement, onglet graphes, popularité dans le catalogue, infos admin par média, et **M33 ticketing**.
- ☑ Passe de **polish** finale, puis **release `v1.0.0`** (commit `[major]`).

#### Principe transversal — budget de stockage & rétention

> Toute fonctionnalité qui **produit de la donnée** (logs, notifs, commentaires, stats) doit livrer
> avec : un **plafond** (taille/nombre), une **rétention** (âge max) et un **nettoyage** automatique.
> Aucun store non borné. L'empreinte est exposée dans le **Diagnostic** (M18).
>
> Ordres de grandeur (référence, ~50 utilisateurs actifs) :
>
> - `requests.json` / `watchlist.json` : ~0,5 Ko/entrée → **quelques Mo/an**, négligeable.
> - **Notifications** : bornées (plafond + TTL) → quelques Mo, stable.
> - **Logs** : **principal risque** (10 à 100+ Mo/mois si verbeux) → rotation + taille/âge max obligatoires.
> - **Stats (2.0)** : stocker des **agrégats** (par user / bibliothèque / jour), **jamais** les ticks bruts → ~10 Mo/an borné.

#### Stratégie de tests e2e & non-régression

> En plus des **tests unitaires** existants (.NET logique pure + contrôleurs avec fakes ; JS pur via `node:test`) :
>
> - ☑ **Tests de contrat / parsers sur fixtures** : réponses TMDB/Radarr/Sonarr (JSON) figées et vérifiées contre les parsers (`ServarrResponseParser`, `ServarrQueueParser`, `ServarrEpisodeParser`, `ServarrIndexerParser`, `TmdbResponseParser`, `ServarrItemState`).
> - ☑ **Tests d'intégration HTTP** contre un **serveur mock** (WireMock.Net) pour Radarr/Sonarr + TMDB → valide le flux requête→dispatch/rescan→statut sur de vraies sockets, sans Jellyfin live ([`ServarrHttpIntegrationTests`](Jellyfin.Plugin.JellyCrowd.Tests/Integration/ServarrHttpIntegrationTests.cs)).
> - ☑ **Tests DOM (jsdom)** pour la logique de rendu critique : piège de focus modale, badges de statut, libellés de téléchargement (`dom.lib.test.js`).
> - ☑ **Snapshot/golden** des payloads générés (embed Discord via `NotificationEmbeds`, ajout Servarr via `ServarrPayload`, `DownloadPayloadBuilder`).
> - ☑ *(Opt-in / nightly)* **smoke e2e Playwright** contre le dev-stack (login → catalogue TMDB → modale détails) : [`tests/e2e/`](tests/e2e), workflow manuel *E2E smoke (Playwright)*.
> - ☑ **Checklist de régression manuelle** documentée pour les vérifs live impossibles à automatiser ([`TESTS.TODO.md`](TESTS.TODO.md)).

---

## M30–M33 — Pan statistiques & ticketing  *(inclus dans le périmètre 1.0)*

> Anciennement prévu pour une « 2.0 » ; **ramené dans la 1.0** — tout se développe avant le 1.0.
> M30→M32 sont en grande partie **livrés** (stats / dashboard / vue admin / import Playback Reporting) ;
> les reliquats + M33 ci-dessous restent à faire avant la stabilisation.

### M30 — Statistiques utilisateur  ◐ *(livré ; reste watchtime par bibliothèque)*

- ☑ Recensement par utilisateur : nb de requêtes, films / épisodes / séries regardés, **watchtime** (7 / 30 / 90 j + total), activité récente. Capture autonome (`PlaybackHistoryEntryPoint`), exposée via `Stats/Me` + `Stats/User/{id}`. **Import Playback Reporting** pour l'historique antérieur.
- ☐ Watchtime **par bibliothèque** accessible.

### M31 — Dashboard utilisateur  ◐ *(dashboard livré ; reste classement + graphes)*

- ☑ **Dashboard perso** (`dashboard.html/js`) : temps de visionnage, top films/séries, activité récente, résumé des demandes, stockage (au niveau du sélecteur de période) et « données enregistrées depuis le… ».
- ☐ **Classement** entre utilisateurs (pour les métriques pertinentes).
- ☐ Onglet **graphes** : évolution dans le temps (échelle réglable, plusieurs courbes). *(Un graphe d'activité journalier existe déjà côté admin.)*

### M32 — Popularité interne & vue admin enrichie  ◐ *(vue admin livrée ; reste popularité catalogue)*

- ☑ **Vue admin** : écran Stats serveur (top médias/users, graphe journalier, « en cours »), **drill-down sur n'importe quel utilisateur** (sélecteur), « données depuis », **import Playback Reporting**.
- ☐ **Popularité interne** : « le plus demandé / le plus regardé chez vous » mis en avant **dans le catalogue**.
- ☐ **Informations admin** sur chaque média (dans la fiche / le catalogue).

### M33 — Système de ticketing  ☑ *(livré)*

- ☑ **Ouverture de tickets** : le signalement n'est plus forcément attaché à un titre. Depuis une fiche,
  **⚠ Signaler un problème** pré-remplit le média (comme avant) ; depuis le **menu sous l'avatar**
  (juste après *Réglages*), **« Signaler un problème »** ouvre un ticket **général** — lecture, compte,
  question. Catégories : lecture/bug, sous-titres, audio, qualité, **compte/accès**, autre.
- ☑ **Onglet admin dédié** : *Modération → Signalements* — filtre **Ouverts / Traités / Tous** avec
  compteurs, ouverts en tête et **du plus ancien au plus récent**, *Résoudre* avec note envoyée au
  déclarant, *Supprimer*. Le cap du stockage purge désormais les **traités** avant les ouverts.
- ☑ **Notifications et logs** : à l'ouverture, alerte dans la **cloche de chaque administrateur** + envoi
  sur les canaux globaux (Discord, e-mail ops, Telegram/ntfy/Gotify/Pushover/Slack/webhook), chacun
  débrayable. **Rappels** des tickets ouverts : un **récapitulatif unique** tous les *N* jours
  (`ReportReminderDays`, 3 par défaut, 0 = off) via la tâche planifiée
  *« Jelly Crowd: remind about open reports »*. Journal d'activité à la création et à la résolution.

### M34 — Sondages  ☑ *(livré)*

Les annonces ne servaient qu'à **dire** quelque chose. Un sondage **demande** quelque chose : il lui faut
donc une visibilité d'un autre ordre qu'une bannière qu'on peut ne jamais ouvrir.

- ☑ **Publication avec les annonces** : le sondage sort par la même icône 📣 (même popover, même ciblage
  par groupes, mêmes comptes enfants exclus). Stockage à part (`JsonPollStore`, `polls.json`) et non en
  configuration : un sondage porte des **votes par utilisateur**, ce que la config n'a pas à héberger.
- ☑ **Impossible à rater** : tant qu'une réponse est due, le sondage **prend l'écran** (modale) à la
  première visite de chaque session, et l'icône du header porte un **compteur** + une pulsation. « Plus
  tard » ne vaut **que pour la session** ; seul le vote (ou la clôture) éteint le compteur.
- ☑ **Réglages par sondage** : choix unique ou **multiple**, **date de clôture** (échéance dépassée à la
  création = ignorée, sinon on publierait un sondage mort-né), **résultats visibles par les votants**
  (après leur vote, ou une fois le sondage clos).
- ☑ **Votes nominatifs** : l'admin voit **qui a répondu quoi** et **qui n'a pas répondu** ; l'utilisateur
  en est averti dans la modale plutôt que de le découvrir. Un vote **remplace** le précédent tant que le
  sondage est ouvert.
- ☑ **Onglet admin « Sondages »** : création (question + 2 à 10 réponses + audience), édition **tant que
  personne n'a voté** (réécrire les options sous les votants changerait leur réponse), clôture/réouverture,
  suppression, résultats en barres. Raccourci « + Sondage » depuis le popover d'annonce.
- ☑ **Cloche** : une notification in-app par destinataire à la publication (l'auteur excepté), cliquable
  → ouvre le sondage. Pas de canal externe : choix assumé, un sondage n'est pas une alerte.
- ☑ **Clôture** : un sondage clos reste consultable **7 jours** (`ClosedResultsGraceDays`) par ceux qui
  pouvaient y répondre, sinon personne n'apprendrait jamais le résultat.
- ☑ **Tests** : `PollPolicyTests`, `JsonPollStoreTests`, `PollsControllerTests` (.NET) + `poll.lib.test.js`
  (logique pure du front : quoi proposer, ce que « plus tard » retient, validité d'un bulletin).

### M35 — Tri des listes de bibliothèque (Jellyfin 12)  ✖ *(retiré le 09/12/2026, issue #29)*

> **Retiré** : la barre d'outils native des bibliothèques est de nouveau affichée (issue #29). La règle qui
> masquait les raccourcis de l'en-tête ne vise plus que la **première** barre de l'app bar
> (`.MuiAppBar-root > .MuiToolbar-root:first-child`) : la barre de bibliothèque, seconde barre de la même app
> bar avec ses boutons dans une pile enfant directe, n'est plus touchée. Lecture, aléatoire, filtres, tri,
> affichage et pagination natifs reviennent ; ce contrôle de tri ferait doublon avec le **Tri** natif, il est
> retiré avec ses tests et ses chaînes. Les autres règles d'en-tête (largeur, défilement sur téléphone) ont la
> même portée, gardée par `tests/js/header-toolbar-scope.test.js`. L'historique ci-dessous reste pour mémoire.

Jellyfin 12 a déplacé la barre d'outils de bibliothèque (lecture, aléatoire, filtres, **tri**, affichage)
dans l'app bar, à l'intérieur de la **même pile MUI** que les raccourcis par bibliothèque que Jelly Crowd
masque pour loger ses propres onglets. Son menu de tri partait donc avec eux : chaque liste restait sur
l'ordre mémorisé en dernier, **alphabétique** par défaut, sans moyen d'en changer.

- ☑ **Contrôle de tri** sur toutes les listes, injecté comme **enfant direct** de la barre de bibliothèque
  — hors de la pile masquée, à droite de la rangée, là où se tenaient les boutons natifs.
- ☑ **Trois ordres, chacun dans les deux sens** : *Nom*, *Année* et *Date d'ajout*. Les chaînes
  `ItemSortBy` sont celles du menu natif de 12, reprises **vue par vue** : `ProductionYear,
  PremiereDate, SortName` pour l'année (allongée de `AlbumArtist, Album` sur les chansons),
  `DateCreated, SortName` pour l'ajout, et le nom trié selon la vue (`SortName`, `SeriesSortName` pour
  les épisodes, `Name` pour une piste). Le tri est donc fait **par le serveur**, pas sur la page.
- ☑ **Partout où le client lui-même sait trier** : films, séries, épisodes, albums, chansons, livres,
  vidéos, clips, photos, albums photo, dossiers, contenus mixtes, collections, playlists, favoris —
  dans chacune des routes `/movies`, `/tv`, `/music`, `/books`, `/boxsets`, `/homevideos`,
  `/musicvideos`, `/playlists`, `/mixed`. Les photos n'ont **pas** d'entrée « année » : son menu natif
  n'en propose pas non plus.
- ☑ **Nulle part ailleurs** : les onglets sans menu de tri natif (genres, suggestions, à venir, studios,
  artistes, auteurs) et le Live TV n'en reçoivent pas. Table des onglets par route vérifiée contre les
  deux tables dont le client la dérive (`LibraryRoutes` et le `Record<number, LibraryTabContent>` de
  chaque type), qui concordent.
- ☑ **Ordre courant affiché** sur le bouton : la barre native étant masquée, rien d'autre ne l'indique.
  Il reste sur « Trier » quand l'ordre en place n'est pas l'un des nôtres — dont le cas d'une liste de
  chansons neuve, que le client trie par `SortName` alors que son propre menu trie par `Name`.
- ☑ **Pas de seconde liste** : on écrit la préférence du client lui-même (`LibraryViewSettings` de la vue,
  dans `localStorage` sous `<vue> - <bibliothèque>`) puis on émet l'événement `local-storage` que son hook
  `useLocalStorage` écoute — la liste native se re-rend avec filtres, pagination et index alphabétique.
  Le choix est donc **mémorisé par vue et par bibliothèque**, comme celui du menu natif.
- ☑ **Aucun effet sur Jellyfin 10.11**, dont la barre de tri n'est pas masquée.
- ☑ **Tests** : `catalog.lib.test.js` — résolution de la vue et de la clé pour chaque route et chaque
  onglet, onglets non triables écartés, vue d'atterrissage, chaînes de tri par vue, fusion des réglages
  sans perdre les autres préférences, relecture de l'ordre courant.

### M36 — Catalogue séries : nombre de saisons, Horreur & Thriller  ☑ *(livré)*

- ☑ **Filtre-fourchette « Saisons »** (onglet Séries uniquement) : curseur double de 1 à « 20+ » (en haut,
  pas de maximum). `/discover/tv` n'a **aucun** paramètre de nombre de saisons (doc TMDB vérifiée) : le
  serveur filtre chaque page **après coup** (`SeasonRangeFilter`), d'après la liste des saisons de chaque
  série (cache 12 h, 4 requêtes en parallèle), **saison 0 (spéciaux) exclue** comme le fait
  `number_of_seasons`. Une série dont la liste échoue est écartée sans faire échouer la page.
- ☑ **Conséquence assumée** : une page filtrée peut revenir courte, voire vide, alors que la suite contient
  encore des séries dans la fourchette. Le flux saute donc jusqu'à **6 pages vides d'affilée** avant de
  s'arrêter (`feedEndsOnEmptyPage`) ; sans filtre de saisons, la première page vide reste la fin.
- ☑ **Horreur et Thriller** pour les séries : TMDB n'a pas ces genres côté TV (vérifié : `with_genres=27`
  ou `53` sur `/discover/tv` → 0 résultat). Ils sont proposés sous leur **id de genre film** (27, 53), donc
  sans collision avec un genre TV, et traduits côté serveur en **mots-clés TMDB** `horror` (315058) et
  `thriller` (316362) → `with_keywords` (`TvKeywordGenres`). Libellés localisés par TMDB via la liste des
  genres **films** de la même langue, repli anglais si elle échoue.
- ☑ **Mode enfant** : le genre **Horreur** n'est plus proposé aux comptes enfants, sur les deux onglets
  (`ChildContentPolicy.VisibleGenres`), et un id 27 envoyé à la main est retiré du filtre côté serveur
  (`AllowedGenres`). Les films restaient déjà bornés par la classification d'âge ; les séries non (limite
  TMDB), d'où ce retrait.
- ☑ **Tests** : `TvKeywordGenresTests`, `SeasonRangeFilterTests`, `ChildContentPolicyTests`, `CatalogControllerTests` (fourchette
  valide / invalide / ignorée pour les films), `ServarrHttpIntegrationTests` (URL `/discover/tv` et liste
  des genres TV contre WireMock) + `catalog.lib.test.js` (requête, libellé « 20+ », fin de flux).

### M37 — App Android : bouton retour et fiche du catalogue  ☑ *(livré)*

Suite de l'issue #16 (fiche recouverte par l'en-tête sur téléphone, corrigée en passant les popups à z-index 1350).

- ☑ **Bouton retour** : l'app Android appelle `window.NavigationHelper.goBack()` (`NavigationPlugin.js`,
  jellyfin-android v2.7.3), qui **quitte l'app** quand `Emby.Page.canGoBack()` est faux — toujours le cas
  sous le panneau Jelly Crowd, qui laisse la page de fond sur `/home` (vérifié dans jellyfin-web 12.1).
  `header.js` enveloppe ce `goBack` : il ferme d'abord la **popup du dessus** (fiche, confirmation — qui
  répond « Annuler » —, sondage — « plus tard »), puis le **panneau**, et seulement ensuite laisse l'app
  faire. `NavigationHelper` n'existe que dans l'app (jellyfin-web ne le référence pas) ; il est intercepté
  qu'il soit créé avant ou après le shell.
- ☑ **« Ouvrir dans Jellyfin »** ferme la fiche avant de naviguer : elle restait ouverte par-dessus la page.
- ☑ **Tests** : `dom.lib.test.js` (`backCloseControl` : popup du dessus par z-index puis ordre, popup
  masquée ignorée, contrôle de fermeture de chaque type).

### M38 — Contrôle parental Jellyfin respecté  ☑ *(livré)*

- ☑ La **politique parentale de Jellyfin** (`MaxParentalRating`, sous-score, `BlockUnratedItems` films/séries)
  s'applique au catalogue : chaque titre est jugé sur sa classification TMDB (pays de métadonnées du serveur,
  repli US), **notée par Jellyfin lui-même** (`ILocalizationManager.GetRatingScore`) et comparée avec **la règle
  de `BaseItem.IsParentalAllowed`** (score < max, sous-score à égalité, non classé selon `BlockUnratedItems`).
  Même rendu dans le catalogue qu'en bibliothèque.
- ☑ Cumul avec le compte enfant : **l'âge le plus bas gagne** ; un enfant ne voit jamais un titre non classé.
- ☑ Filtrage titre par titre de **toutes** les listes (tendances, recherche, découverte, calendrier,
  recommandations, populaires) ; une fiche hors limite répond **404**.
- ☑ **Refus côté serveur** des demandes au-delà (403), y compris celles d'un enfant **qui n'en avait aucun
  avant** ; classification invérifiable → 503, jamais de passe-droit.
- ☑ Le flux tolère des pages vidées par le filtre (`feedIsSparse`).
- ☑ **E2E** sur 10.11 et 12.1 : Fight Club (R) refusé et Toy Story (G) accepté pour un utilisateur limité à
  10, fiche 404, tendances 4 titres sur 20.

### M39 — Saison suivante demandée automatiquement  ☑ *(livré)*

- ☑ Interrupteur admin (`AutoNextSeasonEnabled`, off par défaut) + seuil d'épisodes restants
  (`AutoNextSeasonEpisodesLeft`, 0–10, défaut 2) ; **opt-in par utilisateur** dans « Mes demandes ».
- ☑ Au démarrage d'un épisode (`PlaybackStart`), si la saison touche à sa fin et qu'une suivante existe, la
  demande part **par le circuit normal** (quota, auto-approbation, notifications), comme depuis le catalogue :
  par épisode si des épisodes restent à diffuser, sinon la saison entière.
- ☑ **Une fois par utilisateur et par saison** (`auto-requests.json`) : une demande annulée ou refusée ne
  revient pas. Rien n'est demandé si la saison suivante est déjà (même en partie) en bibliothèque.
- ☑ La création de requête est extraite du contrôleur dans `RequestCreationService` (partagée par
  l'utilisateur, l'admin « au nom de », le parent et l'automatique).

### M40 — Retirer de « Continuer à regarder » / « À suivre »  ☑ *(livré)*

- ☑ **Côté serveur, donc sur tous les clients** : un filtre MVC global (`HiddenResumeFilter`) n'agit que sur
  `UserItems/Resume`, `Users/{id}/Items/Resume` et `Shows/NextUp` (mêmes noms en 10.11 et 12) ; il élargit la
  limite d'une première page du nombre de retraits pour que la rangée reste pleine, puis retire les éléments.
- ☑ Un film se retire seul ; un épisode retire **toute la série**. **Non destructif** (position de lecture
  intacte) et **réapparition automatique** dès qu'on relance le film ou un épisode de la série.
- ☑ Web : entrée « Retirer de Continuer à regarder » dans le menu ⋮ des cartes des deux rangées (reconnues à
  `data-monitor="videoplayback…"`), toast avec **Annuler**, liste des retraits dans l'onglet Visionnage.
- ☑ Jellyfin 12 garde ses rangées dans un cache de requêtes **persistant** (IndexedDB, frais 1 min) : les
  retraits récents sont réappliqués à chaque rendu pendant 2 min, le temps que le serveur filtre la suite.
- ☑ **E2E** API et navigateur sur 10.11 et 12.1.

### M41 — Version préférée (VO / VF / VOSTFR) et profils *arr par demandeur  ☑ *(livré)*

- ☑ Admin : `LanguagePreferencesEnabled`, langue du doublage (`DubbedLanguage`, défaut = langue des
  métadonnées du serveur), **un profil Radarr et un profil Sonarr par version** (onglet Téléchargement).
- ☑ Le profil d'un titre vient des préférences **de tous ses demandeurs** (toutes saisons d'une série, un
  profil par série dans Sonarr) : accord → leur profil ; **désaccord → profil commun** (+ nouvelle recherche
  sur un titre existant). Sans préférence exprimée, **on ne touche jamais au profil** d'un titre existant
  (un profil réglé à la main survit).
- ☑ Choisir une version règle aussi la **lecture Jellyfin** de l'utilisateur (langue audio, sous-titres),
  avec le code de langue que Jellyfin utilise lui-même (`fra` en 12.1).
- ☑ À la mise à disposition (3 min après, le temps que Jellyfin sonde le fichier) : **message court** si la
  version préférée manque (« VF seulement, VO introuvable », « VO seulement, VF introuvable », « VO sans
  sous-titres français ») ; rien si une piste n'a pas de langue. E2E : message reçu à +3 min pile.

### M42 — Sous-titres ajoutés automatiquement  ☑ *(livré)*

- ☑ Admin : `SubtitleDownloadsEnabled`. Utilisateur : jusqu'à 5 langues (onglet Visionnage) ; VOSTFR ajoute
  la langue du doublage.
- ☑ À la mise à disposition, les langues **manquantes** sont cherchées via les fournisseurs de sous-titres
  **installés dans Jellyfin** (`ISubtitleManager`, ex. Open Subtitles) : correspondance exacte d'abord,
  traductions automatiques/IA et sous-titres forcés exclus.
- ☐ Pas encore vérifié en conditions réelles : nécessite un fournisseur configuré (compte Open Subtitles).

### M43 — Comptes enfant rattachés à des parents  ☑ *(livré)*

- ☑ Le mode enfant **par groupe** devient un **type de compte** (`ChildAccounts`) : un enfant, son âge, un ou
  plusieurs parents ; réglé par l'admin seul (onglet Groupes). **Migration au chargement** : les membres d'un
  ancien groupe enfant deviennent comptes enfant (âge du groupe, parents à désigner) — vérifiée en E2E.
- ☑ L'enfant **ne demande rien** (ni demande, ni « ajouter à ma bibliothèque ») : catalogue adapté à son âge et
  **liste d'envies** (l'étoile). Ses parents la voient (« Mes enfants » dans Mes demandes) et **demandent pour
  lui** (`Requests/ForChild`, sélecteur « Pour : » dans la fiche) : la demande est **celle de l'enfant**, sur
  **son quota**, et seulement pour un titre adapté à son âge.
- ☑ **Rétention commune à tous les enfants** (`ChildMediaExpiryDays`), distincte de la générale.

### M44 — Appartenance : donner et retirer en lot  ☑ *(livré)*

- ☑ Les sous-onglets « Appartenance » et « Attribuer un média » (admin › Utilisateurs) **fusionnent** : un seul
  écran liste **toute la bibliothèque** (films, séries saison par saison) avec ses propriétaires — série
  entière, quelques épisodes, suppression demandée. Recherche par titre **ou** utilisateur (sans accents),
  filtre Tous / Possédés / Sans propriétaire.
- ☑ On coche des médias (ou « Sélectionner les N affichés »), on choisit des utilisateurs dans la barre
  d'action, puis **Donner** (l'utilisateur est prévenu, comme l'ancien « Attribuer ») ou **Retirer**
  (**silencieux** : quota libéré, fichiers conservés). Le × d'un propriétaire retire ce média à lui seul.
- ☑ Retirer une saison à qui possède la **série entière** lui laisse les autres saisons de la bibliothèque, aux
  mêmes dates (expiration inchangée, pas compté comme nouvelles demandes : `IRequestStore.ReplaceAsync`).
- ☑ API admin `JellyCrowd/Ownership` (GET, POST `Give`, POST `Remove`) sur `OwnershipService` ;
  `Requests/AssignOwner` passe par le même service (comportement inchangé), `Requests/Ownerships` et
  `Maintenance/Media` restent. Un média donné sans affiche connue la prend sur TMDB.
- ☑ Corrigé au passage : Échap dans une confirmation du panneau admin fermait tout le panneau.

### M45 — Médias sans propriétaire : nettoyage et Sonarr  ☑ *(livré)*

- ☑ Option admin **« Supprimer les médias sans propriétaire »** (`DeleteOrphanMedia`, **désactivée par défaut**,
  destructive) limitée aux **bibliothèques cochées** (`OrphanCleanupLibraryIds`, aucune par défaut). Un film ou
  une saison que plus personne ne possède ni ne demande est supprimé de la bibliothèque **et** purgé de
  Radarr/Sonarr après la rétention avant suppression (`DeletionRetentionHours`), comptée depuis le moment où il
  est devenu orphelin (horloge en mémoire : un redémarrage ne fait que repousser). `OrphanMediaCleaner`, appelé
  par la tâche de suppression après les expirations ; une erreur de sa part ne bloque pas le reste de la tâche.
- ☑ **Sonarr ne suit plus ce que personne ne veut** : une expiration et un retrait par l'admin libèrent la
  saison (fichiers gardés) ; retirer un épisode éteint aussi sa saison si plus rien ne la tient
  (`SonarrReleasePlan`). Avant, ces saisons restaient surveillées et Sonarr téléchargeait pour personne.
- ☑ Les suppressions **attendent la fin d'un scan** de la bibliothèque : un scan lancé au même moment
  recréait la série supprimée (coquille vide).
- ☑ Prod 07/10 : 18 saisons surveillées sans demande ni fichier remises à « non surveillées » dans Sonarr.
- ☐ 71 séries de la prod suivent les nouvelles saisons (`monitorNewItems: all`) sans demande de série entière :
  décision en attente.

### M46 — Signaler un problème depuis les pages Jellyfin  ☑ *(livré)*

Demandé dans l'issue #20 : signaler depuis la page d'un épisode, d'une saison ou d'une série, sans repasser par le
catalogue.

- ☑ **Pages natives d'un film, d'une série, d'une saison ou d'un épisode** : entrée **Signaler un problème** dans
  le menu **⋮** de la page, sur tous les écrans, et icône **⚠** dans la rangée de boutons quand il y a la place.
  Sous 62,5em l'icône porte la classe native `detailButtonHideonMobile` et disparaît : sur téléphone la rangée
  n'a plus de place (titre écrasé, page qui défile de côté), le menu ⋮ prend le relais. Même formulaire que le
  signalement général (menu sous l'avatar), avec les catégories du catalogue et le sujet en tête
  (« Dark · S2E5 »).
- ☑ Le signalement garde la **saison** et l'**épisode** (champs facultatifs `Season`/`Episode`) et l'**élément
  Jellyfin** d'où il part (`ItemId`). Une saison ou un épisode prend l'identifiant TMDB **de la série**, jamais
  le sien (celui de la saison ou de l'épisode chez TMDB). Un titre que Jellyfin n'a pas relié à TMDB se signale
  quand même, sous son nom Jellyfin (`TmdbId` 0).
- ☑ L'admin (*Modération → Signalements*) voit « Titre · S2E5 » et ouvre la page de l'élément d'un clic ; la
  notification aux admins, le rappel, le journal et la réponse au déclarant nomment aussi la saison ou
  l'épisode. Les signalements déjà enregistrés se relisent tels quels (portée vide).
- ☑ Serveur tolérant : une saison sur un film, un épisode sans saison ou un identifiant d'élément mal formé sont
  ignorés, le signalement part quand même.
- Limite : seulement là où tourne le client web de Jellyfin (navigateur, applis qui l'embarquent). Les
  applis natives (Android TV, Swiftfin…) ne chargent pas l'interface de Jelly Crowd.

