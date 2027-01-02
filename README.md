# Tapp frontend

The website and installable app (PWA) for tailors and their customers. Built with Next.js, Tailwind CSS and shadcn/ui. The data comes from the Tapp-backend repository.

## Run it on your computer

Start the backend first, as its README describes. You need Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev              # http://localhost:3000
```

| Page | Who uses it |
| --- | --- |
| `/register`, `/login`, `/forgot-password` | Tailors register and log in with a password or Google |
| `/admin` | The tailor's orders, slots, customers, messages and products |
| `/s/SHOP` | A shop's showcase and booking form |
| `/t/TOKEN` | Order tracking for a customer |

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the website and reloads on changes |
| `npm test` | Runs the tests |
| `npm run typecheck`, `npm run lint` | Checks the code |
| `npm run build`, `npm start` | Builds and runs the production version |

## How the code is arranged

```
src/
  app/            pages and layouts only
  features/       one folder per feature: auth, booking, orders, contacts, slots, messages, products, shop, admin
  components/ui/  shadcn/ui parts: buttons, inputs, dialogs
  lib/            API calls, formatting, types
  proxy.ts        passes /api on to the backend
public/           icons, offline page, service worker
tests/
```

- Colours are set once, in `src/app/globals.css`.
- `npx shadcn@latest add ...` adds more shadcn/ui parts. Say no when it asks to overwrite a file, because some are adapted.
- The service worker keeps only the app's own files. Customers' details are never stored on the phone.

## Put it online

Build the `Dockerfile` and set `BACKEND_URL` when you run it. It is read at run time, so the same build works anywhere. The site must use HTTPS, or phones will not offer to install the app and sign-in will not work.

Only the web server in front of this app should be able to reach it, and that server must set `X-Forwarded-For` itself. The backend uses that address to limit tries per visitor.

For Vercel, follow "On Vercel" in the README of the backend. This project needs `BACKEND_URL` and `PROXY_SECRET`.
