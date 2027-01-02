# Change Log

## Unreleased

### Security

- Update the frontend build tool Vite to 8.4.4 ([#613](https://github.com/franklioxygen/MyTube/pull/613)). Vite 8.3.0 to 8.3.6 let anyone who could reach a running development server (`npm run dev`) run code on that machine (GHSA-p4f5-76q4-ffq7). The Docker images serve the built frontend and never run the development server, so they were not exposed.
- Dependency updates for issues Snyk reports in the backend, the frontend and the bundled PO-token provider ([#614](https://github.com/franklioxygen/MyTube/pull/614)). undici moves to 7.30.5 in the backend and 6.29.2 in the provider, axios to 1.22.0 in all three, express-rate-limit to 8.7.6 in the backend, and tar-fs, which only unpacks prebuilt native modules during installation, to 2.1.6 in the backend and the provider.
- Remove cheerio from the backend ([#616](https://github.com/franklioxygen/MyTube/pull/616)). It only read the title and cover of a MissAV page, which the browser that opens the page now reads itself, and it was the only backend package that needed parse5 7.3.0 (GHSA-wp8c-jm64-5g84) and domutils 3.2.2, which it does not allow to be updated to fixed versions. If the title and cover cannot be read, the download continues with the placeholder title and no cover.
- Update jsdom to 29.1.1 in the bundled PO-token provider, which brings parse5 to 8.1.1 ([#618](https://github.com/franklioxygen/MyTube/pull/618)). Older parse5 versions crash on crafted HTML (CVE-2026-133245). The provider builds its page from fixed HTML and never parses HTML from users, so this is a precaution. The page it builds for YouTube's check now also reports the intended browser user agent instead of jsdom's default.

### Feature

- Open a video in any Android player with System player under "Play with..." ([#612](https://github.com/franklioxygen/MyTube/pull/612)). It hands the video to Android without naming an app, so Android opens the default video player or asks which installed player to use. The entry is shown only on Android.
- Import playlists into a media server as seasons with the new naming preset "Media center - Season per playlist, by date" ([#624](https://github.com/franklioxygen/MyTube/pull/624), [#411](https://github.com/franklioxygen/MyTube/issues/411)). The author is the show, each playlist is a season with its own number, and episodes are numbered by upload date. Videos outside a playlist go to a season for their year. With NFO export on, a `season.nfo` gives each season the playlist's name. Existing presets and custom templates keep their paths; to convert a library, choose the preset and run "Rename existing files".
- Download a video again from its own page ([#625](https://github.com/franklioxygen/MyTube/pull/625), [#509](https://github.com/franklioxygen/MyTube/issues/509)). The button was only on the Manage page and in the download history. It asks first, because the new file replaces the current one and removes its lower-quality copies. When the download finishes, an open page switches to the new file at the same position, without a reload.
- The player offers a lower quality when playback keeps stalling ([#625](https://github.com/franklioxygen/MyTube/pull/625), [#509](https://github.com/franklioxygen/MyTube/issues/509)). After three stalls within two minutes, or one of ten seconds, it suggests the next smaller copy, in fullscreen too. It never switches on its own, and the choice applies to that video only. Only copies that were already made are offered.
- The Author Organization setting now says that it applies to new downloads only, and links to the rename tool that moves existing files ([#625](https://github.com/franklioxygen/MyTube/pull/625), [#509](https://github.com/franklioxygen/MyTube/issues/509)).
- Space out the videos of a continuous download task with a fixed or random wait ([#628](https://github.com/franklioxygen/MyTube/pull/628), [#627](https://github.com/franklioxygen/MyTube/issues/627)). Settings → Downloads has a shortest and a longest wait, applied after each video whether it downloaded or failed. The wait holds no download slot, so manual downloads start as before, and videos already in the library cause none. The default is still one second.
- Continuous download tasks pause themselves instead of failing through the rest of the list ([#628](https://github.com/franklioxygen/MyTube/pull/628), [#627](https://github.com/franklioxygen/MyTube/issues/627)). A task pauses after five failures in a row, and at once when the site limits requests (HTTP 429 or a bot check). The task list says why. After a rate limit, resuming tries the same video again. Private and members-only videos do not count. The number can be changed or turned off under Settings → Downloads.
- Add your own versions of a video, such as another resolution or codec ([#641](https://github.com/franklioxygen/MyTube/pull/641), [#509](https://github.com/franklioxygen/MyTube/issues/509)). Admins upload them under "Video versions" on the Manage page or the video's own page, and everyone who can watch the video can switch to them in the player's quality menu. The list shows the resolution, codec and size measured from each file. Files the browser may not play are marked, and one that fails to load returns to the original. Redownloads, rescans and cloud uploads keep added versions; deleting the video deletes them. A scan no longer removes a video whose original file is missing while it has added versions. The storage total in Statistics includes them.
- The Telegram bot can use a proxy ([#640](https://github.com/franklioxygen/MyTube/pull/640), [#635](https://github.com/franklioxygen/MyTube/issues/635)). Turn on "Use proxy for the bot" under Settings → Integrations & Advanced, and notifications and link downloads reach Telegram through the proxy set in the yt-dlp configuration, even if that proxy is only applied to YouTube. Without a proxy there, the container's `HTTPS_PROXY` is used unless `NO_PROXY` excludes `api.telegram.org`, and without either the bot reports an error instead of connecting directly. It is off by default, so the bot connects directly as before.

### Fix

- Start the backend container when the data directory already belongs to `PUID:PGID` but has no `.home` folder yet, for example without a data mount or with a new, empty data directory ([#617](https://github.com/franklioxygen/MyTube/pull/617)). The entrypoint created `.home` as root and never handed it over, so startup stopped with "Runtime home directory is not writable".
- Give each new video of a playlist subscription its own episode number ([#620](https://github.com/franklioxygen/MyTube/pull/620)). Subscription checks named every new video `s01e00` with the "Playlist - Season 1 / Episode by index" preset, and `00` in custom templates that use `{{ media_playlist_index }}`, so a media server could merge them into one episode. Numbers now continue after the videos already downloaded. Files that are already named `s01e00` keep their name.
- Keep videos where a playlist subscription's own filename template puts them when the global filename setting is the default ([#621](https://github.com/franklioxygen/MyTube/pull/621)). They were saved at the template path and then moved into a folder named after the collection. Deleting a collection but keeping its videos also moved files that were never in the collection's folder to the root of the video folder; now only files directly in that folder move out. Files that were already moved stay where they are.
- Renaming a collection no longer deletes or misplaces videos ([#622](https://github.com/franklioxygen/MyTube/pull/622)). If a folder with the new name already existed and both had the same subfolder or file name, the rename failed and deleted the collection's copy. The same happened when only the letter case changed on a case-insensitive disk. Other videos stored in the collection's folder were moved along and could no longer be played; they now stay where they are. Videos lost this way cannot be restored.
- Repair videos whose files were being moved when the backend stopped ([#622](https://github.com/franklioxygen/MyTube/pull/622)). If the process was killed while a video joined or left a collection, or while files were renamed or replaced, the library could keep pointing to a file that was no longer there. The next start now puts the file where the library expects it. It never overwrites a file, and if the right place is unclear it changes nothing and logs a warning.
- Keep new videos of a playlist subscription from taking an episode number that a paused backfill still needs ([#623](https://github.com/franklioxygen/MyTube/pull/623)). If the backfill was paused before it had counted its videos, numbering started at 1 and the resumed backfill could use the same numbers again. Such videos now get no number (`s01e00`) until the backfill is resumed and has counted, or is cancelled. Episode numbers are also read from paths saved by a native Windows install.
- Add videos that are already in the library to the collection of a playlist when its older videos are downloaded ([#626](https://github.com/franklioxygen/MyTube/pull/626)). They were skipped and left out of the collection, for example when a channel subscription had downloaded them first. Their files are not moved. Download a playlist's older videos again to complete a collection that misses some.
- Failed YouTube downloads now suggest updating yt-dlp first ([#638](https://github.com/franklioxygen/MyTube/pull/638)). An outdated yt-dlp cannot read YouTube's current player, but an HTTP 403 was blamed only on expired cookies, and a video without usable formats showed yt-dlp's own "Requested format is not available". Both messages now point to the yt-dlp update in Settings, in every language. Uploading new cookies is the second step after a 403.
- Continue continuous download tasks after a restart ([#628](https://github.com/franklioxygen/MyTube/pull/628), [#627](https://github.com/franklioxygen/MyTube/issues/627)). They stayed "Active" but did nothing until they were paused and resumed by hand. They now go on about a minute after startup from the video they had reached. This includes tasks that an earlier restart stopped; one without progress for more than a week is paused instead, with a note in the task list.
- Recognize a proxy written as `--proxy=URL` in the yt-dlp configuration ([#640](https://github.com/franklioxygen/MyTube/pull/640)). Downloads used it, but requests MyTube makes itself, such as thumbnails and Bilibili video details, went out directly. `--proxy URL` was not affected.
- D Mode keeps playing through a bad network ([#645](https://github.com/franklioxygen/MyTube/pull/645)). A connection that dropped stopped the video with "network error" until the page was reloaded, also when a proxy closed it during a long pause. D Mode now reconnects and continues from the last byte, for up to five minutes, and keeps up to 24 MB downloaded ahead. MP4 files were downloaded twice at the same time, once for the picture and once for the sound, so a connection fast enough for the video could still play for a second and stall for a second; they are now downloaded once. After a stall, playback resumes when five seconds are ready instead of half a second.

## v1.11.33 (2026-12-16)

### Security

- Dependency updates for security alerts in the backend and the bundled PO-token provider ([#609](https://github.com/franklioxygen/MyTube/pull/609)). semver 7.8.6 (GHSA-rfgr-cjwv-66j6) fixes a version range that took very long to parse. css-what 8.1.0 (GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff, GHSA-4x64-245j-54h4) no longer crashes on deeply nested selectors and no longer passes raw CSS delimiters through. cheerio uses css-what to read MissAV pages, and an override pulls in the fixed version, because the cheerio packages still ask for 6.x.

### Chore

- Keep the Docker Hub token in a `dockerhub` environment that only `v*` tags may deploy to, and let only the admin create, move or delete a `v*` tag, so a workflow on another branch or a collaborator with Write access can neither read the token nor publish images with it ([#607](https://github.com/franklioxygen/MyTube/pull/607)). Suggested by [@MuriloDPV](https://github.com/MuriloDPV).

## v1.11.32 (2026-12-12)

### Security

- Keep hidden videos and server settings away from visitors ([#606](https://github.com/franklioxygen/MyTube/pull/606)). The visitor guard on media routes (GHSA-hcm6-w6x8-6jhr) could be skipped by asking for a hidden video's file under another spelling of its path, such as `//`, `./`, another letter case on a case-insensitive disk, a symlink, or a cloud file name with a leading slash. A visitor now gets media no video references only under its exact stored name, and a cloud file only when a visible video stores it. Download history is admin-only, a visitor's download queue is empty, and a visitor's collections and favorited collections show only videos they can see. Settings no longer send visitors yt-dlp options, mount and cloud drive paths, OpenList addresses, allowed hosts or the Telegram chat ID, nor tags of authors and collections with only hidden videos. Reported by Madhava of Qohere, [@qedix](https://github.com/qedix) (GHSA-x6pr-m8w5-m8m5).

### Feature

- Replace the app icon with your own image ([#605](https://github.com/franklioxygen/MyTube/pull/605), [#604](https://github.com/franklioxygen/MyTube/issues/604)). The admin can upload a PNG, JPEG or WebP image of up to 5 MiB under Settings → Interface & Display → General → App Icon. It replaces the browser tab icon, the home-screen and installed-app icons, and the logo in the header and on the login page, and Restore Default brings the built-in icons back. The image is kept as `custom-icons/icon.png` in the data folder, where a file named after one icon, such as `favicon.svg`, replaces only that icon. The old TV-set icon is in `brand/legacy/mytube-classic-512.png` for anyone who wants it back.

## v1.11.31 (2026-12-09)

### Feature

- Use the iOS app's chevron seek icons in the player. The six seek buttons show one, two or three chevrons for the short, medium and long intervals instead of a mix of Material arrows and fast-forward icons, in the standard player and D Mode alike ([#601](https://github.com/franklioxygen/MyTube/pull/601)).

### Fix

- Download Bilibili videos in bounded chunks. Bilibili's stream CDNs began refusing whole-file requests: the bilivideo.com mirrors answer HTTP 567 to a request without a `Range` header and the Akamai mirror answers 403 to an open-ended one, so every Bilibili download failed. `--http-chunk-size` now defaults to 10M for Bilibili, and a configured chunk size still wins. yt-dlp is also no longer asked for Bilibili subtitles, which MyTube fetches from the Bilibili API itself: with no `--sub-langs` it picked the danmaku XML, and ffmpeg's failure to convert it put a misleading "Invalid data found" line into every failure message ([#598](https://github.com/franklioxygen/MyTube/pull/598)).

- Stop retrying a subscription video after five failed downloads. A video that cannot be downloaded (removed, region-locked, blocked) was retried on every check forever, adding a failed history row and a failure notification each time, and on Twitch it also held back every newer video. From the fifth failure the subscription moves past it; the last history row keeps its Retry button. Opt-in history retention now keeps subscription failure rows long enough for the count to reach five ([#599](https://github.com/franklioxygen/MyTube/pull/599)).

- Visitors resume from this browser, not the server's progress ([#600](https://github.com/franklioxygen/MyTube/pull/600)). The server keeps one playback position per video and only the admin can save it, so a visitor resumed from wherever the admin stopped and saw the admin's half-watched videos under "continue watching" and in Up Next. For a visitor, the server's position and last-played time are now ignored: playback resumes from the position saved in this browser, and History lists the videos played in this browser, newest first ([#602](https://github.com/franklioxygen/MyTube/pull/602)). That record belongs to the browser, not the account, so everyone who plays videos in the same browser, the admin included, shares it. A position saved more than 30 days ago is not resumed, though the video stays in History. A visitor's position does not follow them to another device.

### Docs

- Add an iOS App section to both READMEs with Apple's "Download on the App Store" badge for MTB: Home Video Library, the iPhone and iPad app for MyTube, and Apple's trademark credit line in the disclaimer.

- Fold the README feature lists into a collapsible section.

## v1.11.30 (2026-12-08)

### Feature

- BilibiliSponsorBlock now uses a server the admin chooses ([#595](https://github.com/franklioxygen/MyTube/pull/595), [#597](https://github.com/franklioxygen/MyTube/pull/597), [#596](https://github.com/franklioxygen/MyTube/issues/596)). bsbsb.top shut down: its endpoint answered an nginx 404 page, which read as "no segments", so the feature silently did nothing. The community behind BiliFlashDrop runs the same open-source server at other addresses, so the server is now a setting under Settings → Video Playback, empty by default, and nothing is looked up until it is set. Answers are cached per server and the player fetches segments again when the server changes. A 404 counts as "no segments" only when its body is a JSON list, so a server that has gone away now shows as a failed lookup.

### Fix

- Center the site name on the header logo icon ([#593](https://github.com/franklioxygen/MyTube/pull/593)).

### Docs

- Add the brand kit under `brand/`: the mark, wordmark, lockups, app, web and extension icons, the script that draws them, and usage guidelines in English and Chinese ([#594](https://github.com/franklioxygen/MyTube/pull/594)).

- Use a capture of the demo site as the README screenshot ([#593](https://github.com/franklioxygen/MyTube/pull/593)).

## v1.11.29 (2026-12-07)

### Security

- Remove the default admin password (GHSA-8g5g-544w-xhgv) ([#590](https://github.com/franklioxygen/MyTube/pull/590)). Enabling login without typing a password stored a hash of the documented default "123", so anyone could sign in as admin on an install that turned login on that way. Enabling login, or turning password login back on, now requires an admin password, and nothing is seeded. A stored copy of the old default is refused on every admin password path and counts as no password, so an install still using it has to set a new one. Changing the admin password signs out other admin sessions.

### Feature

- Replace the MyTube icon in the web app and the browser extension ([#592](https://github.com/franklioxygen/MyTube/pull/592)). The TV-set logo gives way to a mint play triangle whose tip runs on as one line into an open loop, on a teal badge. The tab icon is drawn for 16, 32 and 48 px, `favicon.ico` is linked with `?v=2` to get past its one-year browser cache, and the web app gains an Apple touch icon and proper maskable manifest icons.

### Performance

- Cut the web app's first-load weight ([#586](https://github.com/franklioxygen/MyTube/pull/586)). Scripts are precompressed at build time (brotli and gzip) and served compressed by both Express and the nginx frontend image. Home and the login page load with the entry bundle, so the first load is four scripts instead of thirty. Lighthouse desktop on an empty library went from 88-89 to 100, and the login page no longer shifts while its sign-in methods load.

### Fix

- Settings page fixes ([#588](https://github.com/franklioxygen/MyTube/pull/588)). The page shows a spinner while settings load and an error with Retry when they fail, instead of editable defaults with Save enabled. Unsaved edits are marked next to Save, kept when leaving the page and offered back, and a reload warns before dropping them. Language and theme save as soon as they change and never count as unsaved. Filled warning chips get dark text for contrast, and on mobile the progress thumb no longer covers the time at 0:00.

- A rejected settings save no longer strips tags from videos: tags are removed only after the save succeeds ([#590](https://github.com/franklioxygen/MyTube/pull/590)).

### Docs

- Explain MissAV's "blocked by Cloudflare verification" error in the Docker guides: why Cloudflare challenges the egress address, that the headless browser follows the container's `HTTP_PROXY`/`HTTPS_PROXY`/`NO_PROXY` rather than yt-dlp's `--proxy`, and how to see the address Cloudflare judges ([#591](https://github.com/franklioxygen/MyTube/pull/591), [#589](https://github.com/franklioxygen/MyTube/issues/589)).

## v1.11.28 (2026-12-04)

### Feature

- Quality selector ([#579](https://github.com/franklioxygen/MyTube/pull/579)). Admins can make a 1080p, 720p, 480p or 360p copy of a local video below its original height from the player's Quality menu, and viewers switch between the original and its copies while watching. Copies are H.264/AAC MP4s made one at a time in the background at lowered priority, with progress and cancel. The original file is never changed. A copy belongs to the exact file it was made from, so a re-download, a changed file or deleting the video removes it. Cloud and mounted-folder videos cannot be transcoded.

- Set and edit a video's publish date ([#578](https://github.com/franklioxygen/MyTube/pull/578), [#572](https://github.com/franklioxygen/MyTube/issues/572)). Uploaded videos used to be fixed to the upload day, so sorting a channel by publish date put old uploads last. The Manage page edits the publish date beside the date added, the upload dialog takes an optional publish date for the batch, and `PUT /api/videos/:id` and both upload endpoints accept `date`. The two dates are now labelled "Publish date" and "Date added".

### Fix

- Up Next no longer leads with the same favourite video whatever is playing, and a play counts as abandoned only under 30 seconds. The bar used to be 5% of the duration, which marked most plays of long videos abandoned and halved their scores ([#577](https://github.com/franklioxygen/MyTube/pull/577)).

- Apply database migrations that drizzle rolled back over self-healed schema ([#580](https://github.com/franklioxygen/MyTube/pull/580)). Where a startup self-heal had already added a column that a later migration adds again, the whole pending batch rolled back on every boot, so nothing after migration 0013 was recorded and data migrations never ran. The batch is now applied again, skipping only statements for objects that already exist.

- Author pages use the saved default sort and remember a manual choice ([#583](https://github.com/franklioxygen/MyTube/pull/583), [#581](https://github.com/franklioxygen/MyTube/issues/581)).

- Random sort keeps its order when a list page remounts, so going back from a video lands on the same shuffle, and changing the sort resets the page number again ([#584](https://github.com/franklioxygen/MyTube/pull/584)).

- Toggling loop during a quality switch no longer starts a paused video ([#582](https://github.com/franklioxygen/MyTube/pull/582)).

### Docs

- Cover recent features in the READMEs and move detail the docs already hold out of them ([#585](https://github.com/franklioxygen/MyTube/pull/585)).

## v1.11.27 (2026-12-02)

### Feature

- Skip BilibiliSponsorBlock segments in Bilibili videos, behind their own switch, off by default ([#576](https://github.com/franklioxygen/MyTube/pull/576), [#574](https://github.com/franklioxygen/MyTube/issues/574)). Segments are matched to the part (P) being played. The part lookup now reads `x/player/pagelist`, which answers without Bilibili cookies, and danmaku refresh uses it too. The bsbsb.top server this used shut down shortly after; v1.11.30 makes the server a setting.

### Fix

- Uploaded videos show their author's avatar ([#575](https://github.com/franklioxygen/MyTube/pull/575), [#573](https://github.com/franklioxygen/MyTube/issues/573)). Uploads have no channel URL, so they never matched the author's downloaded videos and fell back to the default avatar. They now use the avatar of the author with exactly the same name from any source.

### Security

- Upgrade axios in the backend (SNYK-JS-AXIOS-23188833) ([#571](https://github.com/franklioxygen/MyTube/pull/571)).

## v1.11.26 (2026-12-01)

### Security

- Issue single-use passkey challenges (GHSA-5pjx-mgh3-3f8p) ([#567](https://github.com/franklioxygen/MyTube/pull/567)). The passkey verify endpoints trusted the challenge sent back in the request, so a captured assertion could be replayed for new admin sessions. The server now remembers each challenge it issues for two minutes, for registration or sign-in only, and consumes it on the first verify attempt. Pending challenges are bounded.

- Dependency updates for security alerts: react-router 8.5.3 (GHSA-mjj8-rxh9-q8f5, GHSA-qhgm-jj2j-75wj, GHSA-2rq8-3rm6-2w8f), minimatch, ws and cross-spawn, and axios in the frontend ([#564](https://github.com/franklioxygen/MyTube/pull/564), [#566](https://github.com/franklioxygen/MyTube/pull/566), [#570](https://github.com/franklioxygen/MyTube/pull/570)).

## v1.11.25 (2026-11-30)

### Feature

- Danmaku display area (1/4, 1/3, 1/2 or full), text size (50-200%) and speed (0.5-2x), kept per browser like opacity ([#562](https://github.com/franklioxygen/MyTube/pull/562)).

### Fix

- Show yt-dlp's own reason when a download fails ([#560](https://github.com/franklioxygen/MyTube/pull/560)). Failures were recorded as "yt-dlp process exited with code 1", while the real reason, such as a geo-block, a private video or a sign-in wall, only reached the container log. The message now uses yt-dlp's last `ERROR:` line, capped at 300 characters. A line that could carry a secret (credentials, a signed URL, a local path, HTTP traffic) is cut or dropped, falling back to the exit-code message.

- Ignore inline comments in the yt-dlp configuration, as yt-dlp's own config files do ([#560](https://github.com/franklioxygen/MyTube/pull/560), [#561](https://github.com/franklioxygen/MyTube/issues/561)). A comment after an option, such as `--embed-thumbnail # note`, was passed to yt-dlp as a URL and failed the download.

## v1.11.24 (2026-11-27)

### Feature

- Skip SponsorBlock segments in YouTube videos during playback, without touching the downloaded files ([#559](https://github.com/franklioxygen/MyTube/pull/559), [#555](https://github.com/franklioxygen/MyTube/issues/555)). Off by default. The server, not the browser, asks sponsor.ajay.app, through the hash-prefix endpoint and the proxy yt-dlp uses for YouTube. Each category can skip automatically, show a skip button or be off. The player marks segments on the progress bar, shows a "Skipped · Undo" notice, and works in D Mode, with `S` as a shortcut. Segments are not used on a file whose length disagrees with the one they were recorded for.

## v1.11.23 (2026-11-24)

### Feature

- Source tags as suggestions ([#554](https://github.com/franklioxygen/MyTube/pull/554), [#556](https://github.com/franklioxygen/MyTube/pull/556), [#557](https://github.com/franklioxygen/MyTube/pull/557), [#546](https://github.com/franklioxygen/MyTube/issues/546)). With the new switch in Tags Management on (off by default), YouTube and Bilibili downloads keep the tags the source reports as per-video suggestions. They appear as dashed chips on the video page to add one by one or all at once, or to dismiss, and never enter the video's tags by themselves. Tag aliases map a source tag onto one of your own, and renaming a tag registers the old name as an alias. Local search can also match suggested tags (off by default).

## v1.11.22 (2026-11-15)

### Feature

- Multi-instance library ([#547](https://github.com/franklioxygen/MyTube/pull/547), [#549](https://github.com/franklioxygen/MyTube/pull/549), [#550](https://github.com/franklioxygen/MyTube/pull/550), [#354](https://github.com/franklioxygen/MyTube/issues/354)). A MyTube server can show and play another instance's library. The other instance issues an access key under Settings → Integrations & Advanced; this one registers it and syncs in the background. Synced videos appear read-only in the library, labelled with the instance they come from, and stream through this server. With login protection on they are shown to the admin only. Keys are shown once, stored as hashes, and can be limited, rotated and revoked, and a database restore suspends the keys it brings back. See the [multi-instance library guide](documents/en/multi-instance-library.md).

### Fix

- Refresh the video list's ETag after a database merge, import or restore, so a client no longer gets a 304 and keeps showing the library from before the operation ([#548](https://github.com/franklioxygen/MyTube/pull/548)).

### Security

- Raise the basic-ftp override to ^6.2.4 ([#551](https://github.com/franklioxygen/MyTube/pull/551)).

## v1.11.21 (2026-11-12)

### Feature

- Manage author avatars ([#544](https://github.com/franklioxygen/MyTube/pull/544), [#543](https://github.com/franklioxygen/MyTube/issues/543)). An editor on author pages and in the upload dialog sets or corrects an author's avatar with a crop preview, or fetches it from the author's YouTube, Bilibili or Twitch channel (Twitch needs app credentials). Save replaces the avatar, and restoring the default goes back to the automatic one. Custom avatars apply to video lists, details, favorites and media-server artwork.

- Edit a video's download time on the Manage page, in the browser's time zone. A warning appears when the new date makes the video eligible for auto-delete ([#545](https://github.com/franklioxygen/MyTube/pull/545)).

### Fix

- The Manage page's Videos and Collections tabs get a mobile layout instead of squeezed desktop tables ([#545](https://github.com/franklioxygen/MyTube/pull/545)).

## v1.11.20 (2026-11-09)

### Security

- Guard download connections against private addresses (GHSA-ppj6-v966-7mx3) ([#541](https://github.com/franklioxygen/MyTube/pull/541)). A hostname that passed the URL check could still resolve to a private address. On Linux, as in the Docker image, a connection guard now checks the address each download actually connects to, through DNS changes and redirects, for yt-dlp, Chrome and ffmpeg, and thumbnail requests pin checked DNS answers. yt-dlp's own configuration files and proxies keep working. Some setups stop working: running natively on macOS or Windows now needs the Docker image, frozen or static yt-dlp binaries and RTMP/RTSP transports are rejected, ffmpeg network downloads need direct access or an HTTP proxy, and Linux source builds need a C compiler. The Docker guide lists the limits.

- Keep proxy credentials out of logs and error text ([#540](https://github.com/franklioxygen/MyTube/pull/540)). Rejected proxy URLs and proxied downloads could print the proxy password to the backend log. Credentials in URLs are now redacted from every log line.

### Fix

- Mobile video action menus open as a bottom sheet with slide transitions and a dimmed backdrop, shared with the danmaku controls ([#542](https://github.com/franklioxygen/MyTube/pull/542)).

- Ordinary desktop browsers ignore remembered in-car layout overrides, so resizing the window reflows the app instead of shrinking it. Identified car head units keep them ([#542](https://github.com/franklioxygen/MyTube/pull/542)).

## v1.11.19 (2026-11-05)

### Security

- Patch the open Dependabot alerts in the backend, frontend and bundled PO-token provider (body-parser, follow-redirects, minimatch, ip-address), and update frontend Zod to 4.6.7 (GHSA-mrhx-c7xc-m3w5) ([#539](https://github.com/franklioxygen/MyTube/pull/539)).

## v1.11.18 (2026-11-04)

### Feature

- Bilibili author search with direct subscriptions ([#535](https://github.com/franklioxygen/MyTube/pull/535), [#509](https://github.com/franklioxygen/MyTube/issues/509)). Search gains a Bilibili author section under the Bilibili video results, with avatars, UIDs, profile links and subscription status; a UID or profile URL finds that author exactly. Subscribing opens the usual subscription dialog, and subscriptions are matched by UID rather than display name. Bilibili search has to be enabled.

- Bilibili danmaku ([#538](https://github.com/franklioxygen/MyTube/pull/538), [#509](https://github.com/franklioxygen/MyTube/issues/509)). An opt-in setting fetches the current part's danmaku after a Bilibili download, and admins can import a Bilibili XML file, refresh or delete a track. The player draws danmaku in step with playback, in the standard player and D Mode, with opacity and offset controls. A failed fetch never fails the download.

- Download history shows the author, the source playlist or collection, and the saved file's size, resolution, codecs, container and bitrate ([#536](https://github.com/franklioxygen/MyTube/pull/536), [#509](https://github.com/franklioxygen/MyTube/issues/509)).

### Fix

- Count views from actual playback ([#537](https://github.com/franklioxygen/MyTube/pull/537)). Opening a video whose saved position was past the view threshold posted a view even while it stayed paused. A view now needs the threshold (10 seconds, or 4 for short videos) to really be played.

- A multi-part Bilibili download cancelled between parts no longer goes on to download the next part ([#538](https://github.com/franklioxygen/MyTube/pull/538)).

## v1.11.17 (2026-11-02)

### Feature

- Split the subscriptions menu into All, Authors and Playlists, with counts and tabs kept in the URL ([#532](https://github.com/franklioxygen/MyTube/pull/532), [#509](https://github.com/franklioxygen/MyTube/issues/509)).

### Fix

- Keep Select and Sort together beside the view tabs and give the batch toolbar compact mobile and desktop layouts. Settings opens faster: it starts from cached data and builds collapsed sections only when they are first expanded ([#533](https://github.com/franklioxygen/MyTube/pull/533)).

### Chore

- Run the macOS yt-dlp compatibility tests in their own workflow, for backend changes and weekly, so frontend-only pull requests no longer wait for a macOS runner ([#534](https://github.com/franklioxygen/MyTube/pull/534)).

## v1.11.16 (2026-11-02)

### Feature

- Bulk organization ([#525](https://github.com/franklioxygen/MyTube/pull/525), [#514](https://github.com/franklioxygen/MyTube/issues/514)). Select up to 500 videos across pages on Home, All Tags or Manage, then add tags or put them in an existing or new collection in one step. Existing tags, collection memberships and order are kept.

### Chore

- Dependency updates: multer 2.5.0, undici, body-parser, ip-address, qs, zod, puppeteer and follow-redirects ([#523](https://github.com/franklioxygen/MyTube/pull/523), [#524](https://github.com/franklioxygen/MyTube/pull/524), [#526](https://github.com/franklioxygen/MyTube/pull/526), [#527](https://github.com/franklioxygen/MyTube/pull/527), [#528](https://github.com/franklioxygen/MyTube/pull/528), [#529](https://github.com/franklioxygen/MyTube/pull/529), [#530](https://github.com/franklioxygen/MyTube/pull/530), [#531](https://github.com/franklioxygen/MyTube/pull/531)).

## v1.11.15 (2026-10-22)

### Security

- Pick up the October 2026 Node.js security releases ([#520](https://github.com/franklioxygen/MyTube/pull/520)). Docker image builds always pull a fresh base image, so they get Node 22.23.4, CI tests on 22.23.x, and installing warns when Node is below 22.23.4, 24.22.1 or 26.12.1 or on an end-of-life line.

### Chore

- Dependency updates: vitest 4.1.12 (GHSA-qxg6-89mg-rqv8, GHSA-xp26-3454-mjgp; development only), vite and follow-redirects ([#516](https://github.com/franklioxygen/MyTube/pull/516), [#517](https://github.com/franklioxygen/MyTube/pull/517), [#518](https://github.com/franklioxygen/MyTube/pull/518), [#519](https://github.com/franklioxygen/MyTube/pull/519), [#521](https://github.com/franklioxygen/MyTube/pull/521)).

## v1.11.14 (2026-10-14)

### Feature

- Keep the original filename for uploaded videos ([#506](https://github.com/franklioxygen/MyTube/issues/506)). Uploads were always stored as `<epoch-ms>-<hex>.<ext>`, so outside the web UI there was no telling which file was which. Settings → Downloads → File Organization now has an Uploaded File Names switch. It is off by default, so nothing changes until it is turned on, and turning it on or off never renames files already on disk. When on, an upload is stored under its own name, e.g. `Family Trip 2024.mp4`. If that name is taken, the first eight characters of the upload's ID are appended: `Family Trip 2024 [3f9a2c1b].mp4`. This uses the same collision handling as downloads, so a case-only match counts as taken, two concurrent uploads cannot claim the same name, and an existing file is never overwritten. The thumbnail name is reserved together with the video; otherwise ffmpeg, which does not overwrite, could leave the new upload pointing at another video's thumbnail. The filename is treated as untrusted. Directory parts, control characters, invisible formatting characters such as the right-to-left override (which can make `invoice<U+202E>gpj.mp4` display as `invoicemp4.jpg`), characters that are illegal on common filesystems, and `#` and `%` are removed. `#` and `%` matter because media URLs are built without encoding, so `#` would cut the URL short and `%` would fail to decode. `%` would also make ffmpeg read the thumbnail name as an image-sequence pattern. When nothing usable is left, or the name is Windows-reserved like `CON.mp4`, the upload keeps the generated name and still succeeds. The upload ID and duplicate detection are unchanged: re-uploading the same file under another name is still skipped as a duplicate.

### Fix

- Decode non-ASCII upload filenames as UTF-8. Multer decodes the multipart `filename` parameter as latin1 by default, while browsers send raw UTF-8, so `我的视频 café.mp4` arrived as `æçè§é¢ cafÃ©.mp4`. Single-file uploads were unaffected, because their title is sent as a separate text field. Batch uploads build each title from the filename, so their default titles came out garbled. Titles already saved are not changed.

## v1.11.13 (2026-10-08)

### Fix

- Stream videos from mounted directories without Nginx buffering. They play from `/api/mount-video/`, which fell through to the frontend container's generic `/api` block, where buffering is on, so large responses were written to temporary files inside the container. They now get the same streaming settings as `/videos`: no buffering, `Range` forwarded, and 600-second timeouts.

## v1.11.12 (2026-09-28)

### Feature

- Add an opt-in mid-file timeline check to the media integrity audit. It scans packet timestamps only for streams with a frame-count shortfall, shares concurrent scans for the same unchanged file, and caches completed results. Long held frames are reported as uncertain for manual review; streams without enough packet timing are marked inconclusive instead of triggering a re-download recommendation.

- Run the media integrity audit from Settings. `GET /api/media-integrity-audit` had no caller in the app, so finding a damaged video already in the library still meant calling the API by hand or playing the video until it broke. Settings → Library & Storage now has a Media Integrity Check section (admin only) that runs the audit on request and lists each finding with what was found, the recommended action and a link to the video. Where a re-download is recommended and the row has a source URL, Download Again queues the same forced download as the Manage page's re-download button; a row with no source URL says so instead of offering a button that cannot work, and, as on the Manage page, the button is not offered while that source is already downloading or queued, since a forced download always enqueues a new task and a second click would queue a duplicate writing the same replacement. Audit items now carry the row's `mediaType`, and the shared re-download hook sends `audioOnly` for an audio item: without it `POST /download` treats the request as video, so Download Again on a damaged audio item created a new video and left the audio item as it was. The same hook serves the Manage page's re-download button, which had the same gap and is fixed with it. Probing every file of a large library can take minutes, so the request waits as long as the `/api` proxy does (300 seconds), and a browser timeout or a proxy 504 is reported as a timeout rather than a failure: the server keeps scanning after the connection drops and caches each probed file for up to ten minutes, so running the check again soon after continues where it stopped. The result is held in the query cache so it survives switching settings tabs, and a failed scan is never retried automatically, since a retry would repeat minutes of work. The summary line is built in the browser from the audit's counts, because the response's `humanSummary` is English prose; it counts only the videos the audit actually opens. Each finding's detail text is still the server's English.

### Fix

- Show yt-dlp's skipped-fragment warnings in download history, including subscriptions and continuous downloads. The saved file remains playable, while the history row shows an incomplete warning and offers Download Again for the same media type. The note belongs to the individual download attempt, so concurrent replacements cannot exchange warnings. This change records the fragment count without scanning the whole media file after download.

## v1.11.10 (2026-09-22)

### Feature

- Add a library-wide media integrity audit at `GET /api/media-integrity-audit` (admin). The completeness check added alongside it protects new downloads only, so a file that was already damaged when it entered the library was never re-examined and the only way to find it was to play it until it broke - the three truncated videos that prompted this work were located by an ad-hoc ffprobe loop, not by anything the product could do. The audit re-runs the same verdict over what is on disk, following the shape of the existing media-collision audit, and reports per row whether the file is missing, whether its audio and video tracks disagree about length, whether the stored duration no longer matches the file, or whether ffprobe cannot read it at all. It reuses the download-time probe and evaluator rather than reimplementing either, and the tolerance is now shared between them, so the audit and the check cannot drift apart about what "truncated" means; with no live source lookup it runs the track comparison only. It is read-only by design and recommends rather than repairs, because re-downloading is expensive, can fail, and for a source that has gone offline would replace a partially watchable file with nothing. `cloud:`, `mount:` and `http(s)` rows are skipped rather than counted as missing, legacy filename-only rows use the existing file lookup, and unresolved local paths are reported as missing. Successful probe results are cached by mtime and size; unsuccessful probes are retried on the next audit.

- Surface download artifacts abandoned in the library. `POST /api/cleanup-temp-files` removes `.part`/`.ytdl` files and temp directories carrying the ownership marker, but two kinds escape it entirely: temp directories created before that marker existed, which are unrecognisable to the ownership check and can never be cleaned however often the endpoint runs, and the `*.fNNN.*` / `*.temp.*` split-stream files the non-Bilibili downloaders write straight into the library and leave behind when a merge fails. Nothing surfaced either, so the floor only ever rose - one production library held 565 MB across ten of them, including a 136 MB directory that had to be deleted by hand. A sweep now identifies these artifacts along with abandoned marked temp directories and reports what it finds shortly after boot. It removes nothing: these artifacts run to hundreds of megabytes and clearing them unprompted is not a restart's decision, and the cleanup dialog currently discloses only `.part` and `.ytdl` removal. Every candidate must clear three independent conditions - a known artifact name shape, older than seven days, and referenced by no library row - so one check misfiring cannot select a file still in use, and a user folder named `temp_holidays` does not match the directory pattern.

- Add "Show Bilibili Search Results" beside the existing YouTube toggle in Interface & Display. The search page gains a second online section, built from the same card as the YouTube one - which is now one `ExternalSearchSection` component rather than a copy per platform - with the Bilibili badge and brand color it already used for a mixed result. It is off by default: an enabled source costs an outbound request on every search, and unlike YouTube, Bilibili is not a platform every library draws from. Results come from Bilibili's own web search API rather than yt-dlp's `bilisearch:` key, which resolves ids only unless every hit is extracted one at a time, so a flat search returns no title, thumbnail, duration or view count to build a card from. That endpoint is WBI-gated like the space enumeration, and reuses the same signing, cookies and proxy resolution - including the refusal to fall back to a direct connection when a configured proxy is unusable. Three details of its responses are handled rather than passed through: titles carry `<em class="keyword">` around the matched terms and are entity-escaped, which would render as markup; durations are colon-separated with an uncapped leading part, so a 40-hour course reads `2398:14` and is folded into seconds for the shared formatter; and thumbnails are protocol-relative and served from a CDN that answers 403 to a hotlinked request, so the result images send no `Referer`. Paging counts in returned results rather than upstream position, because a page mixes in paid courses and live rooms that have no `bvid` to download - about six per fifty - and mapping the two indexes onto each other stops "more" working after the first page. `GET /api/search` takes an optional `source` for this; omitting it still means YouTube, so the Chrome extension and any existing caller are unaffected. The two sources are fetched concurrently and fail independently: one being down leaves the other's results on screen.

### Fix

- Take a source duration for MissAV from its HLS playlist. It was the one download path passing no source duration, so only the audio/video track comparison applied to it and a download shortened equally across both tracks went unnoticed - which, since yt-dlp defaults to `--skip-unavailable-fragments` for native HLS, is the failure mode most likely to occur there. It reads only the playlist bodies the Puppeteer step already received, and issues no request of its own: the m3u8 host sits behind Cloudflare bot management that fingerprints the TLS handshake - the same reason the download itself needs `--impersonate` - so a plain Node request for the same URL is answered with 403, which made a direct fetch unreachable on precisely the host it mattered for. Reading only what the browser already has needs no origin policy, no redirect handling and no timeout, because a hostile playlist has nothing to point it at. The playlist is a better source than the page: it describes the exact stream being fetched, so it cannot disagree with the rendition yt-dlp downloads, whereas a page-scraped number describes the title. A master playlist is corroborated rather than guessed at: yt-dlp, not this code, selects the rendition that gets downloaded, so up to two are read and compared. Two that disagree by more than the completeness check itself tolerates make the master unusable, and otherwise the shorter of the two is taken, since understating the source is the direction that cannot produce a false rejection. When only one rendition can be read - the usual case on a CDN that answers anything the browser did not fetch with a 403 - it is used as it stands, because reporting no duration at all would disable the check on exactly those hosts, and the tolerance of max(10s, 5%) is far wider than renditions of one VOD realistically differ by. A rendition the browser did not fetch is simply skipped, at no cost, since this is a lookup rather than a request. A master offering separate audio or subtitle renditions is refused outright, because each variant then covers only part of the muxed result. `EXT-X-ENDLIST` is required because a live or growing playlist cannot establish the final duration. Malformed playlists and failed requests also yield no duration, preserving the track comparison as the fallback. The playlist request honors the download's proxy setting, including an explicit direct connection.

- Reject a MissAV run that exited cleanly but produced no file. The completeness check is deliberately fail-open, reporting a file it cannot read as unknown rather than broken so a host without ffprobe keeps working, which means it cannot answer "nothing was produced at all". Bilibili and the yt-dlp path gate on that separately; MissAV did not. Its only existence test was for file size, and when that failed it left the size undefined and saved the row anyway, so a run that wrote nothing produced a library row pointing at a file that never existed. Pre-existing, and not something the completeness check covered, though its presence could be mistaken for covering it.

- Reject a download whose media streams were cut short instead of storing half a video. A transfer that dies partway still leaves yt-dlp with two files to merge, so the merge succeeds, the container is valid, ffprobe reads it and MyTube saved it as a normal library item - one that plays cleanly until it reaches the truncation point and then dies there, which Chromium reports as `PIPELINE_ERROR_DECODE` on the first garbage packet. Nothing downstream could catch it, because the duration written to the database is measured from that same truncated file: an 1111-second Bilibili video whose video track stopped at 685s and whose audio track stopped at 400s was recorded, correctly as far as the file was concerned, as 685 seconds long. yt-dlp's own metadata knew the real duration all along and was discarded. Every downloaded file is now probed before it is published and rejected on either of two signals: it is materially shorter than the duration the source reported, or its audio and video tracks disagree about how long it is. The second matters on its own - a merge of one complete and one truncated stream keeps the container duration honest, which is how a 44-minute video carrying six minutes of audio passed as intact. Both tolerate a 5% drift with a 10-second floor, so ordinary muxing slack, a rounded source duration and short clips are unaffected, and both skip themselves when the input is unknown: a source that reports no duration (a live stream), a container that stores no per-stream durations (Matroska and WebM routinely do not), an audio-only download with no video track to compare against, a config that removes content deliberately (`--download-sections`, SponsorBlock removal, chapter removal), and a host where ffprobe is missing or fails all leave downloads behaving exactly as before. The check may only reject a file it has positively measured as truncated. A rejected download is discarded before it reaches the library - and, on a re-download, before it can replace the file it was meant to improve - and recorded as a failed download with the measured reason, so it can be retried rather than sitting in the library looking fine. Rejection cleanup targets the paths this attempt actually allocated, never a filename recomputed from title and author: under a collision suffix or a filename template that reconstruction can name another library item's file. Each download branch stops treating its output as disposable the moment its database row starts referencing it, so a later organization, export or identity failure - or a stale cancel callback - can no longer delete published media and leave a row pointing at nothing. Every download path gained it — Bilibili, the yt-dlp path that serves YouTube and the rest, and MissAV — since all three had the same gap. MissAV scrapes no duration from its source, so only the track comparison applies there; it is passed an explicit null rather than a guessed value, and that is the check which catches a one-sided truncation anyway. The Bilibili log filter also stops swallowing ffmpeg's "Invalid data found when processing input", which is precisely the line that reports a stream ending mid-sample: it was listed as an expected warning to skip while a comment sixteen lines below it recorded that it is a real error, so the one message that would have explained this never reached the log.

### Refactor

- Delete the unreachable `SearchResults` page. It was the original `/search` view, rendered by `AnimatedRoutes`; when `SearchPage` took over that route the `AnimatedRoutes` wrapper itself fell out of use, and the commit that later deleted the wrapper removed the last `<SearchResults />` reference along with it, leaving the page and a 417-line test behind with nothing rendering either. A test was in fact added to it afterwards, which is the clearest sign the file read as live code. Nothing is lost by removing it, because `SearchPage` had already superseded it on every axis: it reads its query from `?q=` rather than from context search state, sorts the local results through `SortControl`, and runs its strings through `t()` where `SearchResults` still carried hardcoded English. What makes it worth deleting rather than leaving in place is that a second copy of the result grid does not stay harmless - the Bilibili search work refactored `SearchPage`'s online sections into `ExternalSearchSection` and added a source beside YouTube, and none of that reached this file, so the dead copy kept drifting further from the live page with every change to search while still reading like an alternative implementation of it. The behavior unique to it - resetting the search on an empty term, clearing search mode, and the full-page "Searching for..." splash - belonged to the context-driven search-mode scheme that `/search` no longer uses.

## v1.11.9 (2026-09-13)

### Fix

- Retry a subscription video that the initial backfill failed to download. A playlist subscription seeds its cursor to the collection head at creation time, before the task that downloads the history has run, so a scheduled check does not fetch the same videos in parallel. If that task then failed on the head - one transient yt-dlp timeout is enough - the cursor was already past a video nothing had downloaded, every later check saw `head == lastVideoLink` and concluded there was nothing new, and the gap was permanent: the collection stayed one episode short, with no error left anywhere to explain it and no amount of waiting to fix it. A failed video on a subscription-linked task now clears that subscription's cursor, but only while the cursor still points at that video, so a check that has meanwhile moved on to a genuinely newer upload is not rewound underneath itself. Nothing else about failure handling changes: the scheduled check already retried an ordinary download failure by leaving the cursor where it was, and this extends the same treatment to the backfill. A check that finds its head already in the library now links it into the subscription's collection - at the front when the backfill ran newest-first, so a recovered head does not land behind every older video - and advances the cursor instead of downloading a second copy - and carries on to the independent Shorts check rather than returning, since advancing the cursor also refreshes the check time and returning would have hidden a new Short for a full interval. The lookup accepts a Bilibili part-one URL under either of its forms, since an all-parts download stores it as `?p=1` while the probe returns the bare URL, and is scoped to the media type the subscription's effective configuration would save under, the way the backfill's own duplicate check already is - which is what makes the rewind safe, since the retried video is fetched when it is missing and quietly settled when some other path has since supplied it.

- Send the stored cookies on every Bilibili API request, not only the ones the subscription probe makes. v1.11.8 attached them where a stalled subscription had made the need visible, but the same hand-rolled `Referer` + truncated user agent remained at seven other call sites, and api.bilibili.com answers 412 to a cookieless `x/web-interface/view`. Two of those were failing on every Bilibili download in the field: the author avatar lookup, so the avatar silently never resolved, and the part-title lookup, so a multi-part video fell back to yt-dlp's whole-video title instead of the part name. The rest - the space-listing fallback, the WBI key fetch, the continuous-download space enumeration, and the channel-URL backfill - share the defect and are fixed with it rather than left to surface one report at a time. The subtitle reader had a second cookie implementation of its own that sent every cookie in the file to Bilibili, YouTube's included, and dropped any exported with the `#HttpOnly_` prefix - `SESSDATA` among them, which is the one it warns about needing. It now uses the shared builder, called separately for the view and player endpoints, since the builder scopes cookies to the exact URL and one header set shared between the two would send view-scoped cookies to the player path and drop the ones scoped to it - and the player response is what carries the subtitle URLs. That reader is deleted. The builder moved to its own module so a request only needs the cookie jar, not the settings and database its previous home pulled in.

- Stop the settings page mixing input and text widths. Each section had picked its own numbers, so controls landed on 240, 300, 400 and 420 across the page - two components had even grown private `SELECT_MAX_WIDTH` constants, both set to 400, neither aware of the other - while descriptions were either uncapped, running the full 1152px container beside the 400px input they described, or capped at 520, 640, 760, 920 or 960 depending on who wrote them. A new `settingsLayout.ts` holds the two widths the page actually needs: `SETTINGS_CONTROL_MAX_WIDTH` for inputs and selects, and `SETTINGS_SECTION_MAX_WIDTH` for the readable column, which `SettingsPage` applies once around the tab content and each mobile section so no section restates it and a new one needs no width of its own. Both numbers were already in use in the codebase; neither is new. The stragglers this exposed are aligned with it: the auto-retry pair spanned wider than the single select beneath it, the concurrency slider began 16px inside the column edge because its wrapper's padding ate into the width rather than adding to it, the Telegram, Twitch, cloud-drive and live-translation credential fields had no cap at all, and the three author-organization radio options each wrapped at their own natural width so their rows ended on different edges. The yt-dlp configuration textarea keeps the full column deliberately - it is a code editor. Measured afterwards on every tab, controls share one left and right edge and prose shares one measure, and nothing overflows at 375px.

### Refactor

- Regroup the settings page by what each setting actually does. The six tabs had drifted badly out of balance - Download & Storage and Security & Access carried roughly 2500 lines of components each against Content Management's 500 - and, more importantly, out of theme. File naming and layout lived in two places: the filename template and media-server export under Download & Storage, while the author folder mode, subtitle and thumbnail placement and the legacy rename that consume them sat under Data Management. Third-party credentials were scattered over five tabs with no integrations home. Names had stopped matching contents: Data Management was a single `DatabaseSettings` component of which three of six sections were file layout rather than database, Security & Access held the RSS feed output, and Basic Settings held an AI feature with its own API key - which is also why it had grown so heavy, since `interfaceDisplay` and `videoPlayback` had once been top-level tabs and were folded into it, their category keys still sitting in the locale files. The tabs are now Interface & Display, Video Playback, Downloads & Files, Library & Storage, Security & Access, and Integrations & Advanced, rendered from one array so the desktop tab strip and the mobile accordion cannot drift apart. Statistics moves beside the other privacy controls, since it toggles visitor tracking, raw search capture and retention. The file-layout controls split out of `DatabaseSettings` into a new `FileOrganizationSettings`, placed beside the filename template that produces the names they rearrange. Deep links are fixed with it: `?tab=` carried the tab's raw array position, so every past regrouping silently repointed existing links, and both in-app links were already wrong - the statistics link pointed at `?tab=7`, an index that no longer existed and fell back to the first tab so its anchor never resolved, and download history's "Change Settings" pointed at Data Management for a setting that lives in Download. The page's own test had hidden the second by stubbing that anchor inside the `DatabaseSettings` mock, so it manufactured the element it asserted on and passed while the real link was broken. `?tab=` now carries a stable key; old numeric links still resolve.

- Remove the duplicate legacy filename rename. "Format Legacy Filenames" and "Rename existing files to match the current naming pattern" did the same job, which regrouping the tabs made plain by putting them side by side. They were not merely similar: with the naming mode set to legacy the newer action takes a branch that calls the very same `formatVideoFilename()` the older one used, and is documented as producing byte-identical output. The newer action is a strict superset - it also handles template mode, which the old one ignored entirely, runs as a cancellable background job with progress instead of a synchronous request that blocks until every file is renamed, refuses to start while downloads are active or queued rather than renaming files out from under them, and moves thumbnails and subtitles per the current settings. The removed action also carried a defect the newer one already guards against: the renderer strips a previously-applied suffix before reformatting, because without that a second run concatenates - `X-Yajun-2026` cleans to `XYajun2026` and reformats to `XYajun2026-Yajun-2026.mp4` - and the old path passed the stored title straight in with no such guard, so running it twice corrupted filenames. Gone with it are the button and its confirmation modal, the mutation behind it, the `POST /settings/format-filenames` route and controller, `storageService/legacyFilenames.ts` whose only export it was, seven now-unused keys from all ten locales, and the endpoint from both API documents. No capability is lost: set the naming mode to legacy and use the template rename, which is never disabled in that mode.

### Chore

- Regenerate `KEY_LIST.md` and stop it drifting. The file calls itself derived from `en.ts`, but nothing derived it, and it had drifted three separate ways at once: it stated 1091 keys, its tables listed 1225, its own per-section counts summed to 1034, and the real number was 1371, with seven whole sections added to `en.ts` over time and never added here. A hand-maintained derived artifact that nothing checks is worse than none, because it is trusted - so rather than correcting the stated total and leaving 146 keys unlisted, `keyListDocument.ts` now builds the document from `Object.keys(en)` for the authoritative order plus the comment headings in the `en.ts` source for grouping, taking keys from the module rather than the text so nested object keys and lookalike lines inside template strings cannot inflate the list. A case in the existing `localeParity.test.ts` asserts the committed file equals that output and rewrites it instead when `UPDATE_KEY_LIST` is set, reusing the suite that already guards locale parity rather than adding a script, dependency or npm entry.

## v1.11.8 (2026-09-08)

### Fix

- Fix stalled Bilibili collection subscriptions by sending stored cookies with direct API requests, scanning every archive page, and selecting the newest publication day and time. Cookie headers preserve matching names across domains and paths, list longer paths first, and honor expiry and secure transport. Date-only entries cannot displace a newer known timestamp on the same day. Legacy collections acquire source metadata only when exclusively referenced by the polling subscription, using a fresh collection snapshot to preserve concurrent edits and video memberships. Download episode order is unchanged.

- Stop taps on the player's controls from selecting the time text next to them. MUI's buttons and sliders already suppress selection, but the elapsed and duration labels beside the progress bar did not, so on a touch screen a tap that landed just off a control - or the second tap of a quick double-tap - started a text selection on the nearest selectable thing, which is that text. Selection is now suppressed across the whole control cluster, which also covers the speed label and the compatibility player's transport strip, and on audio mode's artwork, where the surface is itself the play/pause target and holds a note glyph as real text. Prose that users may want to copy - the description, comments, titles - is untouched.

- Protect shared media and companion files during deletion, redownload, and thumbnail replacement. Ownership reads now fail safely with the affected record ID and metadata field; unrelated malformed tags no longer block deleting another video.
- Handle interrupted database exports without writing a second response, and distinguish SQLite integrity failures from invalid file formats.
- Read file ownership once per temporary-file cleanup. New Bilibili temporary directories carry an ownership marker so abandoned jobs can be removed without treating user folders as disposable. Active jobs and referenced files remain protected.
- Reuse sidecar path plans across deletions while reconciling current owners, including when export is disabled and historical sidecars remain.

### Data safety notes

- A stale stored path is never repaired by guessing a matching filename during deletion. A file left at another location may be rediscovered on a later scan. Case and Unicode aliases are conservatively treated as shared, which can retain files on case-sensitive disks.
- Legacy temporary directories without an ownership marker retain completed/unfinished media; only unreferenced `.part` and `.ytdl` files are eligible for automatic cleanup. Confirm their contents before removing them manually.
- Database import performs a full, synchronous integrity check, which can take longer on large backups. Export requires temporary space for a SQLite snapshot per concurrent download. Normal completion and disconnects remove snapshots; a process crash can leave `export-*.db.tmp` files, which can be removed while MyTube is stopped after confirming no export is active.

## v1.11.6 (2026-09-04)

### Fix

- Stop reporting a Cloudflare block on pages Cloudflare never blocked. The challenge check matched a bare `challenge-platform`, but Cloudflare injects `/cdn-cgi/challenge-platform/scripts/jsd/main.js` into every page it fronts, challenge or not, so any ordinary MissAV page matched. That check runs only after no m3u8 was captured, which turned every "the player never started" failure into "Cloudflare is blocking you" and sent diagnosis in the wrong direction - reported from the field, where a page that loaded fine and yielded its title still failed with the Cloudflare message. The pattern now matches only markers belonging to the interstitial itself: the challenge script's config object, the orchestration endpoint as opposed to the bot-management beacon, the interstitial's own markup and copy, and a Turnstile widget. `security verification` is tightened to the interstitial's full `Performing security verification`, since the short form also matched ordinary page text. The error raised when no stream is found no longer names a cause at all, in either direction: it cannot know Cloudflare was involved, and it cannot know the page was served normally either, since an origin error page or a WAF denial carrying none of these markers reaches the same branch. `navigateMissAvPage` now returns the main response's HTTP status, so the message reports that one observed fact and leaves the rest to the HTML it was already dumping. The status is withheld when it no longer describes the page in hand: a Cloudflare interstitial answers 403 and then navigates again on its own once it clears, so quoting the captured status there would blame a block that had already been got past. That case reports the cleared challenge instead, which is the more useful fact anyway.

## v1.11.5 (2026-09-04)

### Added

- A "Bypass proxy for hosts" setting under yt-dlp Configuration, for deployments that reach the internet through an outbound proxy. MyTube spawns yt-dlp with the backend container's own environment, so an `HTTP_PROXY` set there applies to every request yt-dlp makes with nothing in the UI to say so; the listed hosts are folded into the child's `NO_PROXY` instead, which is the only lever that discriminates per request host. Entries are normalized the way both of yt-dlp's HTTP backends actually match them - by domain suffix, so `surrit.com` already covers `cdn.surrit.com` - and a leading `*.` is stripped rather than left to silently never match, since neither backend treats it as a wildcard. The lowercase spelling is treated as authoritative and the result written to both, because CPython's `getproxies_environment()` reads the environment twice and its second pass matches lowercase names only: a non-empty `no_proxy` overrides `NO_PROXY`, and an empty one removes the bypass list outright - which is how a deployment clears a `NO_PROXY` inherited from a base image, and merging the union of the two would have resurrected exactly those entries. The setting carries the same "container" trust gate as the raw yt-dlp configuration it sits beside, since its value decides which traffic leaves the container unproxied, and it has no effect when `--proxy` is set in that configuration - yt-dlp then ignores `NO_PROXY` entirely. It governs yt-dlp's own egress: MyTube's side requests go out through axios, which reads `NO_PROXY` from the backend process rather than from the snapshot handed to the child, so a host that must be off the proxy for everything belongs in the container's own `NO_PROXY`, which every stack honours. `documents/{en,zh}/docker-guide.md` gain a section on outbound proxies covering all of this, including the `NO_PROXY` entries that look right and do nothing.

### Fix

- Stop a failed MissAV metadata lookup leaking a Chromium process, and stop it reporting a Cloudflare challenge as a successful lookup. `getVideoInfo` launched the browser and closed it on the happy path only, so anything thrown out of navigation - which is exactly what a Cloudflare challenge does - orphaned one Chromium per attempt, and a run of failures is precisely when they pile up; the close now happens in a `finally`, as the download path already did. The challenge itself was also invisible on that path: a challenge page parses fine, it simply carries no `og:` tags, so it was indistinguishable from a video page with no metadata and the placeholder title was returned as though the lookup had worked. The page HTML is already in hand there, so it is now checked against the same challenge markers the download path uses - which, unlike the exact-title probe during navigation, catches a challenge whatever it is titled. The lookup still returns placeholder metadata rather than throwing, since callers depend on that, but the reason is now in the log.
- Stop the MissAV discovery browser announcing a macOS User-Agent it cannot back up, without announcing a headless one instead. A hardcoded `Macintosh; Intel Mac OS X 10_15_7 ... Chrome/136` string was forced onto Chromium at launch, but Chromium does not rewrite everything to match: the `Sec-CH-UA-Platform` client hint, `navigator.platform` and the WebGL renderer all keep reporting the real platform, which in the Docker image is Linux, so the override put a self-contradiction in every request. Simply dropping it is not the answer either, because headless Chrome's own string says `HeadlessChrome/<version>` - a louder automation signal than the mismatch was, and the default in a container. The User-Agent is now derived from the running browser with only that marker rewritten, so the platform and version stay honest, agree with the client hints sent beside them, and nothing announces the headless session.
- Stop the MissAV Cloudflare error recommending something that cannot work. It told the operator to retry with `PUPPETEER_HEADLESS=false`, which needs a display the container does not have. It now says what is actually happening - the egress IP is being challenged, not this particular video - and points at the two things that help: Auto Retry, since a later attempt often lands on a different exit and succeeds, or a cleaner egress.
- Stop `MYTUBE_DATA_DIR` relocating the backend's data directory. v1.11.4 taught the backend to read that variable as the directory holding `mytube.db`, but the name already belongs to the *host* side of the `<host>:/app/data` bind mount in `stacks/docker-compose.single-container.yml` and the Docker guide, and `entrypoint.sh` has read it as a container path since v1.9. Where the variable reaches the container's environment - an `env_file`, or a NAS or Portainer stack that passes its variables through - the backend resolves a host path such as `../data` or `/volume1/docker/mytube/data` inside the container, finds no database there, and opens a brand new one; nothing fails, because the entrypoint has already created the directory. A fresh database carries default settings, `loginEnabled` defaults to false, and `isLoginRequired()` then reports that no login is needed - the single condition every route guard checks first - so an upgrade could bring a password-protected instance back up open to anyone, with an empty library. The backend override is now `MYTUBE_BACKEND_DATA_DIR` and `MYTUBE_DATA_DIR` is ignored again, so the data directory resolves to `<backend cwd>/data` exactly as it did in v1.11.3. `entrypoint.sh` reads the same variable, so the directory it prepares and chowns is the one the backend opens; it no longer reads `MYTUBE_UPLOADS_DIR` either, which is the host side of the uploads mount in exactly the same way and, when it leaks in, aims the startup permission pass at a directory nothing serves from while leaving the real `/app/uploads` alone. Because the rename is itself a breaking change for anyone who had already set `MYTUBE_DATA_DIR` as a container path - and its failure mode would be the same silent one - the migration runner now refuses to start when the data directory it resolved holds no database while a populated `mytube.db` sits at a directory the deployment plausibly meant instead, naming that file and the variable to fix. Silence is the whole danger here: an empty database migrates cleanly and the server reports a healthy start, so nothing but login protection quietly being off says anything is wrong. A first install, where no other database exists, is unaffected.

- Stop MissAV downloads crawling behind an outbound HTTP proxy (issue #446). MissAV streams are Cloudflare-protected, so they are fetched with yt-dlp's browser impersonation, which forces yt-dlp's native HLS downloader; that downloader honours `--concurrent-fragments`, which defaults to 1, so a stream's several hundred fragments were fetched strictly one after another and the per-request round trip - not bandwidth - decided throughput. A proxy adds a round trip to every one of them, which is why the same download that ran at full speed direct fell to a fluctuating crawl through mihomo. The MissAV flag set is assembled from the network-config allow-list, which carries no `-N`, so a user's own `--concurrent-fragments` never reached this path either and could not be used as a workaround; it is honoured now, and four fragments are fetched in parallel by default. A non-numeric value is ignored rather than forwarded, since yt-dlp rejects the whole invocation on one and that would break downloads that work today.
- Make "Proxy only apply to Youtube" apply to proxies it does not own. The setting deleted the `--proxy` flag for non-YouTube URLs, which does nothing about `HTTP_PROXY`/`HTTPS_PROXY` in the environment: yt-dlp reads those itself, so a deployment that sets them went on proxying every non-YouTube download while the UI said otherwise. Non-YouTube URLs now get yt-dlp's explicit direct-connection value (an empty `--proxy`), which overrides the environment, and the rule runs even when no yt-dlp configuration text is set at all - that is precisely the deployment where the proxy comes from the environment rather than from the config. The empty value is meaningful rather than absent, so the two places that split network options out of the user config forward it instead of dropping it as falsy. It also has to reach axios, which reads `HTTP_PROXY` from the environment on its own: `getAxiosProxyConfig` now maps it to `{ proxy: false }`, and every side request that accompanies a download - Bilibili API metadata, subtitles and avatars, the author-channel lookup, the short-URL redirect chain, the XiaoHongShu profile scrape, and thumbnail fetches on the MissAV and generic yt-dlp paths - passes it through rather than treating it as absent. The last two of those reached the network with no proxy configuration at all, so they now honour a configured proxy as well, and skip rather than send the request unproxied when that proxy turns out to be unusable, so a request can no longer stay on the proxy the download it belongs to has just left. A proxy that is genuinely unset still means "nothing configured", not "go direct". The MissAV page load that discovers the m3u8 URL gets the same treatment: Chromium reads `http_proxy` from the environment too, so it is launched with `--no-proxy-server` when the direct value is set - otherwise a proxy that is slow or cannot reach MissAV failed the download at the browser step, before the direct yt-dlp invocation was ever reached. **Behaviour change:** if you enabled this toggle but relied on a container-level proxy to reach non-YouTube sites, clear it.

## v1.11.4 (2026-09-03)

### Added

- Gesture Login: an admin-only 3x3 pattern that unlocks the login page without typing a password. The pattern is canonicalized by a module that exists in identical form on both sides — the frontend keeps a stroke canonical as it is drawn, the backend re-canonicalizes every request and is authoritative — with Android's midpoint rule derived from the grid geometry rather than a hand-written table. The credential is a scrypt hash in a singleton table, peppered from `GESTURE_LOGIN_PEPPER` or, when that is unset, from a file created beside the database with exclusive-create semantics and mode 0600, so two concurrent first-time enrolments cannot each mint one; neither `JWT_SECRET` nor `CSRF_SECRET` is reused, since both fall back to a per-process value that would invalidate an enrolled gesture on every restart, and a truncated pepper file is reported unavailable rather than regenerated over a working credential. The public status endpoint resolves the pepper read-only, so polling it can never mint a secret. Password login stays available as the only way out of a gesture lock: it cannot be disabled while a gesture exists, the check fails closed when the database cannot be read, and it is re-read after hashing because scrypt yields to the event loop. Enrolment is a compare-and-swap rather than an upsert, so a concurrent change — including a lock taken while the new gesture was being hashed — is reported instead of being clobbered. Failures are shared across devices: one or two expire 12 hours after the latest, three lock gesture access until an admin signs in with their password.
- Add a Clean Up button to the Collections tab of Manage Content, for deleting collections that hold no videos. A library gathers empty collections over time - a scan that grouped a folder later emptied by hand, a playlist whose videos were deleted - and clearing them one row at a time was the only way to be rid of them. The button says how many are going and waits for confirmation before anything is deleted, and is disabled while there is nothing to clean. Each collection goes through the same path as a single delete, so a leftover collection folder on disk is tidied up the same way. New endpoint `DELETE /api/collections/empty`, documented in `documents/{en,zh}/api-endpoints.md`: it decides emptiness itself rather than taking a list from the caller, so a collection filled by a concurrent request is judged on what the database holds, and it is registered ahead of `DELETE /api/collections/:id` so `empty` is never read as a collection id. Write access is gated exactly as the existing collection delete is, and a failed read of the collection list is raised rather than answered with an empty one, so a cleanup that could not run is never reported as one that found nothing to do. Deleting a video already cascades its collection membership away in the database, but the cached collection list was not refreshed with it, so a collection emptied that way went on listing an id that was gone and did not read as empty here; it is now invalidated alongside the video, single and bulk deletes alike. Deleting rows can leave the table on a page past the end of the list - an empty table with the pager gone - so the tab now pulls the page back into range, which covers deleting a single collection from the last page as well. The tab's video-count column now shows the number alone instead of appending an untranslated "videos".

### Fix
- Stop a caller-supplied URL being read as yt-dlp's own command-line options. Every yt-dlp invocation appended the URL as the last element of the argument list with no `--` separator before it, so a value beginning with `-` was consumed by yt-dlp's option parser as a flag rather than as a download target - the child process runs with `shell: false`, so this was never shell injection; the parsing that mattered is yt-dlp's own. A single injected token replaces the URL entirely, so nothing downloads and `--exec` on its own never fires, but a yt-dlp configuration file supplies the positional URL as well as options, so a `--config-location` pointing at a file an authenticated user had already placed on disk would have restored a real download target alongside it. The end-of-options marker is now emitted immediately before the input at all five places the argument list is built - the four in `utils/ytdlp/execute.ts` and the MissAV m3u8 download - which are the only callers that hand a caller-supplied value to the binary, so nothing reaches the parser as an option again whatever validated it upstream. URL validation - an http/https scheme and the private-host blocklist - also runs now on the two endpoints that were still forwarding a raw value, `POST /downloads/channel-playlists` and `GET /check-playlist`; `POST /download` already validated. Reported by Abdurazzoqov Javohir (GHSA-hq26-56gg-qx49).
- Let the left and right arrow keys page through a collection the way they already do on Home. Home's pagination hook owned that keyboard handling, and a collection keeps its page in local state rather than in the URL, so it never got any: the only way through a long collection was the pager at the bottom. The handling is lifted into a shared hook both now use - same guards, so a keypress while typing in a field, or on a collection short enough to fit one page, still does nothing. An open dialog or menu keeps the arrow keys as well, since paging the grid behind one means closing it reveals a page nobody asked for.

- Stop mount-path validation rejecting names that merely contain `..`. The guard was a `path.includes("..")`, so any legitimate file or folder with two consecutive dots read as traversal: scanning a mount directory that held one failed the whole request with a 500, and files like `Cat's in the Bag... .mkv` were skipped by the scan and refused at playback. Real traversal is a path *component* equal to `..`, which the segment-based check the codebase already had covers, and `normalizeSafeAbsolutePath` runs right after each of these guards anyway; the five mount call sites now use a segment check.
- Stop the mount scan importing what a media server keeps beside the film. QNAP writes generated preview clips into `.@__thumb` with the same extensions as the originals — on one 2764-video library 618 of the imported records, 22%, were preview clips, 154 of them carrying a bogus TMDB match — so dot-entries and the conventional NAS system folders (`@Recycle`, `@eaDir`, `#recycle`) are skipped. Trailers, samples and featurettes are filtered out of the scan's file list rather than merely discounted later, which also keeps them out of the on-disk set, so extras a previous scan imported are cleaned up by the next one. The filename markers are deliberately narrow — the media-server convention's hyphen (`Film-trailer.mkv`), the whole-name form, and `.sample.` — because accepting any separator made an ordinary final title word mark the film itself as bonus material (`The.Interview.mkv`), which dropped it from the scan and deleted the record it already had. Mount records the scan does not find on disk are now purged even when their directory has been removed from the setting, where before they were orphaned in the database forever; only the row goes, since `deleteVideo()` treats `mount:` paths as unmanaged.
- Stop a media library turning into hundreds of one-video collections. Every film has its own folder, so a 183-film library produced 183 collections and buried the ones that meant something. Videos per folder are counted before processing, so the decision no longer depends on scan order, extras are discounted from that count (a film with three featurettes is not a set), and a lone film now gets no collection at all rather than being joined to an existing one of the same name — 161 such collections were being quietly re-entered by later scans. Genuine sets still group. A collection created for a season folder is titled after the work TMDB recognized instead of the raw release name, keeping the folder as `name` so lookups still match, and only when that folder is the collection folder, since with a library root as the scan root the first segment is the library name. Episodes keep their designator (`医院五日 - S01E01`) instead of eight files sharing one show title, read off the filename directly so plain `S01E01.mkv` names work as well as `Season 1 Episode 2` ones. Membership is also reconciled after the pass for files the scan skipped as unchanged and for files it refreshed, either of which previously left a folder's first arrival out of the collection its second created.
- Stop a mount scan stalling the server. Linking each scanned video to its collection went through the legacy relocation path, which reloads every collection joined against every membership row, once per video, synchronously — partway through a 2764-video library that is millions of hydrated rows per file, and the whole server stops answering for the length of the scan. Mount media belongs to the media server and must never be relocated, so mount scans skip that branch entirely; local scans are unchanged.
- Recognize far more films when scraping a media-server library. The filename parser left release tags in the title, so the query was never usable (`All Quiet on the Western Front NF 1600MB DD5`): a codec glued to its channel count has no word boundary to match on, and nothing removed streaming-service tags, bit depth, frame rate, channel counts, file sizes, hyphenated `Blu-ray`, AVC, REMUX, EXTENDED, Criterion Collection, MiniSD, audio-track counts or the language and hardcoded-subtitle markers beside them. Those are stripped before any candidate is built, and because trailing junk is rarely one word the shortened candidate is offered repeatedly, up to three words. The matcher took the first result whose title merely contained the query, which matched making-of features that share a film's year; it now scores candidates, exact beating contained. `language` only changes the strings TMDB returns, never which results come back, so when the localized pass finds no confident match the same search is fetched in English and matched against those titles too, keeping the localized result for display — `Anatomy of a Fall` comes back as 坠落的审判 with a French original title and matched neither before. Where the filename still misses, mount scans retry with the folder that names the work, walking past season and extras folders and stopping at the scan root, since on a media-server library the identity lives on the folder. Cleaner queries reach further, which surfaced a new failure mode — `Blade.Runner.2049.2017` answering with the 1982 film — so a match whose release year is more than a year from the one the filename states is rejected, except where the number opens the name and is the title rather than a year (`2001.A.Space.Odyssey`, `1917`).
- Save the mount directories when the scan is started rather than from its success handler, so a scan that fails no longer throws away what the operator typed — which is exactly when the paths matter most. A save failure is remembered and appended to the scan's own result message instead of being overwritten when the scan finishes minutes later.
- Keep the Scan Files buttons busy while a scan is actually running. Their state came from the local mutation, so navigating away and back reset them to idle mid-scan and invited a second scan of the same library. The running scan is now tracked on the server and exposed as `GET /scan-status`, which both buttons poll, so a scan started before the page remounted — or from another tab — still reads as running. Only one scan runs at a time; a concurrent request gets a 409 carrying a localized `scanAlreadyRunning` errorKey.
- Stop D Mode showing the poster behind the picture once playback has started, and label its loading state the way the standard player does. The canvas is painted opaque only where the frame reaches, so anything left behind it shows through the letterbox: fullscreen, where the container is the viewport rather than the video's own shape, the poster was contain-fitted to that and stood around the picture for the whole video; docked it leaked a rounding-wide sliver, usually along the bottom, because the box height and the canvas's `object-fit` result are fitted to the decoded ratio separately. The poster now covers only what it exists for — the wait for the first frame — keyed off `aspectRatio`, which the engine sets as that frame is painted and which returns to null with the fresh engine each source gets, so the next video is still covered while it loads. The "Preparing D Mode playback..." string is replaced by the player-wide `loadingVideo` ("Loading video..."), so a viewer sees the same wording whichever player they are on, and the now-unused key is dropped from every locale.
- Stop a scanned series being offered out of order. Scan files are processed three at a time, so a folder's videos were linked to its collection in whatever order ffprobe and TMDB happened to finish them in, and that arrival order is what the collection stores. Up Next reads it twice - once to pick the video that follows the one playing, once to score the rest by their distance from it - so an eight-episode show opened on its first episode offered E03, E02, E04, E05, E07, E06, E08. Every file is now numbered by its place in the naturally sorted folder listing, and the folder is laid out in that order once the whole pass has finished - not as each file lands, because an insert can only aim at a position the list has already grown to, so a folder finishing 3, 2, 1 would still be stored as 1, 3, 2. That is a single write per collection, skipped entirely when the stored order already matches, so a re-scan of a settled library pays nothing and a large one never goes near the per-video rebuild path. Collections imported by an earlier scan are straightened out by the next one. The player's own fallback for a series that never earned a collection is fixed too - it grouped episodes by a stem built from the title tokenizer, which drops CJK outright while keeping `s01e01`, leaving a Chinese show with either an empty stem or a different one per episode and so no next episode at all; the stem now removes the episode designator and keeps the rest of the name whatever script it is written in, flattening separators first so an underscored `Show_S01E01` - where the designator has no word boundary to be found by - reads the same as a spaced one.

## v1.11.3 (2026-09-01)

### Changed

- Upgrade the backend from Express 4 to Express 5. **Behaviour change for API clients using bracket query syntax:** Express 5 defaults the `query parser` setting to `simple` (Node's `querystring`) instead of `extended` (`qs`), so `?a[b]=1` now arrives as the literal key `a[b]` rather than a nested `{a: {b: "1"}}`, and `?t[]=x&t[]=y` as `t[]` rather than `t`. Flat keys, repeated keys and percent-encoded values are unaffected, as is urlencoded body parsing, which sets `extended: true` explicitly. No endpoint accepts an array or nested query parameter, so nothing in MyTube's own API surface changes; the project follows the Express 5 default rather than restoring the old one. Route patterns also move to path-to-regexp v8 (`/images-small/{*splat}`, `/{*splat}` for the SPA fallback), and a request-body normalizer restores the `req.body = {}` default that body-parser 2 dropped, so a bodyless or mistyped request still gets its route's 400 validation response instead of a 500.

### Fix

- Serialize D Mode's playback starts against its seek queue, so a slow one can no longer be cancelled by a seek that began underneath it. `seek()` records whether playback was running as it starts and restores that on the way out, and `play()` can sit in `resumeClock()` for over a second waiting on the audio context, so a release made while autoplay or a deferred play press was still starting produced a seek that captured the pre-play state and put it back — leaving the clock and loops running behind a paused status. Autoplay and a deferred play are now performed by the same queue that owns repositions rather than beside it: one engine call runs at a time, repositions first, with a transport change applied on top of the position the viewer chose. A press made while a play is still resuming composes against the state being reached rather than the one the engine is still reporting, so a second press stops it instead of being swallowed. Skips no longer need a pending target to survive: one pressed while anything else is under way counts from the queued target, the target in flight, or failing both the last position the engine reported — which covers a skip during autoplay startup and a skip during another skip, both of which used to be dropped. A skip pressed while an ended video is rewinding to replay counts from the zero that rewind lands on.
- Fix the D Mode progress bar, which ignored the theme and could not be dragged. Its transport strip was hardcoded light-on-dark, so it stayed white-on-black in light mode rather than following the app the way the standard player's control panel already does; docked in the page it now takes the theme's elevated surface and text colours, and keeps the light-on-dark treatment only in fullscreen, where it sits on the player's own black frame. The bar itself was a static readout — two nested boxes with no pointer handlers at all, able to report the position but not to set it — and is now the same shared `ProgressBar` the standard player uses, which brings drag, touch and keyboard seeking along with that colour scheme instead of duplicating it. Two details are specific to D Mode: the dragged position is held locally so playback's own position updates cannot pull the thumb back out from under the pointer, and because the engine ignores a `seek()` issued while another is still running, releases go through a one-slot queue where the newest target wins and is performed once the in-flight seek finishes — otherwise a quick second drag was silently dropped. That queue covers every path that moves the playhead, not just the bar: because the engine refuses an overlapping seek without reporting it, a release made while the saved-position restore or a skip button was still running used to be lost, and a skip made during a drag now counts from the position the drag is heading for rather than from the clock, which still reads the position being left. The queue is bound to the engine that owns it, and is reset with the rest of the bar's state when the source changes, so a target aimed at one video can never land on the next one — the player stays mounted across navigation. A release queued during the saved-position restore is also finished before autoplay starts, since it would otherwise capture the paused state and put it back once it landed. Pressing play on an ended video holds the queue too, because the engine rewinds such a source with a seek of its own. Play and pause pressed while the playhead is moving are held and applied once it lands, because `seek()` restores the playback state it captured when it started — pausing mid-seek was undone on the way out, and starting playback mid-seek left the clock running behind a paused status. Seeks commit on release rather than continuously, since each one resets both decoders and re-demuxes from a keyframe.
- Answer an unsatisfiable byte range with 416 instead of 500. `send` rejects a Range the file cannot satisfy (`bytes=99999999999-` against a shorter file, typically a client resuming against a stale length) with a 416 error, after already setting the `Content-Range: bytes */<size>` header that tells the client the real length. The error handler recognised only 413 and 404, so the request fell through to the unknown-error branch, was logged as an unhandled failure, and returned 500 — discarding the one status a range-requesting player can actually recover from. Malformed and empty Range headers take the same path on Express 4 and are now answered the same way.

### Chore

- Move code scanning from CodeQL's default setup to an advanced setup so it can exclude `**/__tests__/**`. The default setup supports no path filters, and the queries that reason about production request handling do not apply to test files: an integration test that builds a throwaway express app with supertest reads to `js/missing-rate-limiting` as an unprotected route handler, and three such alerts had to be dismissed by hand as "used in tests". Same languages, query suite and weekly cadence as before, and the job stays named `Analyze` so the checks remain `Analyze (<language>)`. **Requires turning the default setup off** under Settings -> Code security -> Code scanning; until then every run of the new workflow fails.

## v1.11.2 (2026-08-31)

### Security

- Update multer from 2.2.0 to 2.3.0, fixing three high-severity advisories in the upload path: an uncaught exception (SNYK-JS-MULTER-19432021), a race condition (SNYK-JS-MULTER-19432134), and a denial of service (SNYK-JS-MULTER-19432136). (#427)
- Pin qs to 6.16.0 through an `overrides` entry, fixing two medium-severity advisories reachable through express's query-string and urlencoded body parsing: an array limit that `parseArrayValue()` failed to enforce for bracket-key comma input such as `a[]=1,2,3,4` (CVE-2026-82562), and an uncaught `TypeError` thrown out of `isBuffer()` for a crafted `x[constructor][isBuffer]=y` key (CVE-2026-82417). Neither issue is in express itself — `express@4.22.2` declares `qs: ~6.15.1`, which caps resolution below the fix — so the override reaches 6.16.0 without the express 4 -> 5 major upgrade the advisory proposed. (#428)

## v1.11.1 (2026-08-30)

### Feat

- Add **D Mode**, an opt-in in-car playback path that renders video with no media element at all: the container is demuxed in JavaScript (ISO-BMFF and Matroska/WebM, including all three lacing modes), frames are decoded with WebCodecs and painted into a `<canvas>`, and audio is decoded into `AudioBuffer`s scheduled on a Web Audio graph — so the page holds no `<video>`/`<audio>`/`<source>`/`<track>` node and creates no MediaSource. This lets video play on in-car entertainment screens that block ordinary players while the vehicle is moving; it is intended for passengers, and the README says so. The audio clock is the master clock, so pause and resume work through `AudioContext` suspend/resume without drift, with a wall clock for video-only files. Includes seeking with saved-progress resume, transport controls and a fullscreen toggle drawn over the picture and scaled with it, and terminal in-canvas failure reporting; a quadratic MP4 sample-table build was also fixed (15.5s -> 89ms). MKV/AVI and fragmented MP4 fall back to the standard player with a message, and subtitles, playback speed and live translation are unavailable in D Mode. (#424, #425)

## v1.11.0 (2026-08-24)

### Feat

- Publish yt-dlp updates as immutable managed releases, so an update can no longer mutate the Python environment a running download is reading from. Each update installs into a fresh staging directory with `pip --target` and is validated there — version, `--help`, impersonation probes, and a module-origin check that asserts `yt_dlp` resolves inside the candidate and rejects any optional dependency resolving from an ambient install — then is renamed into `releases/<id>` and never written to again. Publication reserves its generation with an `O_EXCL` create, making the pointer update a compare-and-swap rather than a check followed by a write, and `current.json` is replaced by a single atomic rename over an fsynced directory. One logical operation acquires one immutable release and keeps it across retries, so a job can never combine one release's capabilities with another release's executable, and every yt-dlp process now spawns through `spawnYtDlp` / `withYtDlpRelease`, enforced by an AST rule that counts process-creation calls per module. Not a breaking change: with no store present, resolution falls through to `YT_DLP_PATH`, the image-pinned binary, then PATH discovery exactly as before, the store is created lazily on first install, and any store problem — corrupt, unwritable, symlinked, or unable to hand out a lease — degrades to discovery rather than preventing the backend from serving. Each retained release costs ~50-100 MB. (#420)
- Show the installed yt-dlp version in Settings -> yt-dlp Configuration, compare it against the latest release on PyPI, and offer an in-place update so a broken extractor can be fixed without rebuilding the image or editing a config file. The update is `container`-trust gated, refuses when `YT_DLP_PATH` pins a specific binary, and shares a single pip run between concurrent requests. It installs `yt-dlp[default,curl-cffi]` so the release-coupled pins (the yt-dlp-ejs solver, the curl-cffi impersonation range) come from the target release rather than a hand-maintained list that drifts, and leaves the bundled bgutil POT provider alone because the image copy is loaded ahead of any pip copy. In Docker the runtime install lands in the persistent `/app/data` volume and outlives container recreation, so rolling back the image does not roll back yt-dlp; the docker guide documents how to remove it. Closes #417

### Fix

- Stop the yt-dlp release collector from deleting a retirement that is still in flight, and from freeing a generation whose record survived removal. Collection retires a release by renaming it into the trash, then re-checks for late leases and renames it back if a reader got there first; `emptyTrash()` deleted every trash entry unconditionally, so a concurrent collector could remove a retirement still waiting on that re-check and leave a reader holding a legitimate lease running against deleted modules — the exact failure the retirement protocol exists to prevent. Entries whose token is still a live marker are now skipped, and abandoned ones are swept as before. Separately, reclaiming an abandoned generation removed the dead publisher's `published.json` but ignored whether that removal succeeded, so a surviving record plus a freed generation could leave two releases recording the same generation and corrupt both recovery ordering and the rollback window; the stale-reclamation path now puts the claim back so a later attempt retries the removal. (#422)
- Bump the pinned yt-dlp from 2026.6.9 to 2026.8.19 (and curl-cffi from 0.15.0 to 0.16.0, the version yt-dlp now pins), fixing the "The page needs to be reloaded" failure that broke YouTube downloads. Closes #416

## v1.10.25 (2026-08-18)

### Security

- Remove the publicly known fallback JWT signing secret that allowed forged tokens in default deployments (GHSA-rm8x-hmvr-qgp3). An unset or empty `JWT_SECRET` now produces a random per-process key, and explicitly configuring the compromised historical default prevents the backend from starting.

### Changed

- **Breaking for legacy API clients:** `Authorization: Bearer <jwt>` is no longer accepted for authentication. Browser users continue to authenticate with the HTTP-only session cookie and are unaffected; external clients must use `X-API-Key` or `Authorization: ApiKey <key>` instead.

## v1.10.24 (2026-08-17)

### Fix

- Harden Bilibili source enumeration so a truncated listing fails loudly and retryably instead of being frozen as a complete plan. The space, collection, and series readers previously treated a short page as end-of-list, so a risk-controlled response that returned fewer rows than requested was silently accepted as the whole source; the collection reader could also loop forever when the API returned empty pages while still advertising more. All three now require a valid advertised total, reject a short page before that total is reached, and stop at a 100-page ceiling. Failed collection and series reads are also reported as structured, retryable planning failures rather than a bare error message, matching what the space path already produced.
- Restore subscription backfill, which since v1.10.22 cancelled itself with "MyTube could not prove the requested order" and downloaded nothing. A flat listing carries no publication dates on any platform, so the requested order depended entirely on a recovery step that regularly fails. Three changes: ask yt-dlp for `youtubetab:approximate_date` so a YouTube listing supplies dates directly (removing one full extraction per video, and with it the failure mode where a rate-limited channel loses every date); WBI-sign the Bilibili space API, which answers `code: -352` to unsigned requests from datacenter IPs where most self-hosted instances run; and, when no dates can be recovered at all, order by the source's own newest-first listing with a recorded warning instead of cancelling the task, for the channel and space listings whose natural order already is the requested one. A hand-ordered playlist, a Bilibili collection, and any view-count order still fail rather than guess.

## v1.10.23 (2026-08-14)

### Fix

- Default the frontend container's browser-facing URLs to same-origin paths instead of the `backend:5551` compose service name. nginx already proxies `/api` and every media route, and the service name only resolves inside the container network, so a stack that omitted `VITE_BACKEND_URL` baked an unreachable origin into the bundle and lost all video covers — the only media addressed through it — while the API, avatars and playback kept working. Refs #405
- Stop a single unreachable cover URL from emptying the whole library: video covers now walk an ordered candidate list (backend origin, then page origin; `/images-small` mirror, then the original image; finally the remote thumbnail) before falling back to the "No Thumbnail" placeholder. Covers were the only media addressed through the absolute `VITE_BACKEND_URL` origin, so a deployment whose backend origin is not reachable from the browser lost every cover while avatars and playback kept working. Refs #405

## v1.10.22 (2026-08-05)

### Fix

- Skip members-only YouTube uploads in subscription checks instead of failing and retrying them every cycle: detect yt-dlp's members-only error, record the upload as skipped, log it informationally, and advance the subscription cursor so the same video isn't re-attempted. Closes #393

## v1.10.17 (2026-07-14)

### Feat

- Polish collection cards to read more like video cards (hover treatment, tighter title handling, and favorite-collection indicators), link collection names from the manage table directly to their collection pages, and replace the mobile authors shortcut with the real authors list with a header backdrop (#365)

### Style

- Replace the high-saturation cyan/red UI palette with a calmer teal-led color scheme and a mode-aware secondary purple (softer violet in light mode, stronger contrast in dark), updating favorite-page gradient accents, the browser theme color, and the web manifest without changing logo assets (#366)

## v1.10.16 (2026-07-13)

### Feat

- Add a per-subscription yt-dlp config override: each subscription can declare its own yt-dlp options (e.g. `--format bestaudio` for an audio-only channel) that apply to all its downloads across every platform; empty inherits the global config, and the override merges over it (subscription wins per-key, network/proxy inherited). Trust-gated to `container`, same as the global config. Closes #345 (#362)
- Unify the collection modal into a single input with autocomplete tokens and Enter-to-submit for the highlighted option, and move the favorite hero badge onto the thumbnail (#364)

### Fix

- Apply per-subscription overrides to discovery probes, recognize yt-dlp audio aliases, tighten audio-only detection, prefer exact subscription matches, thread Twitch overrides into VOD discovery, honor exact audio overrides in the playlist watcher, normalize network aliases, carry auth into discovery, and honor Bilibili audio overrides; treat `bestaudio` overrides as audio-only, propagate inferred audio-only mode to Bilibili and backfill, redact ytdlp overrides from read-only responses, and drop a stray breakpoint from the ytdlp config migration (#362)

## v1.10.15 (2026-07-12)

### Feat

- Implement button loading states across actions (#360)

### Fix

- Enforce unique collection names and invalidate favorite collections on duplicate merge (#361)

## v1.10.14 (2026-07-12)

### Feat

- Add an All Tags page (`/tags`) with usage-ranked tags, expandable strip, sorting, pagination, and filtered video grid; enhance Home/mobile tag sidebars with top-20 ranking and links to All Tags (#356)
- Add a subtitle-only live translation mode that keeps original audio audible, shows translated subtitles, and skips translated speech playback (#358)

### Chore

- Replace the third-party `sloc.xyz` Lines of Code badge with a self-hosted shields endpoint refreshed by CI on `gh-pages` (#359)

### Docs

- Backfill the CHANGELOG for v1.10.8–v1.10.13 and previously unreleased PRs

## v1.10.13 (2026-07-11)

### Feat

- Add an All Authors page (`/authors`), a `/collections` deep link for the Collections tab, and streamline sidebar Authors/Collections sections to top-20 by video count with conditional Show all links (36f103ed)

### Fix

- Keep the Home sidebar in normal flow as a sticky, self-scrolling flex item so long lists no longer overlap the footer (36f103ed)
- Keep empty and duplicate-first-video collections reachable in the sidebar, prevent All Authors cards from overflowing on narrow phones, and treat `/collections` as a home route for mobile tag controls (36f103ed)

## v1.10.12 (2026-07-11)

### Feat

- Add owner-scoped collection and author favorites with SQLite persistence, favorites APIs, React Query hooks, `/favorites` UI with hero/rails, and Top Rated labeling for 5-star videos (f0986bff)
- Add immediate audio-only downloads (direct audio action beside video download), yt-dlp/Bilibili audio extraction with configurable output format, and an audio player redesign with queue and persisted playback state (24be789a)

### Fix

- Polish Favorites mobile swipe/transitions, responsive headers, and recover safely when favorites tables predate their Drizzle migration (059225bf)
- Rework the Favorites hero (content-driven height, continue-watching lead-ins, description wrapping) and reset scroll on route and search-query changes (912b4867)

## v1.10.11 (2026-07-09)

### Feat

- Add an opt-in preferred final video container setting (`auto` / `MP4` / `WebM` / `MKV`) applied to yt-dlp and Bilibili downloads (116610cd)

### Fix

- Apply the default codec preference alongside user format sorts instead of silently ignoring it when only a sort is set (1b83200e)
- Flush video progress from the actual media element on interval/pagehide/hide/unmount, and normalize author avatar reuse by stable author keys (54e04161)

## v1.10.10 (2026-07-05)

### Fix

- Keep filename-template playlist downloads in their rendered folder layout, preserve consistent playlist source names across download entry points, relocate media-server companion files during legacy moves, and sweep MyTube-generated orphan companion files during rebuild (1c263e94)

### Changed

- Under non-legacy filename naming (custom template or preset), adding or removing a video to/from a collection no longer moves the underlying files; collection membership is now purely logical and the filename template alone controls the on-disk folder structure. Legacy naming is unchanged. To organize files per collection under template naming, include `{{ source_collection_name }}` in the template.

### Docs

- Clarify that `images-small/` is an internal downscaled preview cache and can be excluded from media-server libraries.

## v1.10.9 (2026-07-04)

### Fix

- Self-heal a missing visitor `users` table on startup so installs with an out-of-sync Drizzle journal no longer fail after shared-password migration (4c38012b)

## v1.10.8 (2026-07-04)

### Feat

- Add named visitor user management with SQLite-backed visitor accounts, admin-only CRUD APIs, immediate session revocation on disable/delete/password change, and username+password visitor login; automatically migrate the legacy shared visitor password to a `visitor` account (f7419301)
- Redesign the Up Next recommender with continuation/series heuristics, backend recommendation signals, and feedback metrics (59fe0e90)
- Flatten homepage video cards, tighten content padding, and show author avatars on cards (b07314b5)
- Redesign the Up Next sidebar with flatter cards, larger thumbnails, and three-line titles (6efd9cf7)

### Fix

- Improve Safari WebM seek performance with direct `currentTime` seeking and adaptive preload (5fd72ace)
- Normalize subtitle `srclang` values and map legacy `unknown` languages to BCP 47 `und` (ade17e9a)

### Deprecated

- Deprecate the shared visitor password login endpoint (`POST /api/settings/verify-visitor-password`) and the visitor branch of the combined password endpoint (`POST /api/settings/verify-password`). Use `POST /api/settings/verify-user-login` for visitor logins.

### Docs

- Document visitor account management, automatic shared-password migration, and the new visitor-user API surface.

## v1.10.7 (2026-07-02)

### Feat

- Add opt-in limit/offset support on `GET /videos` and model search-result types (30b826b6)
- Route subscription downloads through the download queue (7a540099)
- Add opt-in download-history retention (214e827f)

### Fix

- Carry the collision counter into the yt-dlp legacy cleanup stem (953f9412)
- Settle download tasks removed by clearing the queue (ff02303b)
- Make MissAV downloads survive navigation timeouts, disable IPv6 in containers, and skip queued title prefetch (2822d827, c0ced354)

### Perf

- Stabilize empty-array fallbacks feeding memoized frontend context values (e160b843)
- Index download history/RSS filter columns, slim `GET /videos`, and answer 304 responses via list revisions (906905c0, 75b1210a)
- Run due subscription checks with bounded concurrency (0d98f581)
- Make continuous-download task-cancellation cleanup fully offline (432e5f0b)

### Refactor

- Extract filename-template shared modules, job-polling hooks, and sibling JSX sections (746122ce, 8b6d8138)
- Extract yt-dlp download path planning into a unit-tested planner (206ed4ef)
- Retire any-annotations in hotspot files (73a8f021)

### Build

- Pin cloudflared with checksum verification and prune the pot-provider copy step (f468d3de)

### Docs

- Clarify host-network Docker Compose sysctl limits (3cd27958)

### Chore

- Route production `console.*` calls through the structured logger (c373be6c)

## v1.10.6 (2026-07-01)

### Fix

- Validate API keys before CSRF bypass, sanitize visitor statistics ingestion, harden advisory follow-up paths, preserve bounded visitor telemetry, and derive visitor session IDs only from verified identity (b2000d8b, d65913a9, 60424529, 079f2db9, 5cfbc221)

## v1.10.5 (2026-06-30)

### Feat

- Suggest trying another browser when Safari does not support a video format (f0e3c7b4)
- Honor `prefers-reduced-motion` and replace broad `transition: all` usage (8291955f)

### Fix

- Add accessible names to icon-only buttons and truncate long Up Next author names (d9c2e56b, fe19238d)
- Merge duplicate search clear buttons into one `SearchInput` control (db4451c0)
- Sync player-added tags into the global tags directory, keep settings cache fresh, normalize tag saves, and serialize server flag sync (774856a9, 50d0f2c7, 2844843f)
- Clear the stale continuous-download pause signal on resume (76d3aec7)
- Restore synchronous English translation fallback (9d992d1c)
- Converge translation-function types and clear remaining frontend type errors (95feb65a, a707b9c7)

### Perf

- Implement optimization-report findings across database queries, React, filesystem handling, and error handling (454dcc08)
- Finish lower-priority optimization-report items and any-annotation debt (8588bce5)

### Refactor

- Split large TMDB, yt-dlp, subscription, video, MissAV, storage, backup, security, and Bilibili modules into focused files (483d07c2, 4f351dfa, 36184970, 63d45cff, bdaca0d5, 75405c4c, 27ec116f, 28ae77b8, 0f5685c9, aec83e95, 8adb0cab)
- Extract shared dialog headers and converge remaining inline modal headers (4ee7c52e, bf4248d5)
- Extract god-file modules and split settings controller, download manager, subscription service, and yt-dlp downloader follow-up hotspots (01e33f61, 363321ed)

### Test

- Update header and modal tests for DialogHeader and i18n menu changes (ba43af62)

### Docs

- Add a Lines of Code badge to the README (0d843c46)

### Ci

- Type-check the frontend in CI to prevent type regressions (b5b6c24b)

## v1.10.4 (2026-06-26)

### Fix

- Harden request handling by capping body size, completing the SSRF block-list, making Cloudflare tunnel config admin-only, and using HTTPS-aware session cookies (9f9176d0, 7e14ec3e, 9e47042b)
- Harden player progress seeking/saving and use the fixed progress keepalive endpoint (65567b37, 7a4a7670)
- Improve Bilibili author-folder cleanup, risk-control retry recovery, stderr preservation, cancellation propagation, staging cleanup, risk hints, and failure redaction (8ed0bae6, e3e3c47d, 44c06f02, d6155d03, 60893a1e, 7545faba, b76abf0b, 4c3022d1, 98439dc5)

### Docs

- Clarify Bilibili redaction and subfolder-cleanup assumptions (54ab0985)

### Revert

- Revert the deprecated `styleMedia` warning suppression (70769eea, f4db91d2)

## v1.10.3 (2026-06-25)

### Fix

- Gate static and cloud media routes behind authentication when login is enabled, enforce visitor visibility per-file as defense-in-depth (GHSA-rwwf-29mq-5j43, GHSA-hcm6-w6x8-6jhr), and include thumbnail, subtitle, and download-status visibility checks (7cc7c6a7, 456d0989, f9ae048c, b631778e, 905cecc0, 6cb2080a, dc254c50)

### Note

- When login is enabled, RSS feed media URLs carry an `?rss=<token>` query parameter so feed readers (which send no session cookie) can still load cover art. This token is the feed's existing secret and introduces no new exposure, but it will now appear in reverse-proxy/access logs that record query strings.

## v1.10.2 (2026-06-23)

### Feat

- Add live audio translation with control-bar trigger, capture worklet routing through player volume, pause/rate handling, privacy-aware availability, interruption flushing, and readiness guards (1b1e31a3, 3288d27e, c5ad8f5b, cecc7b7e, 0a440722, 553bbe18, 13c62caf, ce14edb6, 2c6ab71f, 2e75030d, 23e7bf30, 9788df7f, cfb477c2, 4ef77fd8, 4537ce60)

### Fix

- Remove author names from log messages and fix clear-text logger/warn sinks (0e7ab69c, 66a7ed73, fa4f11e0)
- Patch Dependabot undici and brace-expansion vulnerabilities (b001dc0a, d38a7311)
- Fix MissAV 403 downloads with yt-dlp browser impersonation gated on curl-cffi availability (bdf31533, 50d30cd0)
- Fix live-translation WebSocket proxying and surface HTTPS/reverse-proxy hints (eaeb330e, 823c97e7, b9f288bf)

### Chore

- Bump yt-dlp, yt-dlp-ejs, and curl-cffi in lockstep for MissAV Cloudflare impersonation (9e05907c, a19ab8bf, 0a41e321)

### Docs

- Document why live translation transcription configs stay at the Gemini setup level (f20af85c)

## v1.10.1 (2026-06-16)

### Fix

- Patch six Dependabot security alerts, including the multer 2.2.0 upgrade (d5c13d89, 0368bf32)

## v1.10.0 (2026-06-16)

### Feat

- Inline subscription metadata in history items (50be37f1)
- Implement the issue #295 media organization redesign, including author/collection origin tracking, exclusive collection moves, legacy origin backfill, author-folder cleanup, subtitle placement, retry restoration, and multipart playlist handling (b5e92dc4, 75fad836, d217eb5a, 6d645d7d, 70449f08, 55ed68ff, 175d2a95, 3ad341c6, 8db3e9b0, fe4f5a8c, 1555e30e, ef884774, 959627ca, 5adef61a, 429524e7, 0413d3f2, b2807d3f, 729fb491, 87fdc1f5, 96846a2a, db32c560, b4519b70)
- Add the preferred Bilibili video resolution setting and Download settings UI (7cd67976, ce7e586e)
- Move filename-template reference data to the frontend with full i18n, add the catalog API and three-scenario preview, reconstruct `source_custom_name`, and collapse identical preview scenario tabs (2a142884, 9066a58b, 06dcb287)
- Consolidate Interface & Display and Video Playback into Basic Settings (441aa643)

### Fix

- Reduce desktop header search prominence when inactive (ab3a6c96)
- Align Node support with Vite requirements and update setup docs (a87cbe9c, 7d682d13)
- Patch Dependabot esbuild alerts (e9c61f60)
- Localize filename-template warnings (aa08b2fe)
- Redact PII in logs and fix CodeQL clear-text logging alerts (c7a3917e)

### Test

- Assert Bilibili collection source options and multipart first-part playlist source options (e538e9ae, 33636fcb)
- Update SettingsPage tests for the merged Basic Settings tab (557ee0ba)

### Docs

- Enhance README demo sections and Chinese README feature/demo links (4a8a6054, a02eb5ba)

### Chore

- Update Lighthouse performance badge publishing through GitHub Pages (645192c1, 603d7597, 573544b3)
- Bump shell-quote and concurrently (713ef968)

## v1.9.33 (2026-06-06)

### Fix

- Improve frontend color token contrast and light-mode elevation (cf5a18f5)

### Refactor

- Centralize frontend color tokens for consistent theming (995f4231)

### Test

- Remove broken localStorage cleanup in AuthContext tests (462dff57)

## v1.9.32 (2026-06-05)

### Feat

- Add innertube context option and default components (bceda933)
- Update download history retry and status display (17d07366)

## v1.9.31 (2026-06-05)

### Fix

- Fix Bilibili default codec selection (84a1536f)
- Fix cookie upload for empty Netscape values (f5e7479c)
- Upgrade react-router for dependabot alerts (d5d457b7)

### Chore

- Update Lighthouse performance badge (0537445e)

## v1.9.30 (2026-06-03)

### Fix

- Enforce UTF-8 byte limits for filename template paths (6558b1ba)
- Keep filename stem when byte truncation hits multibyte chars (766c45a1)
- Fix request param normalization for backend typecheck (d68e08b8)
- Regenerate backend lockfile for @emnapi peer dependencies (9e527086)
- Upgrade vitest to 4.1+ for UI server security advisory (d0254bd0)
- Place Node version check under backend/scripts for Docker (5ca73923)
- Support Node 26 install path (51f258b1)

### Test

- Fix invalid filename template fixture types (0ce81d5d)
- Fix Vitest 4 mock typings in backend controller tests (b0da54e4)
- Stabilize statistics rate-limit quota test (e9b4914e)

### Docs

- Document Node.js 20–26 requirement in README (df028c08)

### Chore

- Pin vitest and coverage-v8 to ^4.1.8 (b4d5dac1)

## v1.9.29 (2026-05-31)

### Feat

- Add Windows yt-dlp Scripts lookup (8e048734)

### Fix

- Harden yt-dlp candidate path checks (8f29c918)
- Prioritize updated yt-dlp path entries (2aa3fb6d)
- Use safe path resolution for yt-dlp scans (972b337d)
- Address Codacy yt-dlp findings (70befeca)
- Guard yt-dlp auto-install retries (c6dea734)
- Handle yt-dlp upgrade fallback safely (f4909c8c)
- Satisfy CodeQL path guards (be25175f)
- Fix Telegram text download queueing (4c644c0e)

## v1.9.28 (2026-05-29)

### Feat

- Add media server export sidecar management (d3ce988f)

### Fix

- Fix MissAV Puppeteer navigation and Cloudflare handling (4d51fb39)
- Fix MissAV Cloudflare timeout handling (847a5dac)
- Fix media export path safety and CI mocks (86e85693)
- Use safe path helpers in media export planner (a56107cf)
- Translate thumbnail redownload strings (044b5dae)

### Refactor

- Remove hard-link helper from media export sync (bf0450b5)

### Test

- Fix MissAV fallback path test mock (1c9af321)
- Fix MissAV test isolation and Codacy warning (7521ea0a)

### Docs

- Add workflow information to README files (eed3990c)
- Document Telegram bot polling limitation (06400f0e)

### Chore

- Update Lighthouse performance badge (3d3c4f95, e0ba1f2a, 3607b95f, 99e6a61b)
- chore(deps): bump axios from 1.15.2 to 1.16.0 in /backend and /frontend (631366b7, 9f3c201f)
- chore(deps): bump axios in /backend/bgutil-ytdlp-pot-provider/server (5aad3887)

## v1.9.27 (2026-05-25)

### Feat

- Add thumbnail refresh and redownload actions (9f185daa)
- Track thumbnail redownload state per video (dabc28bd)
- Add Telegram link download polling (74716c31)
- Allow secure browser-origin passkey settings (2ff1bcce)

### Fix

- Harden passkey-only settings updates (5ec481e3)
- Tighten passkey secure-origin validation (05068e35)
- Tighten loopback hostname validation (93ae4d62)
- Remove proxy shortcuts from passkey origin checks (c98f1301)
- Fix secure socket typing in settings controller (3b096fc4)

### Chore

- chore(deps): bump qs and express in /backend (3bd6d92c)
- chore(deps): bump qs in /backend/bgutil-ytdlp-pot-provider/server (8df46bfc)

## v1.9.26 (2026-05-20)

### Fix

- Adjust wheel volume direction by platform (6c390c5c)
- Improve header search paste fallback (01c921dc)

### Chore

- chore(deps): bump ws from 8.19.0 to 8.20.1 in /backend (d1f1c448)
- chore(deps): bump ws in /backend/bgutil-ytdlp-pot-provider/server (0331acb1)

## v1.9.24 (2026-05-20)

### Feat

- Add JAVXX download support (3bc9cb1a)
- Improve video recommendations (ddc2521d)
- Persist home sort selection (6f9e45c1)

### Fix

- Fix 123AV download routing and titles (c0cf2934)
- Improve fullscreen player controls (1e137f0d)
- Address Codacy yt-dlp findings (21b16685)
- Reject failing yt-dlp candidates (6a03c229)
- Improve download playback and thumbnail fallbacks (c78ec69d)
- Fix YouTube merge fallback container handling (3ec5f5ad)
- Fix storage cleanup for video and collection deletion (edef186e)
- Fix yt-dlp path probe timeout (79d107ff)
- Fix storage path stat safety (8c958da7)
- Fix recommendation hook dependencies (650159bb)
- Avoid Codacy storage key false positive (79de25d4)
- Bound download cancellation cleanup time (7bc2fcde)

### Refactor

- Clean up download cancellation logging (a23b5ca2)
- Simplify recommendation memo dependencies (cc70d469)

### Test

- Fix controller test helper mocks (e7497c68)

## v1.9.23 (2026-05-13)

### Fix

- fix code scanning csrf detection (65ad269f)
- fix code scanning csrf: mount globally instead of on /api (6cc1d61e)
- Fix CodeQL CSRF middleware detection (21bde943)
- Fix hook upload validation for notification curl scripts (37cae1e0)

### Docs

- Mention the mytube-android native Android client in the README and backfill CHANGELOG through v1.9.22 (b43200d1)

## v1.9.22 (2026-05-12)

### Feat

- Implement statistics feature and related workspace updates (be8a7259)
- Improve statistics dashboard UX (339f803b)
- Allow API key access to system version endpoint (72c640fb)

### Fix

- Fix statistics CI regressions and security findings (6ff69c56)
- Fix Codacy statistics findings (0d8ef027)
- Fix frontend test failures from statistics hook additions (20eab286)
- Fix statistics collector test build typing (2bc24937)
- Fix Dependabot alerts in bgutil pot provider server (00b64b14)

### Refactor

- Reduce statistics complexity hotspots (14985218)

### Test

- Add statistics service test coverage to reduce coverage delta (0b1a888d)
- Add statistics query and export coverage tests (702b4fa9)
- Add statistics rollups coverage tests (e4260d73)

## v1.9.21 (2026-05-08)

### Feat

- feat: Add configurable download filename templates (#234) (2625d97d)
- feat: Allow rename existing files to match any saved pattern (incl. legacy) (719d56c6)
- Improve filename template rename behavior (b6a5ef90)
- feat: Add Telegram notification for subscription downloads (9731da51)
- Add subscription retention cleanup (78d21802)
- Add retention help and cleanup limit (d9c360db)

### Fix

- Fix filename template source options and yt-dlp resolution (63eda10b)
- Fix filename template edge cases and test regressions (c9d9f596)
- fix(security): Address 4 high-severity CodeQL alerts on PR #237 (95a1140e)
- fix(security): Replace dynamic RegExp in stripLegacyFilenameSuffix (feb4cfec)
- fix(security): Use a regex literal instead of a non-literal RegExp constructor (921634d2)
- fix: Make legacy preset round-trip safe (issue234 §24) (a0a5fe02)
- fix: Resolve last Codacy prototype-pollution finding (77f5992b)
- fix: Address 18 Codacy findings on PR #237 (49f4bade)
- Fix retention cleanup pagination (f6df7501)
- Fix Codacy retention cleanup findings (65a4156f)
- Fix Codacy subscription page callbacks (37f4c8f9)
- Fix remaining Codacy JSX callbacks (2d11df86)

### Refactor

- refactor: Replace nosemgrep suppressions with resolveSafeChildPath (8f8d7e7e)

### Test

- test: Boost filenameTemplate coverage to address Codacy delta (937ed476)
- test: Cover subscription Telegram edge cases (25a310de)

### Chore

- chore(deps): bump basic-ftp from 5.3.0 to 5.3.1 in /backend (7c972110)
- chore(deps): bump axios in /backend/bgutil-ytdlp-pot-provider/server (96e57684)
- chore(deps): bump ip-address and express-rate-limit in /backend (310c526c)
- Suppress intentional Codacy security wrappers (c5d389eb)
- Clear remaining Codacy baseline findings (31a43228)
- Use Codacy ESLint9 config analysis (f95c7d26)
- Restore Codacy analyzer baseline, then revert (cdfcf01e, b1bd063e)
- Stabilize Codacy JSX callback handling (26cc10f3, c41087c5, 2e668c84, 22d572ed, 05e94683, f4f30d48, 0452d954)

## v1.9.20 (2026-04-27)

### Fix

- fix: backend/package.json to reduce vulnerabilities (d3f8bd83)
- fix: frontend/package.json & frontend/package-lock.json to reduce vulnerabilities (96ed119e)
- Fix Docker npm ci lockfile mismatch (0b6b7e34)

## v1.9.19 (2026-04-27)

### Fix

- fix: normalize cookies before yt-dlp (4ef7a251)
- fix: validate cookie host suffix boundaries (a3a6742c)
- fix: include CSRF token and credentials in cloud sync request (#228) (c518742d)
- fix: eliminate user-controlled URL parameter from fetchWithCsrf (93752647)

### Refactor

- refactor: harden fetchWithCsrf with path validation and Request API (aa78db5a)

## v1.9.18 (2026-04-25)

### Chore

- chore(deps): bump postcss from 8.5.6 to 8.5.10 in /backend (5f670d3e)
- chore(deps): address npm security alerts (471d0816)

## v1.9.17 (2026-04-24)

### Feat

- feat: add RSS feed support (5c6bd214)
- feat: Add function to copy text to clipboard (9eea096e)

### Fix

- fix: harden RSS feed access (2e28c503)
- fix: improve RSS feed item display (d34cb47b)
- fix: ensure RSS token table on startup (2df17f3f)
- fix: address RSS CodeQL alerts (d50fe67e)
- fix: resolve RSS Codacy findings (0fe47a6f)
- fix: clear remaining RSS Codacy issues (b0b915c5)
- fix: address RSS Codacy findings (0fcfcf53)

## v1.9.16 (2026-04-21)

### Fix

- fix: preserve TMDB and extension compatibility (ab88a2d6)
- Restore compatibility for legacy auth and deployment flows (30d69a97)
- fix: resolve new codacy issues (9d6b1c3f)
- fix: resolve codacy issues and test regressions (0d6afabc)
- fix: address Codacy security findings (5a5e93e6)

## v1.9.15 (2026-04-20)

### Feat

- feat: Add MikMok short-form video web client description (f0735ead)

### Fix

- Refine API key route gating and update changelog (72230bf0)
- Restrict API key library endpoints (3e000568)
- Harden asset delivery and yt-dlp compatibility (ae2badf0)

### Chore

- chore: add single-container test image release script (aa882d2a)
- chore: reorganize repo layout and deployment stacks (2177d3ee)
- chore(deps): bump basic-ftp from 5.2.2 to 5.3.0 in /backend (6bcdea78)
- chore(deps): bump basic-ftp in /backend/bgutil-ytdlp-pot-provider/server (3c383287)
- chore(deps): bump follow-redirects (087d683b)
- chore(deps): bump follow-redirects from 1.15.11 to 1.16.0 in /backend (ff171cec)
- chore(deps): bump follow-redirects from 1.15.11 to 1.16.0 in /frontend (5005f94f)

## v1.9.14 (2026-04-11)

### Refactor

- refactor: Update import statement for YoutubeSessionDataCaches (4690ad60)

## v1.9.13 (2026-04-11)

### Fix

- fix: stabilize youtube yt-dlp extractor args (2d39d6b7)

### Chore

- chore(deps): bump basic-ftp from 5.2.1 to 5.2.2 in /backend (9d823851)
- chore(deps): bump basic-ftp in /backend/bgutil-ytdlp-pot-provider/server (2476daf6)

## v1.9.12 (2026-04-10)

### Fix

- fix: bump axios in bgutil-ytdlp-pot-provider (70a1f3db)

## v1.9.11 (2026-04-10)

### Feat

- feat: Update test scripts for backend and frontend (daf6a290)

### Fix

- fix: sync backend lockfile for axios upgrade (7cc1ce06)
- fix: frontend/package.json & frontend/package-lock.json to reduce vulnerabilities (56cb4ab5)
- fix: backend/package.json to reduce vulnerabilities (a1a8b899)

## v1.9.10 (2026-04-10)

### Fix

- fix: avoid codacy path resolve warning (3f309dad)
- fix: tolerate invalid bgutil provider env path (20ad4e94)
- fix: remove codacy suppression from provider detection (abfd80fc)
- fix: constrain bgutil provider env path (d124f4de)
- fix: use trusted path helpers for provider detection (77a4874b)
- fix: auto-detect bundled bgutil provider script (d22d1cf3)

### Chore

- chore: suppress trusted provider path false positive (a1322a72)
- chore(deps): bump basic-ftp in /backend/bgutil-ytdlp-pot-provider/server (0088f2ba)
- chore(deps): bump basic-ftp from 5.2.0 to 5.2.1 in /backend (bdf71ac5)
- chore(deps): bump drizzle-orm from 0.45.1 to 0.45.2 in /backend (249f33b8)

## v1.9.9 (2026-04-07)

### Fix

- fix: replace nosemgrep comments with safe wrappers from security.ts (d4bb9a5b)
- fix: resolve EACCES permission denied on Docker bind mounts after v1.9.0 upgrade (5585aa80)

### Chore

- chore(deps-dev): bump vite from 6.4.1 to 6.4.2 in /frontend (3b13464f)
- chore(deps): bump vite from 7.2.4 to 7.3.2 in /backend (3838bf26)

## v1.9.8 (2026-04-04)

### Fix

- Fix Codacy object injection warning (69d963e2)
- Fix compatibility regressions in hooks and passkeys (c88038fc)
- fix: address latest Codacy findings (9e4a1890)
- fix: address more Codacy findings and review issues (9dc4e619)
- fix: address remaining Codacy issues (5287af98)
- fix: resolve remaining Codacy findings (d5366071)
- fix: address more Codacy findings (e737573e)
- fix: address additional Codacy findings (cfb263b3)

### Test

- test: fix backend storage and cloud scanner regressions (450b70c9)
- test: Add security mocks and update cookieService tests (d2958b21)

### Chore

- chore: address Codacy findings and reporting (51ff5626)

## v1.9.7 (2026-04-04)

### Fix

- fix: resolve codacy lint findings (7dbb546b)
- fix: avoid codacy eslint rule crashes (b1a42f42)
- Fix settings error localization handling (c6c233f4)

### Test

- test: improve frontend coverage (b422ddcb)
- test: expand settings mutations coverage (19d44089)

### Chore

- chore: trigger codacy reanalysis (6df1f023)

## v1.9.6 (2026-04-02)

### Fix

- Fix CSRF token rotation after auth changes (74b2540e)
- Fix Codacy object injection false positive (7cf07636)
- Address review feedback on path safety cleanup (f9c17df5)
- Fix Codacy script lint regressions (5db7bd3f)
- Harden upload paths and fix controller tests (9c7d7ad8)
- Reduce more Codacy script and thumbnail findings (b39fc805)
- Reduce more Codacy thumbnail path findings (9b562644)
- Reduce more Codacy path safety findings (64273502)
- Reduce Codacy path safety findings (ebecbcfd)

### Chore

- Exclude validated scripts from Codacy opengrep (663d9369)
- Tune Codacy exclusions for PR analysis (57c032f2)

## v1.9.5 (2026-04-02)

### Fix

- fix: add explicit startsWith guard in statImagePath for Codacy (8a09a6e5)
- fix: use path.normalize as Codacy-recognized sanitizer in statImagePath (9eb778f0)
- fix: break taint-tracking chain in statImagePath for Codacy (e6210097)
- Generate scan thumbnails from internal paths (d65fcb23)
- Use internal temp thumbnail paths during scans (738f6cdc)
- Make thumbnail stat revalidation explicit (388a15af)
- Resolve Codacy path traversal findings (e6d1e627)
- Address review feedback and harden TMDB/settings flows (6ca476b2)
- fix: package.json & package-lock.json to reduce vulnerabilities (cad1e339)

### Refactor

- Drop scan thumbnail stat helper to satisfy Codacy (25909dcf)
- Suppress safe image path helper FS access (3fa9980d)
- Route scan image IO through security helpers (07160ffa)

### Test

- Fix UUID typing in scan controller tests (b59cd205)
- Update scan controller test security mocks (2a56af68)
- Fix pipeline test mock and TMDB credential hashing (c4acde63)

### Chore

- chore(deps): bump lodash from 4.17.23 to 4.18.1 (c530267d)

## v1.9.4 (2026-04-02)

### Feat

- feat: Implement admin trust model and deployment security docs (c83d8181)

### Fix

- Avoid client-side timeout for scan requests (e9b5244b)

## v1.9.3 (2026-03-31)

### Fix

- fix frontend types and settings details (4629fa17)

### Docs

- docs: Delete admin trust level feature document (8a7d99b6)

## v1.9.2 (2026-03-31)

### Feat

- Implement admin trust model and deployment security docs (dc2cc639)

### Fix

- Harden hook risk scanning and docs (d174d11c)

### Refactor

- Replace dynamic hook risk regex construction (62989194)

### Test

- Update telegram controller test for error response (fc30142a)

## v1.9.1 (2026-03-31)

### Fix

- Apply Codacy hardening fixes (f62da10b)
- Harden storage path operations (fcb4831c)
- Address Codacy path traversal findings (04a03109)
- Fix stale backend test expectations (f2310ebb)
- Fix randomInt test typing (7e6c6e01)

### Refactor

- Tighten storage path validation (39994466)

## v1.9.0 (2026-03-30)

### Feat

- Add Twitch subscription support (89fa16d9)
- Add subscription interval editing (e7a290c4)
- Update subscription check timestamp display (48841818)

### Fix

- Fix backend tests for Twitch support (f6150e92)

### Refactor

- Improve mobile subscription interval editing (4aa540fc)
- refactor: standardize frontend date display format (ea1c45b2)
- refactor: Update picomatch and diff versions (9ab0d213)

### Chore

- chore(deps): bump path-to-regexp from 0.1.12 to 0.1.13 in /backend (fb6b54d9)
- chore(deps): bump path-to-regexp in /backend/bgutil-ytdlp-pot-provider (48ba31d0)
- chore(deps): bump picomatch from 4.0.3 to 4.0.4 in /frontend (f798942c)
- chore(deps): bump picomatch in /backend/bgutil-ytdlp-pot-provider/server (f60f305a)

## v1.8.74 (2026-03-26)

### Refactor

- refactor: Update picomatch and diff versions (2930b6fa)

## v1.8.73 (2026-03-25)

### Refactor

- refactor: Update ThemeContext and useStickyButton logic (2e5e3d08)

## v1.8.72 (2026-03-25)

### Fix

- Harden auth password recovery flows (4d89b146)
- Harden admin auth and remove public reset endpoint (dd7b4a61)
- Refine auth recovery and limiter updates (752bc7f0)

## v1.8.71 (2026-03-24)

### Fix

- Fix passkey registration authorization (d6c1275a)

## v1.8.70 (2026-03-23)

### Refactor

- refactor: Remove unnecessary endpoint path for CSRF protection (39831773)

## v1.8.69 (2026-03-23)

### Fix

- fix: Add CSRF middleware to protect against cross-site request forgery (5842debe)
- fix: Prevent authorization bypass via query parameter injection (b7bf9b79)

## v1.8.68 (2026-03-23)

### Refactor

- refactor: Update settingsController tests and safe payload logic (796ca186)

## v1.8.67 (2026-03-23)

### Feat

- feat: Add lazy loading with retry functionality (5ae4fe4d)

### Chore

- chore(deps-dev): bump flatted from 3.3.3 to 3.4.2 in /frontend (aa52d69c)

## v1.8.66 (2026-03-18)

### Feat

- feat: Add lastPlayedAt to VideoContext and sync history cache (0c161264)

### Refactor

- refactor: Improve startTime application logic (01484ead)
- refactor: Improve startTime handling in useVideoPlayer (c994061d)

## v1.8.65 (2026-03-17)

### Fix

- fix: harden upload path handling (40349504)

## v1.8.64 (2026-03-16)

### Refactor

- refactor: Optimize stored upload filename handling (96b9e086)

## v1.8.63 (2026-03-16)

### Refactor

- refactor: Update imports and add security measures (262db76c)

## v1.8.62 (2026-03-16)

### Chore

- Remove pngjs dependency from file type test (c5c7df48)

## v1.8.61 (2026-03-16)

### Fix

- Fix test suite after thumbnail mirror refactor (c51dec50)

### Refactor

- Refactor thumbnails to use images-small mirrors (c7f05f23)

## v1.8.60 (2026-03-16)

### Feat

- Allow uploads when login protection is disabled (1e0f03ea)

## v1.8.59 (2026-03-16)

### Fix

- Clarify upload count and size limits (c870171a)

## v1.8.58 (2026-03-16)

### Feat

- Add secure batch uploads and sync locale keys (ad9a13b9)

## v1.8.57 (2026-03-13)

### Fix

- fix security alerts and static asset routing (9bfa1ef9)

### Chore

- chore(deps): bump undici from 7.18.2 to 7.24.1 in /backend (41fb1771)

## v1.8.56 (2026-03-13)

### Fix

- Improve Lighthouse mobile loading path (0a970cb9)

### Test

- test: improve frontend coverage and stabilize tests (db77e2c6)

### Docs

- Add desktop Lighthouse score badge (df8be34c)

## v1.8.55 (2026-03-13)

### Chore

- chore: sort translations (c3bd7c09)

## v1.8.54 (2026-03-12)

### Feat

- feat: Implement function to validate uploaded image content (46cb1ab2)

## v1.8.53 (2026-03-12)

### Refactor

- refactor: Update fromFile to fromBuffer in file-type index (cce16877)

## v1.8.52 (2026-03-12)

### Fix

- Improve file path validation and localize video load errors (7f9073e8)

## v1.8.51 (2026-03-12)

### Build

- build: Disable provenance attestations in Docker Buildx (1f6b9c34)

## v1.8.50 (2026-03-12)

### Feat

- feat: Add file path validation to prevent access outside allowed roots (03401a06)

## v1.8.49 (2026-03-12)

### Fix

- fix: protect local media during mount cleanup (f1898e2f)

### Build

- build: reduce qemu work in multi-arch images (9e295647)

## 1.8.48 (2026-03-12)

### Feat

- Implement database merge workflow (9e19823)

## v1.8.47 (2026-03-11)

### Refactor

- refactor: Add vendor folder for backend dependencies (a1580db)

### Chore

- chore: Add "peer" property to package-lock.json (aa6af9e)

## v1.8.46 (2026-03-08)

### Feat

- feat(backend): add deno runtime fallback for yt-dlp (cf6aee9)

## v1.8.45 (2026-03-08)

### Feat

- feat: Add GHCR image build workflow (19daa39)

### Chore

- chore(deps): bump express-rate-limit from 8.2.1 to 8.2.2 in /backend (2b65a50)

## v1.8.44 (2026-03-05)

### Test

- test: improve test coverage (6c9c142)

### Chore

- chore(deps): bump multer from 2.1.0 to 2.1.1 in /backend (ada80b9)

## v1.8.43 (2026-03-04)

### Refactor

- refactor: Improve readability by extracting asReaddirResult (e3a247d)

### Chore

- chore: Update Dockerfile with environment variable exclusion (5977249)
- chore: suppress false positives and tighten codacy test typing (ea9a2b1)

## v1.8.42 (2026-03-04)

### Fix

- fix: recover missing merged videos and add ffmpeg postinstall helper (aba451d)
- fix: harden video fallback resolution and postinstall checks (2caeb20)

## v1.8.41 (2026-03-03)

### Refactor

- refactor: Update better-sqlite3 to version 12.6.2 (8977bff)

## v1.8.40 (2026-03-03)

### Feat

- feat: Add multiple installation options for yt-dlp (f8a11f7)

### Fix

- fix: improve yt-dlp initial installation and utils (28b9c97)
- fix: harden yt-dlp availability and spawn handling (21cc961)

## v1.8.39 (2026-03-02)

### Feat

- feat: Update workflow to improve coverage reporting (87e3024)

## v1.8.38 (2026-03-02)

### Feat

- feat: Add new build configurations and environment variables (55ac0aa)

### Fix

- fix: fix windows gen image capability issue (2744d1c)

## v1.8.37 (2026-03-02)

### Docs

- docs: Update .gitignore for reports folder (c555e21)

### Revert

- Revert "chore: address codacy findings and tighten scan config" (6694d2d)

## v1.8.36 (2026-03-02)

### Refactor

- refactor: Improve handling of image paths and frozen lists (2329f76)

### Chore

- chore: address codacy findings and tighten scan config (5e355a2)

## v1.8.35 (2026-03-02)

### Feat

- feat: Add secure path sanitization function (fc5a3ef)

## v1.8.34 (2026-03-02)

### Feat

- feat: Add missing columns for legacy databases (816d12c)
- feat: Add useVideoProgress hook with view count logic (a22021f)

### Fix

- fix: backend/package.json & backend/package-lock.json to reduce vulnerabilities (36f84e1)

### Chore

- chore(deps): bump multer from 2.0.2 to 2.1.0 in /backend (ab80c48)

## v1.8.33 (2026-03-01)

### Style

- style: Update ControlsOverlay styles and position (bed2fd3)

## v1.8.32 (2026-03-01)

### Feat

- feat: add subscription download order (f29c1ba)

### Test

- test: Update videoMetadataController.test.ts and videos.test.ts (a03a839)

## v1.8.31 (2026-02-28)

### Test

- test: Prefer refreshed thumbnailUrl over local thumbnailPath (79905ea)

## v1.8.30 (2026-02-28)

### Feat

- feat: Add optional API key support for MyTube downloads (c888a7c)

### Refactor

- refactor: Normalize language and theme values for consistency (2d7eed0)

## v1.8.29 (2026-02-28)

### Feat

- feat(i18n): translate API key authentication settings (cec21df)
- Add API key auth controls and update endpoint docs (db29581)

## v1.8.28 (2026-02-28)

### Feat

- feat: Add custom thumbnail upload for videos (144a40c)

## v1.8.27 (2026-02-28)

### Refactor

- refactor: Update minimatch version to 3.1.5 and 9.0.9 (0d990a3)

### Test

- test: Add tests for m3u8 wait behavior in downloadVideo (ff58b51)

## v1.8.26 (2026-02-28)

### Feat

- feat: Add dynamic aspect ratio for mobile devices (24db007)

### Fix

- fix: downloader stderr handling and enforce byte-safe filename limits (3e44bb9)

### Chore

- chore(deps): bump rollup from 4.53.3 to 4.59.0 in /backend (f8db1d4)
- chore(deps): bump minimatch in /frontend (e3ddd25)
- chore(deps): bump rollup from 4.34.9 to 4.59.0 in /frontend (d49719f)
- chore(deps): bump basic-ftp from 5.1.0 to 5.2.0 in /backend (e516763)
- chore(deps): bump basic-ftp in /backend/bgutil-ytdlp-pot-provider/server (87a782a)

## v1.8.25 (2026-02-20)

### Feat

- feat: Add 3x speed option to SpeedControl component (8c57315)

### Refactor

- refactor: Update type casting in code for strict typing (f97d702)

## v1.8.24 (2026-02-19)

### Feat

- feat: Add speed control to VideoPlayer controls (8f6d2e0)
- feat: Add selectedSubtitleIndices to ControlsOverlay and SubtitleControl (c6cb3f7)

### Test

- test: Add SpeedControl component tests (be5a508)
- test: Update subtitle control tests and add useSubtitles tests (03ef069)

## v1.8.23 (2026-02-17)

### Feat

- feat: Add Telegram notification support (67a4c95)
- feat: Add Telegram notification support and improve filename handling (20368be)

### Refactor

- refactor: Improve handling of deduplicating filenames (b1a7487)

## v1.8.22 (2026-02-15)

### Fix

- fix: Update Telegram bot token and chat ID format validation (7c13709)

## v1.8.21 (2026-02-15)

### Feat

- feat: Add Telegram notification settings and test functionality (b9d232d)

### Test

- test: Add tests for telegram notifications in AdvancedSettings (9dadf04)

### Chore

- chore: release v1.8.21 (902807c)

## v1.8.20 (2026-02-15)

### Feat

- feat: Build multi-architecture images using buildx (4850c80)

## v1.8.19 (2026-02-15)

### Test

- test: update test cases (b5fff7b)

## v1.8.18 (2026-02-15)

### Refactor

- refactor: Remove redundant video addedAt field (5260659)

### Chore

- chore: Remove complexity check from workflows and release script (33b0e77)
- chore: Remove lizard tool configurations and baseline (75e9008)

## v1.8.17 (2026-02-15)

### Chore

- chore(deps): Update package versions and add tests (dede00c)

## v1.8.16 (2026-02-15)

### Feat

- feat: Add re-download functionality for videos (dcc74a1)

### Fix

- fix: Increase NLOC threshold to 100 (0d9bd4d)
- fix: Update Lizard_nloc-medium threshold to 100 (b41c40d)

### Refactor

- refactor: Extract re-download logic into custom hook to reduce complexity (6d987ee)

### Test

- test: Add re-download feature for videos with sourceUrl (0d3d696)

### Chore

- chore: Update lizard complexity baseline (3e3822e)
- chore: Increase lizard NLOC limit from 50 to 100 (5d436fb)
- chore: Update file extensions in test files (eefd00c)
- chore(deps): bump qs in /backend/bgutil-ytdlp-pot-provider/server (7b31cbf)

## v1.8.15 (2026-02-14)

### Feat

- feat: Add type definitions for mock captured props (7cf0e58)
- feat: Add new lizard patterns for medium thresholds (6c08015)

### Fix

- fix: resolve ESLint errors in test files (9961330)
- fix: upgrade react-virtuoso from 4.17.0 to 4.18.1 (2ec4810)
- fix: upgrade react-router from 7.12.0 to 7.13.0 (e87750a)
- fix: upgrade @tanstack/react-query from 5.90.16 to 5.90.20 (8a2aa74)
- fix: upgrade framer-motion from 12.25.0 to 12.29.0 (ea4a780)

### Refactor

- refactor: update types from 'any' to 'unknown' (9531049)

### Style

- style: Combine multiple variable assignments in tests pages (094cadd)
- style: Remove unnecessary empty patterns in lizard.yaml (11a5740)

### Test

- test: add comprehensive tests for 9 frontend page components (452921a)

### Chore

- chore: update lizard baseline with test file complexity issues (2e6d35f)
- chore(deps): bump qs from 6.14.1 to 6.14.2 in /backend (0ef8892)

## v1.8.14 (2026-02-13)

### Refactor

- refactor: Improve code readability and structure (30d981c)

### Docs

- docs: Update video codec options in download settings (6665a61)

## v1.8.13 (2026-02-12)

### Refactor

- refactor: Extracted functions for deleting video files and handling author avatar cleanup (8d63e80)

### Chore

- chore: fix codacy issues (6aae270)

## v1.8.12 (2026-02-11)

### Test

- test: Update testing library function in UploadModal test (1828fe6)

## v1.8.11 (2026-02-11)

### Chore

- chore: improve codacy score (8a5a9cc)

## v1.8.10 (2026-02-11)

### Test

- test: refactor createReq function for cloudRoutes tests (84a5a3d)
- test: improve test coverage (5521c9f)
- test: Refactor useHomePagination tests (cae485a)
- test: improve test coverage (aad0c78)

## v1.8.9 (2026-02-11)

### Ci

- ci: Update Codacy token handling logic (6408a82)

### Style

- style: Update badges in README files (924c54c)

## v1.8.8 (2026-02-11)

### Feat

- feat: Add Lizard configuration for code complexity (b9729a9)

## v1.8.7 (2026-02-11)

### Feat

- feat: Add script to prepare Lizard config file (f398fb0)

## v1.8.6 (2026-02-11)

### Refactor

- refactor: reduce complexity (3e89abc)

## v1.8.5 (2026-02-11)

### Feat

- feat: Add VersionInfo component for displaying version info (7abe7cb)
- feat: Enhance passwordController and roleBasedAuthMiddleware tests (2acdb9c)

## v1.8.4 (2026-02-11)

### Feat

- feat(server): add CORS support with configurable options (cdeedfd)

## v1.8.3 (2026-02-10)

### Feat

- feat: Add support for legacy plaintext password migration (4f87663)

## v1.8.2 (2026-02-10)

### Refactor

- refactor: mass security refactor and fix (e2a49ad)
- refactor: mass security refactor and fix (9bfac72)
- refactor: mass security refactor and fix (c9b6dff)
- refactor: Improve fallbackCopy function for copying text (c18b56e)

### Fix

- fix: Improve SSRF protection in MissAVDownloader (a5fcc4c)
- fix: backend/package.json & backend/package-lock.json to reduce vulnerabilities (7eee9f7)

### Test

- test: Update test to check for stdout output instead of console (21858fd)

### Chore

- chore: upgrade axios to 1.13.5 (27cab5b)

## v1.8.1 (2026-02-10)

### Feat

- feat: Add tab functionality to ManagePage (dda8cf0)
- feat: Add functionality to refresh all file sizes (89bed0e)
- feat: Implement fast retry mode for login attempts (025a835)

### Style

- style: Improve grid layout comments and structure (3ea2c68)

### Build

- build(deps): bump axios from 1.13.2 to 1.13.5 in /frontend (da99e6d)

## v1.8.0 (2026-02-09)

### Refactor

- refactor: mass optimize and fix (763ce6b)

## v1.7.117 (2026-02-08)

### Feat

- feat: Add conditional rendering for 'Download Shorts' option (95fd044)
- feat: Add optional avatar click functionality (2de3cc7)
- feat: Add isFullscreen prop to VideoElement (751e92c)

## v1.7.116 (2026-02-08)

### Refactor

- refactor: Update folder structure and comments in Chinese files (b0f2b02)

## v1.7.115 (2026-02-07)

### Feat

- feat: Add support for downloading Shorts in subscriptions (1db3b4c)

### Fix

- fix: Update placeholder text in HeaderVisitor.test.tsx (bc09c80)

### Style

- style: Update code formatting and alignment (609150e)

## v1.7.114 (2026-02-07)

### Feat

- feat: Add normalizeYouTubeAuthorUrl function (fb6c29f)

## v1.7.113 (2026-02-07)

### Feat

- feat: Add theme setting to user preferences (5a946f8)

### Style

- style: Update gridTemplateColumns value in VideoPlayer (325de32)

### Test

- test: Add tests for toggling theme in Header component (61cad14)

## v1.7.112 (2026-02-06)

### Style

- style: Update gridTemplateColumns value in VideoPlayer (7c5a70f)

## v1.7.111 (2026-02-06)

### Style

- style: Improve tag filtering for case-insensitive display (231e281)

## v1.7.110 (2026-02-06)

### Feat

- feat: Add handling for changing startTime asynchronously (902a558)
- feat: Add playFromBeginning setting to video player (a628442)

### Style

- style: Update video playback wording in multiple locales (e330770)

## v1.7.109 (2026-02-05)

### Refactor

- refactor: Remove unused code and refactor updating video tags (2f2ee8a)

### Style

- style: Update showTagsOnThumbnail initial state (31d17e7)

## v1.7.108 (2026-02-05)

### Refactor

- refactor: Improve tag handling in AuthorVideos and CollectionPage (f3adb35)

## v1.7.107 (2026-02-05)

### Refactor

- refactor: Remove unused code and refactor updating video tags (013f184)

## v1.7.106 (2026-02-05)

### Feat

- feat: Add author & collection tags feature plan (79e522d)

### Style

- style: Improve video player layout and styling (6692773)

### Docs

- docs: Update API endpoints and add video subtitles upload (8b526c0)

## v1.7.105 (2026-02-04)

### Feat

- feat: Add case-insensitive tag conflict validation (9061a9f)

### Revert

- Revert "style: Update video element styling for better control" (a85a156)

## v1.7.104 (2026-02-04)

### Feat

- feat: add upload subtitle feature (46a5a1d)

### Style

- style: Update font loading comments and system font stack (65bf99a)
- style: Update video element styling for better control (c1f72e9)

### Test

- test: Update ts-ignore comments to ts-expect-error (cadaee6)

## v1.7.103 (2026-02-04)

### Feat

- feat: Add page tag filtering functionality (369378d)

## v1.7.102 (2026-02-03)

### Feat

- feat: Add author & collection tags feature plan (9d64e9f)

### Test

- test: Mock useSettings hook in Home.test file (ce89ba7)

## v1.7.101 (2026-02-02)

### Style

- style: Improve click handling in CinemaModeControl (ca77ae5)

## v1.7.99 (2026-02-01)

### Feat

- feat: Implement startTime functionality in useVideoPlayer (025bdd3)

## v1.7.98 (2026-01-31)

### Fix

- fix: 0 sec seek issue (cd70e10)
- fix: resolve merge conflicts in frontend dependencies (132128a)
- fix: upgrade @mui/icons-material from 7.3.5 to 7.3.7 (0fba8c7)
- fix: upgrade @tanstack/react-query from 5.90.11 to 5.90.16 (c6d27a8)
- fix: upgrade framer-motion from 12.23.24 to 12.25.0 (05c01e8)
- fix: upgrade react-dom from 19.0.0 to 19.2.3 (b14be03)
- fix: upgrade react from 19.0.0 to 19.2.3 (9e4fbc7)

## v1.7.97 (2026-01-30)

### Fix

- fix(docker): migrate to debian bookworm to fix arm64 qemu crash (95f78ae)

## v1.7.96 (2026-01-30)

### Fix

- fix(git): actually track provider as files (not submodule) (528dd5c)
- fix(ci): use tag name as version in publish workflow (edeab82)
- fix(git): re-track provider as regular files (fd071a2)
- fix(git): remove invalid submodule reference (01754af)

## v1.7.95 (2026-01-30)

### Fix

- fix(docker): skip provider build in docker (2c5c510)

## v1.7.94 (2026-01-30)

### Feat

- feat: Add tag push trigger for publishing Docker images (fde3199)
- feat: add publish workflow and update release script (3a8ec01)

## v1.7.93 (2026-01-30)

### Feat

- feat: Add download button to Chrome extension (b9786ba)
- feat: select preferred audio track (ac0e9eb)

### Refactor

- refactor: Remove Grid layout and rearrange components (d6e2c04)
- refactor: Update indentation and variable names (5e797fa)

### Test

- test: Add currentTimeRef to useVideoProgress in tests (084ff7e)

### Docs

- docs: Update comments for language and auth context (9d92e48)

## v1.7.92 (2026-01-29)

### Feat

- feat: Add option to subscribe to all playlists in channel (f6b58de)

## v1.7.91 (2026-01-29)

### Refactor

- refactor: Improve parsing and displaying subtitle language (4b1fb56)

## v1.7.90 (2026-01-28)

### Test

- test: Add tests for TagsModal and Home components (636f159)
- test: Add unit tests for passkey service functionality (6bc21dc)

## v1.7.89 (2026-01-27)

### Feat

- feat: Add selectedTags and handleTagToggle functionality (1c412cd)
- feat: Add download options for previous videos in playlists (6a7dc3f)

### Chore

- chore: Upgrade dependencies and enhance lint (9637425)

## v1.7.88 (2026-01-26)

### Build

- build(deps): Upgrade express from 4.22.0 to 4.22.1 (c5b4b15)

## v1.7.87 (2026-01-26)

### Test

- test: Add tests for handling play/pause keyboard shortcuts (4be87ba)

## v1.7.86 (2026-01-26)

### Chore

- chore: Improve Dockerfile package download speed (8e92aa6)

## v1.7.85 (2026-01-26)

### Chore

- chore: enhance lint (94470e0)

## v1.7.84 (2026-01-25)

### Refactor

- refactor: Improve path traversal prevention logic (ce43a03)

## v1.7.83 (2026-01-25)

### Feat

- feat: Add functionality to delete tags from videos (fe6a3e4)
- feat: Add functionality to rename a tag (13d8429)

### Fix

- fix: Validate and rename tags in settingsController (05d87cb)

## v1.7.82 (2026-01-24)

### Feat

- feat: Add availableTags filtering to VideoCardThumbnail (0ccd630)
- feat: Add updates to video and videos list queries (2e83bf4)

### Refactor

- refactor: Improve file scanning functions and error handling (fc276fe)

### Style

- style: Update test mocks with additional properties (2622a65)

## v1.7.81 (2026-01-24)

### Feat

- feat: Add bulk selection and actions in VideosTable (a691f6d)

### Refactor

- refactor: Update download task title handling and storage (c9190d6)

### Style

- style: Update HistoryTab UI elements (dc5caf7)

### Chore

- chore: Update extension version to v1.0.2 (071c6bf)

## v1.7.80 (2026-01-23)

### Feat

- feat: Update version to 1.0.2 and add alarm permission (b55a007)
- feat: Add language key to storage settings (bec7337)
- feat: Add getDomainFromUrl helper function (7fce91f)

### Fix

- fix: Remove unnecessary userRole check in MobileMenu (8329beb)

### Refactor

- refactor: Improve title fetching logic and storage functionality (52a8f2c)

### Build

- build(deps): bump lodash from 4.17.21 to 4.17.23 (7db73c9)

### Test

- test: Add tests for search optimization logic (d73a4b9)

## v1.7.79 (2026-01-22)

### Refactor

- refactor: Implement mass assignment protection in saveSettings (9d737cb)

### Test

- test: Add roleBasedSettingsMiddleware unit tests (e271775)

## v1.7.78 (2026-01-21)

### Feat

- feat: Add getDomainFromUrl helper function (f8e9122)

## v1.7.77 (2026-01-21)

### Feat

- feat: Add URL preprocessing function for xvideo red (953c042)

## v1.7.76 (2026-01-20)

### Feat

- feat: Update readme files (e760c4f)

### Test

- test: Add mock for useSettings and useSettingsMutations (5f48a68)

## v1.7.75 (2026-01-20)

### Feat

- feat: Add settings hooks for global tag updates (8acc088)

## v1.7.74 (2026-01-19)

### Refactor

- refactor: Update password handling in tests and middleware (2a13708)

## v1.7.73 (2026-01-19)

### Feat

- feat: Add TagsModal component and functionality (2028580)

### Fix

- fix: re-apply dotenv upgrade from PR #88 (b14ee6b)
- fix: upgrade better-sqlite3 from 12.4.6 to 12.5.0 (fbb4aa8)
- fix: upgrade fs-extra from 11.3.0 to 11.3.3 (8bf029e)
- fix: upgrade puppeteer from 24.31.0 to 24.34.0 (f8543e6)
- fix: upgrade drizzle-orm from 0.44.7 to 0.45.1 (c71a1c2)

## v1.7.72 (2026-01-18)

### Feat

- feat: Add showTagsOnThumbnail feature (231a5f3)

## v1.7.71 (2026-01-17)

### Refactor

- refactor: Improve IP extraction and validation safety (bc05745)

## v1.7.70 (2026-01-17)

### Refactor

- refactor: Update collection renaming logic and UI in ManagePage (59f1cae)
- refactor: Update file paths to use os and path modules (f8933c8)

## v1.7.69 (2026-01-17)

### Feat

- feat: Add utility functions for safely extracting and normalizing HTTP request parameters (301e53f)

### Style

- style: Remove redundant setUserAgent calls (8f29f48)

### Docs

- docs: Update .gitignore for CodeQL files (07948b4)

## v1.7.68 (2026-01-17)

### Feat

- feat: Add new passkeys check in login page (e6488bb)

## v1.7.67 (2026-01-17)

### Feat

- feat: implement comprehensive security hardening, rate limiting, and path sanitization (973e055)

### Test

- test: Update mock functions in test files (d4fe074)

## v1.7.66 (2026-01-16)

### Feat

- feat: Optimize frontend for better LCP performance (1ba9f95)

## v1.7.65 (2026-01-16)

### Fix

- fix: Security fix: Add authentication checks for unauthenticated users in role-based middleware (f85ae9b)

### Build

- build(deps): bump qs and body-parser in /backend (d013be3)
- build(deps): bump undici from 7.16.0 to 7.18.2 in /backend (947e3f2)

## v1.7.64 (2026-01-15)

### Feat

- feat: Add SortControl component for sorting videos (46a8a4a)
- feat: Add seeking functionality to VideoPlayer (8112d13)

## v1.7.63 (2026-01-15)

### Feat

- feat: Add default sort option for videos (ceed6bd)

## v1.7.62 (2026-01-15)

### Feat

- feat: Add script to wait for backend before starting frontend (b6e7369)
- feat: Add option to download all previous videos in playlists (f0c8795)
- feat: Add don't skip deleted video setting in HistoryItem (c83bc9e)

### Refactor

- refactor: Clean channel name handling and log message for debugging (b544e75)
- refactor: Update Vite config and server settings (8d255b0)

### Style

- style: Update padding values in VideoPlayer component (5efe37f)

## v1.7.61 (2026-01-15)

### Refactor

- refactor: Update Vite config and server settings (37da389)

## v1.7.60 (2026-01-14)

### Refactor

- refactor: Update cloudflaredService with execSync and fs.existsSync (f68c05e)

## v1.7.59 (2026-01-14)

### Feat

- feat: Add Cinema Mode Control component (28fa3e7)
- feat: add subscribe authors playlists (a64b600)
- feat: Add centralized API and backend URL helpers (44d0bcd)

## v1.7.58 (2026-01-14)

### Refactor

- refactor: Update subscription choice descriptions (c7f79e9)

### Chore

- chore: Update settings in videoController tests (14d3948)

## v1.7.57 (2026-01-13)

### Feat

- feat: Update browser extension installation instructions (93cceb4)
- feat: Add option to re-download deleted videos (15d55fd)

### Fix

- fix: Update version to 1.0.1 (5343901)

## v1.7.56 (2026-01-13)

### Feat

- feat: Add support for Bilibili collections/series URLs (a3f6d9e)
- feat: Subscribe to playlist with download option (53d12ab)

### Style

- style: Improve padding and margins for tab view on SettingsPage (9ccbf2d)

## v1.7.55 (2026-01-12)

### Feat

- feat: Add retry logic and timeout handling to getCloudStorageSignedUrl (7bd6718)
- feat: Add AuthorListItem memoization for performance (72bac4f)
- feat: download authors avatar (3ce517a)
- feat: Add Chrome extension for easier video downloading (2656648)

## v1.7.54 (2026-01-11)

### Feat

- feat: create chrome extension (6df4496)

## v1.7.53 (2026-01-11)

### Style

- style: Update formatting in YtDlpSettings file (9d1fadb)
- style: Remove unnecessary Collapse component and update TextField properties (009ca0d)

## v1.7.52 (2026-01-10)

### Feat

- feat: Add functionality to scan mount directories (0d3dd04)
- feat: Add tabbed navigation to SettingsPage (aa86b72)
- feat: Add TMDB integration for metadata scraping (4edfdfe)

### Refactor

- refactor: Improve date handling in scanFiles function (144b1cf)

## v1.7.51 (2026-01-09)

### Feat

- feat: add TMDB scrape (1722502)

### Fix

- fix: frontend/package.json & frontend/package-lock.json to reduce vulnerabilities (cc2130a)

### Chore

- chore: Update language translations (edd0466)

## v1.7.50 (2026-01-09)

### Feat

- feat: show continous task in download history (063f21b)
- feat: Add maxConcurrentDescription to DownloadSettings (406f1d0)

### Style

- style: Fix code indentation and formatting issues (efd5fca)
- style: Improve container usage in DownloadPage (6f9da06)

### Chore

- chore: Clean up local images after building and pushing (b229fb6)

## v1.7.49 (2026-01-08)

### Feat

- feat: Add sound selection for task completion (ba30dab)
- feat: Add new tools and dependencies (f2edd01)

## v1.7.48 (2026-01-08)

### Feat

- feat(frontend): add sorting functionality for collections table (4c26ccc)

## v1.7.47 (2026-01-08)

### Feat

- feat: Add confirmation modal for downloading playlists (c9de2fa)
- feat: Add function to download all channel playlists (e77c7bf)

### Refactor

- refactor: Update import order in HomeHeader component (778f798)

### Style

- style: Remove unnecessary comments and whitespace (6463436)

## v1.7.46 (2026-01-07)

### Chore

- chore: Update video MIME types and Safari error handling (e9db8e6)

## v1.7.45 (2026-01-07)

### Style

- style: Enable CSS code splitting and use esbuild for minification (20bd425)

## v1.7.44 (2026-01-07)

### Feat

- feat: Enhance video duration handling (033399d)
- feat: Add responsive pagination size and sibling count (b4a7282)

### Build

- build: Optimize vendor bundle splitting (8ff1962)

### Test

- test: update translations tests for async functions (114ee3d)

## v1.7.43 (2026-01-07)

### Feat

- feat: add pre-signed URLs for cloud video and thumbnail (19f57cb)
- feat: Add video prefetch optimization on hover (1e49db2)
- feat: Add video prefetch functionality (5c6afda)

### Refactor

- refactor: Improve code formatting for server.ts (59ac4dd)

## v1.7.42 (2026-01-06)

### Refactor

- refactor: Improve formatting for server.ts and useVideoLoading.ts (c89285e)

## v1.7.41 (2026-01-06)

### Feat

- feat: Add video streaming optimizations (ff3b0e3)

### Fix

- fix: Update API_URL environment variable retrieval (e09550a)

### Chore

- chore: Update build date in Vite config and Footer component (654285b)

## v1.7.40 (2026-01-06)

### Feat

- feat: Add fallback copy function for copying link (35ec579)

## v1.7.39 (2026-01-06)

### Feat

- feat: Add keyboard shortcuts for seeking left and right (cd50f0c)
- feat: Add useSettings hook for dynamic website title (c82b9f0)
- feat: Add functionality to copy video link with snackbar feedback (b13dd0e)

### Refactor

- refactor: Remove unused 'collections' prop from VideoCard (1e41d0c)

## v1.7.38 (2026-01-06)

### Feat

- feat: Add functionality to save author files and improve error logging (e6019dd)

## v1.7.37 (2026-01-06)

### Feat

- feat: Add functionality to save author files to collection (023f27c)
- feat: move author videos to collection (8defbc3)

### Refactor

- refactor: Improve error logging in storage service functions (4ec4926)

## v1.7.36 (2026-01-05)

### Feat

- feat: add pause subscription/continous task feature (ff78ddf)

### Style

- style: Update resolution limits in YtDlpSettings (de3a65f)

### Chore

- chore: remove unnecssary files (e6b612b)

## v1.7.35 (2026-01-05)

### Fix

- fix: Update SOCKS proxy URL for remote DNS resolution (afb4e20)

## v1.7.34 (2026-01-04)

### Feat

- feat: Add isVisitor check to BasicSettings and useVideoProgress (3e44960)

### Feat

- feat: Add refetchOnMount option to DownloadProvider (91d53f0)

## v1.7.33 (2026-01-04)

### Feat

- feat: Add support for SOCKS5 proxies in axios config (695489d)

### Refactor

- refactor: Add default timeout for thumbnail downloads (494b85d)

### Chore

- chore: update doc (a4eaaa3)

## v1.7.32 (2026-01-04)

### Style

- style: Update cookie security settings for better usability (46c8d77)

## v1.7.31 (2026-01-04)

### Feat

- feat: Implement helper for selecting best m3u8 URL (f76acfd)
- feat: Add executeYtDlpJson function (98ec0b3)

### Refactor

- refactor: Update axios configuration for downloading subtitles (c995eb3)

## v1.7.30 (2026-01-04)

### Test

- test: Update mock SettingsPage test to include refetch (eeac567)

### Style

- style: Improve comments for YtDlpSettings file (e7bdf18)

### Test

- test: Add file_location test and mock settings in ytdlpVideo (a5e82b9)

## v1.7.29 (2026-01-03)

### Feat

- feat: Enable visitor user with password option (ccd2729)
- feat: enhance visitor mode (e18f49d)
- feat: enhance visitor mode (13de853)
- feat: enhance visitor mode (76d4269)
- feat: Add visitor mode in LoginPage component (44b2454)

### Test

- test: Add role to response in passwordController tests (a9f7864)

## v1.7.28 (2026-01-03)

### Refactor

- refactor: Improve m3u8 URL selection strategy (3717296)

## v1.7.27 (2026-01-03)

### Feat

- feat: Add endpoint for retrieving reset password cooldown (092a79f)
- feat: Add WebAuthn error translations (9296390)

## v1.7.26 (2026-01-03)

### Feat

- feat: Add script to reset password securely (1b9451b)
- feat: Add allowResetPassword setting and UI components (9968268)
- feat: Add password login permission handling (ce544ff)

## v1.7.25 (2026-01-02)

### Feat

- feat: add passkey feature (6fdfa90)

### Refactor

- refactor: Update formatUtils to use formatRelativeDownloadTime function (c9657ba)

## v1.7.24 (2026-01-01)

### Refactor

- refactor: Explicitly preserve network-related options (90a2445)

## v1.7.23 (2026-01-01)

### Feat

- feat: Add logic to refresh thumbnail with random timestamp (6bbb40e)
- feat: Add reset password route and update dependencies (c00b552)

### Feat

- feat: Add reset password route (845e184)

### Fix

- fix: backend/package.json & backend/package-lock.json to reduce vulnerabilities (b0428b9)

## v1.7.22 (2025-12-30)

### Feat

- feat: Add risk command scanning for hook uploads (c32fa3e)

### Refactor

- refactor: Improve handling of absolute paths in security functions (351f187)

## v1.7.21 (2025-12-30)

### Feat

- feat: Add hook functionality for task lifecycle (6f1a1cd)
- feat: add task hooks (8ac9e99)

## v1.7.20 (2025-12-30)

### Chore

- chore: Update language support to include Russian and update api document (b204fc5)

## v1.7.19 (2025-12-29)

### Test

- test: improve frontend test coverage (cb808a3)
- test: improve backend test coverage (3a16577)

## v1.7.18 (2025-12-29)

### Refactor

- refactor: reorgnize settings page (f812fe4)

## v1.7.17 (2025-12-29)

### Feat

- feat: Update version to 1.7.17 and add CollapsibleSection (e56db6d)

### Style

- style: Improve formatting in DownloadsMenu component (094e628)

### Test

- test: remove unnecessary text assertions (c9e15a7)

## v1.7.16 (2025-12-29)

### Feat

- feat(api): Add system controller and version check endpoint (db3d917)
- feat: Add pause on focus loss functionality (a664baf)

### Style

- style: Update spacing to use Grid component in UpNextSidebar (21c3f4c)

## v1.7.15 (2025-12-29)

### Feat

- feat: Add cloud storage redirect functionality (b52547b)

### Refactor

- refactor: Remove unnecessary cache flag from Docker build commands (5422e47)

## v1.7.14 (2025-12-29)

### Style

- style: update import statements in test files (01292ce)

### Test

- test(useVideoHoverPreview): Add hover delay for desktop (694b4f3)
- test: Add unit tests for cloud storage utils and URL validation (5b78b8a)
- test: Implement Missing Tests (37a57dc)
- test(SubscriptionModal): Add subscription modal tests (aaa5a46)
- test: Add unit tests for new components and features (0acbcb7)
- test: Add unit tests for video card utils and player utils (0e42c65)
- test(useViewMode): add hook for managing view mode (80c6efd)
- test: Add unit tests for various utils functions (c998780)

## v1.7.13 (2025-12-28)

### Chore

- chore: Prune Docker builder cache for space optimization (3e18cc2)

### Test

- test: improve test coverage (a01ec2d)

## v1.7.12 (2025-12-28)

### Fix

- fix: fix task cleanup test (6d07967)

## v1.7.11 (2025-12-28)

### Feat

- feat: add HomeHeader, HomeSidebar, VideoGrid components (00b192b)
- feat: Add custom hooks for managing modals and mutations (128624b)

### Fix

- fix: Update VideoPlayer to handle null src value (05df7e2)

### Refactor

- refactor: Improve error handling in delete operation (7002387)
- refactor: Remove duplicate code for getting poster thumbnail URL (630ecd2)
- refactor: Reorder import statements for consistency (fb3a627)
- refactor: refactor bilibiliVideo.ts (a1289d9)
- refactor: refactor videoplayer page (8a00ef2)
- refactor: refactor videocard (ea9ead5)

### Style

- style: Improve code formatting and indentation (a4a24c0)

### Test

- test: improve test coverage (a1ede96)
- test: Mock database and dependencies in taskCleanup.test file (6d07967)

## v1.7.10 (2025-12-28)

### Refactor

- refactor: Improve file streaming with cleanup and error handling (b76e699)

## v1.7.9 (2025-12-28)

### Fix

- fix: exclude uploads directory from docker build (73b4fe0)

### Refactor

- refactor: Refactor and improve code formatting (1d3f024)

### Style

- style: Improve code formatting and add error retries (d0c316a)

## v1.7.8 (2025-12-27)

### Refactor

- refactor: refactor collection (7f0d340)
- refactor: refactor collection (286401c)
- refactor: Consolidate file moving operations into file manager (56662e5)
- refactor: breakdown settingsController (63ea6a1)
- refactor: breakdown VideoControls (d33d3b1)

## v1.7.7 (2025-12-27)

### Feat

- feat: Add functionality to clear finished tasks (604ff71)

### Refactor

- refactor: breakdown continuousDownloadService (68d4b8a)

## v1.7.6 (2025-12-27)

### Feat

- feat: Add poster prop to VideoControls component (3632151)

### Refactor

- refactor: Update error logging in video download tracking functions (db16896)
- refactor: Update yt-dlp to use Node.js runtime alternative (6d04ce4)

## v1.7.5 (2025-12-27)

### Refactor

- refactor: Add centralized API client and query configuration (3d0bf34)

## v1.7.4 (2025-12-27)

### Refactor

- refactor: Improve video memory management and error handling (27db579)

## v1.7.3 (2025-12-27)

### Feat

- feat: Add function to configure SQLite database (0ec8478)

## v1.7.2 (2025-12-27)

### Feat

- feat: Allow access CloudFlare tunnel in visitor mode (2902ba8)

## v1.7.1 (2025-12-26)

### Fix

- fix: Add missing dependencies for canvas in Dockerfile (c8a199c)

## v1.7.0 (2025-12-26)

### Fix

- fix: upgrade vulnerabilities; enhance security (aa8e8f0)

### Refactor

- refactor: Update paths and imports in controllers (1d97659)

## v1.6.49 (2025-12-26)

### Feat

- feat: Add lazy loading attribute to images (9a955fa)
- feat: add youtube playlist download feature (e5fcf66)

### Refactor

- refactor: Configure QueryClient with memory management settings (e03db8f)

### Docs

- docs: Update localization files with new content (0553bc6)

### Test

- test: Improve clipboard functionality and axios mocking (6296f0b)

## v1.6.48 (2025-12-26)

### Chore

- chore: Update docker-compose files and configurations (33fa090)

### Refactor

- refactor: Improve cloud thumbnail generation with retry mechanism and optimized ffmpeg parameters

## v1.6.47 (2025-12-25)

### Fix

- fix: Fix API URL in frontend (1d2f9db)

### Feat

- feat: Add Cloudflare Tunnel integration (431e716)
- feat: Add Cloudflare Tunnel settings and service (508daae)

## v1.6.46 (2025-12-25)

### Feat

- feat: Add cloud thumbnail cache functionality (85b34ec)

## v1.6.45 (2025-12-25)

### Feat

- feat: Add new player utilities and update video player components (1f85b37)
- feat: Add incrementView function to VideoContext (0225912)

## v1.6.44 (2025-12-25)

### Feat

- feat: Add multi-architecture support and manifests creation (dec45d4)

## v1.6.43 (2025-12-24)

### Feat

- feat: Add count of videos added from cloud scan (7af272a)

### Refactor

- refactor: Update VideoCard and VideoActionButtons to use async/await for getVideoUrl function (853e7a5)

## v1.6.42 (2025-12-23)

### Feat

- feat: Add hide video for visitor mode feature
- feat: Add translations for hide video feature in all supported languages
- feat: Add database migration for hidden video field

## v1.6.41 (2025-12-23)

### Feat

- feat: Add "Download all previous videos" option when subscribing to authors
- feat: Add continuous download tasks for downloading all previous videos from subscribed authors
- feat: Add task management UI in SubscriptionsPage with progress tracking, cancel, and delete functionality
- feat: Add translations for continuous download tasks in all supported languages

### Fix

- fix: Fix subscription disappearing issue by adding race condition protection and verification before updates
- fix: Improve subscription update logic to prevent concurrent processing and silent failures

### Refactor

- refactor: Update subscription service to update lastCheck before download to prevent concurrent processing
- refactor: Improve error handling and logging in subscription check process

## v1.6.40 (2025-12-23)

### Refactor

- refactor: Update author URL decoding in subscriptionService (9f2dd1a)

## v1.6.39 (2025-12-23)

### Feat

- feat: Add deleteVideos function in VideoContext (faf09f4)

## v1.6.38 (2025-12-23)

### Feat

- feat: Implement SortControl component for sorting videos (f2cd4c8)
- feat: Update deleteVideo function signature (1712a0b)

## v1.6.37 (2025-12-23)

### Refactor

- refactor: Improve thumbnail uploading and path handling (3608296)

## v1.6.36 (2025-12-23)

### Refactor

- refactor: Improve readability of file search function (e6a8e94)
- refactor(urlSigner): Improve file search logic for getFileUrlsWithSign function (fd97f20)

## v1.6.35 (2025-12-22)

### Refactor

- refactor: Improve file search logic for getFileUrlsWithSign function (e2991f9)

## v1.6.34 (2025-12-22)

### Feat

- feat: Add infinite scroll and video columns settings (fefe603)

### Style

- style: Update paths in comments and documentation (54537b8)

## v1.6.33 (2025-12-22)

### Style

- style: Update Discord invite link in README files (6e4a4f5)

## v1.6.32 (2025-12-22)

### Chore

- chore: update bgutil-ytdlp-pot-provider submodule (d59617c)

## v1.6.31 (2025-12-22)

### Feat

- feat: Add security measures and URL validation (bbea5b3)

## v1.6.30 (2025-12-22)

### Feat

- feat: Add support for multiple scan paths in cloud storage (31b2d05)
- feat: Add function to check if file exists before upload (2816ea1)

### Refactor

- refactor: Reorganize imports in cloudScanner.ts (d96c785)

## v1.6.29 (2025-12-21)

### Style

- style: Improve cloud drive settings URL handling (8e6dd5c)
- style: Remove unnecessary comment and white space (765b8de)

## v1.6.28 (2025-12-21)

### Feat

- feat: Add two-way sync for cloud storage (bc86d48)

### Refactor

- refactor: breakdown CloudStorageService (2a50d96)

## v1.6.27 (2025-12-21)

### Feat

- feat: Improve error handling and logging in download process (8982c11)

### Refactor

- refactor: Improve finding or creating collections in downloadVideo function (d366123)
- refactor: Improve video part skipping and processing (e4a34ac)
- refactor: Improve URL validation in CloudDriveSettings (b5bc532)

## v1.6.26 (2025-12-20)

### Feat

- feat: Add paste functionality to search input (81d4a71)
- feat: Add new features and improve styles (02e9b32)

## v1.6.25 (2025-12-20)

### Feat

- feat: Add logic to check if video is new (bfc2fe8)
- feat: Add support for Twitter/X URL with Safari compatibility (70c8538)

### Style

- style: Improve touch screen compatibility (9823e63)

## v1.6.24 (2025-12-20)

### Feat

- feat: Add functionality to format, rename, and store video files (24078d5)
- feat: Add new features to improve file handling (441fd12)

## v1.6.23 (2025-12-20)

### Feat

- feat: Add syncToCloud feature with progress updates (10c2fe2)
- feat: Implement request coalescing for getSignedUrl (a0ba15a)

## v1.6.22 (2025-12-19)

### Feat

- feat: Add mobile scroll to top button and gradient header background (b637a66)

## v1.6.21 (2025-12-18)

### Fix

- fix: Only load thumbnails from cloud storage when video is in cloud storage (prevents 403 errors for local videos)

## v1.6.20 (2025-12-19)

### feat

- feat: Add useCloudStorageUrl hook for cloud storage paths

### Fix

- style: Fix indentation issues in settingsController and SettingsPage

## v1.6.19 (2025-12-18)

### Feat

- feat: Add public URL field in settings and services (4144038)

## v1.6.18 (2025-12-18)

### Feat

- feat: Add savedVisitorMode to GeneralSettings (e684118)
- feat: add visitor mode (read only) (60a02e8)

### Refactor

- refactor: Remove commented-out code for password verification (775d024)

## v1.6.17 (2025-12-18)

### Feat

- feat: Add video deletion functionality (8719186)
- feat: Add VideoKebabMenuButtons component (cf5a48a)

### Style

- style: Improve VideoCard layout styling and responsiveness (dfd4310)

### Test

- test: Pass delete handler to menu in VideoCard (a20964e)

## v1.6.16 (2025-12-18)

### Style

- style: Make video thumbnails edge-to-edge on mobile view while maintaining vertical spacing between cards

## v1.6.15 (2025-12-18)

### Performance

- perf: Store channel URL in database to avoid unnecessary yt-dlp calls when opening video player pages
- perf: Update getAuthorChannelUrl endpoint to check database first before fetching from YouTube/Bilibili API

### Feat

- feat: Add channelUrl field to videos table schema
- feat: Extract and save channel URL during video download for YouTube and Bilibili videos

## v1.6.14 (2025-12-18)

### Fix

- fix: Fix Openlist cloud storage video and thumbnail display issues by fetching sign information and building correct URLs
- fix: Update frontend to support full URLs (http:// or https://) for cloud storage paths

## v1.6.13 (2025-12-18)

### Fix

- fix: Add polling-based file watching to vite.config.js to prevent ENOSPC file watcher errors

### Docs

- docs: Add troubleshooting section for file watcher limit (ENOSPC) errors in getting-started documentation

## v1.6.12 (2025-12-17)

### Feat

- feat: Add restore from last backup database functionality (a1b2c3d)

## v1.6.11 (2025-12-17)

- feat: Add translations for restore feature and OK button to all languages (e4f5g6h)

## v1.6.10 (2025-12-17)

### Feat

- feat: Add cloud storage settings and connection test feature (7585e74)

## v1.6.9 (2025-12-16)

### Fix

- fix: Change js-runtime from node to deno (recommended by yt-dlp) and add deno installation to Dockerfile

## v1.6.8 (2025-12-16)

### Feat

- feat: Add external player options to VideoActionButtons (b57e9df)

### Refactor

- refactor: Simplify handling of extractorArgs in ytdlpConfig (422701b)

### Style

- style: Update button styles and add kebab menu for mobile (65b749d)
- style: Update styles for VideoAuthorInfo and VideoTags (22d625b)

## v1.6.7 (2025-12-16)

### Feat

- feat: Add subscribe functionality to VideoPlayer page (4624d12)
- feat: Add function to get author channel URL (a7a4eae)

### Refactor

- refactor: Update quotation marks to use double quotes consistently (6430605)

### Docs

- docs: Update documentation (0ba6e20)

## v1.6.6 (2025-12-16)

### Fix

- fix: Prevent accidental tag loss when saving settings (preserve existing tags when undefined or empty array sent)

## v1.6.5 (2025-12-16)

### Feat

- fix: Add build dependencies for native modules (df8d279)

## v1.6.4 (2025-12-15)

### Feat

- feat: Add functionality to reset password and handle wait time (c1d898b)
- feat: Implement core video download function using yt-dlp (b4277dd)
- feat: Add new header components and functionality (87f8d60)
- feat: Add ActiveDownloadsTab, CustomTabPanel, HistoryItem, HistoryTab, QueueTab components (a0bb415)
- feat: Added components for video title editing, rating, tags, author info, description, and metadata (abb79d4)

### Refactor

- refactor: breakdown downloaders and controllers (c748651)
- refactor: breakdown storageServive (3698d45)

### Style

- style: Remove unused imports and variables (4fb1c1c)

### Test

- test: Update video controller tests and downloader tests (748c80c)

## v1.6.3 (2025-12-15)

### Fix

- fix: Fix pipeline test error

## v1.6.2 (2025-12-15)

### Fix

- fix: Update version number in Footer test

## v1.6.1 (2025-12-15)

### Test

- test: improve overall test coverage

## v1.6.0 (2025-12-15)

### Feat

- feat: Add detailed logging for subtitle download process (ea46066)
- feat: Implement getVideoInfo and downloadVideo for Bilibili (f864b90)

### Refactor

- refactor: Simplify Bilibili subtitle download logic (8279e64)
- refactor: Update response format for backward compatibility (e82ead6)
- refactor: refactor controller (4e0dd4c)
- refactor: refactor downloader (07ca438)

## v1.5.14 (2025-12-14)

### Feat

- feat: Add functionality to move thumbnails to video folder (dd94d80)

## v1.5.13 (2025-12-14)

### Refactor

- refactor: Update default and YouTube video formats for compatibility (0444527)

## v1.5.12 (2025-12-14)

### Refactor

- refactor: Update yt-dlp installation and fix cookies usage (5aff222)

## v1.5.11 (2025-12-14)

### Refactor

- refactor: Update merge output format handling (98694d5)

### Style

- style: Remove unused onSave function and related logic (59a890a)

## v1.5.10 (2025-12-14)

### Feat

- feat: Add discriminated union types for download errors (4df83c9)

## v1.5.9 (2025-12-14)

### Test

- test: Add mock for storageService.checkVideoDownloadBySourceId (358c04b)

## v1.5.8 (2025-12-13)

### Feat

- feat: Update YtDlpSettings to include onSave callback (c704e1a)
- feat: Improve MissAV video ID extraction logic (4e6291d)

### Refactor

- refactor: Update yt-dlp downloader script for flexibility (2d1b737)

## v1.5.7 (2025-12-12)

### Feat

- feat: Add option to move subtitles to video folder (72b0e7e)

## v1.5.6 (2025-12-12)

### Feat

- feat: Add proxy only for YouTube setting (98a0911)

## v1.5.5 (2025-12-12)

### Feat

- feat: Implement loading more search results (9b9fdc1)
- feat: Add state management for video download status (3ae277b)
- feat: Add MissAVDownloader tests and extract author from URL (0f23220)

## v1.5.4 (2025-12-11)

### Feat

- feat: Add showYoutubeSearch feature (0976bea)

### Refactor

- refactor: Improve autosave functionality and settings comparison (da3221f)

## v1.5.3 (2025-12-10)

### Feat

- feat: Add external player integration for video playback (15b3900)
- feat: Add BilibiliDownloader methods for author info & video (7c40f1c)
- feat: Add theme context provider for global theme management (b3a01ea)

## v1.5.2 (2025-12-10)

### Feat

- feat: add yt-dlp config (db94ed0)

### Docs

- docs: Update yt-dlp utils for Bilibili network settings (c52721c)

## v1.5.1 (2025-12-10)

### Test

- test: Update expect calls in downloadService tests (84b36bf)

## v1.5.0 (2025-12-10)

### Feat

- feat: Add yt-dlp functionality and improve code readability (4cda9d3)
- feat: Add yt-dlp download functionality and helpers (b10e1f8)

### Refactor

- refactor: Improve cancellation error handling and file cleanup (60f58d0)
- refactor: Improve code readability and maintainability (7d17f70)
- refactor: optimize download manage page (dfeec2b)
- refactor: use yt-dlp instead of wrapper (9f4716f)

## v1.4.19 (2025-12-09)

### Feat

- feat: Add sorting functionality for videos on Home page (ee813b3)

### Refactor

- refactor: Improve code readability and structure (6b50d50)
- refactor: Update translations for "downloading" and "poweredBy" (6d6dba2)

### Docs

- docs: Update sorting translations (ab1c931)

## v1.4.18 (2025-12-09)

### Feat

- feat: Add video description support for Bilibili and YtDlp (4d88066)

## v1.4.17 (2025-12-09)

### Feat

- feat: Add functionality to format legacy filenames (2dbc47f)
- feat: Add formatVideoFilename helper function (fd70120)

## v1.4.16 (2025-12-08)

### Docs

- docs: Update localization messages for link copy status (7821851)

## v1.4.15 (2025-12-08)

### Feat

- feat: Add itemsPerPage setting to GeneralSettings (bc520dc)
- feat: Add websiteName field to settings and UI (56c7643)

## v1.4.14 (2025-12-08)

### Chore

- chore: Add release notes for version 1.4.13 (b095a68)
- chore(release): Update package-lock versions to 1.4.13 (e8acd13)

## v1.4.13 (2025-12-08)

### Fix

- fix: fix potential issue; update docs (b1cdf12)
- fix: Update package versions to 1.4.12 in lock files (f1ef1d0)

## v1.4.12 (2025-12-08)

### Fix

- fix: Update backend and frontend package versions to 1.4.11 (fadfd0b)

### Test

- test: Add additional test coverage for video download handling (8888b4d)

## v1.4.11 (2025-12-08)

### Feat

- feat: Add previously deleted video localization (fee82d5)
- feat: add delete history detect (397d003)
- feat: Add downloadId parameter for progress monitoring (a265d94)

### Fix

- fix: Update backend and frontend package versions to 1.4.10 (8b33392)

## v1.4.10 (2025-12-08)

### Fix

- fix: Update package versions to 1.4.9 in lock files (56cd662)

### Refactor

- refactor: Update MissAV download logic to include 123av (d772916)

## v1.4.9 (2025-12-08)

### Feat

- feat: Improve MissAVDownloader methods and error handling (59ea919)

### Fix

- fix: Update backend and frontend package versions to 1.4.7 (8dcd7ab)

### Refactor

- refactor: missav use yt-dlp (386bf2b)

## v1.4.7 (2025-12-07)

### Fix

- fix: Update backend and frontend package versions to 1.4.6 (45c8bb8)

### Style

- style: Add ReplayIcon and improve button layout (0ae5fe0)

## v1.4.6 (2025-12-06)

### Fix

- fix: Update backend and frontend package versions to 1.4.5 (be8e1e7)

### Style

- style: Add zIndex to VideoCard styles (12c4dd2)

## v1.4.5 (2025-12-06)

### Fix

- fix: Update GitHub Actions Workflow Status link (bf21813)
- fix: Update default branch name to 'master' in workflows and badges (67d4900)
- fix: Update package versions to 1.4.4 (24cb067)

### Docs

- docs: Add Skeleton loading for VideoCard and UpNextSidebar (e052edb)

### Style

- style: Update default branch name to 'master' in CONTRIBUTING.md and RELEASING.md (78e2f1d)

### Test

- test: Fix test case count mismatch in storageService test (0644cd5)

## v1.4.4 (2025-12-05)

### Fix

- fix: Update package versions to 1.4.3 (1e0680a)

### Style

- style: Update favicon image URLs in HTML and SVG files (8fdc638)

## v1.4.3 (2025-12-05)

### Feat

- feat: Add 'history' view mode to Home page (7c8ab4e)

### Fix

- fix: Update backend and frontend package versions to 1.4.2 (0950d33)

### Style

- style: Improve button styling in VideoInfo component (b9266d7)

## v1.4.2 (2025-12-05)

### Feat

- feat: Add support for deleting cookies (240c3a2)

### Fix

- fix: Update package versions to 1.4.1 (7b76b20)

## v1.4.1 (2025-12-05)

### Fix

- fix: Update backend and frontend package versions to 1.4.0 (ecf6e86)

### Style

- style: Improve UI layout in VideoCard and UpNextSidebar (5829d84)

## v1.4.0 (2025-12-05)

### Feat

- feat: Add formatDuration and formatSize functions (9225c78)
- feat: Add SearchPage component and route (02fc034)
- feat: Add file scanning and deletion functionality (1a93b15)

### Fix

- fix: Update backend and frontend package versions to 1.3.19 (8b2e41c)

### Refactor

- refactor: breakdown files to components (5e97696)
- refactor: Update scan confirmation messages (9569c00)

## v1.3.19 (2025-12-04)

### Feat

- feat: Add autoPlayNext feature (7246d59)
- feat: Add expand/collapse functionality to video title (84ccf0d)

### Fix

- fix: Update backend and frontend package versions to 1.3.18 (bf4eccd)

## v1.3.18 (2025-12-04)

### Feat

- feat: Add subtitle language selection in video controls (febebc5)
- feat: bilibili subtitle download (8b660cd)

### Fix

- fix: Update package versions to 1.3.17 (9e0a0a3)

## v1.3.17 (2025-12-04)

### Fix

- fix: Update backend and frontend package versions to 1.3.16 (25502bb)

### Refactor

- refactor: Update handleVideoSubmit function signature (69e0263)

### Style

- style: Update Tabs component in DownloadPage (e3831fb)

## v1.3.16 (2025-12-04)

### Feat

- feat: Add nodemon configuration for TypeScript files (84f0b48)

### Fix

- fix: Update backend and frontend package versions to 1.3.15 (26c5ddc)

### Other

- Remove duplicate Discord badge (47e8c5b)

## v1.3.15 (2025-12-03)

### Fix

- fix: Update package versions to 1.3.14 (0560ce6)

### Refactor

- refactor: Update runMigrations to be an async function (efa8a7e)

## v1.3.14 (2025-12-03)

### Fix

- fix: Update package versions to 1.3.10 (fec1d6c)

### Style

- style: Update video preview image link in README files (d6d6824)

## v1.3.10 (2025-12-02)

### Feat

- feat: Add logic to organize videos into collections (e96b4e4)
- feat: Add documentation for API endpoints and directory structure (eed2458)

### Fix

- fix: Update package versions to 1.3.9 in lock files (63914a7)

### Docs

- docs: Update deployment instructions in README (10d6933)

## v1.3.9 (2025-12-02)

### Feat

- feat: Add subtitles support and rescan for existing subtitles (a6920ef)

### Fix

- fix: Update backend and frontend package versions to 1.3.8 (12858c5)

## v1.3.8 (2025-12-02)

### Fix

- fix: Update route path for collection in App component (0cf2947)
- fix: Update backend and frontend versions to 1.3.7 (9c48b5c)

### Refactor

- refactor: Update download history logic to exclude cancelled tasks (75b6f89)

## v1.3.7 (2025-12-02)

### Feat

- feat: Add bgutil-ytdlp-pot-provider integration (26184ba)

### Fix

- fix: Update versions to 1.3.5 and revise features (04790fd)

### Refactor

- refactor: Update character set for sanitizing filename (1e5884d)

### Docs

- docs: Update README with Python and yt-dlp installation instructions (5341bf8)

## v1.3.5 (2025-12-02)

### Feat

- feat: subscription for youtube platfrom (6a42b65)
- feat: subscription for youtube platfrom (7caa924)

### Fix

- fix: Update package versions to 1.3.4 (50ae086)

## v1.3.4 (2025-12-01)

### Fix

- fix: Update package-lock.json versions to 1.3.3 (1d421f7)

### Refactor

- refactor: Update VideoCard to handle video playing state (b49bfc8)

## v1.3.3 (2025-12-01)

### Feat

- feat: Add hover functionality to VideoCard (26fd63e)
- feat: Add pagination and toggle for sidebar in Home page (f20ecd4)
- feat: Add upload and scan modals on DownloadPage (7969412)
- feat: Add batch download feature (c88909b)

### Fix

- fix: Update package versions to 1.3.2 in lock files (618d905)

### Style

- style: Update Header component UI for manageDownloads (ae8507a)

## v1.3.2 (2025-11-30)

### Feat

- feat: Add Cloud Storage Service and settings for OpenList (cffe231)

### Fix

- fix: Update package versions to 1.3.1 (19383ad)

## v1.3.1 (2025-11-29)

### Feat

- feat: Update versions and add support for more sites (56557da)

### Refactor

- refactor: Remove unnecessary youtubedl call arguments (f2b5af0)

## v1.3.0 (2025-11-28)

### Fix

- fix: Update backend and frontend package versions to 1.2.5 (d1ceef9)

### Refactor

- refactor: Update YouTubeDownloader to YtDlpDownloader (fc070da)

## v1.2.5 (2025-11-27)

### Fix

- fix: Update package versions to 1.2.4 (bc3ab6f)

### Style

- style: Improve speed calculation and add version in footer (710e85a)

## v1.2.4 (2025-11-27)

### Feat

- feat: Add support for multilingual snackbar messages (6621be1)

### Fix

- fix: Update package versions to 1.2.3 (10d5423)

## v1.2.3 (2025-11-27)

### Feat

- feat: Add last played timestamp to video data (0009f7b)
- feat: Add file size to video metadata (591e85c)

### Fix

- fix: Update package versions to 1.2.2 (d9bce6d)

### Other

- Add image to README-zh.md and enhance layout (610bc61)
- Add image to README and enhance demo section (70defde)

## v1.2.2 (2025-11-27)

### Feat

- feat: Add new features and optimizations (8c33d29)

### Fix

- fix: Update package versions to 1.2.1 (3ad06c0)

## v1.2.1 (2025-11-26)

### Feat

- feat: Introduce AuthProvider for authentication (f418024)
- feat: refactor with Tanstack Query (350cacb)

### Fix

- fix: Update package versions to 1.2.0 (1fbec80)

## v1.2.0 (2025-11-26)

### Feat

- feat: Add file_size column to videos table (0f36b4b)
- feat: download management page (3933db6)
- feat: Add tags functionality to VideoContext and Home page (f22e103)
- feat: Add background backfill for video durations (5684c02)
- feat: Add view count and progress tracking for videos (ecc1787)
- feat: Add functionality to refresh video thumbnail (f021fd4)

### Docs

- docs: Remove legacy \_journal.json file and add videos list (cac5338)

### Style

- style: Update component styles and minor refactorings (c5d9eaa)

## v1.0.1 (2025-11-25)

### Feat

- feat: Add release script for versioning and tagging (9cb674d)
- feat: Update Dockerfile for production deployment (46a58eb)
- feat: add more languages (72aab10)
- feat: Add toggle for view mode in Home page (b725a91)
- feat: Add tags support to videos and implement tag management (f0568e8)
- feat(frontend): enable title editing in VideoPlayer (2779595)
- feat: Add option to delete legacy data from disk (b2244bc)
- feat: Add Dockerignore files for backend and frontend (89a1451)
- feat: migrate json file based DB to sqlite (f03bcf3)
- feat: Add MissAV support and new features (e739901)
- feat: add MissAV support (046ad4f)
- feat: Add fullscreen functionality (6e2d648)
- feat: Add collection translation for CollectionCard (fc9252e)
- feat: Add AnimatedRoutes component for page transitions (1292777)
- feat: add rating; UI adjustment (d25f845)
- feat: Add settings functionality and settings page (c9d683e)
- feat: Add Footer component (395f085)
- feat: Add video upload functionality (d1285af)
- feat: Add video upload functionality (0fcd886)
- feat: Add functionality to fetch and display video comments (8978c52)
- feat: Add pagination logic and controls for videos (0e2a0a7)
- feat: Add snackbar notifications for various actions (e0b1f59)
- feat: Add confirmation modals for video and collection actions (8e65f40)
- feat: Add Bilibili collection handling functionality (63bce0e)
- feat(Home): Add reset search button in search results (23bd6d7)
- feat: Add options to delete videos with a collection (6f77ee3)
- feat: Add video management functionality (390d3f4)
- feat: Add active downloads indicator (1fd06af)
- feat: Customize build configuration with environment variables (2c15fc8)
- feat: Add Chinese translation in README and README-zh file (d01cd7f)
- feat: Add Bilibili video download support and frontend build fix (6d64f5d)
- feat(frontend): Add search functionality to homepage (a45babd)
- feat: Add Bilibili multi-part download functionality (b09504d)
- feat: Initialize status.json for tracking download status (e1c8292)
- feat: Add delete collection modal (0f14404)
- feat: Add server-side collection management (4ea5328)
- feat: Add URL extraction and resolution functions (61d251a)

### Fix

- fix: Update key event from onKeyPress to onKeyDown (12213fd)
- fix: Update CMD to run compiled TypeScript code (3238718)
- fix: Update frontend and backend URLs to new ports (15d71f5)

### Refactor

- refactor: Improve video handling in collectionController (2b6b4e4)
- refactor: Update frontend and backend URLs for Docker environment (f70f415)
- refactor: Improve comments section toggling logic (32ea97c)
- refactor with MUI (eb53d29)
- refactor with TypeScript (11bd2f3)
- refactor backend (fa0f063)
- refactor: Update bilibili URL regex pattern (bbdc78d)

### Docs

- docs: Update deployment instructions and Docker scripts (8985c3d)
- docs: Update deployment guide with server deployment option (742447f)

### Style

- style: Update branch name to 'master' in release script (a89eda8)
- style: Update settings and grid sizes in frontend pages (81ec7a8)
- style: Update styles for better spacing and alignment (9d78f7a)
- style: Add useMediaQuery hook for responsiveness (018e0b1)
- style: Update button variants to outlined in modals (b6231d2)
- style: Refactor header layout for mobile and desktop (7a847ed)
- style: Add responsive viewport meta tag and css rules (534044c)
- style: Update VideoCard component props and logic (d97bbde)
- style: Update video player page layout and styling (f9754c8)

### Test

- test: remove coverage files (cc522fe)
- test: create backend test cases (20ab002)

### Chore

- chore: Create necessary directories and display version information (0726bba)
