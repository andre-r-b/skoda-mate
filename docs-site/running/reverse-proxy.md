# Reverse proxy

Mate speaks plain HTTP on port 8080. To reach it from outside your network, put a reverse proxy in front that
terminates TLS. Two things matter there: the client address and the cookie.

## The client address

Uvicorn trusts `X-Forwarded-For` only from `127.0.0.1`. Behind a proxy in another container or on another host, every
request then looks like it comes from the proxy, and the brute-force limit counts all visitors as one: one stranger's
wrong passwords lock you out too.

The setup-code check is safe either way: it reads every address in `X-Forwarded-For` itself, and one public address
in that list is enough to ask for the code.

Start uvicorn with the proxy's address or network as trusted:

```yaml
# docker-compose.yml, under the skoda-mate service
command: ["uvicorn", "--factory", "skoda_mate.web:app", "--host", "0.0.0.0", "--port", "8080",
          "--proxy-headers", "--forwarded-allow-ips=172.16.0.0/12"]
```

Use the network your proxy really is in: the default Docker bridges are inside `172.16.0.0/12`; a proxy on the host or
on another machine needs that address. **Never `*` or `0.0.0.0/0`**: anyone could then claim any address in a header.

On Unraid the template and the Compose Manager file have this line ready; see the
[Unraid guide](/install/unraid#_4-behind-a-reverse-proxy-swag-nginx-proxy-manager-traefik).

## The cookie

The session cookie gets the `Secure` flag on its own when the proxy sends `X-Forwarded-Proto: https`. Most proxies do.
Set `COOKIE_SECURE=true` only for a proxy that sends no such header. Set it without HTTPS, and the browser drops the
cookie: sign-in seems to work and then "does not stick".

## Examples

The proxy target is `http://<host>:8080`. No websockets are needed.

**Caddy** sends the forwarded headers by itself:

```text
mate.example.com {
  reverse_proxy 192.168.1.20:8080
}
```

**nginx:**

```nginx
server {
  listen 443 ssl;
  server_name mate.example.com;
  # ssl_certificate …

  location / {
    proxy_pass http://192.168.1.20:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

**Nginx Proxy Manager, SWAG and Traefik** send `X-Forwarded-For` and `X-Forwarded-Proto` by default; point them at
port 8080 and set `--forwarded-allow-ips` to their network as above.

## Check it

Watch the log (`docker compose logs -f skoda-mate`) and open Mate through the proxy. Each request line shows
the client address: with the proxy trusted it is your device's address, without it the proxy's.
