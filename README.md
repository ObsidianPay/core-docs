# Obsidian Pay documentation

The documentation site for the whole Obsidian Pay platform, built with
[Docusaurus](https://docusaurus.io), for four audiences:

| Section | For | Content |
| --- | --- | --- |
| `docs/guides/` | People using Obsidian Pay | Wallet, card, paying online, security |
| `docs/merchants/` | Businesses taking payments | Online payments, payment links, terminals, refunds, webhooks |
| `docs/developers/` | Developers | Authentication, conventions, every Obsidian Pay API resource, the Payments API |
| `docs/api/` | Everyone building | The generated API reference, with a request tester. Not committed |

## Run it

```bash
npm install
npm run gen-api    # generate the API reference from openapi/*.json
npm start          # http://localhost:3000, hot reloads
```

## Build

```bash
npm run build      # regenerates the API reference, then builds to build/
npm run serve      # serve the built site locally
```

`npm run build` fails on a broken internal link, so it is the check to run before
merging documentation changes.

## Updating the API reference

The reference is generated from two OpenAPI files in `openapi/`, which
`scripts/build-openapi.mjs` builds from each service's own spec. It keeps only what
outside developers may call, and gives each endpoint its public name and summary.

**Obsidian Pay API** (`openapi/core.json`), from ObsidianCore's Swagger:

```bash
dotnet tool install Swashbuckle.AspNetCore.Cli --version 10.3.1 --tool-path .tools
dotnet build ../platform/core/ObsidianCore.Api
# run from ObsidianCore.Api: the app reads its appsettings from the current directory
(cd ../platform/core/ObsidianCore.Api && ASPNETCORE_ENVIRONMENT=Development \
  ../../../docs/.tools/swagger tofile --output ../../../docs/core-swagger.json \
  bin/Debug/net10.0/ObsidianCore.Api.dll v1)
node scripts/build-openapi.mjs core core-swagger.json
```

**Payments API** (`openapi/gateway.json`), from Orion's spec:

```bash
node scripts/build-openapi.mjs gateway ../payments/orion/api-reference/openapi_spec.json
```

A new public endpoint has to be added to the list in `scripts/build-openapi.mjs`, or it
is left out. The script fails if a listed endpoint has disappeared from the input.

## Writing

- Keep the stock classic theme. It is what readers expect from a docs site.
- Guides and merchant pages are for people, not programmers: describe what they see in
  the app and dashboard, not the API.
- One page per resource in `developers/`. Endpoint headings are written as
  `` `POST /api/v1/...` ``.
- The API base is `https://obsidianpay.bz/api/v1`; the Payments API is
  `https://orion.obsidianpay.bz`.
