# VPS Portal

A lightweight static Nginx landing page for a personal VPS portal. The page loads `portal/services.json` in the browser and renders fully clickable service cards for:

- `/atc-hub/`
- `/zane/`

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

Configure the server block for the root portal:

```nginx
server {
    listen 80;
    server_name your-domain.example;

    root /var/www/portal;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /atc-hub/ {
        # Existing ATC Hub config.
    }

    location /zane/ {
        # Existing Zane config.
    }
}
```

Then test and reload Nginx:

```sh
sudo nginx -t
sudo systemctl reload nginx
```

## Updating Services

Edit `portal/services.json` to add, remove, or rename cards. Each service should include:

```json
{
  "name": "Service Name",
  "path": "/absolute-path/",
  "description": "Short description.",
  "type": "static",
  "status": "available"
}
```

Use absolute paths for services so links work correctly from the portal root.
