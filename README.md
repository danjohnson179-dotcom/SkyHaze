# Skywindow

A small flight enthusiast dashboard with a map, searchable aircraft list and telemetry details. Built with Node.js, Leaflet and OpenSky Network.

## Run locally

Install Node.js 20 or newer, then run:

```sh
npm start
```

Open http://localhost:3000. No npm dependencies or API key are needed for the simulated demo. Choose **OpenSky live** for real positions. The map requires internet access to load Leaflet and OpenStreetMap tiles.

## Optional OpenSky credentials

Create an API client in your OpenSky account and set the following environment variables before starting the server.

```sh
export OPENSKY_CLIENT_ID=your-client-id
export OPENSKY_CLIENT_SECRET=your-client-secret
npm start
```

In PowerShell use `$env:OPENSKY_CLIENT_ID="your-client-id"` and `$env:OPENSKY_CLIENT_SECRET="your-client-secret"`. Keep credentials on the server and out of Git.

## Limits and usage

OpenSky applies credit quotas and rate limits. Its documentation lists 400 daily anonymous credits and 4,000 for standard accounts, with costs depending on bounding-box size. Each regional response is cached for five minutes per running server. Multiple visitors to one server share that cache. Running all day or switching regions can still exhaust the quota. There is no automatic fallback to simulated data, so the feed is always clearly identified.

Check OpenSky's current terms and obtain permission for commercial use before deploying. Coverage and fields vary. Callsigns may be absent and route or airline schedules are not provided. The site is a hobby prototype, unsuitable for navigation or operational decisions.

## Tests

```sh
npm test
```

## GitHub

Create a repository on GitHub, then commit this folder and push it to your repository. The app needs a Node.js host for live data; GitHub Pages alone cannot run the server. Deploy to a Node.js hosting service with `npm start` and optionally set `PORT` and the OpenSky credentials as environment variables.

## Sources

- OpenSky API: https://openskynetwork.github.io/opensky-api/
- API limits: https://github.com/openskynetwork/opensky-api/blob/master/docs/free/rest.rst
- Leaflet: https://leafletjs.com/
- OpenStreetMap: https://www.openstreetmap.org/copyright