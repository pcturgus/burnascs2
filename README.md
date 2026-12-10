# Burnas CS2 portfolio v2 (React + Vite, Vercel)

## Struktūra
- `src/` – puslapis (React + TypeScript)
  - `sections/` – Hero, Stats, Matches, Settings, Gear, Twitch, YouTube, Footer
  - `components/ui/` – shadcn/ui komponentai (Radix UI + cva + clsx + tailwind-merge)
  - `components/fx/` – efektai (Magic UI / Aceternity / React Bits stiliaus, R3F scena, Lottie, Rive, Spline)
  - `data/content.ts` – **visi tekstai/nustatymai: pelė, taikiklis, įranga, YouTube klipai, nuorodos**
  - `lib/i18n.tsx` – LT/EN vertimai
- `public/img/` – paveikslėliai (WebP)
- `api/leetify.js` – Leetify statistika + mačai (~kas 6 val.)
- `api/twitch.js` – LIVE / OFFLINE statusas (~kas 30 s)
- `api/twitch-clips.js` – Twitch klipai (~kas 10 min.)

## Paleidimas lokaliai
```
npm install
npm run dev
```
(lokaliai `/api/*` neveikia – puslapis rodo išsaugotą Leetify kopiją; Vercel'yje viskas veiks)

## Diegimas
Push į GitHub → Vercel pats atpažins Vite (build: `npm run build`, output: `dist`).

## Twitch raktai (LIVE statusui ir klipams)
1. https://dev.twitch.tv/console → Register Your Application
   (OAuth Redirect URL: http://localhost, Category: Website Integration, Client Type: Confidential)
2. Nukopijuok Client ID ir spausk „New Secret“.
3. Vercel → Project → Settings → Environment Variables:
   `TWITCH_CLIENT_ID` ir `TWITCH_CLIENT_SECRET`
4. Vercel → Deployments → Redeploy.
5. Patikrink: `<adresas>/api/twitch` ir `<adresas>/api/twitch-clips`

## FACEIT ELO
Įrašytas ranka: `src/lib/data.ts` → `FACEIT_ELO` (lygis apskaičiuojamas automatiškai). Aukščiausias ELO – `FACEIT_PEAK` tame pačiame faile.

## Komandos draugų Steam avatarai
Veikia be rakto (imama iš viešo Steam profilio). Greičiau ir patikimiau su `STEAM_API_KEY`
(nemokamai: https://steamcommunity.com/dev/apikey → Vercel Environment Variables).

## Kiti nustatymai (nebūtina)
- `LEETIFY_API_KEY`, `STEAM64_ID`, `PREMIER_PEAK`, `TWITCH_CHANNEL`
- `VITE_SPLINE_SCENE` – Spline scenos URL (spline.design → Export → Code → React, pvz. `https://prod.spline.design/xxxx/scene.splinecode`).
  Jei nustatytas, hero fone vietoj Three.js žarijų rodoma Spline scena.
- `VITE_RIVE_SRC` – Rive animacijos `.riv` failas (įdėk į `public/rive/` ir nurodyk `/rive/failas.riv`).
  Jei nustatytas, animacija rodoma ant avataro kortelės.
