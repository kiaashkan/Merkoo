// Regression tests for v3.40.2 non-security High fixes (audit section 5).
// Run: npm test   (mocks Durable Object storage + Telegram/Google fetch)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let src = fs.readFileSync(path.join(here, "../worker.js"), "utf8");
src = src
  .replace('import { DurableObject } from "cloudflare:workers";',
    'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }')
  .replace('import { getMiniAppHtml } from "./miniapp.js";',
    'const getMiniAppHtml = () => "<html></html>";')
  .replace(/export \{\s*MerkooBoardDO,\s*worker_default as default\s*\};/,
    `export { MerkooBoardDO, worker_default as default, normalizeChatData,
      loadBoardState, saveBoardState, saveBoardStateDetailed,
      createSessionToken, renderTelegramMessage, syncPinnedMessage,
      runDailyBackup, sweepOldDoneItems, sanitizeIsoDate, webhookOrigin,
      getWebhookSecret, truncateTelegramText };`);
const tmp = path.join(here, ".worker-under-test.mjs");
fs.writeFileSync(tmp, src);
const W = await import(tmp);

let passed = 0, failed = 0;
function check(name, cond, extra = "") {
  if (cond) { passed++; console.log("PASS", name); }
  else { failed++; console.log("FAIL", name, extra); }
}

// Telegram/Google fetch mock (captures calls, tracks concurrency).
let tgCalls = [];
let tgResponder = () => ({ ok: true, result: {} });
let inFlight = 0, maxInFlight = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
  try {
    await new Promise((r) => setTimeout(r, 2));
    if (u.includes("api.telegram.org")) {
      const method = u.split("/").pop();
      const payload = JSON.parse(init.body || "{}");
      tgCalls.push({ method, payload });
      return Response.json(tgResponder(method, payload));
    }
    if (u.includes("oauth2.googleapis.com")) return Response.json({ access_token: "tok" });
    if (u.includes("drive/v3/files?q=")) return Response.json({ files: [{ id: "folder1" }] });
    if (u.includes("upload/drive")) {
      tgCalls.push({ method: "driveUpload", payload: String(init.body || "") });
      return Response.json({ id: "file1" });
    }
    if (u.includes("googleapis.com")) return Response.json({ id: "folder1", trashed: false });
    throw new Error("unexpected fetch " + u);
  } finally { inFlight--; }
};

function mockStorage() {
  const map = new Map();
  return {
    map,
    async get(k) {
      if (Array.isArray(k)) return new Map(k.map((key) => [key, structuredClone(map.get(key))]));
      return structuredClone(map.get(k));
    },
    async put(k, v) {
      const entries = (k && typeof k === "object") ? Object.entries(k) : [[k, v]];
      for (const [key, val] of entries) map.set(key, structuredClone(val));
    },
    async delete(k) { for (const key of Array.isArray(k) ? k : [k]) map.delete(key); return true; },
  };
}
function mockEnv(extra = {}) {
  const dos = new Map();
  const env = {
    BOT_TOKEN: "123456:TESTTOKEN-abcdefghijklmnopqrstuvwxyz",
    BOT_USERNAME: "MerkooBot",
    ...extra,
    BOARD_DO: {
      idFromName: (n) => n,
      get: (name) => ({
        fetch: async (url, init) => {
          if (!dos.has(name)) {
            const ctx = { storage: mockStorage() };
            dos.set(name, { ctx, obj: new W.MerkooBoardDO(ctx, env) });
          }
          return dos.get(name).obj.fetch(new Request(url, init));
        },
      }),
    },
  };
  return { env, dos };
}
let ownerSeq = 100000000;
function freshBoard() {
  const owner = String(ownerSeq += 111111);
  const b = W.normalizeChatData(null, owner);
  b.owner_id = owner;
  b.categories = ["food"];
  b.lang = "en";
  return { b, owner };
}
async function api(env, chatId, epoch, userId, body) {
  const sess = await W.createSessionToken({ id: userId, first_name: "U" },
    Math.floor(Date.now() / 1000), chatId, epoch, env.BOT_TOKEN);
  const res = await W.default.fetch(new Request("https://merkoo.kiaashkan.workers.dev/api/list", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Merkoo-Session": sess },
    body: JSON.stringify({ chatId, ...body }),
  }), env, { waitUntil() {} });
  return { status: res.status, data: await res.json().catch(() => null) };
}
async function webhook(env, update) {
  const secret = await W.getWebhookSecret(env.BOT_TOKEN);
  tgCalls = [];
  const res = await W.default.fetch(new Request("https://merkoo.kiaashkan.workers.dev/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": secret },
    body: JSON.stringify(update),
  }), env, { waitUntil() {} });
  return res;
}
const sentTexts = () => tgCalls.filter((c) => c.method === "sendMessage").map((c) => c.payload.text);

// 1. Optimistic concurrency: stale doc_rev cannot overwrite a concurrent edit.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  await W.saveBoardState(env, b, owner);
  const a = W.normalizeChatData(await W.loadBoardState(env, owner), owner);
  const stale = W.normalizeChatData(await W.loadBoardState(env, owner), owner);
  a.board_title = "A wins";
  check("first save ok + rev synced back", (await W.saveBoardStateDetailed(env, a, owner)).ok && a.doc_rev > stale.doc_rev);
  stale.board_title = "stale overwrite";
  const res = await W.saveBoardStateDetailed(env, stale, owner);
  check("stale save -> conflict 409", !res.ok && res.error === "conflict" && res.status === 409, JSON.stringify(res));
  check("stored board kept concurrent edit", (await W.loadBoardState(env, owner)).board_title === "A wins");
  a.board_title = "A again";
  check("sequential save same object ok (no false conflict)", (await W.saveBoardStateDetailed(env, a, owner)).ok);
}

// 2. Partner-editor settings persist; view-only partner cannot change them.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  const partner = "555000111", viewer = "555000222";
  b.active_partners = {
    [partner]: { name: "P", can_edit: true, auth_epoch: "p".repeat(32) },
    [viewer]: { name: "V", can_edit: false, auth_epoch: "v".repeat(32) },
  };
  await W.saveBoardState(env, b, owner);
  const r1 = await api(env, owner, "p".repeat(32), partner, { action: "set_use_catalog", use_catalog: true });
  check("editor partner set_use_catalog response truthful", r1.status === 200 && r1.data.use_catalog === true, JSON.stringify(r1));
  check("editor partner set_use_catalog stored", (await W.loadBoardState(env, owner)).use_catalog === true);
  const r2 = await api(env, owner, "p".repeat(32), partner, { action: "set_cat_sort", cat_sort: "name" });
  check("editor partner set_cat_sort stored", r2.status === 200 && (await W.loadBoardState(env, owner)).cat_sort === "name");
  const r3 = await api(env, owner, "p".repeat(32), partner, { action: "set_item_sort_mode", item_sort_mode: "manual" });
  check("editor partner set_item_sort_mode stored", r3.status === 200 && (await W.loadBoardState(env, owner)).item_sort_mode === "manual");
  const r4 = await api(env, owner, "v".repeat(32), viewer, { action: "set_use_catalog", use_catalog: false });
  check("view-only partner settings -> 403", r4.status === 403);
  // Direct DO-level: view-only save (e.g. name sync on get) reverts + syncs back.
  const vCopy = W.normalizeChatData(await W.loadBoardState(env, owner), owner);
  vCopy.use_catalog = false;
  await W.saveBoardState(env, vCopy, viewer, { requireEditAccess: false });
  check("view-only DO save reverts setting + caller synced",
    (await W.loadBoardState(env, owner)).use_catalog === true && vCopy.use_catalog === true);
}

// 3+4. Edit: empty title rejected; catalog entry survives price-0 / catalog-off edits.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  b.use_catalog = false;
  b.items = [{ id: "it1", title: "milk", qty: "", count: 1, unit: "pcs", price: 0, category: "food", done: false }];
  b.catalog = [{ id: "c1", title: "milk", price: 10, unit: "pcs", category: "food" }];
  await W.saveBoardState(env, b, owner);
  const edit = (extra) => api(env, owner, b.auth_epoch, owner,
    { action: "edit", listType: "shopping", itemId: "it1", title: "milk", category: "food", price: 0, ...extra });
  let r = await edit({ clearCatalog: true });
  check("catalog-off edit keeps price-bank entry", r.status === 200 &&
    (await W.loadBoardState(env, owner)).catalog.length === 1);
  r = await api(env, owner, b.auth_epoch, owner, { action: "set_use_catalog", use_catalog: true });
  r = await edit({ clearCatalog: false });
  check("price-0 edit without explicit clear keeps catalog entry",
    (await W.loadBoardState(env, owner)).catalog.length === 1);
  r = await api(env, owner, b.auth_epoch, owner,
    { action: "edit", listType: "shopping", itemId: "it1", title: "   ", category: "food", price: 0 });
  check("empty edit title -> 400, item unchanged", r.status === 400 &&
    (await W.loadBoardState(env, owner)).items[0].title === "milk");
  r = await api(env, owner, b.auth_epoch, owner,
    { action: "add", listType: "shopping", title: "  ", category: "food" });
  check("whitespace add title -> 400", r.status === 400);
  r = await edit({ clearCatalog: true });
  check("explicit clear with catalog on removes entry",
    (await W.loadBoardState(env, owner)).catalog.length === 0);
}

// 5. Quick-add: partial success saved+reported; empty/full never claims success.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  b.categories = [];
  await W.saveBoardState(env, b, owner);
  const msg = (text) => ({ message: { chat: { id: Number(owner), type: "private" }, from: { id: Number(owner), first_name: "O" }, text } });
  await webhook(env, msg("!call mom\nmilk"));
  let stored = await W.loadBoardState(env, owner);
  check("quick-add valid task kept despite category error on later line",
    stored.tasks.length === 1 && stored.tasks[0].title === "call mom");
  check("quick-add reply reports partial + category warning",
    sentTexts().some((t) => t.includes("Added 1") && t.includes("category")), sentTexts().join("|"));
  await webhook(env, msg("!"));
  check("quick-add '!' does not claim Added", sentTexts().some((t) => t.includes("Nothing was added")));
  const full = W.normalizeChatData(await W.loadBoardState(env, owner), owner);
  full.tasks = Array.from({ length: 500 }, (_, i) => ({ id: "t" + i, title: "x" + i, done: false }));
  await W.saveBoardState(env, full, owner);
  await webhook(env, msg("!one more"));
  check("quick-add full list does not claim Added", sentTexts().some((t) => t.includes("Nothing was added")));
}

// 6. Impossible clientDate cannot 500.
{
  check("sanitizeIsoDate rejects 2026-99-99", W.sanitizeIsoDate("2026-99-99") !== "2026-99-99");
  check("sanitizeIsoDate rejects 2026-02-30", W.sanitizeIsoDate("2026-02-30") !== "2026-02-30");
  const { b } = freshBoard();
  b.auto_archive_old = true;
  b.items = [{ id: "i1", title: "old", done: true, bought_date: "2020-01-01", category: "food" }];
  let threw = false;
  try { W.sweepOldDoneItems(b, W.sanitizeIsoDate("2026-99-99")); } catch { threw = true; }
  check("sweep with impossible date does not throw", !threw);
}

// 7+9a. get does not force a DO write.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  await W.saveBoardState(env, b, owner);
  const revBefore = (await W.loadBoardState(env, owner)).doc_rev;
  await api(env, owner, b.auth_epoch, owner, { action: "get" });
  await api(env, owner, b.auth_epoch, owner, { action: "get" });
  check("get x2 leaves doc_rev unchanged", (await W.loadBoardState(env, owner)).doc_rev === revBefore);
}

// 8. Telegram limits on a huge board.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  b.show_chat_buttons = true;
  b.items = Array.from({ length: 200 }, (_, i) => ({
    id: "i" + i, title: "item " + i + " " + "x".repeat(120), qty: "y".repeat(80),
    count: 1, unit: "pcs", price: 0, category: "food", done: false,
  }));
  const view = await W.renderTelegramMessage(W.normalizeChatData(b, owner), env);
  const buttons = view.reply_markup.inline_keyboard.flat();
  check("rendered text <= 4096", view.text.length <= 4096, "len=" + view.text.length);
  check("inline buttons <= 100", buttons.length <= 100, "n=" + buttons.length);
  check("callback_data <= 64 bytes", buttons.every((x) => !x.callback_data ||
    new TextEncoder().encode(x.callback_data).length <= 64));
  check("Open-app button survives truncation", buttons.some((x) => x.url));
  const legacy = W.normalizeChatData({ ...b, items: [{ id: "bad_id_with_underscores_and_long", title: "t" }] }, owner);
  check("legacy underscore id regenerated", !legacy.items[0].id.includes("_"));
}

// 9b. syncPinnedMessage bounded concurrency + dead-id cleanup.
{
  const { env } = mockEnv();
  const { b, owner } = freshBoard();
  b.inline_message_ids = Array.from({ length: 40 }, (_, i) => "msg" + i);
  await W.saveBoardState(env, b, owner);
  tgResponder = (method, payload) => payload.inline_message_id === "msg0"
    ? { ok: false, description: "Bad Request: MESSAGE_ID_INVALID" } : { ok: true, result: {} };
  tgCalls = []; maxInFlight = 0;
  const data = W.normalizeChatData(await W.loadBoardState(env, owner), owner);
  await W.syncPinnedMessage(data, env);
  check("syncPinned max concurrency <= 5", maxInFlight <= 5, "max=" + maxInFlight);
  check("dead pinned id removed + persisted",
    !(await W.loadBoardState(env, owner)).inline_message_ids.includes("msg0"));
  tgResponder = () => ({ ok: true, result: {} });
}

// 9c. Daily backup payload is valid JSON with all boards.
{
  const { env } = mockEnv({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "s", GOOGLE_REFRESH_TOKEN: "r" });
  for (let i = 0; i < 3; i++) {
    const { b, owner } = freshBoard();
    await W.saveBoardState(env, b, owner);
  }
  tgCalls = [];
  const res = await W.runDailyBackup(env);
  const upload = tgCalls.find((c) => c.method === "driveUpload");
  const jsonText = upload.payload.split("\r\n\r\n").pop().split("\r\n--")[0];
  const parsed = JSON.parse(jsonText);
  check("backup ok, payload parses, board_count=3", res.ok && parsed.board_count === 3 &&
    Object.keys(parsed.boards).length === 3, JSON.stringify(res));
}

// 11. Fork origin config + license/docs/package static regressions.
{
  check("webhookOrigin uses env var", W.webhookOrigin({ WEBHOOK_ORIGIN: "https://fork.example.dev/" }) === "https://fork.example.dev");
  check("webhookOrigin rejects non-https", W.webhookOrigin({ WEBHOOK_ORIGIN: "http://evil.example" }).includes("kiaashkan"));
  const root = path.join(here, "..");
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  const readmeFa = fs.readFileSync(path.join(root, "README.fa.md"), "utf8");
  check("README license MITNC-1.0", readme.includes("MITNC-1.0") && !/\nMIT\n/.test(readme));
  check("README.fa license MITNC-1.0", readmeFa.includes("MITNC-1.0") && !/\nMIT\n/.test(readmeFa));
  check("LICENSE file is MITNC-1.0", fs.readFileSync(path.join(root, "LICENSE"), "utf8").includes("MITNC-1.0"));
  check("wrangler has cron trigger", fs.readFileSync(path.join(root, "wrangler.toml"), "utf8").includes("[triggers]"));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  check("package version 3.40.2 + test script", pkg.version === "3.40.2" && Boolean(pkg.scripts.test));
  const mini = fs.readFileSync(path.join(root, "miniapp.js"), "utf8");
  check("miniapp apiCall has timeout/offline/conflict retry",
    mini.includes("AbortController") && mini.includes("navigator.onLine") && mini.includes("'conflict'"));
  check("createDirectCategory does not trap filter",
    !mini.includes("selectedCategoryFilter = name;") && mini.includes("selectedCategoryFilter = 'ALL';"));
  check("edit clearCatalog gated on useCatalog", mini.includes("useCatalog && (clearCatalogLink"));
  const worker = fs.readFileSync(path.join(root, "worker.js"), "utf8");
  check("worker version v3.40.2", worker.includes('APP_VERSION = "v3.40.2"'));
}

fs.rmSync(tmp, { force: true });
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
