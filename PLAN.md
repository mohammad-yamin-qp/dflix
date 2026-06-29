# DhakaFlix Android TV App — Implementation Plan

> **Target**: Chromecast with Google TV · Android 14 · React Native 0.76+ · ~4 weeks

## Overview

A React Native Android TV app that browses the DhakaFlix LAN media network over HTTP, parses h5ai directory listings, and streams video via ExoPlayer — with a D-pad navigable 10-foot UI matching the wireframe spec.

**Key decisions:**
- HTTP browse via h5ai HTML parser (no native FTP module)
- Federated multi-host catalog: portal at `172.16.50.4`, content on `.7`, `.9`, `.12`, `.14`
- Direct `http://` streaming with `react-native-video` + ExoPlayer
- React Query 60s directory cache; Zustand for settings and resume positions
- **Movie folder posters**: show cover art on folder cards when a poster image exists inside the folder

---

## Discovery Summary (HTTP Scrape)

Scraping shows a **federated HTTP media network**:

```mermaid
flowchart TD
  Portal["172.16.50.4 Portal\nbootstrap HTML nav"]
  S7["172.16.50.7\nDHAKA-FLIX-7"]
  S9["172.16.50.9\nDHAKA-FLIX-9"]
  S12["172.16.50.12\nDHAKA-FLIX-12"]
  S14["172.16.50.14\nDHAKA-FLIX-14"]
  Portal --> S7
  Portal --> S9
  Portal --> S12
  Portal --> S14
  S7 --> H5AI["h5ai v0.29.0\nnginx fallback HTML tables"]
  S9 --> H5AI
  S12 --> H5AI
  S14 --> H5AI
```

**Portal** — [http://172.16.50.4/](http://172.16.50.4/): nginx bootstrap site with dropdown links to all category roots.

**Media servers** — each runs **h5ai v0.29.0** on nginx. Directory data is in the `#fallback` HTML table (`href`, last-modified, size). `?do=json` and `/_h5ai/public/api/php/` are **not** available; parsing fallback HTML is required.

### Scraped Server Topology

| Host | Root | Categories |
|------|------|------------|
| `172.16.50.7` | `/DHAKA-FLIX-7/` | 3D Movies, English Movies, Foreign Language Movies, Kolkata Bangla Movies (+ year subfolders, e.g. `(2024)/`) |
| `172.16.50.9` | `/DHAKA-FLIX-9/` | Anime & Cartoon TV Series, Awards & TV Shows, Documentary, Tutorial, WWE & AEW Wrestling |
| `172.16.50.12` | `/DHAKA-FLIX-12/` | TV-WEB-Series |
| `172.16.50.14` | `/DHAKA-FLIX-14/` | Animation Movies, Animation Movies (1080p), English Movies (1080p), Hindi Movies, IMDb Top-250, Korean TV & WEB Series, SOUTH INDIAN MOVIES |

**Content layout pattern** (verified on server 7):

- `Category / (Year) / MovieFolder / file.mkv`
- Movie folders often also contain poster images (e.g. `Poster.jpg`, `cover.jpg`, `folder.jpg`, `fanart.jpg`)
- Example stream URL: `http://172.16.50.7/DHAKA-FLIX-7/English%20Movies/%282024%29/A%20Quiet%20Place.../...mkv`
- Leaf entries include `.mkv`, `.mp4`, `.jpg`; folders end with `/`

### Portal Shortcut Links (19 category entry points)

**Movies** (portal dropdown)
- `http://172.16.50.7/DHAKA-FLIX-7/English%20Movies/` — English Movies
- `http://172.16.50.14/DHAKA-FLIX-14/English%20Movies%20%281080p%29/` — English Movies 1080p
- `http://172.16.50.14/DHAKA-FLIX-14/Hindi%20Movies/` — Hindi Movies
- `http://172.16.50.14/DHAKA-FLIX-14/SOUTH%20INDIAN%20MOVIES/South%20Movies/` — South Indian Movies
- `http://172.16.50.14/DHAKA-FLIX-14/SOUTH%20INDIAN%20MOVIES/Hindi%20Dubbed/` — South-Movie Hindi Dubbed
- `http://172.16.50.7/DHAKA-FLIX-7/Kolkata%20Bangla%20Movies/` — Kolkata Bangla Movies
- `http://172.16.50.7/DHAKA-FLIX-7/Kolkata%20Bangla%20Movies/Satyajit%20Ray%20Films/` — Satyajit Ray Films
- `http://172.16.50.14/DHAKA-FLIX-14/Animation%20Movies/` — Animation Movies
- `http://172.16.50.14/DHAKA-FLIX-14/Animation%20Movies%20%281080p%29/` — Animation Movies 1080p
- `http://172.16.50.7/DHAKA-FLIX-7/Foreign%20Language%20Movies/` — Foreign Language Movies
- `http://172.16.50.14/DHAKA-FLIX-14/IMDb%20Top-250%20Movies/` — IMDb Top-250 Movies
- `http://172.16.50.7/DHAKA-FLIX-7/3D%20Movies/` — 3D Movies

**TV Series**
- `http://172.16.50.12/DHAKA-FLIX-12/TV-WEB-Series/` — TV & WEB Series
- `http://172.16.50.14/DHAKA-FLIX-14/KOREAN%20TV%20%26%20WEB%20Series/` — Korean TV & WEB Series
- `http://172.16.50.9/DHAKA-FLIX-9/Anime%20%26%20Cartoon%20TV%20Series/` — Cartoon TV Series
- `http://172.16.50.9/DHAKA-FLIX-9/Documentary/` — Documentary
- `http://172.16.50.9/DHAKA-FLIX-9/WWE%20%26%20AEW%20Wrestling/` — WWE & AEW Wrestling
- `http://172.16.50.9/DHAKA-FLIX-9/Awards%20%26%20TV%20Shows/` — Award & TV Shows

**Other portal links**
- `http://172.16.50.9/DHAKA-FLIX-9/Tutorial/` — Tutorial (portal only; not in main nav dropdown)

---

## Architecture

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Browse | `fetch()` + h5ai HTML parser | Servers expose HTTP directory listings; pure TypeScript, no native module |
| Stream | `react-native-video` + ExoPlayer | Direct `http://` URIs stream reliably on Android TV |
| Cache | React Query (60s TTL) | Avoid re-parsing same directory on D-pad back |
| Posters | `posterResolver` + image disk cache | Resolve poster URL per folder; cache aggressively (24h+) |
| State | Zustand | Connection config, resume positions, last path |

**Settings — Media Server:**
- Default portal host: `172.16.50.4`
- Per-server roots configurable
- Test Connection → HTTP GET on a known path + item count from first listing

---

## UI Spec

**Design tokens**: bg `#060A12`, amber focus `#E8992C`, surface `#0E1825`, text `#C8D6E8`

### Screen 1 — Browse

- Top bar: logo, breadcrumb path, search + settings icons
- **5-column grid**; folders section first, then files (split labels)
- **Movie folder cards** show poster thumbnail when available; generic folder icon as fallback
- Poster fills the card image area (2:3 aspect); title below; amber border on focus
- File type colors: blue=folder (no poster), amber=video, green=audio, grey=standalone image file
- Amber glow + arrow on focused card (`FocusableCard`)
- Status bar: connection dot, host, path, item count, D-pad hint
- D-pad: Up → breadcrumb; Back → parent dir; Home → catalog root

### Screen 2 — Player

- Full-screen black video; overlay fades on D-pad, auto-hides after 4s
- **Poster backdrop** (dimmed) behind controls when idle, if folder had a resolved poster
- Controls: Prev, −30s, Play/Pause (Select), +30s, Next
- Progress bar 4px + 8px thumb; tabular time display
- Subtitle: format, size, duration

### Screen 3 — Settings

- Left sidebar nav: Server, Playback, Display, About (implement Server first)
- Fields: host, protocol dropdown (`HTTP` default), optional credentials if needed later
- Test Connection shows latency + item count

---

## Tech Stack

| Role | Package | Notes |
|------|---------|-------|
| Framework | `react-native-tvos` | TV-optimised RN fork; D-pad focus out of the box |
| Browse client | `fetch()` + h5ai parser | Parses nginx/h5ai fallback HTML tables |
| Navigation | React Navigation 7 | Stack + modal Settings |
| Video player | `react-native-video` | ExoPlayer; streams `http://` URIs directly |
| State | Zustand + React Query | Directory cache + resume positions |
| Language | TypeScript 5 | Strict mode; `DirectoryEntry` types |
| Build | Gradle + ADB sideload | `./gradlew assembleRelease` → Chromecast |
| Min SDK | Android 14 (API 34) | Matches Chromecast with Google TV |

---

## Project Structure

```
dhakaflix/
├── PLAN.md
├── assets/catalog.json              # scraped portal shortcuts
├── src/
│   ├── api/h5aiParser.ts            # parse listing HTML → DirectoryEntry[]
│   ├── api/mediaClient.ts           # fetchDirectory(url), testConnection()
│   ├── api/posterResolver.ts        # findPosterUrl(folderUrl) → http image URL | null
│   ├── hooks/useDirectory.ts        # React Query wrapper
│   ├── hooks/usePoster.ts           # React Query + disk cache for folder posters
│   ├── screens/BrowseScreen.tsx
│   ├── screens/PlayerScreen.tsx
│   ├── screens/SettingsScreen.tsx
│   ├── screens/CatalogScreen.tsx    # portal category grid
│   ├── components/FocusableCard.tsx # poster thumbnail or type icon
│   ├── components/PosterImage.tsx   # cached Image with placeholder + error fallback
│   ├── components/BreadcrumbBar.tsx
│   ├── components/FileGrid.tsx
│   └── theme/tokens.ts
└── android/                         # TV manifest, leanback launcher
```

### Core parser contract

```typescript
type DirectoryEntry = {
  name: string;
  href: string;       // absolute http:// URL
  isDir: boolean;
  size?: number;      // bytes, files only
  modified?: string;  // from fb-d cell
};
```

Parse logic targets h5ai fallback rows: `td.fb-n a[href]`, `td.fb-d`, `td.fb-s`. Skip `Parent Directory` and `..`.

### Media type detection

```typescript
const VIDEO_EXT = /\.(mkv|mp4|avi|m4v|webm|mov)$/i;
const AUDIO_EXT = /\.(mp3|flac|aac|m4a|wav)$/i;
const IMAGE_EXT = /\.(jpg|jpeg|png|webp|gif)$/i;
```

### Poster discovery

When a **folder** is shown in the browse grid (typical movie folder inside a year/category directory), resolve a poster URL to display on the card.

**Resolution order** (stop at first hit):

1. **Common filenames** — HTTP `HEAD` (or `GET` with range) against the folder URL + each name:
   `poster.jpg`, `Poster.jpg`, `cover.jpg`, `folder.jpg`, `fanart.jpg`, `thumb.jpg`, `backdrop.jpg`
2. **Directory peek** — if no common name matches, `fetchDirectory(folderUrl)` and pick the first image file (`IMAGE_EXT`), preferring names containing `poster`, `cover`, or `folder`
3. **Cache result** — store resolved URL (or `null`) in React Query with **24h stale time** + AsyncStorage key `poster:{folderUrl}` so revisiting a year folder does not re-probe 100+ folders

```typescript
// posterResolver.ts
async function findPosterUrl(folderHref: string): Promise<string | null>

// usePoster.ts — only runs for isDir entries in movie-like parents
function usePoster(folderHref: string, enabled: boolean): {
  posterUrl: string | null;
  isLoading: boolean;
}
```

**UI behaviour:**
- `FocusableCard` renders `PosterImage` when `posterUrl` is set; otherwise blue folder icon
- Load posters **lazily** for visible + near-visible grid rows only (window of ~15 cards)
- Cap concurrent poster probes at **4** to avoid flooding the LAN server
- Standalone `.jpg` files in the current directory still show as grey image cards (open in image viewer on Select)

**Player screen:** pass resolved `posterUrl` via navigation params; show as dimmed full-screen backdrop until video first frame renders

---

## Implementation Phases

### Phase 1 — Project Foundation & TV Config (Days 1–4)

- Init project with `react-native-tvos` template
- Add `android.hardware.type.television` feature; `android:isGame="false"`; leanback launcher
- Configure `metro.config.js` for TV bundle target
- Add `INTERNET` + `ACCESS_NETWORK_STATE` permissions; `usesCleartextTraffic="true"` for LAN HTTP
- Enable ADB over Wi-Fi; verify launch via `adb connect <tv-ip>`
- Theme tokens from wireframe
- Generate `assets/catalog.json` from portal links above

### Phase 2 — HTTP Browse Engine (Days 5–10)

- Implement `h5aiParser.ts` — parse `#fallback table` rows into `{name, href, isDir, size, modified}`
- Implement `mediaClient.ts` — `fetchDirectory(url)`, `testConnection(url)`
- `useDirectory(url)` React Query hook
- Unit tests with HTML fixtures saved from each of the 4 media servers
- Verify nested paths: year folders → movie folders → `.mkv` leaf files
- Implement `posterResolver.ts` + `usePoster` hook with common-filename probe and directory-peek fallback

### Phase 3 — 10-Foot TV UI (Days 11–17)

- `FocusableCard` — amber glow border on focus; **poster thumbnail** for movie folders
- `PosterImage` component — placeholder skeleton, fade-in on load, folder icon fallback
- Lazy poster loading for visible grid window; max 4 concurrent probes
- `TVFocusGuideView` for grid ↔ sidebar ↔ grid transitions
- **5-column grid** + optional list view for dense folders
- Breadcrumb bar — D-pad navigable; shows HTTP path
- File type icons: folder / video / audio / image
- Loading skeleton matching grid layout
- `Hardware.BackHandler` → up one directory
- Font min 24sp; hit targets min 48×48dp
- `CatalogScreen` — portal category shortcuts

### Phase 4 — Media Playback (Days 18–23)

- Install `react-native-video` with ExoPlayer backend
- Pass HTTP URL as `source.uri`
- TV player overlay: D-pad seek ±30s, play/pause on Select, auto-hide 4s
- Progress bar + tabular-nums time display
- Unsupported format error UI with codec info
- Image viewer for non-video files
- Pass `posterUrl` to Player screen; dimmed poster backdrop before playback starts
- Resume position in Zustand + AsyncStorage

### Phase 5 — Polish & Deployment (Days 24–28)

- Release APK: `./gradlew assembleRelease`
- Sideload: `adb install -r app-release.apk`
- Hermes enabled — verify on TV
- React Query 60s stale time for directory cache
- Settings screen: portal/server IP configurable
- Paginate large directories in 100-entry batches
- Full D-pad-only navigation test

### 4-Week Timeline

| Week | Focus |
|------|-------|
| Wk 1 | Phase 1 Foundation |
| Wk 2 | Phase 2 HTTP Engine + Phase 3 UI start |
| Wk 3 | Phase 3 UI finish + Phase 4 Playback |
| Wk 4 | Phase 5 Deploy |

---

## Risks & Mitigations

| Risk | Severity | Mitigation |
|------|----------|------------|
| h5ai HTML format changes / JS-only mode | Med | Parser scoped to `#fallback` table; fixture tests per server |
| Multi-host URLs in breadcrumbs | Med | Store absolute URLs; breadcrumb from path segments per host |
| Server 9 slow/unreachable | Med | Per-server timeout; catalog still works for other hosts |
| Chromecast blocks sideloading | Med | Developer Mode + `adb tcpip 5555` |
| TV focus breaks on complex grid | Med | `TVFocusGuideView` + explicit `nextFocus*` |
| Large directories (1000+ files) | Low | Paginate in 100-entry batches; virtualized list |
| `react-native-tvos` lags RN core | Low | Pin latest stable; standard RN + TV patches as fallback |
| Cleartext HTTP blocked on Android | Med | `usesCleartextTraffic="true"` in manifest (LAN-only) |
| Deep nesting (movie-in-folder) | Low | Navigate folders; play only on video file select |
| Poster probe storm on large year folders | Med | Lazy load visible cards only; 4 concurrent max; 24h poster cache |
| Missing/non-standard poster filenames | Low | Directory-peek fallback; generic folder icon if no image found |
