# Caldera — local AI chat assistant

A minimal, self-hosted chat app. The frontend is plain HTML/JS, the
backend is a tiny Node/Express server that holds your Anthropic API
key and forwards requests — so the key never reaches the browser.

## Folder contents

```
caldera-server/
  server.js        the proxy server
  package.json     dependencies
  .env.example     template for your API key
  public/
    index.html     the chat UI
```

## Setup (one-time)

**1. Install Node.js** if you don't have it: https://nodejs.org (LTS version).
Check it worked:
```
node -v
```

**2. Get an API key** from https://console.anthropic.com → API Keys →
Create Key. Copy it (starts with `sk-ant-...`).

**3. Open a terminal in this folder** (`caldera-server`) and install
dependencies:
```
npm install
```

**4. Create your `.env` file.** Copy the example and edit it:
```
cp .env.example .env
```
Then open `.env` in a text editor and replace the placeholder with
your real key:
```
ANTHROPIC_API_KEY=sk-ant-the-key-you-copied
```
Save the file. **Never share this file or commit it to git** — it's
already listed in `.gitignore` so a normal git setup won't pick it up.

**5. Start the server:**
```
npm start
```
You should see:
```
Caldera running at http://localhost:3000
```

**6. Open that URL in your browser.** Chat away.

## Stopping the server

`Ctrl + C` in the terminal where it's running.

## Notes

- This is set up for local use on your own machine. If you ever deploy
  it publicly (e.g. on a hosting service), add authentication first —
  as written, anyone who reaches the server can use your API key's
  quota.
- Each message costs a small amount on your Anthropic account based on
  usage. Check current pricing at https://docs.claude.com if you want
  to keep an eye on cost.
- To change the model, edit the `model` field in `server.js`.
