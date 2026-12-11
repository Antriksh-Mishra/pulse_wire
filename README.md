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

## Project Structure

```text
.
├── index.html   # Complete UI, styles, and NewsData.io client logic
└── README.md    # Project documentation
```

## API Reference

PulseWire queries the NewsData.io Latest News endpoint:

```text
GET https://newsdata.io/api/1/latest
```

Query parameters used include `apikey`, `language`, `category`, `country`, `q`, `size`, and `page`.
