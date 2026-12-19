# Merkoo — Telegram Shopping List Bot & Mini App

> **فارسی:** [README.fa.md](README.fa.md)

**Merkoo** is a Telegram bot and Mini App for shared shopping lists, to-do tasks, and a personal price bank. It runs on Cloudflare Workers with Durable Objects (SQLite) storage — no external database, no runtime dependencies. Bilingual out of the box: **English and Persian (فارسی)**.

🤖 **Live bot:** [@MerkooBot](https://t.me/MerkooBot)

## Preview

<table>
  <tr>
    <td align="center"><img src="docs/preview-shopping-en.png" width="260" alt="Merkoo shopping list in English"><br><sub>Shopping list</sub></td>
    <td align="center"><img src="docs/preview-tasks-en.png" width="260" alt="Merkoo tasks in English"><br><sub>Tasks</sub></td>
  </tr>
</table>

## Features

- **Live shared board** — build a shopping list in the Mini App, send it into any chat with inline mode, and pin it. The pinned message stays in sync in real time as items are added, bought, edited, or removed.
- **Shopping + tasks in one board** — two list types (shopping items and to-do tasks), organized by categories (folders), with counts, units, quantities, and prices.
- **Personal archive** — bought items and completed tasks move to your own archive (per Telegram account, not shared), keeping the bought/completed date; restore anything back to the board or delete it forever. An archive button sits next to delete on every item. The archive tab groups entries by month with per-month totals, and filters by date range, category, text search, and sort order, with live stats (count and total spent) and a one-tap clear. Filters are chip buttons (no native dropdowns) so they render correctly on phones, and the archive list scrolls without a height cap. Every archive entry carries a status badge (bought/not bought, done/not done) and month headers use the Gregorian calendar. The history tab is compact the same way: its filters sit behind one «Filter» button as themed chips. The tasks list renders with the exact same folder-card template as the shopping list: one card with a header (icon, «Tasks», done/total count, collapse button) and the tasks as rows inside it. A Settings toggle («Auto-archive», off by default) keeps bought/completed items visible for 30 days, then moves them to the buyer's own archive automatically.
- **Price bank (catalog)** — save the price of products once and reuse them automatically whenever the same item is added again.
- **Partners & permissions** — share a board through an invite link. The owner decides who can edit, can remove or block partners, and can rotate the invite token at any time. Every change is kept in a visible history.
- **Optional task dates** — a task can carry an optional date when it is added; leaving it empty keeps the previous behaviour. The date shows in the Mini App, pinned Telegram message, archive, and Agent API.
- **Agent API** — the owner and each edit-permitted manager can issue their own revocable token in Settings so an external agent can read pending shopping items/tasks for reminders, add items, and mark them done or pending. It cannot delete items, read archives/history, manage partners, or change settings; only the token hash is stored.
- **Quick add from chat** — send plain lines in the bot chat to add items; start a line with `!` or `task:` to add a task instead.
- **Donations** — the Mini App shows a TON wallet QR code for voluntary support.

## Security

- Telegram `initData` verified with HMAC per Telegram's specification (timing-safe comparison, 30-minute freshness window).
- Signed session tokens bound to the chat and to a per-user epoch, so access can be revoked instantly.
- Webhook protected by a secret token derived from the bot token.
- The Durable Object re-checks owner / partner / invite / edit rights on every save — the API layer is never trusted alone.
- Bounded rate limits per IP, per user, and per board; bounded request size and list sizes.
- Strict Content-Security-Policy with per-request nonces; all rendered output is escaped.
- **No secrets in this repository** — the bot token exists only as a Cloudflare secret.

## Architecture

| File | Role |
| --- | --- |
| `worker.js` | Main Worker: Telegram webhook, Mini App API, and the `MerkooBoardDO` Durable Object class (one board per chat, plus a `system_meta` instance). |
| `miniapp.js` | The self-contained Mini App document (HTML/CSS/JS), served by the main Worker at `/app`. |
| `wrangler.toml` | Main Worker configuration (vars + Durable Object binding). |

## Agent API

Create your token in **Settings → Agent connection (API)**. The owner and each edit-permitted manager have separate tokens; each is shown once, creating a new one revokes that user's old one, and removing a manager's edit access revokes their token. Send it as `Authorization: Bearer <token>` (or `X-API-Key: <token>`):

```bash
curl -H "Authorization: Bearer <token>" \
  "https://merkoo.kiaashkan.workers.dev/api/agent/v1/summary?status=pending"
```

The summary includes pending counts, items, categories, and ready-to-send reminder text in Persian and English. Agents can also `POST /api/agent/v1/items` with `{ "list": "shopping" | "tasks", "title": "..." }` (tasks may include optional `"due_date": "YYYY-MM-DD"`), and complete or reopen an item with `POST /api/agent/v1/items/{id}/complete` or `/reopen`. The OpenAPI document is at `/api/agent/v1/openapi.json`.

## Setup

1. Create a bot with [@BotFather](https://t.me/BotFather) and register a Mini App short name for it (the default in the code is `app` — the `APP_SHORT_NAME` var).
2. Deploy the main Worker and set the bot token:

   ```bash
   npx wrangler deploy
   npx wrangler secret put BOT_TOKEN
   ```

   Set `BOT_USERNAME` in `wrangler.toml` to your bot's username. The webhook URL and bot commands are configured automatically on the first request.

## License

MIT

## ❤️ Support Merkoo

Merkoo is free. If it helps you and you'd like to support its development, you can donate here:

- **Coin:** GRAM
- **Network:** TON — please send **only GRAM on the TON network** to this address. Sending a different coin, or using a different network, will lose the funds.

```
UQB6Wphj-CHN1kSwU5fzgMUval6SdJljEhX-52q5qP-yKbTg
```
