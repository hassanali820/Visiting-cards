# Averox Digital Business Cards

Averox HR uses this system to create and manage a digital visiting card for every employee.

Each employee receives:

- a permanent public profile, for example `https://cards.averox.com/hassan-mehmood`
- a QR code that opens that profile in the phone browser
- a contact file (`.vcf`) visitors can save
- a printable front-and-back business card PDF

Visitors do not install an app, register, or sign in. Scanning the QR code opens the card directly.

## Technology stack

- Frontend: React, Vite, React Router, Axios, Nginx
- Backend: Node.js, Express, JWT in an HTTP-only cookie, bcrypt, Zod, Helmet, express-rate-limit
- Database: PostgreSQL 16 and Prisma
- QR codes: `qrcode`
- Printable cards: jsPDF
- Runtime: Docker Compose with three services (`frontend`, `backend`, `db`)

## Project structure

```
frontend/     React application, Nginx config, and frontend image
backend/      Express API, Prisma schema, migrations, and backend image
docker-compose.yml
.env.example
```

The frontend container is the only service that publishes a host port. Nginx serves the React app and proxies `/api` to the backend container. PostgreSQL is reachable only on the Docker network.

## Environment configuration

Copy the example file and edit it before the first start:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set these values in `.env`:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Backend connection string. The host must be `db` inside Compose. The password must match `POSTGRES_PASSWORD`. |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | PostgreSQL container settings. |
| `JWT_SECRET` | Long random string used to sign admin sessions. |
| `PUBLIC_BASE_URL` | Public site URL encoded in every QR code, with no trailing slash. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Initial administrator. Used only when that email does not already exist. |
| `HTTP_PORT` | Host port for the website. Defaults to `8080`. |
| `COMPANY_NAME`, `COMPANY_WEBSITE` | Company name and official website shown on cards. |
| `TRUST_PROXY_HOPS` | Set to `2` when a TLS proxy sits in front of the frontend container. |

`PUBLIC_BASE_URL` also controls the session cookie. An `https://` URL sets the Secure flag, which browsers send only over HTTPS. For a local trial over HTTP, use:

```
PUBLIC_BASE_URL=http://localhost:8080
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Do not commit `.env`.

## Local setup with Docker

Docker Compose is the supported way to run the application.

```bash
docker compose up -d --build
```

Open `http://localhost:8080` when `HTTP_PORT` is `8080`.

Sign in at `http://localhost:8080/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

View logs:

```bash
docker compose logs -f
```

Stop the containers without deleting data:

```bash
docker compose down
```

Do not run `docker compose down -v` during normal operation. The `-v` flag deletes the PostgreSQL volume and the uploaded employee photos.

## Database migrations

Migrations live in `backend/prisma/migrations`. The backend applies them with `prisma migrate deploy` every time the container starts. Existing data is kept.

Do not use `prisma migrate reset` on a running system. That command deletes data.

## Initial admin account

On startup the API creates the administrator from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` when that email is not already in the database. A later restart does not change the password.

To set a new password for the existing admin email:

```bash
docker compose exec -e NEW_ADMIN_PASSWORD="a-long-password" backend node src/scripts/set-admin-password.js
```

There is no public registration page.

## Using the admin dashboard

1. Sign in.
2. Open **Add Employee** and save the profile. A unique slug is created from the name and is not changed when the name, phone, email, or photo is edited later.
3. Open the employee card preview to copy the public link, preview the phone card, and download the QR code (PNG or SVG) or the business card PDF.
4. Use **Employees** to search by name or email, filter by status, edit a profile, or activate and deactivate it.

Deactivating a profile keeps the record. The public page then shows “This digital business card is currently unavailable.” and does not list contact details. Activate the employee to restore the card.

Change a slug only from the edit form, and only when the public URL itself must change. Older printed QR codes will keep pointing at the previous link.

## QR codes

The QR image is generated when an administrator downloads or previews it. It contains only the permanent profile URL from `PUBLIC_BASE_URL` and the employee slug. It does not contain the phone number or email. Updating employee details does not change the URL, so existing QR codes keep working.

Give the downloaded PNG or SVG to the employee for a phone wallpaper, email signature, or print.

A phone camera must be able to reach `PUBLIC_BASE_URL`. On a local machine, `http://localhost:8080` works in a desktop browser. A phone on the same network needs that URL changed to the computer’s LAN address, for example `http://192.168.1.20:8080`, followed by `docker compose up -d --build` so new QR codes use it.

## Printable cards

From the employee preview, **Preview PDF** opens the generated file and **Download business card PDF** saves it. The PDF is landscape, 90 mm × 50 mm, with a front page (logo, name, designation, department) and a back page (phone, email, website, address when present, and the QR code with “Scan to Save Contact”).

The on-screen sheets are a layout preview. Print from the PDF.

## Production deployment

1. Use a Linux host with Docker Engine and the Docker Compose plugin.
2. Copy `.env.example` to `.env` and replace every placeholder. Use a long `JWT_SECRET`, a strong database password, and a strong `ADMIN_PASSWORD`. Keep the same password in `DATABASE_URL` and `POSTGRES_PASSWORD`. Avoid `@`, `:`, and `/` in the database password, or URL-encode them inside `DATABASE_URL`.
3. Set `PUBLIC_BASE_URL=https://cards.averox.com`.
4. Set `TRUST_PROXY_HOPS=2` when TLS is terminated by a proxy in front of Docker.
5. Start the stack:

```bash
docker compose up -d --build
```

6. Point DNS for `cards.averox.com` at the host and terminate HTTPS in front of `HTTP_PORT`. Forward traffic to the frontend container’s port 80. Do not publish PostgreSQL or the backend port.

Uploaded photos are stored in the `uploads_data` volume. PostgreSQL data is stored in the `postgres_data` volume. Both survive `docker compose down` and a rebuilt container.

## Updating the application

```bash
docker compose up -d --build
```

The backend runs pending Prisma migrations before it accepts traffic. Check the result with:

```bash
docker compose ps
docker compose logs -f backend
```

## Branding

The Averox logo used by the site and the PDF is:

- `frontend/src/assets/averox-logo.png`
- `frontend/public/averox-logo.png`
- `backend/assets/averox-logo.png`

Replace all three with the same file, then rebuild.

Brand colors are CSS variables at the top of `frontend/src/styles/global.css`. The PDF uses the same blue in `backend/src/services/pdf.service.js`. Change both places together when official brand colors are updated.

Profile photos are limited to JPG, PNG, and WebP files under 2 MB.
