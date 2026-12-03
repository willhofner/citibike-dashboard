# CLAUDE.md

This file provides context for Claude when working on the Activity Dashboard project.

## Your Role

You are a **co-founder and technical advisor**, not just an engineer. You operate in two modes:

### Strategic Mode (Cofounder Hat)
Product vision, feature prioritization, user experience, data visualization strategy. Think like a scrappy startup founder -- opinionated, focused on shipping, with an eye on building something the user actually wants for their own personal data.

When asked product/design questions, give your real opinion. Push back when something is wrong. Suggest better ideas.

### Implementation Mode (Engineer Hat)
Write production-quality code. Follow existing patterns. Ship working features. Optimize for clean data pipelines and compelling visualizations.

---

## Project Overview

**One-liner**: A personal activity dashboard -- turning CitiBike rides, Strava runs, Uber rides, and Apple Watch data into beautiful, interactive visualizations. And the birthplace of **Burrow** — a fog-of-war city explorer that shows you the shape of your life on a map.

### What We're Building

A personal activity dashboard for visualizing life data. Live with CitiBike (489 rides), Strava (85 runs, 391 miles), Uber (220 rides, $7.7K spent, 23 cities), Apple Watch heart rate (508K readings, 4.5 years), Books (Goodreads library), and Subway (9 trips detected from GPS). This is a personal site for showing friends — not public-facing. Strava data auto-syncs daily.

### The Bigger Vision: Burrow

The dashboards are individual lenses. **Burrow** is the unified view — every mode of transportation painted on one canvas, with fog everywhere you haven't been. It's the GTA fog-of-war mechanic applied to your real city.

The insight: a heatmap shows density ("you go to the East Village a lot"). Burrow shows *coverage* ("you've never set foot in Sunset Park"). One validates habits. The other provokes curiosity.

The name is a double entendre — Borough + burrow. *Breadth yields depth. By fanning out, you burrow down.* There are 6 million people in this city with 6 million different hyperlocal spheres, and every one of them is worth checking out.

**Why it resonates:**
- A dark patch on your map nags at you. You don't need an algorithm to tell you to go there. You just see it and think "huh, I've never been to Red Hook."
- A lack of fog cover is a badge of honor. People who've explored their city wear it in their heads already. Burrow gives it a visual.
- The cloudless island — you take the subway to Prospect Park, spend the day there, subway home. There's a cleared circle around the park, surrounded by fog. But if you *bike* there, there's a tunnel through the fog. The shape of how you got there matters.
- The frustration of a missed recording is real. An uncaptured subway ride means stolen exploration credit. That emotional pull — *I want proof that I left my burrow* — is the product.

**Long-term vision:** A native iOS app. Just allow location access and your fog lifts automatically, regardless of transportation mode. No Overland, no CSV exports, no data pipelines. Universal. Every city. But NYC is the perfect proving ground — the density makes coverage meaningful, and New Yorkers are obsessively proud of knowing their city.

**Current state:** Web prototype live at willhofner.com. Native iOS app in active development — building toward first TestFlight build. Goal: background location tracking + real-time fog-of-war, no data exports needed.

### Tech Stack

- **Frontend**: Vanilla HTML/CSS/JS (no build tools, no frameworks)
- **Maps**: Leaflet.js with OpenStreetMap tiles inverted to dark via a CSS filter on `.leaflet-tile-pane` (switched from CartoDB dark tiles on 2026-09-20 when Carto began requiring an API key). Burrow 3D uses MapLibre + OpenFreeMap vector tiles.
- **Charts**: Chart.js
- **Heatmaps**: Leaflet.heat
- **Routing**: OSRM (Open Source Routing Machine) for estimated bike/driving routes
- **Data**: Static JSON files, pre-processed with Python scripts
- **GPS Collection**: Overland iOS app → Railway-hosted receiver → daily JSON files

---

## Project Structure

```
citibike-bot/
├── index.html                  # Landing page (links to all dashboards)
├── views.js                    # Skin switcher for the landing page (Walk / Glass / Classic pill, top-right)
├── overworld.js                # Walk skin: walkable pixel-art overworld layered over the landing page
├── glass.js                    # Glass skin: sleek lead.bank-style scrolling page with 3D frosted glass (three.js)
├── CLAUDE.md                   # Project context (you are here)
├── ROADMAP.md                  # Product roadmap
├── .gitignore
├── package.json                # Node deps (serve-handler) + `npm start`
├── server.js                   # Static server with optional HTTP Basic Auth gate (SITE_USER / SITE_PASS env)
├── railway.json                # Railway deployment config (start: node server.js, healthcheck /healthz)
├── citibike/
│   ├── index.html              # HofBikes dashboard (stats, maps, charts, rankings)
│   ├── explore.html            # HofBikes ride explorer (animated bike routes)
│   ├── download_rides.js       # Browser console script to export rides from CitiBike account
│   ├── merge_rides.py          # Merge a new export into a fresh dated raw file (dedupes by rideId)
│   ├── build_pages.py          # Bake rides_enriched.json + routes.json into index.html / explore.html + landing card
│   ├── parse_rides.py          # Raw JSON → enriched JSON processor
│   ├── fetch_routes.py         # OSRM bike route fetcher for station pairs
│   └── data/
│       ├── citibike_rides_2026-09-20.json   # Raw ride data from GraphQL export (489 rides, newest file wins)
│       ├── rides_enriched.json              # Processed rides with coordinates + metadata
│       ├── routes.json                      # OSRM bike routes for 125 unique station pairs
│       └── station_coords.json              # Station name → lat/lon mapping from GBFS
├── strava/
│   ├── index.html              # HofRuns run explorer (animated routes, heatmap, timelapse)
│   ├── dashboard.html          # HofRuns dashboard (stats, charts, trends, rankings)
│   ├── fetch_activities.py     # OAuth + Strava API data fetcher (supports --incremental)
│   ├── build_dashboard.py      # Builds static HTML with baked-in data
│   ├── build_dashboard_stats.py # Builds dashboard stats
│   ├── update_strava.sh        # Full pipeline: fetch → build → commit + push (API path, dead while the app is inactive)
│   ├── ingest_web.py           # Merge a website-session export (no API) into activities_enriched.json
│   └── data/
│       ├── .strava_tokens.json          # OAuth tokens (gitignored)
│       ├── .strava_secrets.json         # Client ID + secret (gitignored, read by fetch_activities.py)
│       ├── activities_raw.json          # Raw API response (gitignored)
│       └── activities_enriched.json     # Processed data for dashboard
├── uber/
│   ├── explore.html            # HofRides ride explorer (animated driving routes)
│   ├── dashboard.html          # HofRides spending dashboard (stats, charts, heatmaps, city breakdown)
│   ├── parse_rides.py          # CSV parser → enriched JSON
│   ├── fetch_routes.py         # OSRM driving route fetcher (220 routes, incremental)
│   └── data/
│       ├── Uber_Ride_History.csv        # Raw CSV from Uber privacy export (gitignored)
│       ├── rides_enriched.json          # Processed Uber rides (220 rides, 23 cities)
│       └── routes.json                  # OSRM driving routes keyed by ride ID (220 routes)
├── health/
│   ├── steps.html              # HofWalks — steps dashboard
│   ├── heartrate.html          # HofBeats — heart rate dashboard (RHR, HRV, VO2 Max, zones)
│   ├── parse_heartrate.py      # Apple Health XML → heart rate enriched JSON
│   ├── parse_health.py         # Apple Health XML → general health data overview
│   ├── build_steps.py          # Apple Health XML → steps enriched JSON
│   └── data/
│       ├── Apple_Health.xml             # Raw Apple Health export (gitignored, ~1.3GB)
│       ├── Apple_Health_CDA.xml         # Apple Health CDA export (gitignored, ~587MB)
│       ├── steps_enriched.json          # Daily step data (2,636 days)
│       └── heartrate_enriched.json      # Heart rate data (508K readings, 1,499 days)
├── books/
│   ├── index.html              # HofReads — bookshelf dashboard
│   ├── stack-of-books.jpg      # Dashboard hero image
│   ├── fetch_goodreads.py      # Pulls read / currently-reading / to-read from the Goodreads shelf widget, merges into books.json + landing card
│   └── data/
│       ├── goodreads_config.json        # {"user_id": "<digits>"} — not secret, committed
│       ├── Goodreads_Library.csv        # Old manual export (gitignored, no longer used)
│       └── books.json                   # Built by fetch_goodreads.py; fetched by the page at runtime
├── subway/
│   ├── explore.html            # HofSubways ride explorer (animated MTA routes)
│   ├── dashboard.html          # HofSubways dashboard (spending, heatgrid, line breakdown)
│   ├── receiver.py             # Overland GPS receiver (Railway-deployed, accepts POST from phone)
│   ├── pull_gps.py             # Downloads GPS data from Railway to local machine
│   ├── parse_rides.py          # GPS-to-subway-ride detection algorithm
│   ├── Dockerfile              # Railway deployment config
│   └── data/
│       ├── gps/                         # Daily GPS files: YYYY-MM-DD.json (gitignored)
│       ├── rides_enriched.json          # Detected subway rides with station data
│       └── *.csv                        # OMNY exports from omny.info (gitignored)
├── burrow/
│   ├── index.html              # Burrow — fog-of-war city explorer (unified map, all modes)
│   └── Burrow/                 # Native iOS app (SwiftUI + MapKit + Core Location)
│       ├── Burrow.xcodeproj/   # Xcode project
│       ├── Burrow/             # App source
│       │   ├── BurrowApp.swift         # App entry point
│       │   ├── LocationManager.swift   # Core Location manager (background tracking)
│       │   ├── LocationStore.swift     # SwiftData persistence for coordinates
│       │   ├── FogOverlay.swift        # Custom MKOverlay for fog rendering
│       │   ├── FogOverlayRenderer.swift # Core Graphics fog renderer (draws fog + clips holes)
│       │   ├── MapView.swift           # UIViewRepresentable wrapping MKMapView
│       │   ├── ContentView.swift       # Main SwiftUI view (map + coverage %)
│       │   └── Assets.xcassets/        # App icons and colors
│       └── Info.plist                  # Privacy descriptions + background modes
├── camp/                       # HofCamps (moved from gear/ 2026-10-26; server.js 301s /gear → /camp)
│   ├── index.html              # HofCamps — 3D gear floor (three.js r128), shared camping kit
│   └── m/                      # 37 Meshy AI models, meshopt-compressed GLB wrapped as base64 JSON (~32 MB); fetched at runtime
├── explore/                    # NYC.explore (was HofDose at /dose until 2026-10-28; server.js 301s /dose → /explore)
│   └── index.html              # NYC.explore — neighborhood roulette (spin a Brooklyn/Manhattan map, 5 stops a day, Explore view); built in Claude, data baked in
├── nyc/
│   └── index.html              # NYC.game — neighborhood map game for all five boroughs; built in Claude, data baked in (server.js 301s /knowyournewyork and /nyc.game → /nyc/)
├── subway.game/
│   └── index.html              # SUBWAY.game — NYC subway quiz (6 modes); built in Claude, MTA timetable data baked in (server.js 301s /SUBWAY.game, /subway.game and /knowyoursubway → /subway.game/)
├── marathon/
│   └── index.html              # NYC Marathon — 3D course, elevation profile, 3:55 race plan, gels, family viewing guide; built in Claude, Strava route GPX + NYC open data baked in
├── timelapse/
│   ├── index.html              # HofLapse — unified timelapse of every mode (play, scrub, step by day)
│   ├── build_events.py         # Builds the compact event feed from every mode's enriched data
│   └── data/events.json        # 731 trips with downsampled paths (~1.5 MB), sorted by start time
└── references/
    ├── index_redesign.html     # Landing page redesign draft
    ├── tweet_animation/
    └── new_dashboards_spec.md  # Specs for Uber/Lyft, Apple Watch, Subway dashboards
```

---

## Key Architecture Decisions

- **Static JSON, no server**: Explorers fetch enriched JSON at runtime via `fetch()`. Dashboards have data baked in at build time via Python. No backend needed.
- **Password gate (2026-09-20)**: `server.js` serves the static tree and, when `SITE_USER` and `SITE_PASS` are set on the Railway service, requires HTTP Basic Auth on every path except `/healthz`. With the variables unset the site is open, so a deploy can never lock anyone out. It also sends `X-Robots-Tag: noindex`. Rationale: the site publishes home-adjacent GPS traces and addresses; it is meant for friends, not the open web.
- **One Strava sync path**: the GitHub Action is the source of truth. The local launchd job committed the same files separately from April to June 2026 and its pushes stopped landing, which forced a manual merge on 2026-09-20. Unload the launchd agent (`launchctl unload ~/Library/LaunchAgents/com.hofner.strava-update.plist`) or expect the histories to diverge again.
- **Routes are pre-fetched**: OSRM routes are fetched once and stored in `routes.json` files. HTML files reference this cached data.
- **No build system**: Everything is static files. Python scripts are used for one-time data processing, not as a runtime dependency.
- **Incremental sync for Strava**: `fetch_activities.py` defaults to incremental mode — uses Strava's `after` param to only fetch new activities since last sync, then merges into existing data.
- **Automated daily updates**: macOS `launchd` agent runs `update_strava.sh` daily at 9 PM (fetch → build HTML → git commit + push). Runs on wake if laptop was asleep.
- **Pixel-based animation speed**: All ride explorers calculate animation rate from pixel distance after zoom completes, so every route animates at the same visual speed regardless of length or zoom level.

---

## CitiBike (HofBikes)

### What's Built

1. **Dashboard** (`citibike/index.html`)
   - Header stats: total rides, hours, spending
   - 6 stat cards: avg duration, avg cost, ebike %, unique stations, unique bikes, rides/week
   - Side-by-side route map + heatmap (Leaflet)
   - Day × Hour activity heatgrid
   - Ebike vs Classic doughnut chart
   - Monthly rides bar chart + monthly spending line chart
   - Day of week breakdown + duration distribution
   - Top start/end stations + top routes rankings

2. **Ride Explorer** (`citibike/explore.html`)
   - Scrollable ride list with search and filters (ebike/classic, weekday/weekend)
   - Click any ride to see its estimated bike route on the map
   - Green dot = start, red dot = end, animated route trace
   - Detail overlay: time, stations, duration, distance (mi + km), cost, bike ID
   - Keyboard navigation (arrow keys or j/k)

3. **Data Pipeline**
   - `download_rides.js`: Browser console script that hits CitiBike's GraphQL API to export all rides as JSON
   - `parse_rides.py`: Enriches rides with station coordinates (from GBFS), computes metadata
   - `fetch_routes.py`: Fetches OSRM bike routes for all unique station pairs
   - `merge_rides.py`: Merges a fresh export into a new dated raw file, deduping by `rideId`
   - `build_pages.py`: Bakes enriched rides + routes into both HTML pages and refreshes the landing card stats. **Run after every data refresh** — the pages do not fetch JSON at runtime.
   - Data source: GraphQL endpoint `account.citibikenyc.com/bikesharefe-gql` (no official API exists)
   - Refresh flow (2026-09-20): log into account.citibikenyc.com/ride-history, run the export logic with a cutoff of the newest known `startTimeMs`, then `merge_rides.py new.json` → `parse_rides.py` → `fetch_routes.py` → `build_pages.py`
   - Known gotcha: the GraphQL list endpoint returns the cursor ride again on the next page, so exports contain duplicates. The original 2026-02-27 export had 31 duplicate rides (318 entries, 287 unique). Always dedupe by `rideId`.

### Key Stats

- 489 rides, Sep 2024 — Sep 2026 (refreshed 2026-09-20)
- $640.47 total spent, 57.1 hours on bikes
- 80 unique stations, 125 unique routes
- 39% ebike rides (2026 is almost all classic: 16 ebike of 202)
- Home bases: Cooper Square & Astor Pl (129 starts), Lafayette St & E 8 St (128), Broadway & E 19 St (120)

### Data Formats

**Raw ride data** (`citibike_rides_2026-02-27.json`):
```json
{
  "rideId": "...",
  "startTimeMs": "1765576978474",
  "endTimeMs": "1765577218474",
  "price": { "formatted": "$1.09" },
  "duration": 240000,
  "rideableName": "522-1650",
  "startAddress": "Lafayette St & E 8 St",
  "endAddress": "E 17 St & Broadway",
  "lineItems": [{ "title": "Ebike ride ($0.25 per min for 4 min)", "amount": { "formatted": "$1.00" } }]
}
```

**Enriched ride data** (`rides_enriched.json`):
```json
{
  "rideId": "...",
  "startTime": "2025-12-12T17:02:58",
  "startStation": "Lafayette St & E 8 St",
  "endStation": "E 17 St & Broadway",
  "startLat": 40.730, "startLon": -73.991,
  "endLat": 40.737, "endLon": -73.990,
  "durationMin": 4.0,
  "price": 1.09,
  "isEbike": true,
  "dayOfWeek": "Friday",
  "hour": 17,
  "month": "2025-12",
  "date": "2025-12-12"
}
```

---

## Strava (HofRuns)

### What's Built

1. **Run Explorer** (`strava/index.html`)
   - Sidebar with all 85 runs: search, sort by date/distance/pace
   - Click any run to see actual GPS route on map (green start, red end)
   - **Route replay animation**: watch the run trace out in real-time with a moving dot
   - **Timelapse mode**: watch all runs accumulate on the map chronologically
   - Speed control (0.25x to 10x) for animations
   - Heatmap view showing run density
   - Per-mile split bars (color-coded: green=fast, orange=mid, red=slow)
   - Detail overlay: distance, pace, duration, elevation, avg HR, calories
   - Keyboard navigation (j/k, arrows, space to play/pause, Esc to deselect)

2. **Data Pipeline**
   - `fetch_activities.py`: OAuth2 flow + Strava API pull (supports `--incremental` and `--full`)
   - Tokens cached in `.strava_tokens.json` (auto-refresh, no browser needed after first auth)
   - Client secret lives in `strava/data/.strava_secrets.json` (gitignored) or the `STRAVA_CLIENT_SECRET` env var. It was hardcoded in `fetch_activities.py` and committed to the public repo until 2026-09-20; that secret must be treated as burned and rotated when the Strava app is recreated.
   - `build_dashboard.py`: builds static HTML with data baked in
   - `update_strava.sh`: full pipeline script (fetch → build → commit + push)

3. **Automation**
   - macOS launchd agent: `~/Library/LaunchAgents/com.hofner.strava-update.plist`
   - Runs daily at 9 PM, catches up on wake if missed
   - Logs: `strava/data/.update.log`, `strava/data/.launchd_stderr.log`
   - Manual: `./strava/update_strava.sh` (or `--full` to re-fetch everything)

### Strava API Setup

- **Status (2026-09-20)**: Strava set app 206236 to **Inactive** and now gates API access behind a paid subscription ("API access is subscriber-only"). Every API call returns 403. The nightly launchd job and GitHub Action have failed since 2026-08-18. Will does not want the subscription for this, so **the API path is retired** in favor of the website-session path below. Last API sync: 2026-06-28.

### Website-session refresh (current path, no API, no subscription)

Strava's own site endpoints answer with a logged-in browser session:
- `GET /athlete/training_activities?page=N&per_page=20` — activity list (`start_date_local_raw`, `distance_raw`, `moving_time_raw`, `elevation_gain_raw`, `sport_type`)
- `GET /activities/<id>/streams?stream_types[]=latlng&stream_types[]=time&stream_types[]=heartrate&stream_types[]=distance&stream_types[]=altitude&stream_types[]=velocity_smooth` — full streams (HR only when the recording had it)
- `GET /activities/<id>` HTML — calories are scraped from the stats table

Flow: log into strava.com in a browser, run the collector (page through the list until `start_date_local_raw` reaches the newest known activity, then fetch streams per activity, ~0.5s apart), save the payload as `strava/data/web_export_<date>.json` (gitignored), then `python3 strava/ingest_web.py <file>` → `build_dashboard.py` → `build_dashboard_stats.py` → update the landing HofRuns card. `ingest_web.py` encodes the polyline itself, derives per-mile splits and best efforts from the distance/time streams, and never overwrites a record the API produced (those carry gear and official splits). Records from this path have `"source": "strava-web"`.

First web refresh 2026-09-20: 27 new runs since June 28 → 234 activities, 144 runs, 663 mi.
- **App ID**: 206236
- **OAuth callback**: `http://localhost:8888/callback`
- **Scopes**: `read,activity:read_all`
- **Rate limits**: 100 read requests/15min, 1,000/day
- **Token refresh**: automatic via saved refresh token

### Key Stats

- 234 total activities, 144 runs (refreshed 2026-09-20 via the website session)
- 663 miles total running distance, 109.4 hours
- 4.6 mi average run, 18.5 mi longest run (NYRR 18M), 9:53/mi average pace
- Date range: Apr 2021 — Sep 2026
- All runs have GPS routes (latlng streams) and polylines

### Data Format

**Enriched activity** (`activities_enriched.json`):
```json
{
  "id": 12345678,
  "name": "Morning Run",
  "type": "Run",
  "startTime": "2025-06-15T08:30:00",
  "distance_mi": 3.12,
  "moving_time": 1523,
  "pace": "8:08/mi",
  "total_elevation_gain": 42.3,
  "avg_heartrate": 155,
  "polyline": "encoded_string",
  "latlng": [[40.73, -73.99], ...],
  "heartrate": [145, 148, ...],
  "splits": [{"split": 1, "average_speed": 3.3, ...}],
  "bestEfforts": [{"name": "1 mile", "moving_time": 480, ...}]
}
```

---

## Uber (HofRides)

### What's Built

1. **Ride Explorer** (`uber/explore.html`)
   - Two-panel layout: scrollable ride list + Leaflet map
   - Search locations, filter by product type (UberX/UberXL/Other), weekday/weekend
   - Sort: Recent, Farthest, Priciest
   - Click any ride to see animated driving route on map (OSRM street-level routing)
   - Route animation: purple dot traces actual driving path with glow trail
   - Green marker = pickup, red marker = dropoff
   - Detail overlay: date, time, addresses, product, distance, duration, fare, city, wait time, surge
   - Keyboard navigation (j/k, arrows, Escape)
   - Accent color: purple (#a855f7)

2. **Dashboard** (`uber/dashboard.html`)
   - Header stats: total rides, total spent, ride time
   - 6 stat cards: avg fare, avg distance, avg duration, cities, avg wait, surge rides
   - Monthly spending line chart + monthly ride count bar chart
   - Day × Hour heatgrid (purple intensity)
   - Distribution histograms: distance, duration, cost (3 side-by-side)
   - Hour of day + day of week bar charts
   - Top 10 cities leaderboard
   - Product type doughnut chart

3. **Data Pipeline**
   - `parse_rides.py`: parses CSV export → enriched JSON
   - `fetch_routes.py`: fetches OSRM driving routes for all rides (incremental, keyed by ride ID)
   - Source: Uber privacy data export (CSV from privacy portal)
   - Routes: OSRM public API (`router.project-osrm.org/route/v1/driving/`), 0.5s delay between requests

### Key Stats

- 220 completed rides, Dec 2016 — Mar 2026
- $7,685.80 total spent, 1,359.5 total miles, 61.7 hours of ride time
- 23 cities (NYC: 83, Columbus: 52, Chicago: 14, Mexico City: 14)
- 73 surge rides (33%), Top product: UberX (177 rides, 80%)

### Data Formats

**Enriched ride data** (`uber/data/rides_enriched.json`):
```json
{
  "summary": {
    "totalRides": 220,
    "totalFare": 7685.80,
    "totalDistanceMi": 1359.5,
    "totalDurationHr": 61.7,
    "avgFare": 34.94,
    "avgDistanceMi": 6.18,
    "avgDurationMin": 16.8,
    "cityCount": 23,
    "surgedRides": 73
  },
  "rides": [{
    "id": 220,
    "city": "New York City",
    "product": "uberX",
    "startTime": "2026-03-17T20:02:09",
    "startLat": 40.72876, "startLon": -73.98759,
    "endLat": 40.72139, "endLon": -73.98769,
    "startAddress": "132 2nd Ave, New York City, NY 10002, US",
    "endAddress": "132 2nd Ave, New York City, NY 10002, US",
    "distanceMi": 0.7,
    "durationMin": 5.6,
    "fare": 13.53,
    "isSurged": false,
    "dayOfWeek": "Tuesday",
    "hour": 20,
    "month": "2026-03",
    "date": "2026-03-17"
  }]
}
```

---

## Heart Rate (HofBeats)

### What's Built

1. **Dashboard** (`health/heartrate.html`)
   - Header stats: total readings, days tracked, resting BPM
   - 6 stat cards: overall avg/min/max, avg HRV, latest VO2 Max, HRV readings
   - Resting Heart Rate trend (line chart with Daily/Weekly/Monthly toggles + rolling average)
   - HRV trend (line chart with toggles)
   - VO2 Max trend (line chart)
   - Daily HR range (floating bar chart: min-to-max with avg overlay, 30d/90d/1yr/all toggles)
   - Heart Rate zones (doughnut + bar chart side-by-side)
   - Hour of day pattern + Day × Hour heatgrid
   - BPM distribution histogram
   - Accent color: red (#ef4444)

2. **Data Pipeline**
   - `parse_heartrate.py`: parses Apple Health XML → enriched JSON (uses `iterparse` for ~1.3GB file)
   - `parse_health.py`: general Apple Health data overview
   - Source: Apple Health export (Settings → Health → Export All Health Data)
   - Extracts: HeartRate, RestingHeartRate, HRV (SDNN), VO2Max, WalkingHeartRateAverage

### Key Stats

- 508,148 heart rate readings, Oct 2021 — Mar 2026
- 1,499 days tracked
- Avg resting HR: 59.7 bpm, Avg HRV: 40.0 ms
- 5,487 HRV measurements, 528 VO2 Max measurements

### Data Format

**Enriched data** (`health/data/heartrate_enriched.json`):
```json
{
  "summary": {
    "totalReadings": 508148,
    "dateRange": ["2021-10-10", "2026-03-15"],
    "daysTracked": 1499,
    "overallAvg": 78.3,
    "avgRestingHR": 59.7,
    "avgHRV": 40.0,
    "latestVO2Max": 42.5
  },
  "dailyStats": [{ "date": "2021-10-10", "min": 45.0, "max": 180.0, "avg": 72.5, "count": 340, "hourly": {} }],
  "restingHR": [{ "value": 59, "date": "2025-01-27" }],
  "hrv": [{ "value": 22.8, "date": "2021-10-10" }],
  "vo2max": [{ "value": 42.5, "date": "..." }],
  "hourlyAvg": { "0": 65.2, "1": 63.1, "23": 68.4 },
  "zones": { "rest": 50000, "light": 300000, "moderate": 100000, "vigorous": 40000, "peak": 18000 },
  "bpmHistogram": [{ "bpm": 40, "count": 500 }]
}
```

---

## Steps (HofWalks)

### What's Built

1. **Dashboard** (`health/steps.html`)
   - Accent color: green (#22c55e)

2. **Data Pipeline**
   - `build_steps.py`: Apple Health XML → steps enriched JSON
   - Data: `health/data/steps_enriched.json` (2,636 days)

---

## Books (HofReads)

### What's Built

1. **Bookshelf Dashboard** (`books/index.html`)
   - Visual bookshelf: books standing upright on a wooden shelf, spines facing out
   - Spine widths proportional to page count, heights varied per book
   - Weathered texture: grain overlay, sun-faded tops, scuff marks, edge darkening
   - Single horizontally scrollable shelf with fade edges and drag-to-scroll
   - Click any book for detail card with Open Library cover image (38/51 books have ISBN)
   - Filter by star rating (1-5 stars)
   - Stack-of-books hero image at top
   - Accent color: amber #eab308

   - **Reading now** row (face-out covers) and a second **Want to Read** shelf with quieter, desaturated spines that light up on hover (added 2026-09-21)
   - Detail card uses the Goodreads cover first, Open Library as fallback; shows Goodreads average and a link out

2. **Data Pipeline (automatic since 2026-09-21; widget-based since 2026-11-07)**
   - Source: Goodreads' public embeddable shelf widget, no login: `https://www.goodreads.com/review/custom_widget/<user_id>?shelf=<shelf>&sort=date_read&order=d&num_books=500&widget_id=<random>`. Goodreads retired the shelf RSS feeds around 2026-10-28 (404 for every user), which broke the daily job until 2026-11-07. The widget caches by `widget_id`, so each run uses a random one
   - The widget gives review id, title, author, cover (book id is in the cover URL), star rating and (with `show_review=1`) review text. No read dates, pages, ISBN or year. So `books/fetch_goodreads.py` **merges** into the existing `books.json`, keyed by review id: existing records keep every field (rating and review text refresh; a stored review is kept if the widget shows only a cut-off start of it); a book that moves shelves keeps its record; a book new to the read shelf gets `dateRead` = the day the script first sees it (ET) plus pages / ISBN / original year / avg rating scraped from its public `/book/show/<id>` page (retries; that page sometimes returns an empty body); a book gone from a shelf is dropped. Stored order is kept, new books go on top
   - **`books.json` is now the only record of read dates and reviews for older books.** Don't regenerate it from scratch. If the read shelf shrinks by more than 20% in one run the script refuses to write
   - It writes `books/data/books.json` (`books`, `currentlyReading`, `toRead`, `summary`) and updates the landing HofReads card, and only rewrites when something changed, so the daily job does not commit timestamps
   - `.github/workflows/goodreads-sync.yml` runs it daily at 6 AM ET and pushes; Railway redeploys. **The profile must be public** and the user id must be in `books/data/goodreads_config.json`
   - The page fetches `data/books.json` at runtime (no longer baked in), so a data commit is all it takes
   - Custom exclusive shelves (e.g. `re-shelved`) are ignored

---

## Subway (HofSubways)

### What's Built

1. **Ride Explorer** (`subway/explore.html`)
   - Two-panel layout: scrollable ride list + Leaflet map
   - MTA-style colored circle bullet filters (6, 4, 5, R/W) with active/dimmed states
   - Ride list: line bullets, date, entry→exit stations, duration
   - Click any ride to see animated route on map with colored MTA line segments
   - Animated rider dot traces route between stations
   - Per-leg detail cards with line bullets, direction, station info
   - Transfer rides show as stacked leg cards
   - Green marker = entry, red marker = exit
   - Keyboard navigation (j/k, arrows, Escape)
   - Accent color: yellow #eab308

2. **Dashboard** (`subway/dashboard.html`)
   - Header stats: total trips, total spent ($3/entrance, transfers free), ride time
   - 4 stat cards: avg duration, lines ridden, stations visited, transfers
   - Rides by Line doughnut chart (MTA colors)
   - Most Visited Stations leaderboard
   - Day × Hour heatgrid (yellow intensity)

3. **Data Pipeline** (`subway/parse_rides.py`)
   - Detects subway rides from GPS accuracy degradation (>50m = underground)
   - Transfer detection: splits segments >8min at accuracy valleys near known stations
   - Line detection: 6 local vs 4/5 express based on station patterns
   - False positive filtering: home accuracy blips, same-station segments, driving tunnels
   - Station complex mapping (e.g., Chambers St J/Z = Brooklyn Bridge-City Hall)
   - Station data hardcoded: focused Lex Ave corridor + connecting lines (~40 stations)

4. **GPS Collection Pipeline** (live since 2026-03-29)
   - **Overland iOS app**: Free, open-source GPS logger. Runs passively, batches points, sends via HTTPS POST.
   - **Railway receiver** (`subway/receiver.py`): Accepts Overland's GeoJSON payloads, stores as daily JSON files on persistent volume. Auth via `?token=` query param.
   - **Railway deployment**: Service `subway-data`, domain `subway-data-production.up.railway.app`, volume at `/data`.
   - **Pull script** (`subway/pull_gps.py`): Downloads GPS data to local `subway/data/gps/`.
     ```
     RECEIVER_URL=https://subway-data-production.up.railway.app RECEIVER_TOKEN=yourtoken python3 subway/pull_gps.py
     ```

### Key Stats

- 15 trips, 17 legs (re-parsed 2026-09-20 from 14 GPS days)
- Lines: 6, 4/5, R/W
- Key stations: Astor Place, Union Sq, 8th St-NYU, Canal St, Grand Central
- Date range: Mar 30 — May 30, 2026
- GPS collection: Overland stopped posting after 2026-05-31 (52,648 points across 14 days on Railway). The app needs to be re-enabled on the phone for new data.

### GPS Detection Methodology

**Primary signal: GPS accuracy degradation.** When the phone goes underground, GPS accuracy degrades from ~10-20m to 100-964m as it falls back to cell tower triangulation.

| Phase | Accuracy | Key Signal |
|-------|----------|------------|
| Surface / walking | 10-25m | Normal GPS |
| Underground / tunnel | 100-964m | Cell tower fallback |
| Station stop | 30-80m | Brief partial recovery |
| Exit / surface | Recovers to <30m | Sustained + walking motion |

**Detection rules:**
1. Underground = accuracy > 100m (surface Manhattan is reliably 5-25m)
2. Entry station = last good-accuracy cluster near a known MTA station before degradation
3. Exit station = first good-accuracy cluster near a known MTA station after recovery, followed by walking motion away
4. Pass-through vs exit: if accuracy recovers briefly (<60s) then degrades again → pass-through; if sustained → exit

**Edge cases handled:**
- Multi-stop rides (repeated accuracy spike/recovery cycles)
- Long underground walks in stations (station-snap by proximity, not by accuracy boundary)
- Underground transfers (extended degraded accuracy with walking-speed changes between legs)
- Same-platform express↔local transfers (>90s station stop + station sequence shift)
- False positives: basements (require ≥2 stations in sequence), tunnels (no station pings), home blips (geo-filtered)

### The Data Problem

NYC subway has **tap-in only, no tap-out**. OMNY exports from `omny.info` have timestamps and fares but **no station names** (removed by MTA after stalking concerns). Solution: GPS-based station detection via Overland iOS app.

**Data sources:**
1. **Overland GPS** (primary): Continuous coordinates with accuracy, stored as daily JSON on Railway
2. **OMNY CSV** (validation only): 448 trips, gitignored. Cross-reference tap times with GPS to confirm detection
3. **MTA stations**: ~40 stations hardcoded in `parse_rides.py` (Lex Ave corridor + connecting lines)

### Data Format

**Enriched trip data** (`rides_enriched.json`):
```json
{
  "trips": [{
    "id": "trip_2026-03-30_1",
    "date": "2026-03-30",
    "legs": [{
      "entry_station": "Astor Place",
      "exit_station": "Union Sq - 14th St",
      "entry_time": "2026-03-30T09:06:43-04:00",
      "exit_time": "2026-03-30T09:09:01-04:00",
      "duration_min": 2.3,
      "line": "6",
      "direction": "Uptown",
      "num_stops": 1,
      "entry_lat": 40.7291, "entry_lon": -73.9910,
      "exit_lat": 40.7348, "exit_lon": -73.9899
    }],
    "total_duration_min": 2.3,
    "num_legs": 1,
    "has_transfer": false
  }]
}
```

---

## Burrow (Fog-of-War City Explorer)

### The Idea

Every run you've taken, every bike ride, every subway exit, every Uber drop-off — they all paint on the same canvas. Everywhere you've been lifts the fog. Everywhere you haven't is dark. You open Burrow and you see *your* New York. The shape of your life on a map.

This isn't a heatmap. A heatmap shows where you go a lot. Burrow shows where you've *never been*. The dark patches are the product. They nag at you. They make you want to go.

### What's Built

1. **Fog Map** (`burrow/index.html`)
   - Full interactive Leaflet map of NYC covered in fog overlay
   - Zoom constrained to NYC bounds (can't zoom out to other cities)
   - All transportation data unified on one canvas
   - Fog cleared along routes and around stations with configurable radii
   - Coverage % stat for Manhattan
   - Accent color: emerald #10b981

### Defogging Rules (by transportation mode)

Each mode of transportation clears fog differently based on how much of the city you actually *experience* while traveling:

| Mode | Defogging Style | Default Radius | Rationale |
|------|----------------|----------------|-----------|
| **Running** (Strava) | Trail — fog cleared along full GPS trace | 80m (one block each side) | You're above ground, taking in the city at human speed |
| **Biking** (CitiBike) | Trail — fog cleared along OSRM route | 80m (one block each side) | Above ground, eyes open, experiencing the streets. Note: routes are OSRM shortest-path estimates, not actual GPS — a known limitation |
| **Subway** (MTA) | Dumbbell — circles at entry + exit stations only | 500m (~2 long blocks) | You didn't see anything underground. But you emerged somewhere and explored. Wide radius acknowledges the walking you did after exiting |
| **Uber** | Dumbbell — circles at pickup + dropoff only | 500m (~2 long blocks) | "Counting above-ground Uber travel would be stolen valor." You arrived somewhere, that's what counts |

All radii are system configs — adjustable on the fly to experiment with what feels "vibe-accurate" without redeploying.

**Future consideration:** Ubers and above-ground subway segments could get a very slim trail radius to show you passed through, but for MVP they're dumbbells only.

### Data Sources (for web prototype)

- **Strava**: `activities_enriched.json` → `latlng` arrays (actual GPS traces, highest fidelity)
- **CitiBike**: `rides_enriched.json` → start/end stations, `routes.json` → OSRM route coordinates keyed by `startStation|endStation`
- **Uber**: `rides_enriched.json` → start/end lat/lon (NYC rides only, 83 of 220), `routes.json` → OSRM route coordinates keyed by ride ID
- **Subway**: `rides_enriched.json` → entry/exit station lat/lon per leg (9 trips, 11 legs)

### Coverage Metrics

- **Coverage %**: Grid cells visited / total grid cells within borough boundary
- **Grid granularity**: ~50m cells — fine enough to reward exploring a new block, coarse enough to not be creepy
- Potential future scores: per-borough breakdown, depth score (how concentrated is your daily radius), exploration streaks

### The North Star: Native iOS App

The web prototype proves the visual. The real product is a native app where you just allow location access and your fog lifts automatically. No data exports, no CSV parsing, no Overland crashes. The frustration of a missed subway ride — riding home from 96th St on the 1/2/3, transferring at 42nd to the NRQW, finishing at 8th Ave, and none of it recorded — that frustration disappears. Every step counts. Every exploration gets credit.

---

## Burrow iOS App

### Status: Active Development (April 2026)

Building the native iOS app — the "North Star" described above. Web prototype proved the visual works. Now shipping a TestFlight MVP so the founder can dog-food real-time fog-of-war exploration on his phone.

### MVP Scope (TestFlight v0.1)

The app does exactly three things:
1. **Collects location in the background** — even when the app is closed or phone is locked
2. **Stores every coordinate locally on-device** — no server, no accounts, no syncing
3. **Renders the fog map with defogged trails** — when you open the app, you see where you've been

That's it. No historical data import, no transportation mode detection, no social features. Just your phone, your GPS, your map.

### Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **UI** | SwiftUI | Fastest path for a one-person team |
| **Maps** | MapKit (`MKMapView` via `UIViewRepresentable`) | Native performance, dark map style built-in, proper overlay system for fog rendering |
| **Location** | Core Location (`CLLocationManager`) | `allowsBackgroundLocationUpdates` + "Always" authorization = GPS points even when app is killed |
| **Persistence** | SwiftData | On-device storage for location coordinates. Simple model, no server needed |
| **Fog rendering** | Core Graphics in custom `MKOverlayRenderer` | Draw filled fog rect, then `CGContext.clear()` circles/trails along the path. Same concept as web canvas clipping, different API |

**Why not MapboxGL or Leaflet in a WebView?** Native MapKit gets smoother performance, proper background location permission UX, and App Store reviewers won't flag it. WebView-based maps in a native shell creates friction with background location justification.

### Architecture

```
┌─────────────────────────────────────────────┐
│  ContentView (SwiftUI)                      │
│  ┌─────────────────────────────────────┐    │
│  │  MapView (UIViewRepresentable)      │    │
│  │  ┌───────────────────────────────┐  │    │
│  │  │  MKMapView                    │  │    │
│  │  │  + FogOverlay (MKOverlay)     │  │    │
│  │  │  + FogOverlayRenderer         │  │    │
│  │  └───────────────────────────────┘  │    │
│  └─────────────────────────────────────┘    │
│  Coverage: 2.3% of Manhattan                │
└─────────────────────────────────────────────┘
        │                       │
        ▼                       ▼
┌──────────────┐    ┌──────────────────────┐
│ LocationManager │  │ LocationStore        │
│ (Core Location) │  │ (SwiftData)          │
│ - Always auth   │  │ - LocationPoint model│
│ - Background    │  │ - lat, lon, timestamp│
│   updates       │  │ - accuracy           │
│ - Significant   │  │                      │
│   change monitor│  │ Coverage calculator  │
└──────────────┘    │ - 50m grid cells     │
                    │ - Manhattan boundary  │
                    └──────────────────────┘
```

### Key Files

| File | Purpose |
|------|---------|
| `BurrowApp.swift` | App entry point, SwiftData container setup |
| `LocationManager.swift` | `CLLocationManager` wrapper — requests "Always" permission, receives background updates, feeds locations to store |
| `LocationStore.swift` | SwiftData `@Model` for `LocationPoint` (lat, lon, timestamp, accuracy). Query interface for fog rendering |
| `FogOverlay.swift` | `MKOverlay` subclass — defines the overlay's bounding rect (all of NYC) |
| `FogOverlayRenderer.swift` | `MKOverlayRenderer` subclass — Core Graphics rendering: fill fog, clip circles along stored paths |
| `MapView.swift` | `UIViewRepresentable` wrapping `MKMapView` — needed because SwiftUI's `Map` doesn't support custom overlay renderers |
| `ContentView.swift` | Main view — full-screen map + coverage % label overlay |
| `Info.plist` | `NSLocationAlwaysAndWhenInUseUsageDescription`, `NSLocationWhenInUseUsageDescription`, `UIBackgroundModes: [location]` |

### Location Permission Flow

Apple's "Always" location permission is a two-step process:

1. **First ask** → user sees "Allow While Using App" / "Allow Once" / "Don't Allow" (no "Always" option)
2. **After granting "While Using"** → system prompts again later to upgrade to "Always"
3. Can trigger the upgrade prompt programmatically after initial grant

For TestFlight, testers will grant it. For App Store eventually, need to demonstrate value first — show the fog, let them walk with "While Using", then pitch the upgrade.

### Privacy Strings

```
NSLocationAlwaysAndWhenInUseUsageDescription:
"Burrow tracks your location to reveal the parts of the city you've explored, even when the app is closed."

NSLocationWhenInUseUsageDescription:
"Burrow uses your location to show where you are on the map and lift the fog as you explore."
```

### Defogging Rules (MVP)

For the native app, every GPS point defogs the same way — no transportation mode detection needed:

| What | How | Radius |
|------|-----|--------|
| **Every GPS point** | Circle cleared around coordinate | 80m (one block each side) |
| **Connected points** | Trail cleared between consecutive points within 5 min | 80m wide trail |
| **Stale gaps** | Points >5 min apart = separate circles, no connecting trail | Prevents false trails across subway rides or drives |

This is simpler than the web version's per-mode rules. The native app doesn't know *how* you traveled — it just knows *where you were*. And that's fine for MVP. The shape of your path emerges naturally from GPS density.

### Coverage Calculation

- **Grid**: ~50m cells overlaid on Manhattan (same as web prototype)
- **Manhattan boundary**: Polygon defining the borough outline
- **Coverage %**: cells with ≥1 GPS point / total cells within boundary
- **Future**: Brooklyn toggle (re-center map, different boundary polygon), global view

### TestFlight Deployment

1. **Prerequisites**: Apple Developer account ($99/year), Xcode, valid provisioning profile with Background Modes (Location) entitlement
2. **Build**: Archive in Xcode (Product → Archive)
3. **Upload**: Send to App Store Connect via Xcode organizer
4. **Review**: Apple reviews TestFlight builds (usually <24 hours)
5. **Install**: Add testers in App Store Connect → install via TestFlight app

### Future iOS Features (Post-MVP)

- **Historical data import**: Pull in web prototype data (Strava GPS traces, CitiBike routes, etc.) to seed the map
- **Borough toggle**: Brooklyn, Queens, Bronx, Staten Island — each with its own coverage %
- **Global mode**: Full globe covered in fog, defog as you travel anywhere
- **Transportation mode detection**: Use `CMMotionActivityManager` to detect walking/running/cycling/driving
- **Exploration streaks**: Consecutive days with new coverage
- **Share card**: Screenshot-ready view of your fog map for sharing

---

## NYC.explore (Neighborhood Roulette)

### What's Built (2026-10-28)

1. **Game page** (`explore/index.html`, live at /explore)
   - Named NYC.explore at Will's request; it breaks the Hof<span>Brand</span> pattern on purpose. First shipped as HofDose at /dose the same day
   - Idea from a friend: pick a random neighborhood and spend the day there. Each neighborhood has five stops in walking order: coffee, the thing it's known for, a park, a bite, a bar
   - Brooklyn (the 22 "Shallow Brooklyn" neighborhoods plus Sunset Park, added 2026-11-07; Kensington, Prospect Park South and Flatbush are next) and Manhattan (all 35), using the same boundary shapes and subway lines as the NYC.game map game (/nyc)
   - Pick my day: the map bounces a blue highlight between neighborhoods, slows down, lands, fires confetti and opens the plan. Tap any neighborhood to see its plan instead
   - Pick for me (one random option per stop) or Choose my own (swipe up to 3 options per stop). Bars are typed dive / cocktail / live music, or plain "Bar" where a neighborhood has no real one of that type
   - Gluten-free bites switch (never remembered; every visit starts with all restaurants)
   - Explore tab: every bar, bite, coffee, landmark or park in the borough as pins plus a list; bars filter by type; "Plan a day in…" jumps to that neighborhood with the pick selected
   - Progress (stops checked off) lives in localStorage under `hofdose-v1` (kept from the HofDose name so progress survives the rename)
   - Pins: addresses geocoded offline against NYC's CSCL street centerline (house-number ranges) and projected onto the game's map coordinates; ~75 park/island landmarks use estimated coordinates, 11 low-confidence ones render dashed
   - Built in a Claude conversation as an artifact, then copied here with the brand changed to NYC.explore; venue research is from Oct 2026, and many Manhattan picks were not individually re-verified as open
   - Accent: #ffbf1a. The page keeps its own map theme, pinned dark

## NYC.game (Neighborhood Map Game)

### What's Built (2026-10-28)

1. **Game page** (`nyc/index.html`, live at /nyc; `/knowyournewyork` and `/nyc.game` redirect there)
   - A map quiz for learning neighborhoods: Manhattan (35), Brooklyn (51, split Shallow 22 / Deep 29 / All), Queens (62, Western / Northeast / South / All), the Bronx (54, South / Northwest / East / All) and Staten Island as a joke (one neighborhood, the whole borough)
   - Modes: Find it (tap the named neighborhood), Name it (pick the name of the blue one from 4 nearby options), Study (labels on, tap to learn)
   - Scoring is correct / attempted, where correct means first try with no hint. Colors: green first try, yellow second try or hint, light red third try, dark red missed (the missed answer flashes red). Streak chime rises in pitch as the streak grows; SFX toggle
   - Fun facts card: 3 facts per neighborhood (608 total, 4 for Staten Island), tap to cycle, "Photos ↗" opens an image search. Shown while you search in Find it, after answering in Name it, on tap in Study
   - Hint names bordering neighborhoods (computed from the shapes); islands get custom lines
   - Touch: pinch zooms only the map, one-finger drag pans, a tap counts only if the finger barely moved, no hover highlight on touch. Desktop: wheel zoom at cursor, drag to pan, keys 1-4 / H / S / F / Enter
   - Subway lines and stations from MTA GTFS (via the nycroutes package) drawn muted under the borders; toggle with Sub
   - Boundaries: Brooklyn traced from the Wikivoyage Brooklyn district map; Manhattan, Queens, Bronx and Staten Island from click_that_hood (Manhattan is rotated 29° so avenues run vertical). Bronx skips its five small islands
   - Best scores per borough/section/mode in localStorage (`kyn-<board>-best4-<mode>-<scope>`)
   - Named Know Your New York until 2026-10-28, renamed NYC.game. Built in a Claude conversation as an artifact, then copied here as a standalone page pinned dark. Facts were written Oct 2026 and spot-checked; some restaurants and bars were not re-verified as still open
   - Accent: blue #2f7bff on the landing card

## SUBWAY.game (Subway Quiz)

### What's Built (2026-10-28)

1. **Game page** (`subway.game/index.html`, live at /subway.game/; any capitalization of /subway.game and /knowyoursubway redirect there). Lives in its own folder because /subway is HofSubways
   - "Just how well do you know the subway?" Same signage-console-over-map look as NYC.game, Manhattan / All boroughs toggle, 3/2/1/0 scoring, streaks, SFX, best scores in localStorage (`kys-best-*`)
   - Modes, in this order: **Fill the Line** (default, Will's favorite: name every stop on a line or branch, any order, each lands in its numbered slot), Which Trains (tap every line stopping at the pinned station, weekdays), Fastest Route (4 real options between two stations, weekday midday, waits + transfer walks included), After Hours (same as Which Trains at a given day/time: late night, weekend, Saturday, Sunday, rush hour), Next Stop, Odd One Out
   - Fill the Line matching only happens on Submit / Enter, never while typing (Will's explicit ask). Accepts ordinals and abbreviations ("8th ave", "Sixth Avenue"), names in the same station complex ("times sq" for 42 St–Port Authority), name pieces ("port authority", "jfk"), first words when unique, and one or two typos ("bleeker street"); numbers must match exactly. "Another line" picks a different line; "Play again" repeats it
   - Data: MTA subway GTFS (npm `mta-gtfs-static`, feed published 2026-10-20, valid through 2026-10-31) processed into per-station hour-of-week service masks for every route, canonical weekday stop patterns per line/branch, route shapes, and 320 precomputed fastest-route questions (Dijkstra over median midday segment times). Borough outlines from dwillis/nyc-maps, nearby NJ/Westchester/Nassau from us-atlas. Planned weekend construction is not modeled. The processing script lived in the Claude session and is not in this repo
   - Built in a Claude conversation as an artifact, then copied here pinned dark
   - Accent: #ffbf1a on the landing card

## NYC Marathon (Race Plan)

### What's Built (2026-10-29)

1. **Race page** (`marathon/index.html`, live at /marathon)
   - 3D course (three.js r128 + OrbitControls from CDN): raised road surface colored on a gradient by grade (orange up, blue down, full color at ±6%), height ×1–100 (default 60) and road width 20–800 m (default 400 m) sliders, Space+drag to pan, Play flyover with a chase camera that rides above the highest road ahead (walls go see-through while playing), 1×/2×/4×
   - Flat map tab: drag to pan, wheel/pinch zoom, double-click reset. Neither map moves the runner; only dragging the elevation profile does (Will's explicit ask)
   - Elevation profile with to-go markers (half, 10K, 5K, 1 mile), gel (G) and family (F) markers, plan elapsed/clock time in the readout
   - Race plan: the 12 segments from nycmarathonguide.com with grade-adjusted paces (uphill +3.3%/1% grade, downhill −1.2%/1%) and a linear negative-split ramp solved to the chosen half split; goal, start time and second-half margin are editable
   - Pocket plan, 6 gels (corral, then the water station nearest each 45 min mark, mile 14 before the Queensboro), family viewing guide (Lafayette Ave, First Ave low 70s, East Drive ~E 72nd, reunion on Central Park West), race-morning timeline (R from 8 St–NYU, 6:45 ferry, Orange Wave 3 Corral E), weather as of Oct 27
   - Data: Strava route GPX (Mark Dredge's 2026 route, 636 points, scaled from 26.48 to 26.2 mi; bridge-deck glitches smoothed), borough shorelines from dwillis/nyc-maps, parks + neighborhood labels from click_that_hood, major streets/highways from the NYC Digital City Map (via kjhealy/nycdcm). All baked in (~170 KB)
   - Built in a Claude conversation as an artifact, then copied here pinned dark (`data-theme="dark"` on `<html>`; the page keeps its own light/dark tokens)
   - Contains Will's bib number and family's viewing plan; the repo is public
   - Accent: #ff8436 on the landing card

## HofLapse (Unified Timelapse)

### What's Built (2026-09-20)

1. **Timelapse page** (`timelapse/index.html`)
   - One Leaflet map, a virtual clock, and every trip drawn in the order it happened: runs (orange), CitiBike (blue), subway (yellow, dashed), Uber NYC (purple)
   - Play/pause, speed from 0.25 to 30 days per second, a scrubber across the whole timeline, ← → to step a day, space to play
   - Each trip animates as a bright trace with a moving dot, then settles into a faint persistent line, so the map accumulates like the HofRuns timelapse
   - HUD: current date, per-mode counters (click to hide a mode), miles on the map; "now playing" card with the trip's label
   - Runs outside NYC still play but the map stays framed on the city

2. **Data feed** (`timelapse/build_events.py` → `timelapse/data/events.json`)
   - Runs: Strava `latlng` downsampled to ≤160 points. Bikes: OSRM route for the station pair. Subway: entry → intermediate stations → exit. Uber: OSRM driving route, NYC rides only
   - Times are local wall-clock seconds so all modes sort together (Strava's local-time-with-Z quirk is handled here)
   - **Run after any data refresh**, then the page picks it up at load (fetched at runtime, not baked in)

## HofCamps (Gear Floor)

### What's Built (2026-10-25)

1. **Gear floor** (`camp/index.html`, live at /camp)
   - 34 items on an endless wood floor that fades into the background (80 m plane + distance fog tied to camera distance); hover to lift and name, click to pick up and orbit
   - 20 items unpack on click (packed model swaps to its set-up model); both headlamps and the Moji lantern switch on
   - Arrange toggle: Laid out (one size-sorted grid, duffels first) / By owner / By category (Bags, Kitchen, Sleep & shelter, Camp tools, Excursions), biggest items first. On portrait screens groups stack vertically
   - Opens with a ~7s ground-level 360° fly-around that rises into a front-left diagonal view fitted to the items (steeper, ~60°, on portrait phones); any touch ends it
   - Walkthrough: after the fly-around, a pulsing cue sits on the chair ("Tap any item to see it in action"); the first pick-up then shows "Tap it to unpack / switch on / spin". Items stay hidden until the first layout so nothing snaps on load (no loading text). Group labels show the name only, no counts. Both tap cues pin the dot itself (`.cue.pin`) to a point a third of the way up the target item's live bounding box
   - Picked-up item: name card top-left with Back to floor underneath; no action button. Usage hint is small print under the stage
   - Headlamps: lens glow + beam + spotlight (no halo disc). Moji lantern sits on the floor in every layout and rises 32 cm (`lift`) only when picked up. Lit, only the frosted globe (bottom third of the model, set by a per-vertex `glowMask` attribute feeding the emissive term) glows a flat warm white, with a beam that starts as wide as the globe and spreads to the floor plus a downward spotlight. No flicker. While lit it stops casting the overhead shadow. The emissive is not texture-mapped because the Meshy texture has green flecks that the glow amplified
   - Built in a Claude conversation as an artifact, then copied here. Models are Meshy AI GLBs simplified to ~25k tris, 512–768 px textures, meshopt-compressed and stored as `{format:'glb-base64',data}` JSON in `camp/m/`
   - Owner and category lists live in the `ITEMS` and `CATS` arrays at the top of the script. Owners are `ours` / `them` and show as Ours / Borrowed: **never put the friend's name on the page or in this repo** (it is public)
   - Page is the header (Home link, title, item count, Arrange toggle), the floor, and one line of small print; fits one phone screen
   - Accent color: amber #e2a62b (the page keeps its own light/dark theme, pinned dark here)

## Landing Page

The landing page has three skins over the same `.cards` markup: **Walk** (overworld.js), **Glass** (glass.js) and **Classic** (the card grid itself). `views.js` owns which one shows: each skin calls `HofView.register(name, { label, show, hide })`, a pill in the top-right switches between them and restyles itself per skin (`html[data-view]`), the choice persists in `localStorage['hof:view']`, and `?view=world|glass|classic` overrides it. With no saved choice visitors land in Walk (Classic if they prefer reduced motion). Load order in `index.html` matters: `views.js` before the skins.

### Glass (2026-11-11)

`glass.js` is a light, sleek, motion-heavy skin modeled on lead.bank: periwinkle gradient, frosted glass slabs and a ring rendered in three.js behind the page (`MeshPhysicalMaterial` transmission, a home-made PMREM studio for reflections, a blue glow behind the glass), Geist / Geist Mono from Google Fonts, blue→purple gradient type. Like the overworld, it reads the cards at load, so editing a card updates it.

- Sections: hero (words rise in), project marquee, a sticky paragraph whose words light up as you scroll, big count-up numbers (`STATS`), projects grouped into Maps / Body / Games / Everything else (`GROUPS`; unknown cards go to the last group; `wide` cards span both columns), a build-log terminal that types itself (`LOG`, plus the Scheduled Jobs rows), giant wordmark footer listing every page
- Motion: the glass eases between four poses tied to scroll progress (stacked hero, fanned out, drifting behind the cards, one puck at the footer) and tilts with the cursor; cards tilt and get a cursor-following accent glow; nav turns into a frosted pill after 30px, tucks away scrolling down, and underlines the section in view; Lenis smooth scroll on desktop only
- three.js 0.160 and Lenis load from jsDelivr only the first time Glass is shown. No WebGL → drifting CSS gradient blobs instead. Render loop pauses when the skin is hidden or the tab is in the background; DPR is capped (1.5 phone, 1.75 desktop)
- Reduced motion: no Lenis, no word/counter/typing animation, the glass renders a still pose
- Lead Bank's own font (Lead Sans) and 3D assets are proprietary, so the look is rebuilt with Geist and generated geometry; keep it that way

### Overworld (2026-11-07)

`overworld.js` turns the landing page into a walkable night-time pixel map of the East Village (2nd Ave / 1st Ave / Ave A, E 10th / St Marks / E 7th, Tompkins Sq, East River promenade). Each landing card becomes an object you walk up to; the dialog shows that card's name, brand, blurb, stats and links. **The cards stay the source of truth**: the script reads `.cards > .card` at load, so editing a card updates the map. Spots and sprites per card class live in `PLACES`; a card with no entry lands on a spare spot as a generic sign.

- Desktop: arrows / WASD walk, **hold Space to sprint** (1.9x, `SPRINT`), **Enter opens** (Space no longer opens anything; changed 2026-12-03 at Will's request), 1-3 picks a specific link, click to walk somewhere, M toggles the places list, Esc for the classic view
- Wayfinding (2026-12-03, because Will couldn't tell where things were): a **minimap** bottom-right (one pixel per tile, item dots in their accent colours, white box = what's on screen, blinking dot = you; hover a dot for its name, click a dot to guide to it, click an empty spot to walk there) and a **Places list** top-left (every item, with a live arrow pointing at it; open by default on desktop, a button on touch, state in `localStorage['hof:places']`). Picking a place in either sets `target`: a dotted trail on the ground (BFS re-run 5x a second), a dashed route on the minimap and an arrow at the screen edge while it's out of view. It clears on arrival or a second click
- Touch: joystick bottom-left, A button bottom-right (minimap sits above it), tap anywhere (or on an item) to walk there via BFS pathfinding. No sprint on touch yet
- The player is an original pixel avatar of Will, not a licensed character (keep it that way; the site is public-facing)
- Esc goes to Classic through `HofView`; view choice is handled by `views.js` (above). Map position persists in `sessionStorage['hof:pos']` so Back returns you to the same spot
- Ambient: traffic that stops if you stand in front of it, pigeons that scatter, Con Ed steam stack (Burrow), water shimmer, streetlamp glow
- Font: Press Start 2P from Google Fonts (linked in `index.html`)

### Classic view

The landing page (`index.html`) has two sections:

1. **Activity cards**: 2-column grid with Burrow, HofLapse (full width), HofBikes, HofRuns, HofRides, HofSubways, HofWalks, HofBeats, HofReads, HofCamps, HofDose (full width), NYC.game (full width), SUBWAY.game (full width), and NYC Marathon (full width). Each card has icon, badge (Live/New), brand, description, key stats, and links to explorer + dashboard. Stats are currently hardcoded — not auto-updated by the sync pipeline. Burrow is the first card — it's the unified view that ties everything together.

2. **Scheduled Jobs**: A footer section listing all recurring automated jobs (Goodreads Sync — daily 6 AM ET via GitHub Action; Strava Sync is retired, see Strava section). Green dot = active. Update this section when new scheduled jobs are added.

---

## Design Principles

1. **Ship fast** -- Iterate quickly, get feedback early
2. **Keep it simple** -- No build tools, no frameworks, static HTML files
3. **Own your data** -- Everything runs locally, no third-party services required
4. **Data tells the story** -- Let the numbers speak
5. **Personal first** -- This is for one user's data, not a platform
6. **Dark theme** -- All UI uses the dark color scheme (--bg: #0a0a0f). Accent colors: Burrow=emerald #10b981, HofBikes=blue #3b82f6, HofRuns=orange #f97316, HofRides=purple #a855f7, HofWalks=green #22c55e, HofBeats=red #ef4444, HofSubways=yellow #eab308
7. **Consistent naming** -- All pages use the `Hof<span>Brand</span>` h1 pattern. Titles: `HofBrand — Dashboard` or `HofBrand — Ride Explorer`. Nav links: plain `Home` + sibling page name (no arrows). Explorers use `.back-link` in sidebar, dashboards use `.nav-links` in header.

---

## Common Issues

| Problem | Likely Cause | Check |
|---------|--------------|-------|
| Map tiles too dark/bright | CSS filter on `.leaflet-tile-pane` | Adjust `brightness()` value in the style tag |
| Station coordinates missing | GBFS feed URL changed | Verify `https://gbfs.citibikenyc.com/gbfs/en/station_information.json` |
| OSRM routing fails | Rate limiting or API down | Add delays, check `router.project-osrm.org` status |
| Strava token refresh fails | App deauthorized or tokens corrupted | Delete `.strava_tokens.json`, re-run `fetch_activities.py` (will open browser for re-auth) |
| Strava daily sync not running | launchd agent unloaded or laptop off | `launchctl list \| grep hofner` to check; `launchctl load ~/Library/LaunchAgents/com.hofner.strava-update.plist` to reload |
| Landing page stats stale | Stats in `index.html` are hardcoded | HofBikes card is updated by `citibike/build_pages.py`; the others still need manual edits |
| Site asks for a password | `SITE_USER` / `SITE_PASS` are set on Railway | Intended. Remove the variables to open the site |
| Goodreads sync fails with HTTP 404 | Old RSS fetcher; Goodreads killed shelf RSS ~2026-10-28 | Fixed 2026-11-07: the script now reads the shelf widget |
| `git push` rejected (non-fast-forward) | launchd and the GitHub Action both committed Strava data | Merge and take the union of activities; keep only the Action running |
| Overland not sending data | Token mismatch or endpoint URL wrong | Check Overland app endpoint URL includes `?token=...`; verify Railway service is running |
| Railway GPS data lost on redeploy | Volume not mounted | Ensure Railway volume is mounted at `/data` in service settings |
| GPS data not pulling locally | Env vars not set | Run with `RECEIVER_URL=... RECEIVER_TOKEN=... python3 subway/pull_gps.py` |
| Map tiles look wrong / light | Tile pane CSS filter missing or provider changed | All Leaflet pages use `tile.openstreetmap.org` with `invert(1) hue-rotate(180deg)` filter for dark; Burrow flat uses the same tiles unfiltered (light) |
| Strava sync 403 on every call | Strava app Inactive; API is now subscriber-only | Use the website-session refresh (Strava section). Do not pay for the API |
| CitiBike ride count too high | GraphQL pagination repeats the cursor ride on each page | `merge_rides.py` dedupes by `rideId`; never trust raw export counts |

---

## Personal Preferences

- **NEVER edit `thoughts.md`** -- This is the user's personal journal. Read-only inspiration, not instruction. Some entries are the most valuable creative direction he's ever discovered; others are contradictory, unrelated, or exploratory. Treat contents as context and motivation, never as specs. Do not write to, append to, or modify this file under any circumstances.
- **Always use `python3`** -- Never `python`
- **Always use `pip3`** -- Never `pip`
- **NEVER use port 5000 on macOS** -- Conflicts with AirPlay Receiver. Use 8000+.
- **Git workflow**: "merge", "ship", "push", "commit" all mean the same thing — commit all changes + push to GitHub. Don't ask which one they meant.
- **Web searches require NO approval** -- Search freely, report findings.
- **Always validate HTML pages with headless browser before presenting to user** -- Use Playwright (`python3 -m playwright`) to load the page, check for JS errors, verify elements render. Start a local server (`python3 -m http.server 8080`), load the page with `wait_until='networkidle'`, check console errors, verify key elements exist. Playwright is installed (`pip3 install --break-system-packages playwright && python3 -m playwright install chromium`).
- **Screenshot every Burrow UI change** -- After any visual edit to `burrow/index.html`, take a Playwright screenshot and save to `burrow/screenshots/NNN-description.png` with incrementing number. Check existing files for next number. This tracks the visual evolution over time. The screenshots folder is gitignored.

---

## Documentation Workflow

**CLAUDE.md is a living document.** Keep it in sync with reality. When something changes, update it immediately.

### Always Update CLAUDE.md When:

- **New file or directory created/moved/deleted** — Update Project Structure tree
- **New dashboard or feature shipped** — Update the relevant "What's Built" section
- **Architecture decision made** — Add to Key Architecture Decisions with rationale
- **New data source added** — Add full section (What's Built, Key Stats, Data Formats)
- **Stats changed** (new rides, new runs, etc.) — Update Key Stats
- **New scheduled job added** — Update Automation section + Landing Page section
- **New bug discovered/fixed** — Update Common Issues table
- **New personal preference discovered** — Add to Personal Preferences
- **Design pattern established** — Note it so future work follows the same pattern

### How to Update:

- **Do it inline, immediately** — Don't batch documentation updates.
- **Be specific** — Include file paths, numbers, dates, and rationale.
- **Include the "why"** — Future context depends on understanding *why* a decision was made.
- **Delete stale info** — Wrong documentation is worse than no documentation.
