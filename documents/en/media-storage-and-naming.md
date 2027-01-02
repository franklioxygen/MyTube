# Media Storage & Filename Naming

This document explains how MyTube decides **where a downloaded file is stored** and **how its filename is generated**. The current model was introduced to fix media collisions and ordering issues (Issue #391) and unifies every path that writes media to disk.

At a high level:

> Each media item gets a **stable identity** `(platform, sourceVideoId, mediaType, part)` → a filename is produced by the **legacy** or **template** naming mode → the path is placed under the **author-folder** physical layout → the **output-path allocator** reserves the whole file family and steps the name aside on collision → the file is published to its final path with a **no-overwrite, staging + hard-link** model that is crash-safe and supports rollback.

---

## 1. Storage directory layout

All media lives under `backend/uploads/`, split into three managed roots:

| Type | Directory | Web path prefix |
|---|---|---|
| Video | `uploads/videos/` | `/videos/...` |
| Thumbnail | `uploads/images/` | `/images/...` |
| Subtitle | `uploads/subtitles/` | `/subtitles/...` |

- Thumbnails and subtitles can optionally be **co-located in the video folder** (via the "move thumbnails/subtitles to video folder" settings). When enabled, they are written under `/videos/...` instead of their isolated roots.
- `images-small/` holds an internal downscaled preview cache and mirrors the full-size thumbnail layout. It can be ignored or excluded from media-server libraries.
- `avatars/` holds channel/author artwork used by the app and the media-server export.
- `cloud-thumbnail-cache/` is an internal cache for thumbnails of cloud-backed media.
- `variants/` holds lower-quality copies made from the player's quality menu: `variants/<sha256 of the video id>/<height>p.mp4`, with one row each in the `video_variants` table. A transcode writes `<height>p.<job id>.incomplete` first and renames it when done. A variant is tied to the original it was made from (size, duration and dimensions), not to its path: renaming keeps it, while deleting the video, a redownload, a rescan that finds the file changed, or a cloud upload removes it. At startup and after a database restore, import or rollback, variants whose file is missing, whose video is gone or whose original changed are removed, along with files no row claims.
- `sources/` holds other versions of a video that an admin uploaded: `sources/<sha256 of the video id>/<sha256 of the content>.<ext>`, with one row each in the `video_sources` table. They cannot be made again, so only removing the version or deleting its video deletes them. Renames, redownloads, rescans and cloud uploads keep them, and a scan that finds the original missing keeps the video as long as it has added versions. Database backups and merges do not include the files. Files that a restored or imported database does not list stay on disk, and adding the same file again reuses its place. Uploads in progress are in `sources/.incoming/`, which is emptied at startup.
- `backend/data/` holds internal state that supports concurrency and crash recovery:
  - `output-path-reservations/` — path reservation lock files (see §4)
  - `output-family-journals/` — publication journals used for crash recovery / rollback (see §5)
  - `.mytube-staging/` — a same-volume staging directory on the destination disk

Roots are defined in `backend/src/config/paths.ts`.

---

## 2. Stable media identity

Every download now carries a `MediaIdentity`:

```ts
{ platform, sourceVideoId, mediaType: "video" | "audio", partNumber?, localVideoId? }
```

- The `videos` table has a `sourceVideoId` column, and a `video_downloads` tracking table is keyed by **(sourceVideoId, platform, mediaType)**. Its deterministic id is `platform:sourceVideoId` (audio also appends `:mediaType`).
- For **multipart** media the tracking row points at the **lowest surviving part**. Deleting a part hands the tracking row over to the next part automatically.
- Persisting an identity is **fail-closed**: the source id derived from the URL, the value on the video row, and the identity must agree, otherwise it throws.

Relevant code: `backend/src/services/storageService/downloadedMediaIdentity.ts`.

---

## 3. Filename naming

Naming has two modes (setting `downloadFilenameMode`), dispatched in `planVideoOutputPaths` (`backend/src/services/filenameTemplate/renderer.ts`).

### 3.1 Legacy mode

Bypasses the template renderer and uses `formatVideoFilename(title, author, date)` → `Title-Author-YYYY` (symbols removed, spaces turned into dots). This keeps output byte-identical to older files so batch rename can detect files that are already at the target. When switching between legacy and template modes, `stripLegacyFilenameSuffix` first removes any recognizable old suffix so it is not concatenated twice.

### 3.2 Template mode (Liquid templates)

A Liquid-style template renders the relative path. Variables are defined in `backend/src/services/filenameTemplate/reference.ts`. Key variables:

| Variable | Meaning | Example |
|---|---|---|
| `{{ title }}` | Title | `Sample Video` |
| `{{ source_video_id }}` | Source platform video ID | `BV1AB411c7mD` |
| `{{ id }}` | **Now equal to `source_video_id`** (no longer the local id) | `dQw4w9WgXcQ` |
| `{{ local_video_id }}` | Local library row id (includes part) | `1785234567890_part2` |
| `{{ download_datetime }}` | Download timestamp (UTC) | `2026-07-28_14-03-52` |
| `{{ ext }}` | Extension | `mp4` |
| `{{ uploader }}` / `{{ channel }}` / `{{ artist_name }}` | Author / channel | `Sample Channel` |
| `{{ upload_yyyy_mm_dd }}` / `{{ upload_date }}` / `{{ upload_year }}` … | Upload date parts | `2026-04-30` |
| `{{ source_custom_name }}` / `{{ source_collection_name }}` … | Source name / collection | `Sample Channel` |
| `{{ season_* }}` / `{{ static_season__* }}` | Season/episode helpers | `Season 2026/s2026e0430` |
| `{{ season_by_playlist__episode_by_date }}` | One season per playlist, see below | `Season 01/s01e260430001` |
| `%(title)s`, `%(upload_date>%Y-%m-%d)s` … | Raw yt-dlp placeholders | — |

> **Important behavior change:** `{{ id }}` now maps to **source-video-id**, so the id embedded in a filename is the stable source identifier that naturally distinguishes different sources.

**Built-in presets** (`backend/src/services/filenameTemplate/presets.ts`) include the collision-resistant `source_date_id`:

```
{{ source_custom_name }}/{{ upload_yyyy_mm_dd }} - {{ title }} [{{ source_video_id }}].{{ ext }}
```

Putting `source_video_id` in the filename keeps same-titled videos from different sources apart from the start.

#### Playlists as seasons (`media_center_playlist_season`)

For media servers: the author is the show, every playlist is a season, every video is an episode.

```
{{ source_custom_name }}/{{ season_by_playlist__episode_by_date }} - {{ title }}.{{ ext }}
```

```
Author/
├── tvshow.nfo, poster.jpg
├── Season 01/                 first playlist; season.nfo holds its name
│   ├── s01e220815001 - First video.mp4
│   └── s01e220815002 - Second video of the same day.mp4
├── Season 02/                 second playlist
└── Season 2023/               videos outside every playlist, by upload year
    └── s2023e230501001 - Another video.mp4
```

Choose the preset, turn on NFO export, and add the video folder to the media server as a TV show library.

- **Season numbers** are given to a playlist once, the lowest free one, and never change. They are stored on the collection.
- **Episode numbers** are the upload date (`YYMMDD`) plus a three-digit counter for that day. A number stays with its file when other videos are added or deleted, or when the video is downloaded again.
- **`season.nfo`** is only written for playlist seasons. One you wrote yourself is never overwritten or deleted.
- **Bilibili multi-part videos** are a season each, like the collection MyTube creates for them.

Limits:

- A video is in one season only, even if several playlists contain it.
- A video that joins a playlist after it was downloaded, or that is retried from the download history, is filed by year. "Rename existing files" moves it into the season once it is in the playlist's collection.
- "Rename existing files" applies the global template to the whole library, not the template of a single subscription.
- An older playlist without a subscription does not become a season on its own, because it cannot be told from a hand-made collection.
- Start the template with `{{ source_custom_name }}/` and put the variable right after it. In other places season numbers can repeat, and the NFO export does not recognize shows and seasons.
- Two channels with the same name share one show folder.
- `tvshow.nfo` has no channel description. Plex mostly ignores `season.nfo`, so it is likely to show the season number instead of the playlist name.

### 3.3 Author-folder organization

`applyPhysicalOrganization` (`backend/src/services/filenameTemplate/organizationPath.ts`) now applies to **both legacy and template modes**. When author-folder organization is enabled and the rendered path does not already start with the author segment, the whole path is placed under a physical `Author/...` folder.

---

## 4. Output-path allocator (collision handling)

Every final write goes through `allocateOutputFamilySync` (`backend/src/services/filenameTemplate/outputPathAllocator.ts`). It reserves the **whole "family"** — video + thumbnail + subtitle stem — as one unit, so a subtitle whose language is not yet known cannot be claimed by another row.

On collision the suffix **escalates**:

1. `none` — the preferred path is free; use it as-is.
2. `source_id` — append a source suffix `` [<sourceId>-p02-audio]`` (part zero-padded, `-audio` for audio). Example: `Title [BV1AB411c7mD-p02].mp4`.
3. `numeric` — still colliding, so append ` (2)`, ` (3)`, … (can combine with the source_id suffix).

A candidate "conflicts" when a file already exists on disk that is **not owned by this row**, or when another DB row already registers that path. Concurrency is protected by **lock files with heartbeats** under `data/output-path-reservations/`. Locks work across processes and stale locks are reclaimable (dead-process detection plus a 5-minute expiry).

---

## 5. Publication model (no-overwrite, crash-safe)

Once a path is allocated, the file is **not** moved directly. Instead `promoteFileNoOverwriteSync`:

1. Stages the file in `.mytube-staging/` on the **same volume** as the destination (avoids cross-device moves).
2. **Publishes by hard link** to the final path and verifies the file size matches.
3. Falls back to **copy** when hard links are unsupported (EXDEV / EPERM / ENOTSUP, etc.).
4. Uses **no-overwrite** semantics (`wx` flag + a claim marker): if the destination already exists it is not overwritten.
5. Writes a journal to `data/output-family-journals/` at each step (`staged` / `hard_linking` / `committed`), so after a crash the operation can be resumed or cleaned up.

---

## 6. Redownload replacement (same row)

When the **same library row** is redownloaded, it may replace the file it already owns. `replaceOwnedFileWithBackupSync` backs up the current file (`.mytube-replace-backup`), replaces it, and rolls back on failure.

If the target path changed (e.g. a template or author-organization change), the old, now-unreferenced file is identified by `resolveSupersededManagedPath` (`backend/src/services/downloaders/supersededOutput.ts`) and removed. It compares **absolute paths** rather than basenames, so it catches directory-only moves and never deletes the file that was just written.

---

## 7. Unified across all write paths

The same allocator + publication model is used by every path that writes media, so media from different sources cannot overwrite each other:

- yt-dlp downloads · Bilibili (including multipart) · MissAV
- **Batch rename** (`renameJobService`)
- **Collection relocation** (`collectionFileManager`)

---

## 8. Collision audit & repair

- `mediaCollisionAuditService` — a **read-only** scan that reports rows pointing at the same physical file or otherwise colliding.
- `mediaCollisionRepairService` — the accompanying repair / redownload plumbing, exposed through `mediaCollisionAuditController`.

---

## Summary

Stable identity → filename (legacy or Liquid template; `{{ id }}` = source id, recommended `[source_video_id]` for collision resistance) → author-folder physical organization → allocator reserves the whole file family and steps aside on collision via `none → source_id → numeric` → no-overwrite publication through staging + hard link (copy fallback), with locks and journals guaranteeing concurrency and crash safety.
