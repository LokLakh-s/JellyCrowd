<div align="center">

<img src="logo.png" width="120" alt="Jelly Crowd logo" />

# Jelly Crowd

### ⚡ One plugin to rule them all

A complete **media request & discovery platform** for Jellyfin — catalog, requests, quotas,
notifications, full UI branding and built-in stats — all in one plugin, **no add-ons required**.

[![Jellyfin](https://img.shields.io/badge/Jellyfin-12-00A4DC?logo=jellyfin&logoColor=white)](https://jellyfin.org)
[![Dependencies](https://img.shields.io/badge/dependencies-none-2ea44f)](#-requirements)
[![Self-hosted](https://img.shields.io/badge/distribution-self--hosted-6f42c1)](#-installation)
[![License](https://img.shields.io/badge/license-AGPL--3.0-blue)](./LICENSE)

</div>

---

> [!IMPORTANT]
> **Jelly Crowd's features now live in [ViewLok](https://github.com/LokLakh-s/ViewLok).** ViewLok is a complete client
> for Jellyfin, an app of its own beside your server: everything Jelly Crowd does (catalog, requests, quotas,
> notifications, statistics, branding…), with its own player and apps for the web, Android, Windows, macOS and Linux.
>
> **Moving over keeps your data:** ViewLok takes over Jelly Crowd's requests, quotas, groups, children, reviews, polls,
> notifications and settings. See [Coming from JellyCrowd](https://github.com/LokLakh-s/ViewLok/blob/main/docs/from-jellycrowd.md).
>
> This plugin **stays available and supported, but only receives security and compatibility updates**: it keeps
> being maintained for future Jellyfin versions, with no new features.

> [!TIP]
> Think **Overseerr + Tautulli + a theme engine**, fused into your Jellyfin UI — requests, quotas,
> statistics and branding, with nothing else to install.

## 📸 Screenshots

<p align="center"><img src="screenshots/catalog.png" alt="Discovery catalog" width="90%" /></p>
<p align="center"><sub><b>Discovery catalog</b> — browse, filter and request, right inside Jellyfin</sub></p>

<p align="center"><img src="screenshots/detail.png" alt="Title detail" width="90%" /></p>
<p align="center"><sub><b>Title detail</b> — cast, seasons, reviews & one-click requests</sub></p>

<p align="center"><img src="screenshots/calendar.png" alt="Release calendar" width="90%" /></p>
<p align="center"><sub><b>Release calendar</b> — what's coming, and when (month / week / day)</sub></p>

<p align="center"><img src="screenshots/dashboard.png" alt="Personal dashboard" width="90%" /></p>
<p align="center"><sub><b>Personal dashboard</b> — watch time, top titles, activity & storage</sub></p>

<p align="center"><img src="screenshots/stats.png" alt="Admin statistics" width="90%" /></p>
<p align="center"><sub><b>Admin statistics</b> — activity chart, top media, most-active users & live now-playing</sub></p>

<p align="center"><img src="screenshots/branding.png" alt="Branding settings" width="90%" /></p>
<p align="center"><sub><b>Branding</b> — logo, favicon, colours, font, layout presets & menu links (URL or upload)</sub></p>

## ✨ Features

### 👤 For your users

- 🎬 **Discovery catalog** — browse, filter and search a TMDB catalog of movies & shows, with rich detail popups (cast, crew, ratings, TMDB/IMDb links).
- 📥 **Media requests** — request whole movies & shows, single seasons or individual episodes, with a desired date for titles that aren't out yet.
- 📡 **Live download status** — *My requests* shows real progress: queued, downloading %/ETA, importing, available.
- ⏭️ **Skip Intro** — a **native** Skip Intro button appears once a show's intro is detected. Opt-in.
- ⏭️ **Skip Outro** — a **native** Skip Outro button on movies & episodes, stopping short of any post-credits scene. Opt-in.
- 🔎 **Search by cast** — search an actor or director's name and get their whole filmography.
- 🔖 **Watchlist & "For you"** — follow titles with ★, and get suggestions based on your requests and watchlist.
- 📅 **Release calendar** — upcoming releases in a month / week / day view.
- 🎞️ **Request a whole saga** — request every missing part of a movie collection at once.
- ⭐ **Ratings & reviews** — rate titles (1–10) and leave reviews, shown anonymously to others.
- 🕓 **Watch history** — a permanent personal history (a Dashboard sub-tab), searchable by keyword and date range; yours to clear or turn off.
- 🙋 **Personal dashboard** — your watch time, top titles, activity chart, watch-time-by-library and storage.
- 📖 **Built-in user guide** — a step-by-step guide hosted by the plugin (no external site, no second
  sign-in), opened from a header icon. Servers can replace its text and screenshots with their own.
- 📽️ **Local intros** — a pre-roll video before movies and the first episode of a series. Opt-in.
- 🩹 **Problem reports** — flag an issue on a title (wrong version, missing subtitles…), or open a general
  one from your avatar menu (playback, account, a question). Admins are notified at once and answer you in
  your notifications.
- 🔔 **Notifications** — in-app alerts for your requests, with optional email / ntfy delivery you control.
- 📉 **Storage quota bar** — a live gauge in the header shows how much of your space you've used.

### 🛠️ For admins

- 🤖 **Radarr / Sonarr fulfilment** — approved requests are added and searched automatically (movies via Radarr, shows via Sonarr, TVDB resolved for you).
- 🎨 **UI branding** — restyle the whole Jellyfin UI: logo, favicon, colours, font, background, custom CSS, layout presets and custom left-menu links.
- 📊 **Statistics** — playback analytics: top media & users, a plays / watch-time activity chart, and live *Now playing*.
- ✅ **Approval workflow** — approve or deny from a queue; requesters are notified of every status change.
- ⚙️ **Auto-approval rules** — auto-approve by estimated size, a genre allow-list and trusted-user overrides.
- 🎚️ **Request scope** — run a movies-only or series-only instance, and choose which granularities users can request (whole series, seasons, single episodes).
- 💾 **Per-user quotas** — a storage budget per user, counted only when media becomes available, at its real size.
- 📈 **Adaptive quota** — optionally grow a user's quota as they watch more, with a grace period when they go quiet.
- 🧑‍🤝‍🧑 **User groups** — manage users together: shared settings they inherit, one-click Jellyfin library access, and group-targeted announcements.
- 🧒 **Child mode** — mark a group as a kids group: its members get an age-filtered catalog (by age tier) without the Horror genre, no free-text search, and no reviews, announcements or polls.
- 📢 **Announcements** — post a header banner to everyone or to specific groups.
- 📊 **Polls** — ask a question instead of stating one: a poll takes over the screen once per session until it is answered, with single or multiple choice, an optional deadline, results you can share with the voters, and an admin view of who answered what.
- ⏳ **Media expiry** — reclaim space by expiring unwatched media after a configurable window.
- 🧹 **Orphan cleanup** *(off by default)* — delete, from the library and Radarr/Sonarr, the media nobody owns or requests any more, in the libraries you pick.
- 🔀 **Notification channels** — route events to Discord, email, Telegram, ntfy, Gotify, Pushover, Slack or a webhook, per event.
- 🔗 **Webhook backend** — prefer your own automation? POST each approved request to a webhook.
- 📜 **Script backend** — or run a local script per request, with the details on stdin and as environment variables.
- 🗂️ **Manual-import aware** — drop a file in by hand and Jelly Crowd marks the request available and asks Radarr/Sonarr to import it.
- ♻️ **Stalled-download recovery** — detects stuck downloads and re-searches automatically.
- 👥 **Shared ownership** — when several users request the same title they all own it, and it's removed only once nobody does.
- 🏷️ **Manual ownership** — give or take away library media for one or several users at once, so it counts (or stops counting) toward their quota.
- 🧑‍💼 **Request on behalf** — create a request for another user, straight from a title.
- 🛡️ **Review moderation** — hide, show or delete any community review.
- 🔒 **Access control** — hide the plugin while you set it up (*config mode*), with per-user enable / block overrides.
- 🩺 **Diagnostics & backup** — connectivity checks (TMDB, Radarr/Sonarr, indexers) and a one-click configuration backup.
- 📓 **Activity log** — a bounded, searchable log of admin, user and system events.

> [!NOTE]
> Everything is hosted by Jelly Crowd inside the Jellyfin web client — **no third-party plugin** is required.

## 📦 Requirements

- **Jellyfin 12** — what Jelly Crowd is built and tested for.
  Jellyfin **10.11** still works and still receives every release: one artifact serves both, and each
  one is booted against a real server of each major before it ships. New work targets 12 first, though.
- A free **TMDB API key** (for the catalog)
- No other plugin

## 🚀 Installation

1. In Jellyfin: **Dashboard → Plugins → Repositories → Add**, and paste:

   ```text
   https://raw.githubusercontent.com/LokLakh-s/JellyCrowd/main/manifest.json
   ```

2. **Dashboard → Plugins → Catalog** → **Jelly Crowd** → **Install** → restart Jellyfin.
3. Open **Dashboard → Plugins → Jelly Crowd** and paste your **TMDB API key**.

> [!IMPORTANT]
> Updates are automatic — new versions appear in the catalog (or install themselves if auto-updates are on).

> [!TIP]
> Setting up a new server? [ViewLok](https://github.com/LokLakh-s/ViewLok) is where new features go: see its
> [installation guide](https://github.com/LokLakh-s/ViewLok/blob/main/docs/installation.md).

## 🛠️ Admin guide

<details>
<summary><b>Click to expand the admin guide</b></summary>

Paste your TMDB API key in **Dashboard → Plugins → Jelly Crowd**, then manage everything from the
**Admin** entry in the navbar (admin only). Its tabs:

- **Requests** — approve / deny / edit / delete, with live download status; retry a single blocked request
  or **retry all** stuck ones at once.
- **Stats** — totals, top media & users, activity chart, live *Now playing*, per-user drill-down.
- **Moderation** — triage user problem reports (filter open / resolved, oldest first, resolve with a note
  sent back to the reporter), and hide / show / delete community reviews. New reports alert every admin and
  the configured channels, with an automatic recap of the ones left open.
- **Users** — per-user quota & policy overrides (with **bulk edit**), **user groups** (shared settings,
  Jellyfin library access, targeted announcements and a **child mode** with an age-filtered catalog), and
  **ownership**: the whole library with its owners, to **give** media to users (they are told) or **take it
  away** (silently, the files stay) — several media and users at once.
- **Logs** — the plugin activity log.
- **Configurations**
  - **General** — default quota; approval mode (manual / auto, with size & genre rules); request rate
    limits; media-expiry window; adaptive quota; UI language; reviews on/off; stats capture on/off;
    the cleanup of media nobody owns (off by default, per library).
  - **Requests** — approval, rate limits, and the **request scope** (offer movies and/or TV; which granularities users may request).
  - **Notifications** — enable & configure each channel and pick which events go where; send test messages.
  - **Download** — fulfilment backend (none / Radarr+Sonarr / webhook / script), plus stalled-download recovery.
  - **Branding** — restyle the whole UI (images accept a URL **or** an upload).
  - **Diagnostics** — connectivity checks and a one-click configuration backup.

**Announcements** — post a banner from the header announcement icon: to everyone, or targeted at specific groups.

**Polls** — publish a poll from the same icon (**Admin → Polls**, or the *+ Poll* shortcut in the announcement
popover). A poll reaches the same audience as an announcement, but does not wait to be opened: as long as a
user owes an answer it takes over their screen once per browser session, and the header icon carries a
counter until they vote. Votes are nominative — the results view shows who answered what and who has not
answered yet, and voters are told so. Close a poll (or set a deadline) to freeze the result.

</details>

## 👤 User guide

<details>
<summary><b>Click to expand the user guide</b></summary>

Jelly Crowd adds navbar entries: **Catalog**, **Calendar**, **My requests**, **Dashboard**.

- **Catalog** — browse/search and **request** titles (whole show, season, or single episodes). Search a
  title, or an **actor/director's name** for their filmography. Follow titles with ★ to your **watchlist**,
  and get a **"For you"** row of suggestions.
- **Calendar** — upcoming releases of movies & shows.
- **My requests** — track statuses (pending → in progress → available); cancel pending ones; the
  **release date** is shown for unreleased titles.
- **My media** — what you own; request deletion to free your quota, or renew to keep it (renewing pauses
  while you are over quota, so the oldest media expires until you are back under it).
- **Dashboard** — an **Overview** (watch time, top watched, recent activity, requests, storage) and a
  **Watch history** sub-tab: your permanent history, searchable by keyword and date range, and yours to
  clear or turn off.
- **Reviews** — rate & review titles (1–10), shown anonymously to others.

A **storage quota bar** in the header shows how much space you've used.

</details>

## 🐛 Support & bug reports

Found a bug or have an idea? [**Open an issue**](https://github.com/LokLakh-s/JellyCrowd/issues/new/choose)
and pick **Bug report** or **Feature request**. A good bug report (version, Jellyfin version, steps and what
you expected) gets fixed far faster.

Think you've found a **security vulnerability**? Please don't open a public issue — see [`SECURITY.md`](./SECURITY.md).

## 🛠️ Building from source

Jelly Crowd is a native Jellyfin plugin — a .NET assembly that runs *inside* the server. You need the
**.NET SDK 10** (it also compiles the `net9.0` projects), **Node 22** for the JavaScript suite, and
optionally **Docker** for the end-to-end checks.

```bash
cd JellyCrowd
dotnet build -c Release
dotnet test -c Release --no-build
```

Copy `JellyCrowd/Jellyfin.Plugin.JellyCrowd/bin/Release/net9.0/` — **including its `lib/` subfolder** —
into `<jellyfin-data>/plugins/JellyCrowd_<version>/` and restart Jellyfin.

[`CONTRIBUTING.md`](./CONTRIBUTING.md) covers the layout, the house style, the testing rules, and the few
pieces of this plugin that look wrong until you know why they are that way. Contributions are welcome —
please open an issue before starting on anything larger than a bug fix.

## 📜 License

Jelly Crowd is free software, licensed under the **GNU Affero General Public License v3.0** — see
[`LICENSE`](./LICENSE). Copyright © 2026 LokLakh-s.

You are free to use, study, modify and redistribute it, provided derivative works stay under the AGPL-3.0
and their source remains available — including, under section 13, to anyone interacting with a modified
version over a network.

Jelly Crowd is an independent project and is **not affiliated with, endorsed by or certified by Jellyfin**.
It uses the TMDB API but is **not endorsed or certified by TMDB**.
