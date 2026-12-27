# AutoSniper AI

Gjen vetura të përdorura të paktën 12% nën çmimin e tregut dhe njofton përdoruesit në Telegram.
Next.js (App Router), Prisma + Postgres, grammY, Gemini, usedcarapi.com.

## Nisja lokale

```bash
npm install
cp .env.example .env.local   # plotëso variablat
npm run db:deploy            # krijon tabelat (përdor lidhjen direkte, jo "pooled")
npm run dev
```

`npm test` provon llogaritjen e çmimit dhe të doganës.

## Production (Vercel)

1. Vendos variablat nga `.env.example` te Project Settings > Environment Variables (Production).
2. Bëj redeploy. Build-i e regjistron vetë webhook-un dhe komandat e Telegram-it.

### Shpeshtësia e skanimit

Plani Hobby i Vercel lejon vetëm një cron në ditë, prandaj `vercel.json` ka `0 7 * * *`.
Për skanim më të shpeshtë thirr endpoint-in nga një shërbim i jashtëm cron, p.sh. `0 */6 * * *`:

```
GET /api/cron/sniper
Authorization: Bearer <CRON_SECRET>
```

Kur shërbimi nuk dërgon header, përdor `/api/cron/sniper?secret=<CRON_SECRET>`: kthen 202 menjëherë dhe skanon në prapavijë.

Lejohet një skanim në 5 orë (`SCAN_MIN_HOURS` në `src/lib/sniper.ts`); thirrjet e tjera kthejnë `{"skipped": true}`.
Çdo skanim bën deri në `SCAN_MAX_REQUESTS` kërkesa. Plani falas i usedcarapi ka 100 kërkesa në ditë,
ndërsa Pro 5'000.

## Komandat e botit

`/start`, `/addfilter`, `/myfilters`, `/code` (hyrja në panel) dhe
`/activate <telegramId> <ditë> [STARTER|PRO]` vetëm për `ADMIN_ID`.

## Kufizime

- Skanohen de, at, it, fr, nl, es, be, lu. Tregjet ch, xk dhe al provohen çdo 6 orë dhe përfshihen
  vetë sapo usedcarapi t'i bëjë live.
- API-ja nuk kthen përshkrimin e shpalljes, prandaj AI analizon titullin dhe të dhënat e veturës.
- Dogana dhe akciza në `src/lib/pricing.ts` janë vlerësime, jo tarifa zyrtare.
