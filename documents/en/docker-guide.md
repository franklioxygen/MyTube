# Docker Deployment Guide for MyTube

This guide provides step-by-step instructions to deploy [MyTube](https://github.com/franklioxygen/MyTube "null") using Docker and Docker Compose. The repository includes QNAP-oriented compose files; update the volume paths to match your environment or use the sample below.

> [!NOTE]
> **Multi-Architecture Support:** The official images support both **amd64** (x86_64) and **arm64** (Apple Silicon, Raspberry Pi, etc.) architectures. Docker will automatically pull the correct image for your system.
>
> **Official GitHub Container Image:** `ghcr.io/franklioxygen/mytube:latest` (published by this repository's GitHub Actions workflow).
>
> **Image Size Note:** Backend images include the Deno runtime for yt-dlp JavaScript runtime support, which adds roughly ~90MB to image size.

## 🚀 Quick Start (Pre-built Images)

The easiest way to run MyTube is using the official pre-built images.

If you want to use the repository-provided default stack directly, run:

```bash
docker-compose -f stacks/docker-compose.yml up -d
```

### 1. Create a Project Directory

Create a folder for your project and navigate into it:

```
mkdir mytube-deploy
cd mytube-deploy
```

### 2. Create the `docker-compose.yml`

Create a file named `docker-compose.yml` inside your folder and paste the following content.

**Note:** This version uses standard relative paths (`./data`, `./uploads`). If you copy the repo’s `stacks/docker-compose.yml`, update the volume paths to match your host.

```yaml
services:
  backend:
    image: franklioxygen/mytube:backend-latest
    container_name: mytube-backend
    pull_policy: always
    restart: unless-stopped
    ports:
      - "5551:5551"
    networks:
      - mytube-network
    environment:
      - PORT=5551
      # Optional: run the backend as the same uid/gid as the host-side files.
      - PUID=${PUID:-1000}
      - PGID=${PGID:-1000}
      # Optional: disable the startup chown pass for bind mounts by setting 0.
      - MYTUBE_AUTO_FIX_PERMISSIONS=${MYTUBE_AUTO_FIX_PERMISSIONS:-1}
      # Optional: declare the admin trust boundary for this deployment.
      # Valid values: application | container | host
      - MYTUBE_ADMIN_TRUST_LEVEL=container
    volumes:
      - ./uploads:/app/uploads
      - ./data:/app/data
    # For OpenWrt/iStoreOS systems where bridge network cannot access internet,
    # uncomment the following lines to use host network mode:
    # network_mode: host
    # Then set NGINX_BACKEND_URL=http://localhost:5551 for frontend service

  frontend:
    image: franklioxygen/mytube:frontend-latest
    container_name: mytube-frontend
    pull_policy: always
    restart: unless-stopped
    ports:
      - "5556:5556"
    depends_on:
      - backend
    networks:
      - mytube-network
    environment:
      # Internal Docker networking URLs (Browser -> Frontend -> Backend)
      # In most setups, these defaults work fine.
      - VITE_API_URL=/api
      - VITE_BACKEND_URL=
      # For host network mode (when backend uses network_mode: host), set:
      # - NGINX_BACKEND_URL=http://localhost:5551
    # If backend uses host network mode, uncomment the following:
    # network_mode: host
    # And remove the ports mapping above

networks:
  mytube-network:
    driver: bridge
    # DNS configuration to help with network connectivity issues on OpenWrt/iStoreOS
    # If you still have issues accessing internet from containers, try:
    # 1. Add your router's DNS servers: dns: [8.8.8.8, 8.8.4.4]
    # 2. Or use host network mode for backend (see comments above)
    driver_opts:
      com.docker.network.bridge.enable_ip_masquerade: "true"
      com.docker.network.bridge.enable_icc: "true"
```

### 3. Start the Application

Run the following command to start the services in the background:

```
docker-compose up -d
```

### 4. Access MyTube

Once the containers are running, access the application in your browser:

- **Frontend UI:** `http://localhost:5556`
    
- **Backend API:** `http://localhost:5551`
    
## 🧩 Single-Container Mode (Frontend + Backend in One Container)

If you prefer a single container, use the backend-integrated image published to GHCR. This image already includes the built frontend static assets.

You can run the compose file included in this repository:

```
docker-compose -f stacks/docker-compose.single-container.yml up -d
```

By default, this stack keeps using the current host paths `../uploads` and `../data`
(relative to `stacks/`, meaning the repo-root `uploads/` and `data/` folders).
If you want a cleaner repo root or want to co-locate data with the backend folder,
override the host paths when starting compose:

```bash
MYTUBE_UPLOADS_DIR=../backend/uploads \
MYTUBE_DATA_DIR=../backend/data \
docker-compose -f stacks/docker-compose.single-container.yml up -d
```

Or use an equivalent standalone compose file:

```yaml
services:
  mytube:
    image: ghcr.io/franklioxygen/mytube:latest
    container_name: mytube
    pull_policy: always
    restart: unless-stopped
    ports:
      - "5551:5551"
    environment:
      - PORT=5551
      - PUID=${PUID:-1000}
      - PGID=${PGID:-1000}
      - MYTUBE_AUTO_FIX_PERMISSIONS=${MYTUBE_AUTO_FIX_PERMISSIONS:-1}
    volumes:
      - ${MYTUBE_UPLOADS_DIR:-./uploads}:/app/uploads
      - ${MYTUBE_DATA_DIR:-./data}:/app/data
```

Access both frontend and API through the same port:

- **Frontend UI:** `http://localhost:5551`
- **Backend API:** `http://localhost:5551/api`


## ⚙️ Configuration & Data Persistence

### Volumes (Data Storage)

The `docker-compose.yml` above creates two folders in your current directory to persist data:

- `./uploads`: Stores downloaded videos and thumbnails.
    
- `./data`: Stores the SQLite database and logs.
    

**Important:** If you move the `docker-compose.yml` file, you must move these folders with it to keep your data.

For the repo-provided single-container stack under `stacks/`, you can override the
host-side paths with `MYTUBE_UPLOADS_DIR` and `MYTUBE_DATA_DIR` without breaking
existing users who still rely on the default repo-root directories.

For new installs, consider keeping `uploads` as a bind mount but switching `/app/data` to a Docker named volume. SQLite is more reliable there because it avoids host filesystem ownership and ACL edge cases.

Example backend volume section:

```yaml
    volumes:
      - ./uploads:/app/uploads
      - mytube-data:/app/data
```

### Updating yt-dlp without rebuilding

Settings -> yt-dlp Configuration shows the yt-dlp version the backend actually
runs and, on `container` admin trust, offers an **Update yt-dlp** button.

Runtime updates no longer run `pip install -U` against the image Python
environment or a `--user` site. MyTube installs each update into a new
immutable directory under `/app/data/ytdlp/releases/` and only then atomically
replaces `/app/data/ytdlp/current.json`. Downloads that already started keep
using their original release; new jobs pick up the published one.

The managed store lives on the `/app/data` volume, so it survives
`docker compose down && up`, container recreation, and image upgrades.

Each release is a self-contained package directory of roughly 50-100 MB. MyTube
keeps the current release plus the two before it so a rollback is always
possible, and deletes older ones automatically once no download is still using
them. Budget a few hundred MB under `/app/data/ytdlp` on a long-lived install.

For a managed release, the path shown in Settings is the Python interpreter
MyTube runs (`<python> -m yt_dlp`), not a `yt-dlp` executable. That is expected:
the release is a package directory, not a standalone binary. When `YT_DLP_PATH`
is set, or when no managed release exists yet, Settings shows that executable
instead.

**Recreating from an older image is not a rollback.** `current.json` still
points at the last published managed release. To return to the image-pinned
binary:

1. Pin the image binary **before** deleting the store:

```yaml
environment:
  - YT_DLP_PATH=/usr/local/bin/yt-dlp
```

An absolute `YT_DLP_PATH` is treated as operator-managed: MyTube will not
auto-upgrade it and the **Update yt-dlp** button stays disabled.
`YT_DLP_PATH=yt-dlp` is not a hard pin.

2. Stop the service, then delete the managed store (this does not delete the
database or media):

Deleting the store from inside a *running* backend removes yt-dlp modules that
a download in progress may still be using, and a request arriving in the gap can
recreate the store before the pinned `YT_DLP_PATH` takes effect. Stop first:

For the default two-container stack (`backend` service):

```bash
docker compose stop backend
docker compose run --rm --no-deps --entrypoint sh backend -c 'rm -rf /app/data/ytdlp'
```

For the supplied single-container stack (`mytube` service):

```bash
docker compose -f stacks/docker-compose.single-container.yml stop mytube
docker compose -f stacks/docker-compose.single-container.yml run --rm --no-deps --entrypoint sh mytube -c 'rm -rf /app/data/ytdlp'
```

3. Recreate the service so Compose applies the new environment (a plain
`restart` does not apply Compose configuration changes):

```bash
# Default two-container stack
docker compose up -d --force-recreate backend

# Supplied single-container stack
docker compose -f stacks/docker-compose.single-container.yml up -d --force-recreate mytube
```

If you only want to drop a managed update and let MyTube rebuild a store from
PATH/image discovery (including stale auto-install), omit `YT_DLP_PATH` and
restart after deleting `/app/data/ytdlp`.

A leftover `/app/data/.home/.local` tree from older MyTube versions is unused
once a managed release is published (`PYTHONNOUSERSITE=1`). You may delete it
to reclaim disk, with the service stopped for the same reason as above:

```bash
docker compose stop backend
docker compose run --rm --no-deps --entrypoint sh backend -c 'rm -rf /app/data/.home/.local'
docker compose up -d backend
```

The bundled bgutil POT provider is not part of this update. Its Python plugin is
loaded from the image ahead of any pip copy, and its Node server ships with the
image, so bumping the provider requires a new image.

### Custom app icons

You can replace MyTube's icons with your own image: the browser tab icon, the icon a phone uses when MyTube is added to its home screen or installed as an app, and the logo in the header and on the login page.

**In Settings.** Go to **Settings → Interface & Display → General → App Icon** and choose **Upload Image**. Use a PNG, JPEG or WebP image up to 5 MiB, square and 512 × 512 or larger, with an opaque background; another shape is cropped to the middle. MyTube saves it as a 512 × 512 PNG and uses it for every icon for as long as it exists. **Restore Default** removes it and brings the MyTube icon back.

To go back to the TV-set icon MyTube used before, download [`mytube-classic-512.png`](../../brand/legacy/mytube-classic-512.png) and upload it here.

**In the data folder.** The upload is stored as `icon.png` in the `custom-icons` folder inside the data folder: `./data/custom-icons` with the compose file above, `/app/data/custom-icons` in the container. You can put the file there yourself instead, or mount that folder on its own:

```yaml
    volumes:
      - ./uploads:/app/uploads
      - ./data:/app/data
      - ./my-icons:/app/data/custom-icons
```

Create that folder before you start the stack and give it to the user MyTube runs as, or uploads fail: Docker creates a missing folder as root, and the startup ownership fix does not reach a folder mounted on its own. With the default `PUID`/`PGID`:

```bash
mkdir -p ./my-icons && sudo chown 1000:1000 ./my-icons
```

A file placed there by hand is used as it is, without resizing. To give one icon its own image, add a file with that icon's name; it is used instead of `icon.png` for that icon:

| File | Where it shows |
| --- | --- |
| `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `favicon-48.png` | Browser tab |
| `favicon.svg` | Header and login page. Must be an SVG: for a PNG there, leave this file out and `icon.png` is used. |
| `apple-touch-icon.png` (180 × 180) | iPhone and iPad home screen |
| `icon-192.png`, `favicon.png` (512 × 512) | Installed app on Android and desktop |
| `icon-maskable-192.png`, `icon-maskable-512.png` | Android home screen. Android crops these to its own shape, so keep the artwork inside the central 80%. |

Other files in the folder are never served. Both setups, two containers and single container, read the same folder, and changes take effect without a restart, but:

- Browsers cache tab icons on their own. If the old one stays, reload the page or clear the site's data.
- A home-screen icon is copied when it is added. Remove MyTube from the home screen and add it again. An installed app may keep the old icon until the browser refreshes it; reinstall it if it does not.
- iOS fills transparent parts of the home-screen icon with black.

### Environment Variables

You can customize the deployment by adding a `.env` file or modifying the `environment` section in `docker-compose.yml`.

For the admin trust model, set:

```env
MYTUBE_ADMIN_TRUST_LEVEL=container
```

Available values:

- `application`: admin is trusted at the application layer only
- `container`: admin is trusted with backend/container-process-level actions
- `host`: admin is trusted with host-scoped administrative actions

For the full capability breakdown, see [Deployment Security Model](deployment-security-model.md).

|Variable|Service|Description|Default|
|---|---|---|---|
|`PORT`|Backend|Port the backend listens on internally|`5551`|
|`PUID`|Backend|UID used for the backend process after startup permission reconciliation|`1000`|
|`PGID`|Backend|GID used for the backend process after startup permission reconciliation|`1000`|
|`MYTUBE_AUTO_FIX_PERMISSIONS`|Backend|Whether the entrypoint should chown bind-mounted `data` and `uploads` before dropping privileges|`1`|
|`MYTUBE_ADMIN_TRUST_LEVEL`|Backend|Deployment-declared admin trust boundary (`application`, `container`, `host`)|`container`|
|`VITE_API_URL`|Frontend|API endpoint path|`/api`|
|`API_HOST`|Frontend|**Advanced:** Force a specific backend IP|_(Auto-detected)_|
|`API_PORT`|Frontend|**Advanced:** Force a specific backend Port|`5551`|
|`NGINX_BACKEND_URL`|Frontend|**Advanced:** Override Nginx backend upstream URL|`http://backend:5551`|

The backend container now starts as root only long enough to reconcile bind-mount ownership, then launches MyTube as `PUID:PGID` using `gosu`.

## 🛠️ Advanced Networking (Remote/NAS Deployment)

If you are deploying this on a remote server (e.g., a VPS or NAS) and accessing it from a different computer, the default relative API paths usually work fine.

However, if you experience connection issues where the frontend cannot reach the backend, you may need to explicitly tell the frontend where the API is located.

1. Create a `.env` file in the same directory as `docker-compose.yml`:
    
    ```
    API_HOST=192.168.1.100  # Replace with your server's LAN/WAN IP
    API_PORT=5551
    ```
    
2. Restart the containers:
    
    ```
    docker-compose down
    docker-compose up -d
    ```
    

## 🔌 Deploying Behind a Reverse Proxy (WebSocket Support)

The **Live Translation** feature uses a **WebSocket** connection (`/api/live-translation/ws`). MyTube's built-in `frontend` container already proxies WebSocket upgrades to the backend, so **direct deployments work out of the box** — there is nothing to configure.

However, if you put **your own** reverse proxy in front of MyTube (Nginx Proxy Manager, Traefik, Caddy, a hand-written Nginx vhost, a Synology/QNAP reverse proxy, a Cloudflare Tunnel, etc.) to add TLS or a custom domain, that proxy **must forward the WebSocket upgrade**. This is a standard requirement for any app that uses WebSockets. If it is not enabled, the browser reports:

> WebSocket connection to 'wss://your-domain/api/live-translation/ws' failed: There was a bad response from the server.

Enable WebSocket passthrough on your proxy:

- **Nginx (hand-written vhost):** add the upgrade headers to the location that proxies MyTube.

    ```nginx
    location / {
        proxy_pass http://MYTUBE_FRONTEND_HOST:5556;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
    ```

- **Nginx Proxy Manager:** edit the Proxy Host → **Details** tab → toggle **Websockets Support** ON → Save.
- **Synology / QNAP reverse proxy:** in the rule's **Custom Header** section, add the **WebSocket** header preset (sets `Upgrade` / `Connection`).
- **Traefik / Caddy:** no extra config — both forward WebSocket upgrades automatically.
- **Cloudflare (proxied DNS / Tunnel):** WebSockets are supported by default; no change needed.

> [!TIP]
> Verify the path end-to-end with `curl`. A correctly proxied endpoint reaches the backend's upgrade handler and returns a **bare `401`** with an `X-Live-Translation-Error: ticket_missing` header (the missing-ticket case is expected for a raw curl). A **JSON `401` body**, an HTML page, or a `404` means a proxy in front stripped the upgrade.
>
> ```bash
> curl -i -H "Connection: Upgrade" -H "Upgrade: websocket" \
>   -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" \
>   -H "Origin: https://your-domain" \
>   https://your-domain/api/live-translation/ws
> ```

## 🎬 Serving Videos Through Cloudflare or Nginx Proxy Manager

The player reads video files with HTTP `Range` requests, a few megabytes at a time. Two common proxy defaults work against that. On a NAS they show up as videos that are slow to start, playback that stutters, and CPU and disk usage that spike whenever someone browses or plays.

### Cloudflare: bypass the cache for `/videos/`

Cloudflare treats `.mp4`, `.mkv`, `.webm` and other media extensions as cacheable. The first time it is asked for a video it has not cached, it ignores the browser's `Range` header and downloads the **whole file** from your server, and it keeps downloading after the viewer has moved on. Files over 512 MB are above Cloudflare's cacheable size on non-Enterprise plans, so it cannot keep them either, and later visits fetch the whole file again. Hovering a card on the home page (the preview) or opening a video can each start a multi-gigabyte transfer.

This applies to every hostname on your domain that Cloudflare proxies: DNS records with the orange cloud, and named Cloudflare Tunnels, including MyTube's built-in tunnel when it runs with a tunnel token. Without a token the built-in tunnel starts a Quick Tunnel on a random `trycloudflare.com` address. That is not a domain you manage, so you cannot add the rule below; if you need it, switch to a token-based tunnel on your own domain. Videos from mounted directories are served from `/api/mount-video/`, which has no media file extension, so Cloudflare already passes them straight through and they need no rule.

Add a Cache Rule so Cloudflare passes video requests straight through:

1. Cloudflare dashboard → your domain → **Caching** → **Cache Rules** → **Create rule**.
2. Under **If incoming requests match**, choose **Custom filter expression**, click **Edit expression** and enter (with your hostname):

    ```
    (http.host eq "mytube.example.com" and starts_with(http.request.uri.path, "/videos/"))
    ```

    For more than one instance, list the hostnames and keep the `/videos/` condition, otherwise the rule bypasses the cache for the whole site:

    ```
    (http.host in {"mytube.example.com" "videos.example.com"} and starts_with(http.request.uri.path, "/videos/"))
    ```
3. Set **Cache eligibility** to **Bypass cache** and click **Deploy**.

> [!TIP]
> Check it with `curl`. With login enabled the status is `401`, which is fine; what matters is the `cf-cache-status` header. `DYNAMIC` means the rule matches. `BYPASS`, `MISS`, `EXPIRED` or `HIT` means Cloudflare still treats the path as cacheable. Compare with an image path, which the rule does not cover: it should report something other than `DYNAMIC` (usually `BYPASS`). If both lines say `DYNAMIC`, something else is bypassing the cache for the whole host and the check does not tell you whether this rule works.
>
> ```bash
> curl -s -o /dev/null -D - https://mytube.example.com/videos/check.mp4 | grep -i cf-cache-status
> curl -s -o /dev/null -D - https://mytube.example.com/images/check.jpg | grep -i cf-cache-status
> ```

### Nginx Proxy Manager: turn off response buffering

Nginx Proxy Manager buffers upstream responses by default. When the client reads more slowly than MyTube sends, which is normal during playback, NPM writes the overflow to temporary files on disk, up to 1 GB per request. On a NAS that means extra disk writes for every video played. The host's NPM error log shows `an upstream response is buffered to a temporary file`.

Edit the Proxy Host → gear icon (the **Advanced** tab in older versions) → **Custom Nginx Configuration**, add:

```nginx
proxy_buffering off;
```

and save. For a hand-written Nginx vhost, put the same directive in the `location` that proxies MyTube. The built-in `frontend` container already turns buffering off for video streams, both `/videos` and mounted-directory videos at `/api/mount-video/`.

> [!TIP]
> To tell whether the proxy chain is the problem at all, play the same video on your LAN at `http://NAS_IP:5556` (`5551` in single-container mode). If it is smooth there and slow through your domain, look at the proxies.

## 🌐 Using an Outbound HTTP Proxy (`HTTP_PROXY` / `NO_PROXY`)

This section is about MyTube reaching the *internet* through a proxy (mihomo, Clash, a corporate proxy). It is unrelated to the reverse proxy section above.

The GHSA-ppj6-v966-7mx3 fix targets the Linux Docker/NAS runtime with managed or standard Python/zipapp yt-dlp entry points. A connection guard checks the actual destination at `connect`/send time, covering DNS rebinding, redirects, native HTTP/HLS/DASH, Chrome/libcurl and dynamically linked ffmpeg. Thumbnail requests pin checked public DNS answers and retain their existing Axios/UI/environment proxy configuration; they do not automatically inherit proxy options from external yt-dlp files. Configure an environment/UI proxy to give those requests the same egress. No temporary yt-dlp plugin or extra per-download yt-dlp process is used.

Native yt-dlp still reads all configuration files, aliases, nested includes, encodings and priorities, and selects its proxies/`NO_PROXY` itself, including default-port rules. Administrator HTTP/HTTPS/SOCKS proxies remain trusted; no local target-DNS check is added on proxied requests, preserving Clash fake-IP and SOCKS remote DNS. Format retries reset only format selection and retain configuration, so they cannot discard a file-based proxy via `--ignore-config`.

Compatibility limits are explicit: native macOS/Windows execution requires the Docker image; opaque wrappers, frozen/static yt-dlp binaries, non-dynamic/32-bit/privileged external tools, RTMP/RTSP and non-HTTP media transports, and external downloaders other than ffmpeg are rejected. ffmpeg network downloads require an HTTP proxy (or direct access); SOCKS/HTTPS proxy combinations and combined inputs requiring different proxies fail rather than silently connect directly. Native HLS/DASH continues to support SOCKS/HTTPS proxies; local ffmpeg merging/postprocessing remains supported. Custom browser-cookie IPC, custom agents/transports and administrator plugins/programs outside the supported runtime may need separate adaptation.

Trust boundary: configured proxy **IP/port endpoints**, the loaded bgutil HTTP PO-token provider's configured/default service endpoint, and the system resolver's port 53 are network exceptions. The guard cannot distinguish a direct request to an allowed endpoint from its intended proxy/DNS use. Keep proxy administration APIs off the proxy port. A trusted proxy may resolve or route a requested hostname to an internal destination; its DNS, DIRECT/TUN rules and internal-network policy remain the administrator's responsibility. This is a guard for untrusted URLs using supported tools, not a sandbox against administrator code issuing direct syscalls or removing the guard.

OpenList thumbnail caching also trusts the administrator-configured public URL's exact origin (scheme/host/port), falling back to the API origin when no public URL is set. That origin may be private; redirects outside it retain public-address checks on direct connections. Other URLs returned by storage metadata do not inherit this exception.

Linux source deployments need a C compiler for the initial build (for example, `build-essential` on Debian/Ubuntu). `npm run build` compiles the guard; `npm run start` and `npm run dev` build it before startup when missing or outdated. An up-to-date guard is reused without a compiler. The Docker image compiles and ships it automatically. Missing/unloaded guards fail before download. To run real-client regression tests on Linux, compile `src/__tests__/fixtures/network-guard-route.c` as a shared library in a temporary directory, set `MYTUBE_TEST_ROUTER` to that path, then run `MYTUBE_TEST_YTDLP_PATH=/path/to/yt-dlp python3 src/__tests__/utils/nativeNetworkGuard.py`. The route library is test-only and must never be loaded by the service.

MyTube spawns yt-dlp with the backend container's own environment, so `HTTP_PROXY` / `HTTPS_PROXY` set on the `backend` service apply to **every** request yt-dlp makes — including each individual HLS fragment of a stream. Nothing in MyTube's UI reveals that, which makes proxy-induced slowness easy to misdiagnose.

```yaml
services:
  backend:
    environment:
      - HTTP_PROXY=http://mihomo:7893
      - HTTPS_PROXY=http://mihomo:7893
      # Keep container-to-container and loopback traffic off the proxy.
      - NO_PROXY=localhost,127.0.0.1,backend,frontend,mihomo
```

### Writing `NO_PROXY` correctly

The syntax is stricter than it looks, and a wrong entry fails silently:

| Write this | Not this | Why |
| --- | --- | --- |
| `surrit.com` | `*.surrit.com` | Entries match by domain suffix, so `surrit.com` already covers `cdn.surrit.com`. Neither of yt-dlp's HTTP backends treats a leading `*.` as a wildcard — such an entry simply never matches. A **lone** `*` is the one real wildcard and disables the proxy entirely. |
| `mihomo,backend` | `172.28.0.0/16` | CIDR ranges work only on the impersonated (libcurl) path, not on yt-dlp's default Python path. List the container names or exact addresses instead. |

### Symptom: MissAV downloads crawl while everything else is fine

MissAV streams are Cloudflare-protected, so MyTube fetches them with yt-dlp's browser impersonation, which forces yt-dlp's **native** HLS downloader. That downloader fetches fragments over ordinary HTTP requests, so with a proxy in front, every one of the several hundred fragments pays the proxy round trip.

MyTube now fetches four fragments in parallel by default, which hides most of that latency. If your link can take more, raise it in **Settings → yt-dlp Configuration**:

```
--concurrent-fragments 8
```

To take the CDN off the proxy entirely instead, put its domain in **Settings → yt-dlp Configuration → Bypass proxy for hosts** (`surrit.com`). Only do this if the container can actually reach the internet directly — if all egress is proxied by design, bypassing the proxy replaces slow downloads with failed ones.

That setting covers yt-dlp's downloads, which is where per-fragment egress decides the outcome. MyTube's own side requests — thumbnails, channel avatars, Bilibili API metadata — read the container's `NO_PROXY` directly, so a host that must be off the proxy for *everything* belongs in the `NO_PROXY` variable above rather than in the setting.

### Symptom: MissAV fails with "blocked by Cloudflare verification"

The download fails with:

```
MissAV access is blocked by Cloudflare verification. This is usually the container's egress IP being challenged ...
```

Before downloading, MyTube opens the video page in a headless Chromium to find the stream URL. Cloudflare decides per visitor IP whether to show its "Just a moment..." check first. Data-center, VPN and shared proxy addresses get it far more often than home connections, and headless Chromium cannot always get past it, so MyTube gives up after 30 seconds with this error. Neither the video nor the MyTube version is the cause: the same Chromium loads the same page without a check from other networks.

**Which IP Cloudflare sees.** Chromium takes its proxy from the `backend` container's `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`, not from the yt-dlp configuration:

- A proxy set only as `--proxy` in **Settings → yt-dlp Configuration** never reaches the page load, which leaves from the container's own connection. Set the variables above if the page has to go through the proxy.
- With **Proxy only apply to Youtube** on, the page load connects directly even when the variables are set.

To see the address MissAV's Cloudflare gets, request the trace page of the MissAV domain you download from. Run this on the host (`mytube` in single-container mode), replacing `missav.ws` with your domain. Because it asks for the same hostname as the page load, a mihomo/Clash domain rule sends it through the same node, and so does a `NO_PROXY` entry written as a whole domain such as `missav.ws`. Chromium also matches a partial name as a suffix where `curl` does not, so an entry like `av.ws` takes the page load for `missav.ws` off the proxy but not the trace. In that case, or with **Proxy only apply to Youtube** on, the page load connects directly: add `--noproxy '*'` to see the direct address instead.

```bash
docker exec mytube-backend curl -s https://missav.ws/cdn-cgi/trace
```

The `ip=` and `loc=` lines are what Cloudflare judges.

**What to do:**

1. Change that egress: pick another proxy node, preferably a residential one, or in mihomo/Clash add a `DOMAIN-SUFFIX` rule that sends only the MissAV domain you use (for example `missav.ws`) to a different node.
2. Turn on **Settings → Downloads & Files → Auto Retry**. Challenges come and go for the same address, so a later attempt often gets through. It only covers downloads that fail from then on: retry one that already failed with **Retry** in the download history.

### Two things that quietly override each other

- **`--proxy` in the yt-dlp configuration replaces the environment proxy completely.** When it is set, yt-dlp ignores `NO_PROXY` and the *Bypass proxy for hosts* setting along with it — every request goes through that one proxy.
- **"Proxy only apply to Youtube" now defeats environment proxies too.** Previously it only dropped the `--proxy` flag, so a container-level `HTTP_PROXY` kept proxying non-YouTube downloads anyway. It now sends yt-dlp an explicit direct-connection instruction. If you relied on the old behaviour to proxy non-YouTube sites, clear this toggle.

## 🏗️ Building from Source (Optional)

If you prefer to build the images yourself (e.g., to modify code), follow these steps:

1. **Clone the Repository:**
    
    ```
    git clone https://github.com/franklioxygen/MyTube.git
    cd MyTube
    ```
    
2. **Build and Run:** You can use the same `docker-compose.yml` structure, but replace `image: ...` with `build: ...`.
    
    Modify `docker-compose.yml`:
    
    ```yaml
    services:
      backend:
        build: ./backend
        # ... other settings
      frontend:
        build: ./frontend
        # ... other settings
    ```
    
3. **Start:**
    
    ```
    docker-compose up -d --build
    ```
    

## ❓ Troubleshooting

### 1. "Network Error" or API connection failed

- **Cause:** The browser cannot reach the backend API.
    
- **Fix:** Ensure port `5551` is open on your firewall. If running on a remote server, try setting the `API_HOST` in a `.env` file as described in the "Advanced Networking" section.
    

### 2. Permission Denied for `./uploads` or `./data/mytube.db`

- **Cause:** The backend process uid/gid does not match the ownership of the bind-mounted host files, or the host filesystem blocks `chown`.
    
- **Fix:** First make sure `PUID`/`PGID` match the intended host owner. By default MyTube uses `1000:1000` and will try to reconcile permissions automatically at startup.

- **Fix:** If automatic reconciliation cannot fix the mount, adjust ownership on the host:
    
    ```
    chown -R 1000:1000 ./uploads ./data
    ```

- **Fix:** If your files are intentionally owned by a different user, set matching values in `.env` or `docker-compose.yml`:

    ```
    PUID=1001
    PGID=1001
    ```
    

### 3. Container Name Conflicts

- **Cause:** You have another instance of MyTube running or an old container wasn't removed.
    
- **Fix:** Remove old containers before starting:
    
    ```
    docker rm -f mytube-backend mytube-frontend
    docker-compose up -d
    ```

### 4. Connection Refused / No Internet (OpenWrt/iStoreOS)

- **Cause:** Docker bridge network compatibility issues on some router OS versions.
- **Fix:** We added `driver_opts` to the default network configuration to address this. If issues persist:
    1.  Edit `docker-compose.yml`.
    2.  Uncomment `network_mode: host` for both `backend` and `frontend`.
    3.  Remove (or comment out) the `ports` and `networks` sections for both services.
    4.  Set `NGINX_BACKEND_URL=http://localhost:5551` in the `frontend` environment variables.
    5.  Restart containers: `docker-compose up -d`

Alternatively, the repo includes `stacks/docker-compose.host-network.yml` for host-network deployments:

```
docker-compose -f stacks/docker-compose.host-network.yml up -d
```

For unified frontend+backend deployment, the repo also includes:

```
docker-compose -f stacks/docker-compose.single-container.yml up -d
```

### 5. Live Translation fails with "bad response from the server" (WebSocket)

- **Cause:** A reverse proxy in front of MyTube is not forwarding the WebSocket upgrade for `/api/live-translation/ws`. This only affects deployments that add their own proxy (TLS termination, custom domain); the built-in `frontend` container already handles it.
- **Fix:** Enable WebSocket support on your proxy — see [Deploying Behind a Reverse Proxy (WebSocket Support)](#-deploying-behind-a-reverse-proxy-websocket-support).

### 6. Videos are slow to start, stutter, or push NAS CPU up behind Cloudflare

- **Cause:** Usually one or both of these:
    - Cloudflare is downloading whole video files from your server to answer range requests. The proxy's access log shows `200` responses for `/videos/...` whose length is the size of the entire file, mixed in with the player's normal `206` responses.
    - Nginx Proxy Manager is buffering video responses to disk, whatever their status. Its error log for the host shows `an upstream response is buffered to a temporary file`.
- **Fix:** Add a Cloudflare Cache Rule that bypasses the cache for `/videos/`, and set `proxy_buffering off;` in NPM — see [Serving Videos Through Cloudflare or Nginx Proxy Manager](#-serving-videos-through-cloudflare-or-nginx-proxy-manager).
