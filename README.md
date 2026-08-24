# n8n-nodes-google-places-search

This is an n8n community node. It lets you call the **Google Places API (New) Text Search** endpoint from an n8n workflow.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Usage](#usage)
[Compatibility](#compatibility)
[Resources](#resources)

## Installation

This package is not published to npm, so n8n's built-in **Settings → Community Nodes** installer (which only pulls from the public npm registry) won't work. Install it manually into n8n's custom-extensions folder instead.

### Local dev instance

```bash
npm install
npm run dev
```

`npm run dev` builds the node and starts a throwaway local n8n instance with it preloaded and hot-reloaded on save — nothing to link or copy anywhere.

### Self-hosted n8n on Coolify (Docker)

1. Build and pack the node on your machine:

   ```bash
   npm install
   npm run build
   npm pack
   ```

   This produces `n8n-nodes-google-places-search-<version>.tgz`.

2. Find n8n's persistent storage mount for your Coolify service (Coolify's UI → your n8n resource → **Storages** tab). It's mounted into the container at `/home/node/.n8n` (unless you've customized `N8N_CUSTOM_EXTENSIONS`).

3. Get the tarball onto that volume and install it as a plain npm package inside a `custom` subfolder — either via Coolify's per-service **Terminal** (exec into the running container), or by copying the tarball to the host path backing that volume:

   ```bash
   mkdir -p /home/node/.n8n/custom
   cd /home/node/.n8n/custom
   npm init -y            # only if package.json doesn't exist yet
   npm install /path/to/n8n-nodes-google-places-search-<version>.tgz
   ```

4. Restart the n8n service from Coolify's UI so it re-scans `~/.n8n/custom` on boot.

5. In n8n, confirm: the **Google Places Text Search** node appears in the node panel (search "places"), and **Google Places API** appears as a credential type.

See n8n's own [community nodes installation docs](https://docs.n8n.io/integrations/community-nodes/installation/) for background on this mechanism.

## Operations

- **Google Places Text Search** — searches for places matching a free-text query via `POST /v1/places:searchText`.

## Credentials

Requires a **Google Places API** credential:

1. In [Google Cloud Console](https://console.cloud.google.com/), enable the **Places API (New)** for your project.
2. Create an API key (restrict it to the Places API (New) if possible).
3. In n8n, create a new **Google Places API** credential and paste the key in. Use the credential's **Test** button to confirm it's valid before using it in a workflow.

The key is sent as the `X-Goog-Api-Key` header on every request — this is specific to the *New* Places API; the legacy Places API instead takes the key as a query parameter.

## Usage

- **Field Mask** is a checklist of the most commonly used fields. Google requires *some* field mask on every request or it returns an error.
- **Additional Field Mask Paths** is a free-text, comma-separated field for any of Google's other ~200 [Place Data Fields](https://developers.google.com/maps/documentation/places/web-service/place-data-fields) not in the checklist. Both are merged into one `X-Goog-FieldMask` header.
- Each place found is returned as its own output item. Commonly used fields (`placeId`, `name`, `formattedAddress`, `rating`, `userRatingCount`, `latitude`, `longitude`) are promoted to the top level; the complete place object (everything your Field Mask requested) is always available under `raw`.
- A search that finds no places returns zero output items, not an item with empty data.

## Compatibility

Built against `n8n-workflow` peer dependency (`n8n@1.x`), using n8n's declarative/low-code node style. No known version-specific incompatibilities.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Google Places API (New) — Text Search](https://developers.google.com/maps/documentation/places/web-service/text-search)
- [Place Data Fields reference](https://developers.google.com/maps/documentation/places/web-service/place-data-fields)
