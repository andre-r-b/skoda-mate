# Security

Mate holds a key to your car. It is built to be safe on a home network and behind HTTPS on the internet, as long as
the data folder stays private.

## The data folder

`/data` in the container holds the database, `secret.key` and, before the first login, `setup-code.txt`. The API key
and the S-PIN are encrypted with `secret.key`; the dashboard password is stored only as a salted PBKDF2 hash.

A stolen database alone is useless, but **whoever reads the whole folder can decrypt the API key and the S-PIN**, and
on a first run read the setup code. So:

- no SMB or NFS share that other household users or devices can open,
- no widely readable backup,
- back up the folder as a whole: a database without its `secret.key` cannot decrypt its secrets. See
  [Backup and update](/running/backup-and-update).

The container creates the folder mode 0700 for uid 10001; database files are mode 0600.

## Before the first login

Until a login exists, only the setup form and its two requests answer. From a private address the form creates the
login directly; from a public one it asks for the one-time setup code. Details:
[First-run setup](/getting-started/first-run-setup#the-setup-code).

## Sign-in and sessions

- Sessions are signed tokens in a cookie (`SameSite=Strict`, `HttpOnly`). **Signing out signs out every browser**:
  signing out or changing the password rotates the key that signs them.
- Changing the login needs the current password, even in a signed-in browser.
- **Brute force:** after 5 wrong passwords or setup codes from one address within 5 minutes, or 30 from all addresses
  together, Mate answers "too many attempts" for 5 minutes.
- Request bodies over 64 KB are refused before sign-in, over 12 MB after it.
- Scripts can use `Authorization: Bearer <API_TOKEN>` instead of a session; see [JSON API](/integrations/json-api).

## HTTPS

Use HTTPS whenever Mate is reachable from outside your network. Mate speaks plain HTTP; a reverse proxy (Caddy, nginx,
Traefik, Nginx Proxy Manager, SWAG) terminates TLS. Mate must be told to trust the proxy's forwarded address, or the
brute-force limit treats every visitor as the proxy: [Reverse proxy](/running/reverse-proxy).

## Headers

Every response carries:

- a Content-Security-Policy: scripts only from Mate itself and cdnjs (the map library, with an integrity hash), images
  also from OpenStreetMap's tile servers and Škoda's car pictures, no inline scripts;
- `X-Frame-Options: DENY`, so no other site can frame the dashboard;
- `X-Content-Type-Options: nosniff`;
- `Referrer-Policy: strict-origin-when-cross-origin`: other sites see Mate's address but never a path. OpenStreetMap's
  tile servers refuse requests without a referrer, so it is not switched off.

`/health` answers `{"ok": true}` to everyone, for Docker's health check. Its details need a session or the API token.

## What leaves your network

| Destination | What | When |
|---|---|---|
| Škoda's API (`public.api.connect.skoda-auto.cz`) | Your API key and VINs, to read the car and send commands | Every poll and command |
| OpenStreetMap tile servers | Map tiles for the area shown, from your browser | When a map is open |
| cdnjs | The map library, from your browser | When a map is open |
| Škoda's image host | The car picture, from your browser | On the Overview |
| Your webhook URLs | Car name, VIN, place names and the event | Only webhooks you set up |
| Your MQTT broker | Readings and events | Only if MQTT is set up |
| Your evcc | Local requests that need no login | Only if evcc is set up |

Nothing is sent to the author of Mate, and there is no telemetry.
