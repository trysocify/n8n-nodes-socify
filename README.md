# n8n-nodes-socify

Official [n8n](https://n8n.io) community node for [Socify](https://trysocify.com) — pull live **TikTok** and **Instagram** data into your workflows.

Use it for trend detection, creator watchlists, social listening, competitor research, or any automation that needs fresh social data.

## Install

### n8n Cloud / self-hosted (recommended)

In n8n go to **Settings → Community Nodes → Install** and enter:

```
n8n-nodes-socify
```

### Self-hosted (CLI)

```bash
npm install n8n-nodes-socify
```

Then restart n8n. The **Socify** node appears under the node picker.

> Requires an n8n instance that allows community nodes (`N8N_COMMUNITY_PACKAGES_ENABLED=true` on self-hosted).



## Credentials

1. Create an API key at [trysocify.com](https://trysocify.com)
2. In n8n, open **Credentials → New → Socify API**
3. Paste your key (`sk_live_…`)
4. Leave **Base URL** as `https://api.trysocify.com` unless you use a custom host



## Operations



### TikTok


| Operation           | What it returns                                         |
| ------------------- | ------------------------------------------------------- |
| Profiles Info       | Profile metadata for usernames / profile URLs           |
| Videos by Profile   | Videos from a profile (`latest` / `popular` / `oldest`) |
| Videos by Hashtag   | Videos for one or more hashtags                         |
| Videos by Keyword   | Videos matching discover keywords                       |
| Videos Info         | Details for specific video URLs                         |
| Products by Keyword | TikTok Shop products by keyword                         |
| Products by Shop    | Products from a shop URL                                |
| Products Info       | Details for specific product URLs                       |




### Instagram


| Operation        | What it returns                               |
| ---------------- | --------------------------------------------- |
| Profiles Info    | Profile metadata for usernames / profile URLs |
| Posts by Profile | Feed posts from a profile                     |
| Posts Info       | Details for specific post URLs                |
| Reels by Profile | Reels from a profile                          |
| Reels Info       | Details for specific reel URLs                |


Most list operations accept an **Amount** field (default `6`) under Additional Fields.

## Input format

Each operation expects a JSON **array** of objects. Examples:

```json
[{ "username": "mrbeast" }, { "username": "@lego" }]
```

```json
[{ "hashtag": "christmas" }]
```

```json
[{ "video_url": "https://www.tiktok.com/@mrbeast/video/7707741942771191054" }]
```

You can also pass profile / hashtag / keyword / post URLs where supported. See the field descriptions in the node for the exact shape per operation.

## Example workflows

Typical patterns:

- **Trend detection** — scrape by hashtag + keyword → filter by views → generate content ideas  
- **Creator watchlist** — poll profiles on a schedule → alert when new posts appear
- **Social listening** — track keywords across TikTok / Instagram → push hits to Slack or Sheets

Full Socify API docs: [trysocify.com/docs/quickstart](https://trysocify.com/docs/quickstart)

## Local development

```bash
git clone https://github.com/trysocify/n8n-nodes-socify.git
cd n8n-nodes-socify
npm install
npm run lint
npm run build
# or: npm run dev  (builds + starts n8n with this node loaded)
```

Point n8n at the built package (or use `npm run dev`), then open http://localhost:5678.

### Publish

Releases go through GitHub Actions with npm provenance (`npm run release` → tag → `.github/workflows/publish.yml`).

## License

MIT