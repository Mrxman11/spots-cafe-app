# Spot's Café

A working, coded prototype of an AI-first café finder for NYC remote workers, built from the Figma design. It runs as a mobile web app: on a phone it opens full-screen, and on a computer it shows inside a phone frame.

Spot, the café buddy, uses **Google Gemini** to answer anything you type. The scripted chats from the Figma flows are still there as tap-through suggestions, and they take over automatically if the AI isn't available.

## What's in here

```
public/          the app (plain HTML, CSS and JavaScript; no build step)
  index.html     entry point
  app.js         router, shared components, Home / Search / Filters / Results / Café / Check in / Review / Stamp
  tabs.js        Map, Passport, Me, Settings, Spot chats (+ the Gemini connection)
  onboarding.js  "Into the forest" onboarding with Hopper
  data.js        sample cafés, menus, reviews and the scripted chats
  a/             icons, mascots and painted scenes exported from Figma
  f/             fonts (Fredoka and Nunito, SIL Open Font License)
api/spot.js      Vercel serverless function that talks to Gemini (keeps the API key secret)
```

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
- Open the app, tap the chat bar on Home and **type** a question, for example "rainy day, need somewhere cozy with outlets". A real answer means Gemini is connected. Tapping the suggestion chips follows the scripted Figma flow on purpose.
- If something's off: Vercel → your project → **Logs** shows errors from `api/spot`.

## Run it on your computer (optional)

Install the Vercel CLI (`npm i -g vercel`), then in this folder run `vercel dev`. Without the CLI you can also open `public/index.html` through any local web server. Spot will use the scripted chats.

## Prototype limits

- The 12 cafés are made-up sample data. There's no Google Places data yet.
- Saved spots, stamps and onboarding answers are kept only in each visitor's browser.
- iOS-only features (Home Screen widgets, Sign in with Apple, real notifications) aren't included. The location prompt during onboarding is a mock.
- Gemini's free tier may use prompts to improve Google's products. Don't type anything private.
