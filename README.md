# Spot's Café

<img src="public/brand/logo.svg" alt="Spots" height="56">

A working, coded prototype of an AI-first café finder for NYC remote workers, built from the Figma design. It runs as a mobile web app: on a phone it opens full-screen, and on a computer it shows inside a phone frame.

Spot, the café buddy, uses **Google Gemini** to answer anything you type. The scripted chats from the Figma flows are still there as tap-through suggestions, and they take over automatically if the AI isn't available.

## What's in here

```
public/          the app (plain HTML, CSS and JavaScript; no build step)
  index.html     entry point
  app.js         router, shared components, Home / Search / Filters / Results / Café / Check in / Review / Stamp
  tabs.js        Map, Passport, Me, Settings, Spot chats (+ the Gemini connection)
  onboarding.js  "Into the forest" onboarding with Hopper
  cafes.csv      ← THE CAFÉ LIST. Edit this to add, fix or remove cafés
  photos/        your café photos (see "Adding photos")
  data.js        loads cafes.csv and turns it into what the screens use
  a/             icons, mascots and painted scenes exported from Figma
  f/             fonts (Fredoka and Nunito, SIL Open Font License)
api/spot.js      Vercel serverless function that talks to Gemini (keeps the API key secret)
```

## Logo

`public/brand/` holds the Spots logo: `mark.svg` (pin + cup, also the browser icon), `logo.svg` (mark + wordmark), `logo-stacked.svg`, `wordmark.svg`, app icons (`icon-180.png`, `icon-512.png`) and the link preview (`og-image.png`). The wordmark is Fredoka Bold turned into shapes, so it looks right anywhere. To change colors or shapes, edit `tools/make_logo.py` and run `python3 tools/make_logo.py` (needs `pip install fonttools brotli cairosvg`).

## Live demo: "Tonight near Columbus Circle"

Open **`https://YOUR-SITE/?demo`**. Hopper asks for a name during onboarding (`&name=Alex` only sets the fallback if someone skips). Every load starts fresh: progress is cleared, the neighborhood is Columbus Circle, and Hopper's onboarding opens.

**Pin the clock for the stage:** add `&time=18:30` (any `HH:MM`). Greetings, "open till…" labels and the open-now answers then use that time. Most picks close at 8–9pm, so pin a time before 8 if you present later than that.

**Start:** a splash screen, then sign-in. Apple, Google and email are mock buttons (they show a "not connected" note); tap **Continue as guest** to go on.

**Flow 1: Onboarding (audience picks).** Hopper first asks what to call you (type a name like "I'm Maya" or tap Skip for now; Skip uses `&name=` from the link, or "friend"). Then he asks why you visit, must-haves, noise and vibe; pick any area (Columbus Circle, Upper West Side, Hell's Kitchen or Somewhere else; they all lead to the same cafés). Tapping a chip only selects it (tap again to unselect); you can pick several, including more than one noise level or vibe, then tap **send**, which turns green once something is picked. Yes/no steps take one answer. Your café friend is revealed, then a first pick that's open right now.

**Hopper listens when you type.** Taps stay instant and scripted. If you *type* an answer instead, Hopper's AI reacts to what was actually said (one short line), turns it into the right options, and saves it under "In your words" in the notebook. The café friend is decided from **all** the answers, with typed words counting most, and the reveal says why ("You said…"). If the AI takes longer than about 5 seconds or is down, Hopper uses his scripted line and keyword matching, so the demo never stalls. Hopper has his own limit (`HOPPER_LIMIT_PER_HOUR`, default 200), separate from Spot's.

**Which café friend you get.** Every answer adds points to the friends (weights in `public/friendscore.js`). The first question is worth 2 per pick, shared out when several are picked, so must-haves, noise and vibe can swing the result. Across typical answers each friend comes up about 20% of the time (`node tools/friend_balance.mjs` shows the split). When the AI is on, it chooses using the same idea and weighs typed words most. Sure-fire answer sets if you want to steer:

| Friend | Why | Must-haves | Noise | Vibe |
|---|---|---|---|---|
| Locked-in Regular | Work solo | Wifi + Outlets | Library quiet | Bright & airy |
| Slow Sipper | Read & relax | Restroom + Sunlight | Library quiet | Warm & cozy |
| Social Regular | Meet people | Restroom + Big tables | Lively is fine | Quirky & arty |
| Sweet Tooth | Treat myself | Wifi + Snacks | Soft buzz | Quirky & arty |
| Pure Pastry | Coffee to go | Snacks + Sunlight | Lively is fine | Bright & airy |

**Home.** Spot's bubble at the top opens the chat ("Chat with me"). **Picked for you** is a carousel ranked by Gemini (best first), each card with a short reason tag ("Open late", "Usually quiet", "Plugs at tables"…) grounded in the café data. While it thinks, Home shows "…is picking the best spots for you"; if the AI is slow (~4.5s) or off, a points ranking takes over. The order is kept for the hour. Below it, a card that changes with your café friend: Locked-in Regular → best laptop café (outlets, wifi, laptop rules, seats; your most-visited one if you've checked in); Slow Sipper → a quiet, cozy café and how long you can stay; Social Regular → the café with room for a group, plus "Invite friends"; Sweet Tooth → treat of the day (rotates daily); Pure Pastry → the closest open café plus two backups.

**Flow 2: Ask Spot (audience picks).** On Home, tap Spot's bubble ("Chat with me").

| They pick | Then | Spot suggests |
|---|---|---|
| Finish some work | Fully charged | Rosetta Bakery (fast wifi, lots of seats; loud) |
| Finish some work | Running low | Breads Bakery (covered patio with heaters and plugs) |
| Catch up with a friend | A show at Lincoln Center | Rosetta Bakery (window seats facing Lincoln Center) |
| Catch up with a friend | A walk in the park | Angelina Bakery (on the circle, seats at night) |
| Catch up with a friend | Nowhere, just talking | Lady M (velvet chairs, open till 9) |
| Something sweet | Cake | Lady M (mille crêpe cake) |
| Something sweet | Doughnuts | Angelina Bakery (bomboloni) |
| Something sweet | Chocolate | Breads Bakery (chocolate babka; $5 cheesecakes in the last hour) |

**Passport and profile.** Posting a review saves it (newest first) to **Me → My reviews** and to the café's **Reviews** tab ("Your review"), and inks that café's stamp. The passport is a booklet: an ID page (your café friend is the photo; name, café type, issue date and the coded lines at the bottom) and "Visas" pages with one ink stamp per café (`public/stamps.js` draws them; shape, ink color and tilt are fixed per café). Everything is kept in the browser; `?demo` starts fresh on each load.

After the pick: **Open right now?**, **What should I order?**, **Show on map**, **Take me there** (→ check in → review → stamp earned), or **Plan something else** to run it again with a new volunteer. Taps are always scripted; anything you *type* goes to the live AI (Gemini), which now avoids cafés that are closed.

## Deploy on Vercel (one time)

1. Go to [vercel.com/new](https://vercel.com/new) and **import** the `spots-cafe-app` repository.
2. Leave the framework preset as **Other**. Don't set a build command. The output directory is already set in `vercel.json`.
3. Before clicking Deploy, open **Environment Variables** and add:
   - `GEMINI_API_KEY`: your key from [Google AI Studio](https://aistudio.google.com/apikey)
4. Click **Deploy**. You'll get a link like `spots-cafe-app.vercel.app`.

After that, every push to `main` redeploys automatically.

**Never put the API key in the code or commit it to GitHub.** It only belongs in Vercel's Environment Variables.

### Optional settings (also Environment Variables)

| Name | What it does | Default |
|---|---|---|
| `GEMINI_MODEL` | Which Gemini model Spot uses. Google renames models often; if Spot stops answering, check the [models page](https://ai.google.dev/gemini-api/docs/models) and set the current Flash model here. | `gemini-3.8-flash`, then `gemini-flash-latest` |
| `SPOT_LIMIT_PER_HOUR` | Messages each visitor can send per hour, so strangers can't use up your free quota. | `40` |

Change a variable, then redeploy (Vercel → Deployments → ⋯ → Redeploy) for it to take effect.

## Check that it's working

- Visit `https://YOUR-SITE.vercel.app/api/spot`. It should show `{"ok":true}`. `{"ok":false}` means the key isn't set.
- Visit `https://YOUR-SITE.vercel.app/api/spot?check=1` to actually ask Gemini a tiny question. It shows which model answered, or the exact error (wrong key, quota, model name).
- Open the app, tap the chat bar on Home and **type** a question, for example "rainy day, need somewhere cozy with outlets". A real answer means Gemini is connected. Tapping the suggestion chips follows the scripted Figma flow on purpose.
- If something's off: Vercel → your project → **Logs** shows errors from `api/spot`.

## Run it on your computer (optional)

Install the Vercel CLI (`npm i -g vercel`), then in this folder run `vercel dev`. Without the CLI you can also open `public/index.html` through any local web server. Spot will use the scripted chats.

## Editing the café list

All cafés live in `public/cafes.csv`. Open it in Google Sheets or Excel (File → Import), edit, then export as CSV and replace the file. You can also edit it right on GitHub, in the browser. Push the change and Vercel updates the site.

| Column | What to put |
|---|---|
| `id` | short unique name, no spaces (`variety`) |
| `neighborhood` | `chelsea` or `columbus` (adding a new one also needs an entry in `HOODS` in `data.js`) |
| `avenue`, `street` | for the map and walk times: avenue number (7 = 7th Ave, use 6.5 for "between 6th and 7th") and street number (25 = W 25th St) |
| `wifi`, `outlets`, `restroom` | `yes`, `no`, `limited` or `unknown` |
| `laptops` | `welcome`, `okay`, `short stays`, `daytime only`, `no`, or a short note |
| `noise` | `quiet`, `soft buzz`, `lively` or `unknown` |
| `outdoor` | `yes` or `no` |
| `good_for` | any of `work`, `meet`, `taste`, separated by commas |
| `icon` | one of the icon names in `public/a/` (`cup`, `book`, `laptop`, `star`, `heart`, `fern`, `sun`, `paint`, `sparkle`…) |
| `source_1`, `source_2` | where the info came from (shown on the café's Reviews tab) |
| `last_checked` | the date you last checked it |
| `opens`, `closes` | weekday hours in 24h time, for the "open now" labels (`7.5` = 7:30am, `20.5` = 8:30pm). Leave blank if unknown |

Write `unknown` when you don't know. The app shows a "?" and Spot says it isn't sure, so it never guesses.

The current cafés (around Columbus Circle, Lincoln Square and Hell's Kitchen) come from public guides and listings checked on Dec 9, 2026; the evening spots were rechecked Dec 16, 2026. The app doesn't show café counts or a neighborhood switcher, so it reads as part of a bigger city-wide list. None are major chains. A few are small local NYC brands with more than one shop (marked in `local_multi_location`). **Hours and policies change, so visit or check before relying on them**, and update `last_checked`.

## Adding photos

1. Use photos you took yourself, or ones the café has given you permission to use. Don't copy photos from Google, Yelp or Instagram: they belong to whoever took them.
2. Save them in `public/photos/`, named after the café's id, for example `public/photos/variety.jpg`. Keep them small, around 1200px wide.
3. In `cafes.csv`, set that café's `photo` column to `photos/variety.jpg`.

The café page, the cards and the map preview then show the photo instead of the icon placeholder.

**Illustrated placeholders.** Until real photos exist, every café uses an original illustrated storefront, `public/photos/<id>.svg`, drawn in the Cozy Café palette with the café's signature item in the window (babka for Breads, mille crêpe cake for Lady M, bomboloni for Angelina…). They're generated by `tools/make_illustrations.py`: change a café's colors, item or extras in its `LOOKS` entry and run `python3 tools/make_illustrations.py`. When you add a real photo, just point that café's `photo` column at it; running the script with `--csv` only fills in rows that are empty or already illustrations, so real photos are never overwritten.

## Prototype limits

- The café info comes from public guides and may be out of date. Busy-time charts and reviews start empty and would fill in from real check-ins.
- Saved spots, stamps and onboarding answers are kept only in each visitor's browser.
- iOS-only features (Home Screen widgets, Sign in with Apple, real notifications) aren't included. The location prompt during onboarding is a mock.
- Gemini's free tier may use prompts to improve Google's products. Don't type anything private.

## Sizes (type, buttons, text boxes)

All sizes live as variables at the top of `public/styles.css`, so changing one value updates every screen.

**Text** (in rem, so it grows with the browser's text-size setting):

| Token | Size | Used for |
|---|---|---|
| `--t-micro` | 12 | tags, stat labels |
| `--t-caption` | 13 | captions, meta lines |
| `--t-small` | 14 | secondary text, stat values |
| `--t-label` | 15 | chips, pills, tabs |
| `--t-body` | 16 | body copy, inputs |
| `--t-title` | 18 | card titles, buttons |
| `--t-heading` | 22 | section headings |
| `--t-display` | 26 | screen titles |

Narrow phones (under 380pt) step titles, headings and display down a notch; large phones (420pt+) step headings and display up. Utilities: `.t-micro` … `.t-display`, `.clamp-1/2/3`, `.wrap`.

**Buttons and controls** use a minimum height, never a fixed one, so longer text wraps instead of being cut off:

| Size | Height | Classes |
|---|---|---|
| sm | 44 (smallest tap target) | `.btn.sm`, `.btn2.sm`, `.field.sm` |
| md | 48 | `.btn.md`, `.btn2` (default) |
| lg | 56 | `.btn` (default), `.btn2.lg`, chat boxes |
| chips | 36 / 44 / 52 | `.chip.sm`, `.chip`, `.chip.lg` |

Chat boxes (Spot and onboarding) are multi-line: they grow up to 4 lines as you type. Enter sends, Shift+Enter adds a line.
