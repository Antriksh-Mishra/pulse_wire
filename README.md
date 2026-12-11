# PulseWire

A lightweight, single-file news aggregator web app built with vanilla HTML, CSS, and JavaScript, powered by the [NewsData.io](https://newsdata.io/) Latest News API.

## Features

- **Coverage Scopes**
  - **International**: Browse global headlines without country restrictions.
  - **Nation**: Filter news by country across 12 supported nations (India, United States, United Kingdom, Canada, Australia, Germany, France, Japan, United Arab Emirates, Singapore, Brazil, and South Africa).
  - **Domestic State**: Filter by preset states/regions for the selected country or enter a custom state/city name.
- **Top-N Story Count & Auto-Pagination**: Choose presets (`3`, `5`, `8`, `10`, `15`, `20`) or a custom count (`1–30`). Automatically paginates across NewsData.io responses (`size` up to 10 per request via `nextPage`) and deduplicates stories by title.
- **Topic Categories**: Filter by All Topics, Top Headlines, Politics, Business, Technology, Science, Sports, Health, Entertainment, or World.
- **Language Filter**: English, Hindi, Punjabi, Spanish, French, German, Arabic, or All Languages.
- **Keyword Search**: Optional keyword query (`q`) that combines with domestic state/city filters.
- **Runtime API Key Drawer**: Enter or update your NewsData.io API key directly in the UI without modifying source files.
- **Responsive Card Layout**: Displays ranked story cards with thumbnails (and source fallbacks), relative publish times, category/country tags, and skeleton loading placeholders.

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/Antriksh-Mishra/pulse_wire.git
   cd pulse_wire
   ```
2. Open `index.html` directly in your browser (or serve it with any static file server).
3. Click **API Key** in the top-right header, paste your [NewsData.io](https://newsdata.io/) API key, and click **Apply Key**.

## Deploying to Vercel (Recommended)

Static HTML files cannot read server-side Vercel Environment Variables directly. PulseWire includes `api/news.js` (a Vercel Serverless Function) so your API key stays secure on the server and never needs to be committed to GitHub:

1. Import `Antriksh-Mishra/pulse_wire` in Vercel.
2. Go to **Project Settings → Environment Variables**.
3. Add a variable named `NEWSDATA_API_KEY` with your NewsData.io API key as the value.
4. Redeploy the project. When no key is typed in the UI drawer, `index.html` automatically calls `/api/news`, which attaches `process.env.NEWSDATA_API_KEY` server-side.

## Project Structure

```text
.
├── api/
│   └── news.js  # Vercel serverless proxy reading process.env.NEWSDATA_API_KEY
├── index.html   # Complete UI, styles, and NewsData.io client logic
└── README.md    # Project documentation
```

## How the API Works in This Project

PulseWire supports two ways of reaching the NewsData.io API from `fetchNews()` in `index.html`:
- **On Vercel (default when `#apiKeyInput` is empty)**: Calls `/api/news`, where `api/news.js` reads `process.env.NEWSDATA_API_KEY` on the server and forwards the query to `https://newsdata.io/api/1/latest`.
- **Direct mode (local `file://` or custom key entered in UI)**: Calls `https://newsdata.io/api/1/latest` directly with the `apikey` query parameter.

### End-to-End Request & Response Flow

1. **User Action Triggers a Fetch**
   - On initial page load, or whenever you switch scopes, pick a country/state, change Top N/language/category, submit the filter form, or click **Refresh** / **Apply Key**, `fetchNews()` runs.
   - It validates that an API key is present in `#apiKeyInput` (opening the API Key drawer if missing) and renders shimmer skeleton cards while loading.

2. **Building the Request (`GET https://newsdata.io/api/1/latest`)**
   - Parameters are assembled with `URLSearchParams`:
     - `apikey`: Your NewsData.io API key.
     - `language`: Selected language code (omitted when **All Languages** is chosen).
     - `category`: Selected category pill (omitted when **All Topics** is chosen).
     - `country`: Added in **Nation** and **Domestic State** scopes (e.g., `in`, `us`, `gb`).
     - `q`: Search query combining the quoted domestic state/city (`"Punjab"`) and/or your keyword (`economy`) with ` AND `.
     - `size`: Requested batch size, capped at `10` per call (`Math.min(10, remaining)`).
     - `page`: Cursor token (`nextPage`) sent on follow-up requests when fetching more than 10 stories.

   Example request URL for Top 10 Technology stories in India matching `AI`:
   ```text
   https://newsdata.io/api/1/latest?apikey=YOUR_API_KEY&language=en&category=technology&country=in&q=AI&size=10
   ```

3. **Handling the API Response (JSON)**
   - The browser receives JSON from NewsData.io and checks `response.ok` and `data.status`:
     - **Error response** (`!response.ok || data.status === "error"`): Extracts `data.results.message` or `data.message` (falling back to the HTTP status) and displays it in the alert banner.
     - **Success response**: Reads `data.results` (array of articles) and `data.nextPage` (pagination token).

   Example shape of the fields PulseWire reads from each item in `data.results`:
   ```json
   {
     "status": "success",
     "results": [
       {
         "title": "Example Headline",
         "link": "https://publisher.example.com/article",
         "description": "Short summary of the story...",
         "content": "Full article text fallback if description is missing...",
         "image_url": "https://publisher.example.com/image.jpg",
         "pubDate": "2026-12-11 18:00:00",
         "source_name": "Example News",
         "source_id": "example_news",
         "category": ["technology", "business"],
         "country": ["india"]
       }
     ],
     "nextPage": "1733940000123456"
   }
   ```

4. **Pagination, Deduplication & Rendering**
   - If you request more than 10 stories (e.g., `15`, `20`, or custom up to `30`), `fetchNews()` loops up to `Math.ceil(topN / 10) + 1` calls using `data.nextPage` until `topN` unique articles are collected or no more pages exist.
   - Duplicate stories are filtered out by lowercased `title` via a `Set`.
   - Each article is HTML-escaped and rendered into a card showing rank (`#1`, `#2`, ...), thumbnail (or a source-name fallback on error/missing image), relative time (`Just now`, `Xm ago`, `Xh ago`, `Xd ago`), up to 2 category tags, country tag, and a link to the publisher.

## API Parameter Summary

| Parameter | Purpose |
| --- | --- |
| `apikey` | Authenticates the request with NewsData.io |
| `language` | Filters articles by language code |
| `category` | Filters articles by news category |
| `country` | Filters articles by country code (`nation` / `state` scopes) |
| `q` | Filters by keyword and/or quoted state/city name |
| `size` | Number of articles per page (`1–10`) |
| `page` | Cursor token (`nextPage`) for fetching the next page |
