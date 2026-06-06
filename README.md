# VPS Portal

A lightweight static Nginx landing page for a personal VPS portal. The page loads `portal/services.json` in the browser and renders fully clickable service cards from that template.

No backend, build step, npm packages, CDN assets, tracking scripts, or external fonts are required.

## Project Layout

```text
portal/
|-- index.html
|-- style.css
|-- script.js
`-- services.json
```

## Deploy to `/var/www/portal/`

From this repository, copy the portal files to the VPS web root:

```sh
sudo mkdir -p /var/www/portal
sudo rsync -av --delete portal/ /var/www/portal/
sudo chown -R www-data:www-data /var/www/portal
```

If your Nginx worker uses a different user than `www-data`, adjust the ownership command for your server.

## Nginx Root Configuration

Configure the server block so `/` serves the portal. Keep your existing app locations below it:

```nginx
server {
    listen 80;
    server_name your-domain.example;

    root /var/www/portal;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /static-example/ {
        alias /var/www/static-example/;
        index index.html;
        try_files $uri $uri/ /static-example/index.html;
    }

    location /proxied-example/ {
        proxy_pass http://127.0.0.1:5001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then test and reload Nginx:

```sh
sudo nginx -t
sudo systemctl reload nginx
```

## Updating Services

`portal/services.json` is intentionally a template. Replace the made-up examples with your real routes before deploying.

The portal only uses `path` for the clickable card link. For proxied apps, keep `path` as the public Nginx route, not the local upstream port. Nginx should handle the proxying.

### Static HTML Page

Use this shape for a page served directly by Nginx from files on disk:

```json
{
  "name": "Static Service",
  "path": "/static-service/",
  "description": "Static HTML pages served directly by Nginx.",
  "type": "static",
  "status": "available",
  "target": {
    "mode": "static",
    "root": "/var/www/static-service",
    "index": "index.html"
  }
}
```

Example Nginx location:

```nginx
location /static-service/ {
    alias /var/www/static-service/;
    index index.html;
    try_files $uri $uri/ /static-service/index.html;
}
```

### Reverse-Proxied Port App

Use this shape for a web app running on a local port:

```json
{
  "name": "Port App",
  "path": "/port-app/",
  "description": "Web app reverse-proxied by Nginx to a local service port.",
  "type": "webapp",
  "status": "available",
  "target": {
    "mode": "proxy",
    "upstream": "http://127.0.0.1:5001/"
  }
}
```

Example Nginx location:

```nginx
location /port-app/ {
    proxy_pass http://127.0.0.1:5001/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Always use absolute paths such as `/static-service/` or `/port-app/` so links work correctly from the portal root.
