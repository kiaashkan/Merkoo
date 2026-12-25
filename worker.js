var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
import { DurableObject } from "cloudflare:workers";
import { getMiniAppHtml } from "./miniapp.js";
var APP_VERSION = "v3.41.0";
var TRUSTED_WEBHOOK_ORIGIN = "https://merkoo.kiaashkan.workers.dev";
// Forks must set the WEBHOOK_ORIGIN var to their own Worker origin so the
// webhook (and the /api/list Origin check) point at their deployment, not
// the original author's. Unset = the original deployment above.
function webhookOrigin(env) {
  const o = String((env && env.WEBHOOK_ORIGIN) || "").trim().replace(/\/+$/, "");
  return /^https:\/\/[^\s/]+$/.test(o) ? o : TRUSTED_WEBHOOK_ORIGIN;
}
__name(webhookOrigin, "webhookOrigin");
var WALLET_ADDRESS = "UQB6Wphj-CHN1kSwU5fzgMUval6SdJljEhX-52q5qP-yKbTg";
var ALLOWED_UNITS = ["pcs", "kg", "g", "pack", "tray", "bottle", "l"];
var ALLOWED_CURRENCIES = ["IRR", "IRT", "USD", "EUR", "GBP"];
var ALLOWED_SORTS = ["default", "name", "updated", "count"];
var ALLOWED_ITEM_SORT_MODES = ["status", "manual"];
var FORBIDDEN_KEYS = ["__proto__", "prototype", "constructor", "tostring", "valueof", "hasownproperty"];
var MAX_BODY_BYTES = 32768;
var MAX_COUNT_VAL = 1e6;
var MAX_PRICE_VAL = 1e12;
var ipRateLimitMap = /* @__PURE__ */ new Map();
var userRateLimitMap = /* @__PURE__ */ new Map();
var boardRateLimitMap = /* @__PURE__ */ new Map();
// v3.40.1 security caps: a single DO storage value is limited to 128 KiB,
// so board JSON is stored chunked (see readBoardData/writeBoardData).
var BOARD_CHUNK_CHARS = 3e4;
var MAX_BOARD_JSON_CHARS = 25e5;
var MAX_LIST_ITEMS = 500;
var MAX_CATALOG_ITEMS = 500;
var MAX_PARTNERS = 100;
var MAX_ARCHIVE_TOTAL = 4e3;
var MAX_BACKUP_REGISTERED = 5e3;
function boardChunkKey(gen, i) { return "board_data:" + gen + ":" + i; }
__name(boardChunkKey, "boardChunkKey");
function isBoardManifest(v) {
  return Boolean(v && typeof v === "object" && v._merkoo_chunks === 1 &&
    /^[0-9]+-[a-f0-9]{16}$/.test(String(v.gen || "")) &&
    Number.isInteger(v.count) && v.count >= 1 && v.count <= Math.ceil(MAX_BOARD_JSON_CHARS / BOARD_CHUNK_CHARS));
}
__name(isBoardManifest, "isBoardManifest");
// Reads chunked board data, falling back to the legacy single-key
// "board_data" object written by <= v3.40.0 (back-compat migration path:
// legacy boards are re-written chunked on their next save).
async function readBoardData(storage) {
  const raw = await storage.get("board_data");
  if (!raw || typeof raw !== "object") return raw || null;
  if (raw._merkoo_chunks !== 1) return raw;
  if (!isBoardManifest(raw)) throw new Error("storage_corrupt: bad board manifest");
  const keys = Array.from({ length: raw.count }, (_, i) => boardChunkKey(raw.gen, i));
  const map = await storage.get(keys);
  let json = "";
  for (const k of keys) {
    const part = map instanceof Map ? map.get(k) : map && map[k];
    if (typeof part !== "string") throw new Error("storage_corrupt: missing board chunk");
    json += part;
  }
  const data = JSON.parse(json);
  if (!data || typeof data !== "object") throw new Error("storage_corrupt: bad board json");
  return data;
}
__name(readBoardData, "readBoardData");
async function writeBoardData(storage, incoming) {
  const json = JSON.stringify(incoming);
  if (json.length > MAX_BOARD_JSON_CHARS) {
    return { ok: false, error: "storage_limit_exceeded", status: 507 };
  }
  const chunks = [];
  for (let i = 0; i < json.length;) {
    let end = Math.min(json.length, i + BOARD_CHUNK_CHARS);
    // Never split a surrogate pair across chunks.
    if (end < json.length) {
      const c = json.charCodeAt(end - 1);
      if (c >= 55296 && c <= 56319) end -= 1;
    }
    chunks.push(json.slice(i, end));
    i = end;
  }
  if (!chunks.length) chunks.push("{}");
  const prev = await storage.get("board_data");
  const gen = String(Number(incoming.doc_rev) || 0) + "-" + genRandom128BitHex().slice(0, 16);
  const entries = {};
  chunks.forEach((part, i) => { entries[boardChunkKey(gen, i)] = part; });
  await storage.put(entries);
  // Manifest last: readers keep seeing the previous complete board
  // until the new chunks are fully written.
  await storage.put("board_data", {
    _merkoo_chunks: 1, gen, count: chunks.length,
    doc_rev: Number(incoming.doc_rev) || 0,
    owner_id: String(incoming.owner_id || ""), chat_id: String(incoming.chat_id || ""),
    json_chars: json.length
  });
  if (isBoardManifest(prev) && prev.gen !== gen) {
    const oldKeys = Array.from({ length: prev.count }, (_, i) => boardChunkKey(prev.gen, i));
    try { await storage.delete(oldKeys); } catch (e) { /* orphan chunks are harmless */ }
  }
  return { ok: true };
}
__name(writeBoardData, "writeBoardData");
// Durable Object storage and permission enforcement.
var MerkooBoardDO = class extends DurableObject {
  static {
    __name(this, "MerkooBoardDO");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
  }
  async fetch(request) {
    const url = new URL(request.url);
    const body = await request.json();
    if (url.pathname === "/do/sys-version-get") {
      const ver = await this.ctx.storage.get("system_last_synced_version");
      return new Response(JSON.stringify({ version: ver || null }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/sys-version-set") {
      await this.ctx.storage.put("system_last_synced_version", String(body.version || APP_VERSION));
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-register") {
      const cid = String(body.chatId || "");
      if (cid) {
        const chats = (await this.ctx.storage.get("backup_known_chats")) || [];
        if (!chats.includes(cid)) {
          chats.push(cid);
          await this.ctx.storage.put("backup_known_chats", chats.slice(-5000));
        }
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-registry") {
      const chats = (await this.ctx.storage.get("backup_known_chats")) || [];
      return new Response(JSON.stringify({ chats }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-meta-get") {
      const meta = (await this.ctx.storage.get("backup_meta")) || {};
      return new Response(JSON.stringify({ meta }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-meta-set") {
      const current = (await this.ctx.storage.get("backup_meta")) || {};
      const merged = { ...current, ...(body.meta || {}) };
      await this.ctx.storage.put("backup_meta", merged);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/agent-token-index-put") {
      const hash = String(body.hash || "");
      if (/^[a-f0-9]{64}$/.test(hash) && body.record && typeof body.record === "object") {
        await this.ctx.storage.put("agent_token:" + hash, body.record);
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/agent-token-index-get") {
      const hash = String(body.hash || "");
      const record = /^[a-f0-9]{64}$/.test(hash) ? await this.ctx.storage.get("agent_token:" + hash) : null;
      return new Response(JSON.stringify({ record: record || null }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/agent-token-index-delete") {
      const hash = String(body.hash || "");
      if (/^[a-f0-9]{64}$/.test(hash)) {
        await this.ctx.storage.delete("agent_token:" + hash);
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/agent-api-get") {
      const userId = String(body.userId || "");
      const chatIdForAgent = String(body.chatId || "");
      let record = null;
      if (/^[0-9]{5,20}$/.test(userId)) {
        record = await this.ctx.storage.get("agent_api:" + userId);
        if (!record && userId === boardOwnerIdFromId(chatIdForAgent)) {
          record = await this.ctx.storage.get("agent_api");
        }
      }
      return new Response(JSON.stringify({ record: record || null }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/agent-api-set") {
      const userId = String(body.userId || "");
      const chatIdForAgent = String(body.chatId || "");
      if (/^[0-9]{5,20}$/.test(userId)) {
        if (body.record && typeof body.record === "object") {
          await this.ctx.storage.put("agent_api:" + userId, body.record);
        } else {
          await this.ctx.storage.delete("agent_api:" + userId);
        }
        if (userId === boardOwnerIdFromId(chatIdForAgent)) {
          await this.ctx.storage.delete("agent_api");
        }
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/agent-api-touch") {
      // Atomic conditional touch: only update last_used_at if the stored
      // hash still matches, so a revoked/rotated token cannot be
      // resurrected by an in-flight request holding the old record.
      const userId = String(body.userId || "");
      const chatIdForAgent = String(body.chatId || "");
      const hash = String(body.hash || "");
      if (!/^[0-9]{5,20}$/.test(userId) || !/^[a-f0-9]{64}$/.test(hash)) {
        return new Response(JSON.stringify({ ok: false, revoked: true }), { headers: { "Content-Type": "application/json" } });
      }
      let record = await this.ctx.storage.get("agent_api:" + userId);
      if (!record && userId === boardOwnerIdFromId(chatIdForAgent)) {
        record = await this.ctx.storage.get("agent_api");
      }
      if (!record || String(record.hash || "") !== hash) {
        return new Response(JSON.stringify({ ok: false, revoked: true }), { headers: { "Content-Type": "application/json" } });
      }
      record.last_used_at = sanitizeNumber(body.last_used_at, 0, Date.now() + 864e5, Date.now());
      record.user_id = userId;
      await this.ctx.storage.put("agent_api:" + userId, record);
      if (userId === boardOwnerIdFromId(chatIdForAgent)) {
        await this.ctx.storage.delete("agent_api");
      }
      return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
    }
    if (url.pathname === "/do/agent-token-index-touch") {
      const hash = String(body.hash || "");
      if (!/^[a-f0-9]{64}$/.test(hash)) {
        return new Response(JSON.stringify({ ok: false, revoked: true }), { headers: { "Content-Type": "application/json" } });
      }
      const record = await this.ctx.storage.get("agent_token:" + hash);
      if (!record || typeof record !== "object") {
        return new Response(JSON.stringify({ ok: false, revoked: true }), { headers: { "Content-Type": "application/json" } });
      }
      record.last_used_at = sanitizeNumber(body.last_used_at, 0, Date.now() + 864e5, Date.now());
      await this.ctx.storage.put("agent_token:" + hash, record);
      return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
    }
    const chatId = String(body.chatId || "");
    if (url.pathname === "/do/get") {
      let data;
      try {
        data = await readBoardData(this.ctx.storage);
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "storage_error" }), {
          status: 500, headers: { "Content-Type": "application/json" }
        });
      }
      const permBlocked = await this.ctx.storage.get("perm_blocked_map");
      if (data && permBlocked && typeof permBlocked === "object") {
        data._perm_blocked_map = permBlocked;
      }
      return new Response(JSON.stringify({ data: data || null }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/save") {
      const incoming = body.chatData;
      const isOwnerSecurityAction = Boolean(body.isOwnerSecurityAction);
      const actorId = String(body.actorId || "");
      let current;
      try {
        current = await readBoardData(this.ctx.storage);
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "storage_error" }), {
          status: 500, headers: { "Content-Type": "application/json" }
        });
      }
      let permBlocked = await this.ctx.storage.get("perm_blocked_map") || {};
      const boardOwnerId = String((current && current.owner_id) || (incoming && incoming.owner_id) || boardOwnerIdFromId(chatId));
      const isActorOwner = actorId === boardOwnerId;
      const existingPartner = Boolean(current && current.active_partners && Object.hasOwn(current.active_partners, actorId));
      const joiningWithInvite = Boolean(
        current && !isActorOwner && !existingPartner && body.isJoiningWithInvite && body.inviteKey &&
        timingSafeEqualStr(String(body.inviteKey), String(current.invite_token || "")) &&
        permBlocked[actorId] !== 1 &&
        !(Array.isArray(current.blocked_partners) && current.blocked_partners.includes(actorId)) &&
        Object.keys(current.active_partners || {}).length < 100
      );
      // Optimistic concurrency: a save based on a stale doc_rev must not
      // silently overwrite a concurrent edit. Callers retry on 409.
      if (current && body.expectedRev !== null && body.expectedRev !== undefined &&
          Number(current.doc_rev) !== Number(body.expectedRev) &&
          (isActorOwner || existingPartner || joiningWithInvite)) {
        return new Response(JSON.stringify({ ok: false, error: "conflict", current_rev: Number(current.doc_rev) || 0 }), {
          status: 409, headers: { "Content-Type": "application/json" }
        });
      }
      if (isOwnerSecurityAction && !isActorOwner) {
        return new Response(JSON.stringify({ ok: false, revoked: true }), { status: 403 });
      }
      if (isOwnerSecurityAction && isActorOwner) {
        if (body.blockUid) {
          permBlocked[String(body.blockUid)] = 1;
          await this.ctx.storage.put("perm_blocked_map", permBlocked);
        }
        if (body.unblockUid) {
          delete permBlocked[String(body.unblockUid)];
          await this.ctx.storage.put("perm_blocked_map", permBlocked);
        }
      }
      if (current && !isOwnerSecurityAction && !isActorOwner) {
        const isBlocked = permBlocked[actorId] === 1 || Array.isArray(current.blocked_partners) && current.blocked_partners.includes(actorId);
        if (isBlocked || !existingPartner && !joiningWithInvite || body.requireEditAccess && (!existingPartner || current.active_partners[actorId].can_edit !== true)) {
          return new Response(JSON.stringify({ ok: false, revoked: true }), {
            headers: { "Content-Type": "application/json" }
          });
        }
      }
      if (current && !isActorOwner) {
        const needsDefaultsMigration = sanitizeNumber(current.defaults_version, 0, 2, 0) < 2;
        incoming.chat_id = chatId;
        incoming.owner_id = current.owner_id || boardOwnerId;
        incoming.board_title = current.board_title || "";
        incoming.boards = Array.isArray(current.boards) ? current.boards : [];
        incoming.deleted = current.deleted === true;
        incoming.categories_isolated = current.categories_isolated === true;
        incoming.defaults_version = 2;
        // An edit-permitted partner may change the board display settings
        // the UI offers them; a view-only partner / invite joiner may not.
        const partnerCanEditSettings = existingPartner && current.active_partners[actorId].can_edit === true;
        incoming.use_catalog = needsDefaultsMigration ? false
          : partnerCanEditSettings ? incoming.use_catalog === true : current.use_catalog === true;
        incoming.show_unit_badge = needsDefaultsMigration ? false
          : partnerCanEditSettings ? incoming.show_unit_badge === true : current.show_unit_badge === true;
        incoming.cat_sort = needsDefaultsMigration ? "count"
          : partnerCanEditSettings && ALLOWED_SORTS.includes(incoming.cat_sort) ? incoming.cat_sort
          : ALLOWED_SORTS.includes(current.cat_sort) ? current.cat_sort : "count";
        incoming.item_sort_mode = partnerCanEditSettings && ALLOWED_ITEM_SORT_MODES.includes(incoming.item_sort_mode)
          ? incoming.item_sort_mode
          : ALLOWED_ITEM_SORT_MODES.includes(current.item_sort_mode) ? current.item_sort_mode : "status";
        incoming.invite_token = current.invite_token;
        incoming.auth_epoch = current.auth_epoch;
        incoming.partner_can_edit = needsDefaultsMigration ? false : current.partner_can_edit === true;
        incoming.blocked_partners = current.blocked_partners || [];
        const safePartners = JSON.parse(JSON.stringify(current.active_partners || {}));
        if (existingPartner && incoming.active_partners && incoming.active_partners[actorId]) {
          safePartners[actorId].name = sanitizeText(incoming.active_partners[actorId].name || "User", 60);
        } else if (joiningWithInvite && incoming.active_partners && incoming.active_partners[actorId]) {
          safePartners[actorId] = {
            name: sanitizeText(incoming.active_partners[actorId].name || "User", 60),
            can_edit: false,
            auth_epoch: typeof incoming.active_partners[actorId].auth_epoch === "string" ? incoming.active_partners[actorId].auth_epoch : genRandom128BitHex()
          };
        }
        incoming.active_partners = safePartners;
      }
      const savedAnalytics = current && current.analytics && typeof current.analytics === "object"
        ? current.analytics
        : incoming.analytics || { opens_total: 0, unique_visitors: [], last_visit_at: 0 };
      if (body.recordVisit) {
        const visitors = Array.isArray(savedAnalytics.unique_visitors) ? [...new Set(savedAnalytics.unique_visitors.map(String).filter(isValidTelegramId))] : [];
        if (isValidTelegramId(actorId) && !visitors.includes(actorId) && visitors.length < 2e3) visitors.push(actorId);
        incoming.analytics = {
          opens_total: Math.min(1e12, sanitizeNumber(savedAnalytics.opens_total, 0, 1e12, 0) + 1),
          unique_visitors: visitors,
          last_visit_at: Date.now()
        };
      } else {
        incoming.analytics = savedAnalytics;
      }
      delete incoming._perm_blocked_map;
      incoming.doc_rev = (current && Number(current.doc_rev) || 0) + 1;
      let written;
      try {
        written = await writeBoardData(this.ctx.storage, incoming);
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "storage_error" }), {
          status: 500, headers: { "Content-Type": "application/json" }
        });
      }
      if (!written.ok) {
        return new Response(JSON.stringify({ ok: false, error: written.error }), {
          status: written.status || 507, headers: { "Content-Type": "application/json" }
        });
      }
      return new Response(JSON.stringify({ ok: true, data: incoming }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response("Not Found", { status: 404 });
  }
};
// Shared persistence and Telegram API helpers.
function getBoardStub(env, name) {
  if (!env || !env.BOARD_DO) {
    throw new Error("CRITICAL: BOARD_DO Durable Object binding is not configured.");
  }
  const id = env.BOARD_DO.idFromName(name);
  return env.BOARD_DO.get(id);
}
__name(getBoardStub, "getBoardStub");
async function loadBoardState(env, chatId) {
  const stub = getBoardStub(env, `board_${chatId}`);
  const res = await stub.fetch("https://do.internal/do/get", {
    method: "POST",
    body: JSON.stringify({ chatId: String(chatId) })
  });
  // A storage failure must never look like "no board" (that would let a
  // later save overwrite real data with a fresh empty board).
  if (res.status >= 500) throw new Error("storage_error");
  if (!res.ok) return null;
  const parsed = await res.json();
  // NOTE: loading must not register the chat for backup. Registration
  // happens only on a real save (saveBoardState), otherwise unauthenticated
  // requests could evict real boards from the backup registry.
  return parsed.data || null;
}
var memoryBackupRegistered = new Set();
async function registerChatForBackup(env, chatId) {
  try {
    const cid = String(chatId || "");
    if (!cid || memoryBackupRegistered.has(cid)) return;
    const sysStub = getBoardStub(env, "system_meta");
    const res = await sysStub.fetch("https://do.internal/do/backup-register", {
      method: "POST",
      body: JSON.stringify({ chatId: cid })
    });
    if (!res.ok) return;
    // Bounded memory: evict oldest registrations past the cap.
    while (memoryBackupRegistered.size >= MAX_BACKUP_REGISTERED) {
      memoryBackupRegistered.delete(memoryBackupRegistered.values().next().value);
    }
    memoryBackupRegistered.add(cid);
  } catch (err) {
  }
}
__name(registerChatForBackup, "registerChatForBackup");
__name(loadBoardState, "loadBoardState");
async function saveBoardStateDetailed(env, chatData, actorId, options = {}) {
  const cid = String(chatData.chat_id);
  const stub = getBoardStub(env, `board_${cid}`);
  const res = await stub.fetch("https://do.internal/do/save", {
    method: "POST",
    body: JSON.stringify({
      chatId: cid,
      chatData,
      actorId: String(actorId),
      recordVisit: Boolean(options.recordVisit),
      isOwnerSecurityAction: Boolean(options.isOwnerSecurityAction),
      requireEditAccess: options.requireEditAccess !== false,
      isJoiningWithInvite: Boolean(options.isJoiningWithInvite),
      inviteKey: options.inviteKey || "",
      blockUid: options.blockUid || null,
      unblockUid: options.unblockUid || null,
      expectedRev: options.force ? null
        : options.expectedRev !== undefined ? options.expectedRev
        : (Number(chatData.doc_rev) || null)
    })
  });
  const out = await res.json().catch(() => null);
  if (out && out.ok && !out.revoked) {
    // Sync the authoritative saved state back into the caller's copy:
    // doc_rev (so a second sequential save is not a false conflict) and
    // any fields the DO normalized/reverted (so API responses never
    // claim a value that was not actually stored).
    if (out.data && typeof out.data === "object") {
      chatData.doc_rev = out.data.doc_rev;
      for (const f of ["use_catalog", "show_unit_badge", "cat_sort", "item_sort_mode",
        "board_title", "partner_can_edit", "auto_archive_old", "auto_archive_days", "currency", "lang",
        "show_chat_buttons", "categories_isolated", "deleted"]) {
        if (f in out.data) chatData[f] = out.data[f];
      }
    }
    // Real save of a real board: only now register it for daily backup.
    await registerChatForBackup(env, cid);
    return { ok: true };
  }
  if (out && out.error === "conflict") {
    return { ok: false, error: "conflict", status: 409 };
  }
  if (out && (out.error === "storage_error" || out.error === "storage_limit_exceeded")) {
    return { ok: false, error: out.error, status: res.status >= 500 ? res.status : 507 };
  }
  if (res.status >= 500) return { ok: false, error: "storage_error", status: res.status };
  return { ok: false, error: "revoked", status: 403 };
}
__name(saveBoardStateDetailed, "saveBoardStateDetailed");
async function saveBoardState(env, chatData, actorId, options = {}) {
  return (await saveBoardStateDetailed(env, chatData, actorId, options)).ok;
}
__name(saveBoardState, "saveBoardState");
// Distinct storage failure (500/507) vs permission denial (403).
function saveFailureResponse(result, t) {
  if (result && result.error === "conflict") {
    return jsonResponse({ error: "conflict" }, 409);
  }
  if (result && (result.error === "storage_error" || result.error === "storage_limit_exceeded")) {
    return jsonResponse({ error: result.error }, result.status || 507);
  }
  return jsonResponse({ error: t.permDenied }, 403);
}
__name(saveFailureResponse, "saveFailureResponse");
function saveFailedText(lang) {
  return lang === "en"
    ? "\u26A0\uFE0F Could not save \u2014 please try again."
    : "\u26A0\uFE0F \u0630\u062E\u06CC\u0631\u0647 \u0646\u0634\u062F \u2014 \u0644\u0637\u0641\u0627\u064B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.";
}
__name(saveFailedText, "saveFailedText");

// Agent API: one token per authorized user (owner or edit-permitted manager). The token can read the board,
// add shopping items/tasks, and complete/reopen them. It cannot delete items,
// read archives/history, manage partners, or change settings. Only the
// SHA-256 hash is stored, outside board_data, so daily backups never carry it.
async function doJsonRequest(env, name, path, body = {}) {
  const stub = getBoardStub(env, name);
  const res = await stub.fetch("https://do.internal" + path, {
    method: "POST",
    body: JSON.stringify(body)
  });
  if (!res.ok) return null;
  return await res.json().catch(() => null);
}
__name(doJsonRequest, "doJsonRequest");
async function getAgentApiRecord(env, chatId, userId) {
  const out = await doJsonRequest(env, `board_${chatId}`, "/do/agent-api-get", {
    chatId: String(chatId),
    userId: String(userId)
  });
  return out && out.record && typeof out.record === "object" ? out.record : null;
}
__name(getAgentApiRecord, "getAgentApiRecord");
async function setAgentApiRecord(env, chatId, userId, record) {
  const out = await doJsonRequest(env, `board_${chatId}`, "/do/agent-api-set", {
    chatId: String(chatId),
    userId: String(userId),
    record: record || null
  });
  return Boolean(out && out.ok);
}
__name(setAgentApiRecord, "setAgentApiRecord");
async function putAgentTokenIndex(env, hash, record) {
  const out = await doJsonRequest(env, "system_meta", "/do/agent-token-index-put", { hash, record });
  return Boolean(out && out.ok);
}
__name(putAgentTokenIndex, "putAgentTokenIndex");
async function lookupAgentTokenIndex(env, hash) {
  const out = await doJsonRequest(env, "system_meta", "/do/agent-token-index-get", { hash });
  return out && out.record && typeof out.record === "object" ? out.record : null;
}
__name(lookupAgentTokenIndex, "lookupAgentTokenIndex");
async function deleteAgentTokenIndex(env, hash) {
  if (!hash) return true;
  const out = await doJsonRequest(env, "system_meta", "/do/agent-token-index-delete", { hash });
  return Boolean(out && out.ok);
}
__name(deleteAgentTokenIndex, "deleteAgentTokenIndex");
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value)));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
function genAgentToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return "mrk_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(genAgentToken, "genAgentToken");
function publicAgentApiStatus(record) {
  if (!record || typeof record !== "object" || !record.hash) {
    return { enabled: false, access: "read_write", endpoint_path: "/api/agent/v1/summary" };
  }
  return {
    enabled: true,
    access: "read_write",
    endpoint_path: "/api/agent/v1/summary",
    created_at: sanitizeNumber(record.created_at, 0, Date.now() + 864e5, 0) || null,
    last_used_at: sanitizeNumber(record.last_used_at, 0, Date.now() + 864e5, 0) || null
  };
}
__name(publicAgentApiStatus, "publicAgentApiStatus");
async function createAgentApiToken(env, chatId, userId) {
  const old = await getAgentApiRecord(env, chatId, userId);
  const token = genAgentToken();
  const hash = await sha256Hex(token);
  const now = Date.now();
  const record = { hash, user_id: String(userId), access: "read_write", created_at: now, last_used_at: 0 };
  const indexed = await putAgentTokenIndex(env, hash, {
    chat_id: String(chatId),
    user_id: String(userId),
    access: "read_write",
    created_at: now,
    last_used_at: 0
  });
  if (!indexed) return null;
  const saved = await setAgentApiRecord(env, chatId, userId, record);
  if (!saved) {
    await deleteAgentTokenIndex(env, hash);
    return null;
  }
  if (old && old.hash && old.hash !== hash) {
    await deleteAgentTokenIndex(env, String(old.hash));
  }
  return { token, record };
}
__name(createAgentApiToken, "createAgentApiToken");
async function revokeAgentApiToken(env, chatId, userId) {
  const old = await getAgentApiRecord(env, chatId, userId);
  const cleared = await setAgentApiRecord(env, chatId, userId, null);
  const indexDeleted = old && old.hash ? await deleteAgentTokenIndex(env, String(old.hash)) : true;
  return Boolean(cleared && indexDeleted);
}
__name(revokeAgentApiToken, "revokeAgentApiToken");
async function authenticateAgentApi(request, env) {
  const authHeader = request.headers.get("Authorization") || "";
  let token = "";
  const bearer = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearer) token = bearer[1].trim();
  else token = String(request.headers.get("X-API-Key") || "").trim();
  if (!/^mrk_[a-f0-9]{64}$/.test(token)) return null;
  const hash = await sha256Hex(token);
  const indexed = await lookupAgentTokenIndex(env, hash);
  if (!indexed || !isValidTelegramId(indexed.chat_id)) return null;
  const chatId = String(indexed.chat_id);
  const userId = isValidTelegramId(indexed.user_id) ? String(indexed.user_id) : chatId;
  const record = await getAgentApiRecord(env, chatId, userId);
  if (!record || !timingSafeEqualStr(String(record.hash || ""), hash)) return null;
  return { chatId, userId, record, hash };
}
__name(authenticateAgentApi, "authenticateAgentApi");
async function touchAgentApiRecord(env, auth) {
  const now = Date.now();
  if (auth.record.last_used_at && now - Number(auth.record.last_used_at) <= 3600000) return true;
  // Conditional touches inside each DO: if the token was revoked or
  // rotated after authentication, the stored hash no longer matches
  // (or the index entry is gone) and nothing is written back.
  const boardTouch = await doJsonRequest(env, `board_${auth.chatId}`, "/do/agent-api-touch", {
    chatId: auth.chatId, userId: auth.userId, hash: auth.hash, last_used_at: now
  });
  if (!boardTouch || !boardTouch.ok) return false;
  const indexTouch = await doJsonRequest(env, "system_meta", "/do/agent-token-index-touch", {
    hash: auth.hash, last_used_at: now
  });
  if (!indexTouch || !indexTouch.ok) return false;
  auth.record.last_used_at = now;
  return true;
}
__name(touchAgentApiRecord, "touchAgentApiRecord");
function agentActorName(chatData, auth) {
  if (String(auth.userId) === boardOwnerId(chatData)) return "Agent API";
  const partner = chatData.active_partners && chatData.active_partners[auth.userId];
  const name = partner ? sanitizeText(partner.name || "", 80) : "";
  return name ? `${name} (Agent API)` : "Agent API";
}
__name(agentActorName, "agentActorName");
function agentJsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, X-API-Key"
    }
  });
}
__name(agentJsonResponse, "agentJsonResponse");
function agentItemView(item, list) {
  return {
    id: String(item.id),
    list,
    title: sanitizeText(item.title || "", 160),
    category: item.category ? sanitizeText(item.category, 50) : null,
    count: sanitizeCount(item.count),
    unit: ALLOWED_UNITS.includes(item.unit) ? item.unit : "pcs",
    note: sanitizeText(item.qty || "", 160),
    status: item.done ? "done" : "pending",
    done: Boolean(item.done),
    due_date: list === "tasks" ? sanitizeOptionalIsoDate(item.due_date) : null,
    bought_date: typeof item.bought_date === "string" ? item.bought_date : null
  };
}
__name(agentItemView, "agentItemView");
function agentReminderText(pendingShopping, pendingTasks, lang) {
  const titles = (items) => {
    const shown = items.slice(0, 5).map((item) => item.due_date ? `${item.title} (${item.due_date})` : item.title).join(lang === "fa" ? "، " : ", ");
    const extra = items.length - 5;
    if (extra <= 0) return shown;
    return shown + (lang === "fa" ? ` و ${extra} مورد دیگر` : ` and ${extra} more`);
  };
  if (lang === "fa") {
    if (!pendingShopping.length && !pendingTasks.length) return "خرید یا کار انجام‌نشده‌ای در مرکو نداری.";
    const parts = [];
    if (pendingShopping.length) parts.push(`${pendingShopping.length} خرید انجام‌نشده: ${titles(pendingShopping)}`);
    if (pendingTasks.length) parts.push(`${pendingTasks.length} کار انجام‌نشده: ${titles(pendingTasks)}`);
    return parts.join("؛ ");
  }
  if (!pendingShopping.length && !pendingTasks.length) return "You have no pending shopping items or tasks in Merkoo.";
  const parts = [];
  if (pendingShopping.length) parts.push(`${pendingShopping.length} pending shopping item(s): ${titles(pendingShopping)}`);
  if (pendingTasks.length) parts.push(`${pendingTasks.length} pending task(s): ${titles(pendingTasks)}`);
  return parts.join("; ");
}
__name(agentReminderText, "agentReminderText");
function buildAgentSummary(chatData, url) {
  const statusParam = ["pending", "done", "all"].includes(url.searchParams.get("status"))
    ? url.searchParams.get("status")
    : "pending";
  const listParam = ["shopping", "tasks", "all"].includes(url.searchParams.get("list"))
    ? url.searchParams.get("list")
    : "all";
  const shoppingAll = (chatData.items || []).map((item) => agentItemView(item, "shopping"));
  const tasksAll = (chatData.tasks || []).map((item) => agentItemView(item, "tasks"));
  const pendingShopping = shoppingAll.filter((item) => !item.done);
  const pendingTasks = tasksAll.filter((item) => !item.done);
  const filterStatus = (items) => statusParam === "all" ? items : items.filter((item) => item.status === statusParam);
  const out = {
    ok: true,
    version: APP_VERSION,
    generated_at: new Date().toISOString(),
    access: "read_write",
    board: { id: String(chatData.chat_id), title: chatData.board_title || "" },
    categories: chatData.categories || [],
    reminder: {
      has_pending: pendingShopping.length + pendingTasks.length > 0,
      shopping_pending_count: pendingShopping.length,
      tasks_pending_count: pendingTasks.length,
      message_fa: agentReminderText(pendingShopping, pendingTasks, "fa"),
      message_en: agentReminderText(pendingShopping, pendingTasks, "en")
    }
  };
  if (listParam === "all" || listParam === "shopping") {
    out.shopping = {
      pending_count: pendingShopping.length,
      done_count: shoppingAll.length - pendingShopping.length,
      items: filterStatus(shoppingAll)
    };
  }
  if (listParam === "all" || listParam === "tasks") {
    out.tasks = {
      pending_count: pendingTasks.length,
      done_count: tasksAll.length - pendingTasks.length,
      items: filterStatus(tasksAll)
    };
  }
  return out;
}
__name(buildAgentSummary, "buildAgentSummary");
function agentOpenApiDocument(url) {
  return {
    openapi: "3.1.0",
    info: { title: "Merkoo Agent API", version: APP_VERSION },
    servers: [{ url: url.origin }],
    paths: {
      "/api/agent/v1/summary": {
        get: {
          summary: "Read pending shopping items and tasks for reminders",
          parameters: [
            { name: "status", in: "query", schema: { type: "string", enum: ["pending", "done", "all"], default: "pending" } },
            { name: "list", in: "query", schema: { type: "string", enum: ["all", "shopping", "tasks"], default: "all" } }
          ],
          security: [{ bearerAuth: [] }, { apiKeyAuth: [] }],
          responses: { "200": { description: "Board summary with reminder text" }, "401": { description: "Invalid token" } }
        }
      },
      "/api/agent/v1/items": {
        post: {
          summary: "Add a shopping item or task",
          security: [{ bearerAuth: [] }, { apiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["list", "title"],
                  properties: {
                    list: { type: "string", enum: ["shopping", "tasks"] },
                    title: { type: "string", maxLength: 160 },
                    category: { type: "string", description: "Existing shopping folder; defaults to the first folder" },
                    count: { type: ["number", "null"] },
                    unit: { type: "string", enum: ALLOWED_UNITS },
                    note: { type: "string", maxLength: 160 },
                    due_date: { type: ["string", "null"], format: "date", description: "Optional task date (YYYY-MM-DD); tasks only" }
                  }
                }
              }
            }
          },
          responses: { "201": { description: "Created item" }, "400": { description: "Invalid item" }, "401": { description: "Invalid token" } }
        }
      },
      "/api/agent/v1/items/{id}/complete": {
        post: {
          summary: "Mark a shopping item bought or a task completed",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          security: [{ bearerAuth: [] }, { apiKeyAuth: [] }],
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { list: { type: "string", enum: ["shopping", "tasks"] } }
                }
              }
            }
          },
          responses: { "200": { description: "Completed item" }, "401": { description: "Invalid token" }, "404": { description: "Item not found" } }
        }
      },
      "/api/agent/v1/items/{id}/reopen": {
        post: {
          summary: "Mark a lingering done item pending again",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          security: [{ bearerAuth: [] }, { apiKeyAuth: [] }],
          responses: { "200": { description: "Reopened item" }, "401": { description: "Invalid token" }, "404": { description: "Item not found" } }
        }
      }
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer" },
        apiKeyAuth: { type: "apiKey", in: "header", name: "X-API-Key" }
      }
    }
  };
}
__name(agentOpenApiDocument, "agentOpenApiDocument");
async function handleAgentApiRequest(request, url, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Authorization, Content-Type, X-API-Key",
        "Access-Control-Max-Age": "86400"
      }
    });
  }
  if (url.pathname === "/api/agent/v1/openapi.json" && request.method === "GET") {
    return agentJsonResponse(agentOpenApiDocument(url));
  }
  const clientIp = request.headers.get("CF-Connecting-IP") || "anon";
  if (!checkBoundedRateLimit(ipRateLimitMap, 8e3, `agent_ip_${clientIp}`, 120, 6e4)) {
    return agentJsonResponse({ ok: false, error: "rate_limited" }, 429);
  }
  const auth = await authenticateAgentApi(request, env);
  if (!auth) return agentJsonResponse({ ok: false, error: "unauthorized" }, 401);
  if (!checkBoundedRateLimit(boardRateLimitMap, 1e4, `agent_board_${auth.chatId}`, 180, 6e4)) {
    return agentJsonResponse({ ok: false, error: "rate_limited" }, 429);
  }
  const rawStored = await loadBoardState(env, auth.chatId);
  if (!rawStored) return agentJsonResponse({ ok: false, error: "board_not_found" }, 404);
  const chatData = normalizeChatData(rawStored, auth.chatId);
  if (!hasEditAccess(chatData, auth.userId)) {
    return agentJsonResponse({ ok: false, error: "unauthorized" }, 401);
  }
  await touchAgentApiRecord(env, auth);
  const actorName = agentActorName(chatData, auth);
  const todayIso = tehranDateString(new Date());
  if (sweepOldDoneItems(chatData, todayIso)) {
    const sweepSave = await saveBoardStateDetailed(env, chatData, auth.userId);
    if (sweepSave.ok) await syncPinnedMessage(chatData, env);
    // On conflict the mutation below re-saves from this copy only if it
    // still matches; a summary read simply re-sweeps next time.
  }
  if (url.pathname === "/api/agent/v1/summary" && request.method === "GET") {
    return agentJsonResponse(buildAgentSummary(chatData, url));
  }
  if (url.pathname === "/api/agent/v1/items" && request.method === "POST") {
    const body = await readBoundedJsonStream(request, MAX_BODY_BYTES);
    if (!body) return agentJsonResponse({ ok: false, error: "invalid_json" }, 400);
    const list = body.list === "tasks" ? "tasks" : body.list === "shopping" ? "shopping" : null;
    if (!list) return agentJsonResponse({ ok: false, error: "invalid_list" }, 400);
    const title = sanitizeText(body.title || "", 160);
    if (!title) return agentJsonResponse({ ok: false, error: "title_required" }, 400);
    const hasDueDate = body.due_date !== undefined && body.due_date !== null && String(body.due_date).trim() !== "";
    if (hasDueDate && list !== "tasks") {
      return agentJsonResponse({ ok: false, error: "due_date_tasks_only" }, 400);
    }
    const dueDate = hasDueDate ? sanitizeOptionalIsoDate(body.due_date) : null;
    if (hasDueDate && !dueDate) {
      return agentJsonResponse({ ok: false, error: "invalid_due_date" }, 400);
    }
    const targetKey = list === "tasks" ? "tasks" : "items";
    if (chatData[targetKey].length >= 500) {
      return agentJsonResponse({ ok: false, error: "list_full" }, 409);
    }
    let category = "";
    let unit = ALLOWED_UNITS.includes(body.unit) ? body.unit : "pcs";
    let price = 0;
    if (list === "shopping") {
      category = sanitizeText(body.category || "", 50);
      if (category && !chatData.categories.includes(category)) {
        return agentJsonResponse({ ok: false, error: "category_not_found", categories: chatData.categories }, 400);
      }
      if (!category) category = chatData.categories[0] || "";
      if (!category) {
        return agentJsonResponse({ ok: false, error: "category_required", categories: [] }, 400);
      }
      if (chatData.use_catalog) {
        const match = findCatalogMatch(chatData.catalog, title);
        if (match) {
          price = sanitizeNumber(match.price, 0, MAX_PRICE_VAL, 0);
          if ((!body.unit || body.unit === "pcs") && ALLOWED_UNITS.includes(match.unit)) unit = match.unit;
        }
      }
      chatData.cat_updated_at[category] = Date.now();
    }
    const item = {
      id: genShortId(),
      title,
      qty: sanitizeText(body.note || body.qty || "", 160),
      count: sanitizeCount(body.count),
      unit,
      price,
      category,
      done: false,
      due_date: dueDate,
      bought_date: null,
      bought_by: null
    };
    chatData[targetKey].push(item);
    recordHistory(chatData, {
      type: "added",
      listType: list,
      title,
      category,
      count: item.count,
      qty: item.qty,
      unit,
      price,
      user: actorName,
      userId: auth.userId
    });
    const saved = await saveBoardStateDetailed(env, chatData, auth.userId);
    if (!saved.ok) return agentJsonResponse({ ok: false, error: saved.error === "conflict" ? "conflict" : "save_failed" }, saved.status || 500);
    await syncPinnedMessage(chatData, env);
    return agentJsonResponse({
      ok: true,
      item: agentItemView(item, list),
      reminder: buildAgentSummary(chatData, new URL(url.origin + "/api/agent/v1/summary")).reminder
    }, 201);
  }
  const actionMatch = url.pathname.match(/^\/api\/agent\/v1\/items\/([^/]+)\/(complete|reopen)$/);
  if (actionMatch && request.method === "POST") {
    const itemId = decodeURIComponent(actionMatch[1]);
    const action = actionMatch[2];
    const body = await readBoundedJsonStream(request, MAX_BODY_BYTES) || {};
    const requestedList = body.list === "tasks" || url.searchParams.get("list") === "tasks"
      ? "tasks"
      : body.list === "shopping" || url.searchParams.get("list") === "shopping"
        ? "shopping"
        : null;
    const candidates = requestedList ? [requestedList] : ["shopping", "tasks"];
    let foundList = null;
    let foundIndex = -1;
    for (const list of candidates) {
      const key = list === "tasks" ? "tasks" : "items";
      const idx = chatData[key].findIndex((item) => String(item.id) === itemId);
      if (idx >= 0) {
        foundList = list;
        foundIndex = idx;
        break;
      }
    }
    if (!foundList || foundIndex < 0) {
      return agentJsonResponse({ ok: false, error: "item_not_found" }, 404);
    }
    const targetKey = foundList === "tasks" ? "tasks" : "items";
    const item = chatData[targetKey][foundIndex];
    if (action === "complete" && item.done) {
      return agentJsonResponse({ ok: true, already_done: true, archived: false, item: agentItemView(item, foundList) });
    }
    if (action === "reopen" && !item.done) {
      return agentJsonResponse({ ok: true, already_pending: true, item: agentItemView(item, foundList) });
    }
    let archived = false;
    let resultItem = item;
    if (action === "complete") {
      if (chatData.auto_archive_days > 0) {
        item.done = true;
        item.bought_date = todayIso;
        item.bought_by = auth.userId;
      } else {
        resultItem = chatData[targetKey].splice(foundIndex, 1)[0];
        resultItem.done = true;
        resultItem.bought_date = todayIso;
        archiveItemEntry(
          chatData,
          auth.userId,
          actorName,
          foundList === "tasks" ? "tasks" : "purchases",
          resultItem,
          todayIso
        );
        archived = true;
      }
      if (foundList === "shopping" && resultItem.category && chatData.categories.includes(resultItem.category)) {
        chatData.cat_updated_at[resultItem.category] = Date.now();
      }
      chatData.selected_item = null;
      recordHistory(chatData, {
        type: foundList === "tasks" ? "completed" : "bought",
        listType: foundList,
        title: resultItem.title,
        category: resultItem.category || "",
        count: resultItem.count,
        qty: resultItem.qty || "",
        unit: resultItem.unit || "pcs",
        price: resultItem.price || 0,
        user: actorName,
        userId: auth.userId
      });
    } else {
      item.done = false;
      item.bought_date = null;
      item.bought_by = null;
      recordHistory(chatData, {
        type: foundList === "tasks" ? "reopened" : "unbought",
        listType: foundList,
        title: item.title,
        category: item.category || "",
        count: item.count,
        qty: item.qty || "",
        unit: item.unit || "pcs",
        price: item.price || 0,
        user: actorName,
        userId: auth.userId
      });
    }
    const saved = await saveBoardStateDetailed(env, chatData, auth.userId);
    if (!saved.ok) return agentJsonResponse({ ok: false, error: saved.error === "conflict" ? "conflict" : "save_failed" }, saved.status || 500);
    await syncPinnedMessage(chatData, env);
    return agentJsonResponse({
      ok: true,
      archived,
      item: agentItemView(resultItem, foundList),
      reminder: buildAgentSummary(chatData, new URL(url.origin + "/api/agent/v1/summary")).reminder
    });
  }
  return agentJsonResponse({ ok: false, error: "not_found" }, 404);
}
__name(handleAgentApiRequest, "handleAgentApiRequest");

// Bounded request controls and Telegram authentication primitives.
function checkBoundedRateLimit(store, maxKeys, key, maxReqs = 60, windowMs = 6e4) {
  const now = Date.now();
  const entry = store.get(key);
  if (entry) {
    if (now > entry.resetAt) {
      entry.count = 1;
      entry.resetAt = now + windowMs;
      return true;
    }
    entry.count++;
    return entry.count <= maxReqs;
  }
  if (store.size >= maxKeys) {
    for (const [k, v] of store.entries()) {
      if (now > v.resetAt) store.delete(k);
    }
    if (store.size >= maxKeys) {
      return false;
    }
  }
  store.set(key, { count: 1, resetAt: now + windowMs });
  return true;
}
__name(checkBoundedRateLimit, "checkBoundedRateLimit");
function hasConfiguredBotToken(env) {
  return Boolean(env && typeof env.BOT_TOKEN === "string" && env.BOT_TOKEN.trim().length >= 20);
}
__name(hasConfiguredBotToken, "hasConfiguredBotToken");
async function tgApi(method, payload, env) {
  if (!hasConfiguredBotToken(env)) return { ok: false };
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (e) {
    return { ok: false };
  }
}
__name(tgApi, "tgApi");
function genShortId() {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 8);
}
__name(genShortId, "genShortId");
function genRandom128BitHex() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(genRandom128BitHex, "genRandom128BitHex");
async function hmacSha256Hex(secretSeed, message) {
  if (!secretSeed || typeof secretSeed !== "string" || secretSeed.trim().length < 20) {
    throw new Error("CRITICAL: Missing or invalid cryptographic secret seed.");
  }
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secretSeed),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hmacSha256Hex, "hmacSha256Hex");
async function getWebhookSecret(botToken) {
  return await hmacSha256Hex(botToken, "merkoo_webhook_secret_v1");
}
__name(getWebhookSecret, "getWebhookSecret");
function timingSafeEqualStr(a, b) {
  const strA = String(a || "");
  const strB = String(b || "");
  if (strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}
__name(timingSafeEqualStr, "timingSafeEqualStr");
function sanitizeNumber(val, min = 0, max = MAX_PRICE_VAL, fallback = 0) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  if (num < min) return min;
  if (num > max) return max;
  return num;
}
__name(sanitizeNumber, "sanitizeNumber");
function sanitizeCount(val) {
  if (val === null || val === void 0 || typeof val === "string" && val.trim() === "") return null;
  return sanitizeNumber(val, 0.01, MAX_COUNT_VAL, null);
}
__name(sanitizeCount, "sanitizeCount");
async function createSessionToken(userObj, authDateSec, chatId, userEpoch, botToken) {
  const nowSec = Math.floor(Date.now() / 1e3);
  const baseAuthSec = sanitizeNumber(authDateSec, 1, nowSec + 60, nowSec);
  const exp = baseAuthSec + 7200;
  const payload = JSON.stringify({
    id: String(userObj.id),
    name: sanitizeText(userObj.first_name || userObj.username || "User", 60),
    cid: String(chatId),
    ep: String(userEpoch),
    iat: baseAuthSec,
    exp
  });
  const b64 = btoa(encodeURIComponent(payload));
  const sig = await hmacSha256Hex(botToken, `merkoo_sess_v3_${b64}`);
  return `${b64}.${sig}`;
}
__name(createSessionToken, "createSessionToken");
function getExpectedUserEpoch(chatData, userId) {
  const uid = String(userId);
  if (uid === boardOwnerId(chatData)) {
    return String(chatData.auth_epoch || "");
  }
  if (Object.hasOwn(chatData.active_partners, uid) && chatData.active_partners[uid].auth_epoch) {
    return String(chatData.active_partners[uid].auth_epoch);
  }
  return "";
}
__name(getExpectedUserEpoch, "getExpectedUserEpoch");
// Stateless part of session verification (signature, board id, expiry).
// Safe to run before any Durable Object access or board rate-limit
// accounting, so unauthenticated requests cannot lock out a victim board
// or pollute the backup registry. Epoch (revocation) still needs board data.
async function verifySessionTokenStateless(token, expectedChatId, botToken) {
  try {
    if (!token || !botToken || token.length > 1024) return null;
    const parts = String(token).split(".");
    if (parts.length !== 2) return null;
    const [b64, sig] = parts;
    const expectedSig = await hmacSha256Hex(botToken, `merkoo_sess_v3_${b64}`);
    if (!timingSafeEqualStr(sig, expectedSig)) return null;
    const data = JSON.parse(decodeURIComponent(atob(b64)));
    const nowSec = Math.floor(Date.now() / 1e3);
    if (!data || !isValidTelegramId(data.id) || !data.exp || nowSec > Number(data.exp)) {
      return null;
    }
    if (String(data.cid) !== String(expectedChatId)) {
      return null;
    }
    return {
      user: { id: String(data.id), first_name: sanitizeText(data.name || "User", 60) },
      authDate: sanitizeNumber(data.iat, 1, nowSec + 60, nowSec),
      epoch: String(data.ep || "")
    };
  } catch (e) {
    return null;
  }
}
__name(verifySessionTokenStateless, "verifySessionTokenStateless");
async function verifySessionToken(token, expectedChatId, chatData, botToken) {
  const stateless = await verifySessionTokenStateless(token, expectedChatId, botToken);
  if (!stateless) return null;
  const expectedEpoch = getExpectedUserEpoch(chatData, stateless.user.id);
  if (!expectedEpoch || !timingSafeEqualStr(stateless.epoch, expectedEpoch)) {
    return null;
  }
  return { user: stateless.user, authDate: stateless.authDate };
}
__name(verifySessionToken, "verifySessionToken");
async function verifyTelegramInitData(initData, botToken, maxAgeSec = 1800) {
  try {
    if (!initData || !botToken || botToken.trim().length < 20 || initData.length > 4096) return null;
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    const authDateStr = params.get("auth_date");
    if (!hash || !authDateStr || !/^\d+$/.test(authDateStr)) return null;
    const authDate = Number(authDateStr);
    const nowSec = Math.floor(Date.now() / 1e3);
    if (!Number.isFinite(authDate) || authDate <= 0 || authDate > nowSec + 60 || nowSec - authDate > maxAgeSec) {
      return null;
    }
    params.delete("hash");
    const dataCheckString = [...params.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => `${k}=${v}`).join("\n");
    const enc = new TextEncoder();
    const hmacKey = await crypto.subtle.importKey(
      "raw",
      enc.encode("WebAppData"),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const secretBuf = await crypto.subtle.sign("HMAC", hmacKey, enc.encode(botToken));
    const signKey = await crypto.subtle.importKey(
      "raw",
      secretBuf,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sigBuf = await crypto.subtle.sign("HMAC", signKey, enc.encode(dataCheckString));
    const hexSig = [...new Uint8Array(sigBuf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    if (!timingSafeEqualStr(hexSig, hash)) return null;
    const userRaw = params.get("user");
    if (!userRaw) return null;
    const userObj = JSON.parse(userRaw);
    if (!userObj || !isValidTelegramId(userObj.id)) return null;
    return { user: userObj, authDate };
  } catch (e) {
    return null;
  }
}
__name(verifyTelegramInitData, "verifyTelegramInitData");
async function readBoundedJsonStream(request, maxBytes = MAX_BODY_BYTES) {
  try {
    const contentLen = Number(request.headers.get("content-length") || 0);
    if (contentLen > maxBytes) return null;
    if (!request.body) return null;
    const reader = request.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          return null;
        }
        chunks.push(value);
      }
    }
    if (totalBytes === 0) return null;
    const combined = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const rawText = new TextDecoder("utf-8").decode(combined);
    const parsed = JSON.parse(rawText);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}
__name(readBoundedJsonStream, "readBoundedJsonStream");
function isValidTelegramId(id) {
  return /^-?\d{1,16}$/.test(String(id || ""));
}
__name(isValidTelegramId, "isValidTelegramId");
// Multi-board: a board id is either the owner's Telegram id (personal board),
// a group chat id (negative), or "<ownerId>-<8 hex>" for a named board
// (one list per chat, pinned in that chat).
function isValidBoardId(id) {
  return /^-?\d{1,16}$/.test(String(id || "")) || /^\d{1,16}-[a-f0-9]{8}$/.test(String(id || ""));
}
__name(isValidBoardId, "isValidBoardId");
function boardOwnerIdFromId(boardId) {
  const str = String(boardId || "");
  const named = str.match(/^(\d{1,16})-[a-f0-9]{8}$/);
  return named ? named[1] : str;
}
__name(boardOwnerIdFromId, "boardOwnerIdFromId");
function boardOwnerId(chatData) {
  if (chatData && isValidTelegramId(chatData.owner_id)) return String(chatData.owner_id);
  return boardOwnerIdFromId(chatData && chatData.chat_id);
}
__name(boardOwnerId, "boardOwnerId");
function isBoardOwner(chatData, userId) {
  return Boolean(userId) && String(userId) === boardOwnerId(chatData);
}
__name(isBoardOwner, "isBoardOwner");
function sanitizeBoardRegistry(boards, ownerId) {
  if (!Array.isArray(boards)) return [];
  const seen = new Set();
  const out = [];
  for (const b of boards) {
    if (!b || typeof b !== "object") continue;
    const id = String(b.id || "");
    if (!isValidBoardId(id) || id === String(ownerId) || seen.has(id)) continue;
    // Named boards must belong to this owner; group boards are negative ids.
    if (!id.startsWith("-") && boardOwnerIdFromId(id) !== String(ownerId)) continue;
    seen.add(id);
    out.push({ id, title: sanitizeText(b.title || "", 60) });
    if (out.length >= 20) break;
  }
  return out;
}
__name(sanitizeBoardRegistry, "sanitizeBoardRegistry");
function boardRegistryList(personalData, ownerId) {
  const oid = String(ownerId);
  const personalTitle = personalData && personalData.board_title ? sanitizeText(personalData.board_title, 60) : "";
  return [
    { id: oid, title: personalTitle, personal: true },
    ...sanitizeBoardRegistry(personalData && personalData.boards, oid).map((b) => ({ ...b, personal: false }))
  ];
}
__name(boardRegistryList, "boardRegistryList");
async function loadPersonalBoard(env, ownerId) {
  const raw = await loadBoardState(env, String(ownerId));
  return normalizeChatData(raw, String(ownerId));
}
__name(loadPersonalBoard, "loadPersonalBoard");
async function boardsForOwner(env, ownerId, currentData = null) {
  const personal = currentData && String(currentData.chat_id) === String(ownerId)
    ? currentData
    : await loadPersonalBoard(env, ownerId);
  return boardRegistryList(personal, ownerId);
}
__name(boardsForOwner, "boardsForOwner");
async function allBoardsSummary(env, ownerId) {
  const boards = await boardsForOwner(env, ownerId);
  const out = [];
  for (const b of boards) {
    const raw = await loadBoardState(env, b.id);
    if (!raw) continue;
    const data = normalizeChatData(raw, b.id);
    if (data.deleted) continue;
    out.push({
      id: b.id,
      title: data.board_title || b.title || "",
      personal: b.personal,
      pending_items: (data.items || []).filter((i) => !i.done).map((i) => sanitizeText(i.title || "", 160)),
      pending_tasks: (data.tasks || []).filter((i) => !i.done).map((i) => sanitizeText(i.title || "", 160)),
      done_items: (data.items || []).filter((i) => i.done).length,
      done_tasks: (data.tasks || []).filter((i) => i.done).length
    });
  }
  return out;
}
__name(allBoardsSummary, "allBoardsSummary");
function isSafeStringKey(str) {
  const s = String(str || "").trim();
  return Boolean(s) && !FORBIDDEN_KEYS.includes(s.toLowerCase());
}
__name(isSafeStringKey, "isSafeStringKey");
function sanitizeText(str, maxLen = 160) {
  return String(str || "").trim().slice(0, maxLen);
}
__name(sanitizeText, "sanitizeText");
function sanitizeIsoDate(str) {
  // Real calendar check (2026-99-99 / 2026-02-30 must not reach Date math
  // in sweepOldDoneItems, where they threw RangeError -> HTTP 500).
  return sanitizeOptionalIsoDate(str) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
__name(sanitizeIsoDate, "sanitizeIsoDate");
function sanitizeOptionalIsoDate(str) {
  const s = String(str || "").trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (year < 2000 || year > 2100) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return s;
}
__name(sanitizeOptionalIsoDate, "sanitizeOptionalIsoDate");
function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[m]);
}
__name(escapeHtml, "escapeHtml");
function isRTL(str) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(String(str || ""));
}
__name(isRTL, "isRTL");
function normalizeTitleKey(str) {
  return String(str || "").trim().toLowerCase().replace(/ي/g, "\u06CC").replace(/ك/g, "\u06A9").replace(/\s+/g, " ");
}
__name(normalizeTitleKey, "normalizeTitleKey");
var RLM = "\u200F";
var LRM = "\u200E";
var FULL_WIDTH_LINE = "\u200F" + "\u2800".repeat(28) + "\u200F";
var UNIT_LABELS = {
  fa: { pcs: "\u0639\u062F\u062F", kg: "\u06A9\u06CC\u0644\u0648", g: "\u06AF\u0631\u0645", pack: "\u0628\u0633\u062A\u0647", tray: "\u0634\u0627\u0646\u0647", bottle: "\u0628\u0637\u0631\u06CC", l: "\u0644\u06CC\u062A\u0631" },
  en: { pcs: "pcs", kg: "kg", g: "g", pack: "pack", tray: "tray", bottle: "bottle", l: "L" }
};
var I18N = {
  en: {
    boardHeader: "\u{1F6D2} <b>Shopping List (Live) \u2014 Merkoo</b>",
    emptyShop: "<i>Shopping list is currently empty \u2728</i>",
    emptyTasks: "<i>No pending tasks on your to-do list \u2728</i>",
    tabShop: "\u{1F6D2} SHOPPING LIST",
    tabTasks: "\u{1F4CB} TO-DO TASKS",
    openApp: "Open Merkoo",
    permDenied: "\u{1F512} Access is restricted by the board owner.",
    catRequiredErr: "\u26A0\uFE0F Please create and select a category (folder) first.",
    btnCheck: "\u{1F7E2} Mark Bought",
    btnUncheck: "\u{1F534} Mark Pending",
    btnDelete: "\u{1F5D1} Delete",
    btnClose: "\u{1F53C} Close"
  },
  fa: {
    boardHeader: `${RLM}<b>\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F (\u0632\u0646\u062F\u0647) \u2014 Merkoo \u{1F6D2}</b>`,
    emptyShop: `${RLM}<i>\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F \u0641\u0639\u0644\u0627\u064B \u062E\u0627\u0644\u06CC \u0627\u0633\u062A \u2728</i>`,
    emptyTasks: `${RLM}<i>\u0644\u06CC\u0633\u062A \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u06CC \u0641\u0639\u0644\u0627\u064B \u062E\u0627\u0644\u06CC \u0627\u0633\u062A \u2728</i>`,
    tabShop: "\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F \u{1F6D2}",
    tabTasks: "\u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u06CC \u{1F4CB}",
    openApp: "Open Merkoo",
    permDenied: "\u{1F512} \u062F\u0633\u062A\u0631\u0633\u06CC \u0648\u06CC\u0631\u0627\u06CC\u0634 \u062A\u0648\u0633\u0637 \u0633\u0627\u0632\u0646\u062F\u0647 \u0644\u06CC\u0633\u062A \u0628\u0633\u062A\u0647 \u0634\u062F\u0647 \u0627\u0633\u062A.",
    catRequiredErr: "\u26A0\uFE0F \u0644\u0637\u0641\u0627\u064B \u0627\u0628\u062A\u062F\u0627 \u06CC\u06A9 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC (\u067E\u0648\u0634\u0647) \u0628\u0633\u0627\u0632\u06CC\u062F \u0648 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.",
    btnCheck: "\u{1F7E2} \u062E\u0631\u06CC\u062F \u0634\u062F",
    btnUncheck: "\u{1F534} \u0646\u0627\u062A\u0645\u0627\u0645",
    btnDelete: "\u{1F5D1} \u062D\u0630\u0641",
    btnClose: "\u{1F53C} \u0628\u0633\u062A\u0646"
  }
};
// Board schema normalization and list-domain helpers.
const MAX_ARCHIVE_PER_KIND = 1000;
function sanitizeArchiveEntry(e) {
  if (!e || typeof e !== "object") return null;
  const id = typeof e.id === "string" && e.id.length > 0 && e.id.length <= 64 ? e.id : null;
  const title = sanitizeText(e.title || "", 160);
  if (!id || !title) return null;
  return {
    id,
    title,
    qty: sanitizeText(e.qty || "", 160),
    count: sanitizeCount(e.count),
    unit: ALLOWED_UNITS.includes(e.unit) ? e.unit : "pcs",
    price: sanitizeNumber(e.price, 0, MAX_PRICE_VAL, 0),
    category: sanitizeText(e.category || "", 50),
    due_date: sanitizeOptionalIsoDate(e.due_date),
    date: sanitizeIsoDate(e.date || ""),
    done: e.done === false ? false : true,
    archived_at: sanitizeNumber(e.archived_at, 0, Date.now() + 864e5, 0),
    by: /^\d{1,16}$/.test(String(e.by || "")) ? String(e.by) : "",
    byName: sanitizeText(e.byName || "", 60)
  };
}
__name(sanitizeArchiveEntry, "sanitizeArchiveEntry");
function normalizeChatData(chatData, chatId) {
  const cidStr = String(chatId);
  const def = {
    chat_id: cidStr,
    owner_id: boardOwnerIdFromId(cidStr),
    board_title: "",
    boards: [],
    deleted: false,
    doc_rev: 1,
    invite_token: genRandom128BitHex(),
    auth_epoch: genRandom128BitHex(),
    inline_message_id: null,
    inline_message_ids: [],
    lang: "fa",
    currency: "IRT",
    defaults_version: 2,
    use_catalog: false,
    show_unit_badge: false,
    auto_archive_old: false,
    auto_archive_days: 0,
    cat_sort: "count",
    item_sort_mode: "status",
    cat_updated_at: {},
    show_chat_buttons: false,
    chat_tab: "shop",
    active_partners: {},
    blocked_partners: [],
    partner_can_edit: false,
    selected_item: null,
    categories: [],
    catalog: [],
    items: [],
    tasks: [],
    history: [],
    archives: {},
    analytics: { opens_total: 0, unique_visitors: [], last_visit_at: 0 }
  };
  if (!chatData || typeof chatData !== "object") return def;
  const defaultsVersion = sanitizeNumber(chatData.defaults_version, 0, 2, 0);
  if (defaultsVersion < 2) {
    chatData.defaults_version = 2;
    chatData.use_catalog = false;
    chatData.show_unit_badge = false;
    chatData.auto_archive_old = false;
    chatData.auto_archive_days = 0;
    chatData.cat_sort = "count";
    chatData.partner_can_edit = false;
  }
  chatData.chat_id = String(chatData.chat_id || cidStr);
  if (!isValidTelegramId(chatData.owner_id)) chatData.owner_id = boardOwnerIdFromId(chatData.chat_id);
  chatData.owner_id = String(chatData.owner_id);
  chatData.board_title = sanitizeText(chatData.board_title || "", 60);
  chatData.boards = sanitizeBoardRegistry(chatData.boards, chatData.owner_id);
  chatData.deleted = chatData.deleted === true;
  chatData.categories_isolated = chatData.categories_isolated === true;
  chatData.doc_rev = sanitizeNumber(chatData.doc_rev, 1, 1e9, 1);
  if (!chatData.invite_token || typeof chatData.invite_token !== "string" || chatData.invite_token.length < 32) {
    chatData.invite_token = genRandom128BitHex();
  }
  if (!chatData.auth_epoch || typeof chatData.auth_epoch !== "string" || chatData.auth_epoch.length < 32) {
    chatData.auth_epoch = genRandom128BitHex();
  }
  if (!Array.isArray(chatData.inline_message_ids)) {
    chatData.inline_message_ids = [];
  } else {
    chatData.inline_message_ids = chatData.inline_message_ids.filter((id) => typeof id === "string" && id.length > 0 && id.length <= 128).slice(-40);
  }
  if (chatData.inline_message_id && typeof chatData.inline_message_id === "string" && !chatData.inline_message_ids.includes(chatData.inline_message_id)) {
    chatData.inline_message_ids.push(chatData.inline_message_id);
  }
  if (!["en", "fa"].includes(chatData.lang)) chatData.lang = "fa";
  if (!ALLOWED_CURRENCIES.includes(chatData.currency)) chatData.currency = "IRT";
  if (typeof chatData.use_catalog !== "boolean") chatData.use_catalog = false;
  if (typeof chatData.show_unit_badge !== "boolean") chatData.show_unit_badge = false;
  if (typeof chatData.auto_archive_old !== "boolean") chatData.auto_archive_old = false;
  if (!Number.isInteger(chatData.auto_archive_days) || chatData.auto_archive_days < 0 || chatData.auto_archive_days > 365) {
    chatData.auto_archive_days = chatData.auto_archive_old === true ? 30 : 0;
  }
  chatData.auto_archive_old = chatData.auto_archive_days > 0;
  if (typeof chatData.partner_can_edit !== "boolean") chatData.partner_can_edit = false;
  if (!ALLOWED_SORTS.includes(chatData.cat_sort)) chatData.cat_sort = "count";
  if (!ALLOWED_ITEM_SORT_MODES.includes(chatData.item_sort_mode)) chatData.item_sort_mode = "status";
  if (typeof chatData.show_chat_buttons !== "boolean") chatData.show_chat_buttons = false;
  if (!["shop", "tasks"].includes(chatData.chat_tab)) chatData.chat_tab = "shop";
  const safePartners = {};
  if (chatData.active_partners && typeof chatData.active_partners === "object") {
    for (const [k, v] of Object.entries(chatData.active_partners)) {
      if (isValidTelegramId(k) && v && typeof v === "object") {
        safePartners[k] = {
          name: sanitizeText(v.name || "User", 60),
          can_edit: v.can_edit === true,
          auth_epoch: typeof v.auth_epoch === "string" && v.auth_epoch.length >= 32 ? v.auth_epoch : genRandom128BitHex()
        };
      }
    }
  }
  chatData.active_partners = Object.fromEntries(Object.entries(safePartners).slice(0, MAX_PARTNERS));
  const savedAnalytics = chatData.analytics && typeof chatData.analytics === "object" ? chatData.analytics : {};
  chatData.analytics = {
    opens_total: sanitizeNumber(savedAnalytics.opens_total, 0, 1e12, 0),
    unique_visitors: [...new Set((Array.isArray(savedAnalytics.unique_visitors) ? savedAnalytics.unique_visitors : []).map(String).filter(isValidTelegramId))].slice(-2000),
    last_visit_at: sanitizeNumber(savedAnalytics.last_visit_at, 0, Date.now() + 864e5, 0)
  };
  if (!Array.isArray(chatData.blocked_partners)) {
    chatData.blocked_partners = [];
  } else {
    chatData.blocked_partners = [...new Set(chatData.blocked_partners.map(String).filter(isValidTelegramId))].slice(-100);
  }
  if (!Array.isArray(chatData.categories)) {
    chatData.categories = [];
  } else {
    chatData.categories = [...new Set(
      chatData.categories.map((c) => sanitizeText(c, 50)).filter(isSafeStringKey)
    )].slice(0, 50);
  }
  const safeCatUpdated = {};
  if (chatData.cat_updated_at && typeof chatData.cat_updated_at === "object") {
    for (const [k, v] of Object.entries(chatData.cat_updated_at)) {
      if (isSafeStringKey(k) && chatData.categories.includes(k)) {
        safeCatUpdated[k] = sanitizeNumber(v, 0, Date.now() + 864e5, 0);
      }
    }
  }
  chatData.cat_updated_at = safeCatUpdated;
  if (!Array.isArray(chatData.catalog)) chatData.catalog = [];
  chatData.catalog = chatData.catalog.filter((c) => c && typeof c === "object").slice(0, MAX_CATALOG_ITEMS);
  chatData.catalog.forEach((c) => {
    if (!c.id) c.id = genShortId();
    c.title = sanitizeText(c.title || "", 160);
    c.category = sanitizeText(c.category || "", 50);
    c.price = sanitizeNumber(c.price, 0, MAX_PRICE_VAL, 0);
    c.unit = ALLOWED_UNITS.includes(c.unit) ? c.unit : "pcs";
  });
  if (!Array.isArray(chatData.items)) chatData.items = [];
  chatData.items = chatData.items.filter((it) => it && typeof it === "object").slice(0, MAX_LIST_ITEMS);
  chatData.items.forEach((it) => {
    if (!/^[A-Za-z0-9-]{1,32}$/.test(String(it.id || ""))) it.id = genShortId();
    it.title = sanitizeText(it.title || "", 160);
    it.qty = sanitizeText(it.qty || "", 160);
    it.category = sanitizeText(it.category || "", 50);
    it.due_date = null;
    it.count = sanitizeCount(it.count);
    it.price = sanitizeNumber(it.price, 0, MAX_PRICE_VAL, 0);
    it.unit = ALLOWED_UNITS.includes(it.unit) ? it.unit : "pcs";
  });
  if (!Array.isArray(chatData.tasks)) chatData.tasks = [];
  chatData.tasks = chatData.tasks.filter((tk) => tk && typeof tk === "object").slice(0, MAX_LIST_ITEMS);
  chatData.tasks.forEach((tk) => {
    if (!/^[A-Za-z0-9-]{1,32}$/.test(String(tk.id || ""))) tk.id = genShortId();
    tk.title = sanitizeText(tk.title || "", 160);
    tk.qty = sanitizeText(tk.qty || "", 160);
    tk.category = sanitizeText(tk.category || "", 50);
    tk.due_date = sanitizeOptionalIsoDate(tk.due_date);
  });
  if (!Array.isArray(chatData.history)) {
    chatData.history = [];
  } else {
    chatData.history = chatData.history.slice(0, 400).map((h) => ({
      id: h && h.id ? String(h.id) : genShortId(),
      ts: sanitizeNumber(h && h.ts, 0, Date.now() + 864e5, Date.now()),
      type: sanitizeText(h && h.type || "info", 20),
      listType: h && h.listType === "tasks" ? "tasks" : "shopping",
      title: sanitizeText(h && h.title || "", 160),
      category: sanitizeText(h && h.category || "", 50),
      count: sanitizeCount(h && h.count),
      qty: sanitizeText(h && h.qty || "", 160),
      unit: h && ALLOWED_UNITS.includes(h.unit) ? h.unit : "pcs",
      price: sanitizeNumber(h && h.price, 0, MAX_PRICE_VAL, 0),
      user: sanitizeText(h && h.user || "", 60),
      userId: /^\d{1,16}$/.test(String(h && h.userId || "")) ? String(h.userId) : ""
    }));
  }
  if (!chatData.archives || typeof chatData.archives !== "object" || Array.isArray(chatData.archives)) {
    chatData.archives = {};
  }
  for (const [uid, arc] of Object.entries(chatData.archives)) {
    if (!isValidTelegramId(uid) || !arc || typeof arc !== "object") {
      delete chatData.archives[uid];
      continue;
    }
    const clean = { purchases: [], tasks: [] };
    for (const kind of ["purchases", "tasks"]) {
      if (Array.isArray(arc[kind])) {
        clean[kind] = arc[kind].slice(0, MAX_ARCHIVE_PER_KIND).map((e) => sanitizeArchiveEntry(e)).filter(Boolean);
      }
    }
    chatData.archives[uid] = clean;
  }
  // Bound the whole board: archives are newest-first, so trim the oldest
  // entries from the largest archive until the board-wide cap holds.
  let archiveTotal = 0;
  for (const arc of Object.values(chatData.archives)) archiveTotal += arc.purchases.length + arc.tasks.length;
  while (archiveTotal > MAX_ARCHIVE_TOTAL) {
    let largest = null;
    for (const arc of Object.values(chatData.archives)) {
      for (const kind of ["purchases", "tasks"]) {
        if (arc[kind].length && (!largest || arc[kind].length > largest.length)) largest = arc[kind];
      }
    }
    if (!largest) break;
    largest.pop();
    archiveTotal -= 1;
  }
  return chatData;
}
__name(normalizeChatData, "normalizeChatData");
function getUserArchive(chatData, userId) {
  const uid = String(userId || "");
  const arc = chatData.archives && typeof chatData.archives === "object" ? chatData.archives[uid] : null;
  return {
    purchases: arc && Array.isArray(arc.purchases) ? arc.purchases : [],
    tasks: arc && Array.isArray(arc.tasks) ? arc.tasks : []
  };
}
__name(getUserArchive, "getUserArchive");
function archiveItemEntry(chatData, userId, userName, kind, item, dateStr) {
  const uid = String(userId || "");
  const k = kind === "tasks" ? "tasks" : "purchases";
  if (!chatData.archives || typeof chatData.archives !== "object" || Array.isArray(chatData.archives)) chatData.archives = {};
  if (!chatData.archives[uid] || typeof chatData.archives[uid] !== "object") chatData.archives[uid] = { purchases: [], tasks: [] };
  if (!Array.isArray(chatData.archives[uid][k])) chatData.archives[uid][k] = [];
  const entry = {
    id: item.id || genShortId(),
    title: item.title || "",
    qty: item.qty || "",
    count: item.count ?? null,
    unit: item.unit || "pcs",
    price: item.price || 0,
    category: item.category || "",
    due_date: kind === "tasks" ? sanitizeOptionalIsoDate(item.due_date) : null,
    done: item.done === true,
    date: sanitizeIsoDate(dateStr || ""),
    archived_at: Date.now(),
    by: uid,
    byName: userName || ""
  };
  chatData.archives[uid][k].unshift(entry);
  if (chatData.archives[uid][k].length > MAX_ARCHIVE_PER_KIND) chatData.archives[uid][k].length = MAX_ARCHIVE_PER_KIND;
  return entry;
}
__name(archiveItemEntry, "archiveItemEntry");
function removeArchivedEntry(chatData, userId, kind, archiveId) {
  const uid = String(userId || "");
  const k = kind === "tasks" ? "tasks" : "purchases";
  const arc = chatData.archives && chatData.archives[uid];
  if (!arc || !Array.isArray(arc[k])) return null;
  const idx = arc[k].findIndex((e) => e && e.id === archiveId);
  if (idx < 0) return null;
  return arc[k].splice(idx, 1)[0];
}
__name(removeArchivedEntry, "removeArchivedEntry");
function sweepOldDoneItems(chatData, todayIso) {
  if (!chatData || !(chatData.auto_archive_days > 0)) return false;
  const today = sanitizeIsoDate(todayIso || "");
  const cutoff = new Date(Date.parse(today + "T00:00:00Z") - chatData.auto_archive_days * 86400000).toISOString().slice(0, 10);
  let changed = false;
  for (const [listKey, kind] of [["items", "purchases"], ["tasks", "tasks"]]) {
    const list = chatData[listKey];
    if (!Array.isArray(list)) continue;
    for (let i = list.length - 1; i >= 0; i--) {
      const it = list[i];
      if (!it || !it.done) continue;
      const d = typeof it.bought_date === "string" ? it.bought_date : "";
      if (d && d > cutoff) continue;
      const buyerId = /^\d{1,16}$/.test(String(it.bought_by || "")) ? String(it.bought_by) : boardOwnerId(chatData);
      const buyerName = chatData.active_partners && chatData.active_partners[buyerId] && typeof chatData.active_partners[buyerId].name === "string" ? chatData.active_partners[buyerId].name : "";
      const [removed] = list.splice(i, 1);
      archiveItemEntry(chatData, buyerId, buyerName, kind, removed, removed.bought_date || today);
      recordHistory(chatData, {
        type: "archived",
        listType: kind === "tasks" ? "tasks" : "shopping",
        title: removed.title,
        category: removed.category || "",
        count: removed.count,
        qty: removed.qty || "",
        unit: removed.unit || "pcs",
        price: removed.price || 0,
        user: buyerName,
        userId: buyerId
      });
      changed = true;
    }
  }
  return changed;
}
__name(sweepOldDoneItems, "sweepOldDoneItems");
function isUserBlocked(chatData, userId) {
  const uid = String(userId || "");
  if (!isValidTelegramId(uid)) return true;
  if (uid === boardOwnerId(chatData)) return false;
  if (Array.isArray(chatData.blocked_partners) && chatData.blocked_partners.includes(uid)) {
    return true;
  }
  if (chatData._perm_blocked_map && chatData._perm_blocked_map[uid] === 1) {
    return true;
  }
  return false;
}
__name(isUserBlocked, "isUserBlocked");
function findEntryIndex(list, idOrIndex) {
  if (!Array.isArray(list)) return -1;
  const targetStr = String(idOrIndex ?? "");
  if (!targetStr) return -1;
  const byId = list.findIndex((x) => x && String(x.id) === targetStr);
  if (byId >= 0) return byId;
  if (/^\d+$/.test(targetStr)) {
    const idx = parseInt(targetStr, 10);
    if (idx >= 0 && idx < list.length) return idx;
  }
  return -1;
}
__name(findEntryIndex, "findEntryIndex");
function recordHistory(chatData, eventObj) {
  if (!Array.isArray(chatData.history)) chatData.history = [];
  chatData.history.unshift({
    id: genShortId(),
    ts: Date.now(),
    type: sanitizeText(eventObj.type || "info", 20),
    listType: eventObj.listType === "tasks" ? "tasks" : "shopping",
    title: sanitizeText(eventObj.title || "", 160),
    category: sanitizeText(eventObj.category || "", 50),
    count: sanitizeCount(eventObj.count),
    qty: sanitizeText(eventObj.qty || "", 160),
    unit: ALLOWED_UNITS.includes(eventObj.unit) ? eventObj.unit : "pcs",
    price: sanitizeNumber(eventObj.price, 0, MAX_PRICE_VAL, 0),
    user: sanitizeText(eventObj.user || "", 60),
    userId: /^\d{1,16}$/.test(String(eventObj.userId || "")) ? String(eventObj.userId) : ""
  });
  if (chatData.history.length > 400) {
    chatData.history = chatData.history.slice(0, 400);
  }
}
__name(recordHistory, "recordHistory");
function registerInlineMessageId(chatData, inlineMsgId) {
  if (!inlineMsgId || typeof inlineMsgId !== "string" || inlineMsgId.length > 128) return false;
  if (!Array.isArray(chatData.inline_message_ids)) {
    chatData.inline_message_ids = [];
  }
  let changed = false;
  if (chatData.inline_message_id !== inlineMsgId) {
    chatData.inline_message_id = inlineMsgId;
    changed = true;
  }
  if (!chatData.inline_message_ids.includes(inlineMsgId)) {
    chatData.inline_message_ids.push(inlineMsgId);
    if (chatData.inline_message_ids.length > 40) {
      chatData.inline_message_ids = chatData.inline_message_ids.slice(-40);
    }
    changed = true;
  }
  return changed;
}
__name(registerInlineMessageId, "registerInlineMessageId");
function getSortedCategoryList(chatData, itemCountsMap = {}) {
  const list = [...chatData.categories || []];
  const mode = chatData.cat_sort || "default";
  const updatedMap = chatData.cat_updated_at || {};
  if (mode === "name") {
    list.sort((a, b) => String(a).localeCompare(String(b), chatData.lang === "fa" ? "fa" : "en"));
  } else if (mode === "updated") {
    list.sort((a, b) => (Object.hasOwn(updatedMap, b) ? Number(updatedMap[b]) : 0) - (Object.hasOwn(updatedMap, a) ? Number(updatedMap[a]) : 0));
  } else if (mode === "count") {
    list.sort((a, b) => (Number(itemCountsMap[b]) || 0) - (Number(itemCountsMap[a]) || 0));
  }
  return list;
}
__name(getSortedCategoryList, "getSortedCategoryList");
function findCatalogMatch(catalog, title) {
  const key = normalizeTitleKey(title);
  if (!key) return null;
  return (catalog || []).find((c) => normalizeTitleKey(c.title) === key) || null;
}
__name(findCatalogMatch, "findCatalogMatch");
function hasEditAccess(chatData, userId) {
  if (!isValidTelegramId(userId)) return false;
  const uid = String(userId);
  if (uid === boardOwnerId(chatData)) return true;
  if (isUserBlocked(chatData, uid)) return false;
  if (!Object.hasOwn(chatData.active_partners, uid)) {
    return false;
  }
  return chatData.active_partners[uid].can_edit === true;
}
__name(hasEditAccess, "hasEditAccess");
// Telegram message formatting and synchronization.
function appendItemWithActions(keyboard, entry, typePrefix, chatData, t) {
  const entryId = String(entry.id);
  const key = `${typePrefix}_${entryId}`;
  const isSelected = chatData.selected_item === key;
  const statusIcon = entry.done ? "\u{1F7E2}" : "\u{1F534}";
  const titleText = entry.done ? `~ ${entry.title} ~` : `${entry.title}`;
  keyboard.push([{
    text: `${statusIcon} ${titleText}`,
    callback_data: `sel_${typePrefix}_${chatData.chat_id}_${entryId}`
  }]);
  if (isSelected) {
    keyboard.push([
      { text: t.btnDelete, callback_data: `del_${typePrefix}_${chatData.chat_id}_${entryId}` },
      { text: entry.done ? t.btnUncheck : t.btnCheck, callback_data: `tog_${typePrefix}_${chatData.chat_id}_${entryId}` },
      { text: t.btnClose, callback_data: `unsel_${chatData.chat_id}` }
    ]);
  }
}
__name(appendItemWithActions, "appendItemWithActions");
function formatItemLine(entry, lang = "fa", isShop = true, showUnitBadge = true, chatData = null) {
  const icon = entry.done ? "\u{1F7E2}" : "\u{1F534}";
  const rtl = isRTL(entry.title);
  const mark = rtl ? RLM : LRM;
  const nameHtml = entry.done ? `<s>${escapeHtml(entry.title)}</s>` : `<b>${escapeHtml(entry.title)}</b>`;
  let unitHtml = "";
  if (isShop && showUnitBadge && entry.count !== null && entry.count !== void 0 && entry.count !== "") {
    const cnt = sanitizeCount(entry.count);
    let uKey = ALLOWED_UNITS.includes(entry.unit) ? entry.unit : "pcs";
    if (uKey === "pcs" && chatData && chatData.use_catalog) {
      const catMatch = findCatalogMatch(chatData.catalog, entry.title);
      if (catMatch && ALLOWED_UNITS.includes(catMatch.unit)) {
        uKey = catMatch.unit;
      }
    }
    const uLbl = (UNIT_LABELS[lang] || UNIT_LABELS.fa)[uKey] || uKey;
    unitHtml = ` <code>[${cnt} ${escapeHtml(uLbl)}]</code>`;
  }
  const noteHtml = entry.qty && entry.qty.trim() ? ` <code>(${escapeHtml(entry.qty.trim())})</code>` : "";
  const dueDate = !isShop ? sanitizeOptionalIsoDate(entry.due_date) : null;
  const dueHtml = dueDate ? ` \u{1F4C5} <code>${escapeHtml(dueDate)}</code>` : "";
  return `${mark}${icon} ${nameHtml}${unitHtml}${noteHtml}${dueHtml}`;
}
__name(formatItemLine, "formatItemLine");
// Telegram hard limits: message text 4096 chars, 100 inline buttons,
// callback_data 64 bytes. A big board must degrade to a truncated view
// (full board stays in the Mini App), never a silently failing edit.
var TG_TEXT_LIMIT = 4000;
var TG_MAX_BUTTONS = 100;
function truncateTelegramText(text, limit = TG_TEXT_LIMIT) {
  const str = String(text || "");
  if (str.length <= limit) return str;
  let cut = str.lastIndexOf("\n", limit - 40);
  if (cut < 200) cut = limit - 40;
  let out = str.slice(0, cut).replace(/<[^>]*$/, "").replace(/&[#A-Za-z0-9]*$/, "");
  for (const tag of ["blockquote", "b", "i", "s", "code"]) {
    const opens = (out.match(new RegExp("<" + tag + ">", "g")) || []).length;
    const closes = (out.match(new RegExp("</" + tag + ">", "g")) || []).length;
    for (let i = closes; i < opens; i++) out += "</" + tag + ">";
  }
  return out + "\n\u2026";
}
__name(truncateTelegramText, "truncateTelegramText");
function enforceTelegramKeyboard(keyboard) {
  const enc = new TextEncoder();
  let total = 0;
  const rows = [];
  for (const row of keyboard) {
    const kept = [];
    for (const btn of row) {
      if (btn.callback_data && enc.encode(String(btn.callback_data)).length > 64) continue;
      if (total >= TG_MAX_BUTTONS) continue;
      kept.push(btn);
      total++;
    }
    if (kept.length) rows.push(kept);
  }
  return rows;
}
__name(enforceTelegramKeyboard, "enforceTelegramKeyboard");
async function renderTelegramMessage(chatData, env) {
  const lang = chatData.lang || "fa";
  const t = I18N[lang] || I18N.fa;
  const isFa = lang === "fa";
  const dir = isFa ? RLM : LRM;
  const items = chatData.items || [];
  const tasks = chatData.tasks || [];
  const shopDone = items.filter((i) => i.done).length;
  const taskDone = tasks.filter((i) => i.done).length;
  let html = `${chatData.board_title ? `${dir}\u{1F4CB} <b>${escapeHtml(chatData.board_title)}</b> \u2014 Merkoo` : t.boardHeader}
${dir}\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
  if (items.length > 0) {
    const grouped = /* @__PURE__ */ Object.create(null);
    const counts = /* @__PURE__ */ Object.create(null);
    items.forEach((item) => {
      const cat = item.category || chatData.categories[0] || "\u2014";
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(item);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const orderedCats = getSortedCategoryList(chatData, counts);
    Object.keys(grouped).forEach((c) => {
      if (!orderedCats.includes(c)) orderedCats.push(c);
    });
    html += `
${dir}<b>${escapeHtml(t.tabShop)} (${shopDone}/${items.length})</b>
`;
    orderedCats.forEach((cat) => {
      if (!grouped[cat] || grouped[cat].length === 0) return;
      const catRtl = isRTL(cat);
      const catMark = catRtl ? RLM : LRM;
      let boxLines = [];
      boxLines.push(`${catMark}\u{1F4C2} <b>${escapeHtml(cat)} :</b>`);
      sortShoppingItems(grouped[cat], chatData).forEach((item) => {
        boxLines.push(formatItemLine(item, lang, true, chatData.show_unit_badge, chatData));
      });
      if (!isFa && catRtl) {
        boxLines.push(FULL_WIDTH_LINE);
      }
      html += isFa ? `${boxLines.join("\n")}\n\n` : `<blockquote>${boxLines.join("\n")}</blockquote>\n`;
    });
  }
  if (tasks.length > 0) {
    if (items.length > 0) {
      html += `${dir}\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
    }
    html += `${dir}<b>${escapeHtml(t.tabTasks)} (${taskDone}/${tasks.length})</b>
`;
    let taskLines = [];
    sortShoppingItems(tasks, chatData).forEach((task) => {
      taskLines.push(formatItemLine(task, lang, false, false, chatData));
    });
    if (!isFa && tasks.some((x) => isRTL(x.title))) {
      taskLines.push(FULL_WIDTH_LINE);
    }
    html += isFa ? `${taskLines.join("\n")}\n` : `<blockquote>${taskLines.join("\n")}</blockquote>\n`;
  }
  if (items.length === 0 && tasks.length === 0) {
    let emptyLines = [t.emptyShop, t.emptyTasks];
    html += isFa ? `\n${emptyLines.join("\n")}\n` : `\n<blockquote>${emptyLines.join("\n")}</blockquote>\n`;
  }
  const keyboard = [];
  if (chatData.show_chat_buttons) {
    const activeTab = chatData.chat_tab || "shop";
    const effectiveTab = activeTab === "shop" && items.length === 0 && tasks.length > 0 ? "tasks" : activeTab === "tasks" && tasks.length === 0 && items.length > 0 ? "shop" : activeTab;
    const shopTabLabel = effectiveTab === "shop" ? `\u{1F7E2} ${t.tabShop} (${shopDone}/${items.length})` : `${t.tabShop} (${shopDone}/${items.length})`;
    const taskTabLabel = effectiveTab === "tasks" ? `\u{1F7E2} ${t.tabTasks} (${taskDone}/${tasks.length})` : `${t.tabTasks} (${taskDone}/${tasks.length})`;
    keyboard.push([
      { text: taskTabLabel, callback_data: `tab_tasks_${chatData.chat_id}` },
      { text: shopTabLabel, callback_data: `tab_shop_${chatData.chat_id}` }
    ]);
    if (effectiveTab === "shop" && items.length > 0) {
      const grouped = /* @__PURE__ */ Object.create(null);
      const counts = /* @__PURE__ */ Object.create(null);
      items.forEach((item) => {
        const cat = item.category || chatData.categories[0] || "\u2014";
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(item);
        counts[cat] = (counts[cat] || 0) + 1;
      });
      const orderedCats = getSortedCategoryList(chatData, counts);
      Object.keys(grouped).forEach((c) => {
        if (!orderedCats.includes(c)) orderedCats.push(c);
      });
      orderedCats.forEach((cat) => {
        if (!grouped[cat] || grouped[cat].length === 0) return;
        const catDoneCount = grouped[cat].filter((x) => x.done).length;
        const catTotalCount = grouped[cat].length;
        keyboard.push([{
          text: `\u{1F4C2} ${cat} (${catDoneCount}/${catTotalCount})`,
          callback_data: `noop_${chatData.chat_id}`
        }]);
        sortShoppingItems(grouped[cat], chatData).forEach((item) => {
          appendItemWithActions(keyboard, item, "s", chatData, t);
        });
      });
    } else if (effectiveTab === "tasks" && tasks.length > 0) {
      sortShoppingItems(tasks, chatData).forEach((task) => {
        appendItemWithActions(keyboard, task, "t", chatData, t);
      });
    }
  }
  const botUsername = env.BOT_USERNAME || "Merkoobot";
  const appShortName = env.APP_SHORT_NAME || "app";
  const inviteToken = chatData.invite_token;
  const miniAppUrl = `https://t.me/${botUsername}/${appShortName}?startapp=${chatData.chat_id}_${inviteToken}`;
  keyboard.push([{ text: t.openApp, url: miniAppUrl }]);
  // Keep the Open-app row even when item buttons filled the budget:
  // enforceTelegramKeyboard drops from the end, so reserve its slot by
  // trimming item rows first when over the cap.
  let btnTotal = keyboard.reduce((a, r) => a + r.length, 0);
  while (btnTotal > TG_MAX_BUTTONS && keyboard.length > 2) {
    btnTotal -= keyboard[keyboard.length - 2].length;
    keyboard.splice(keyboard.length - 2, 1);
  }
  return { text: truncateTelegramText(html), reply_markup: { inline_keyboard: enforceTelegramKeyboard(keyboard) } };
}
// Preserve the user's manual order within each status group while keeping pending purchases first.
function sortShoppingItems(items, chatData) {
  const list = [...items];
  return chatData && chatData.item_sort_mode === "manual" ? list : list.sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)));
}
__name(renderTelegramMessage, "renderTelegramMessage");
async function syncPinnedMessage(chatData, env) {
  const ids = new Set(Array.isArray(chatData.inline_message_ids) ? chatData.inline_message_ids : []);
  if (chatData.inline_message_id) ids.add(chatData.inline_message_id);
  const allIds = [...ids].filter(Boolean);
  if (allIds.length === 0) return;
  const view = await renderTelegramMessage(chatData, env);
  const deadIds = [];
  // Bounded concurrency: up to 40 pinned copies must not fire 40
  // simultaneous editMessageText calls on every board change.
  const queue = [...allIds];
  await Promise.all(Array.from({ length: Math.min(5, queue.length) }, async () => {
    while (queue.length) {
      const msgId = queue.shift();
    try {
      const res = await tgApi("editMessageText", {
        inline_message_id: msgId,
        text: view.text,
        parse_mode: "HTML",
        reply_markup: view.reply_markup
      }, env);
      if (res && res.ok === false && res.description) {
        const desc = String(res.description);
        if (desc.includes("MESSAGE_ID_INVALID") || desc.includes("message to edit not found")) {
          deadIds.push(msgId);
        }
      }
    } catch (e) {
    }
    }
  }));
  if (deadIds.length > 0) {
    chatData.inline_message_ids = allIds.filter((id) => !deadIds.includes(id));
    chatData.inline_message_id = chatData.inline_message_ids[chatData.inline_message_ids.length - 1] || null;
    const saved = await saveBoardStateDetailed(env, chatData, boardOwnerId(chatData), { requireEditAccess: false });
    if (!saved.ok && saved.error === "conflict") {
      // Someone edited meanwhile: reload and remove only the dead ids
      // from the fresh copy instead of overwriting their edit.
      const freshRaw = await loadBoardState(env, chatData.chat_id);
      if (freshRaw) {
        const fresh = normalizeChatData(freshRaw, chatData.chat_id);
        fresh.inline_message_ids = (fresh.inline_message_ids || []).filter((id) => !deadIds.includes(id));
        if (deadIds.includes(fresh.inline_message_id)) {
          fresh.inline_message_id = fresh.inline_message_ids[fresh.inline_message_ids.length - 1] || null;
        }
        await saveBoardState(env, fresh, boardOwnerId(fresh), { requireEditAccess: false });
      }
    }
  }
}
__name(syncPinnedMessage, "syncPinnedMessage");
var memorySyncedVersion = null;
async function autoMaintenanceIfNeeded(env) {
  try {
    if (!hasConfiguredBotToken(env) || !env.BOARD_DO) return;
    if (memorySyncedVersion === APP_VERSION) return;
    const sysStub = getBoardStub(env, "system_meta");
    const verRes = await sysStub.fetch("https://do.internal/do/sys-version-get", {
      method: "POST",
      body: JSON.stringify({})
    });
    if (verRes.ok) {
      const { version } = await verRes.json();
      if (version === APP_VERSION) {
        memorySyncedVersion = APP_VERSION;
        return;
      }
    }
    const secretToken = await getWebhookSecret(env.BOT_TOKEN);
    const hookRes = await tgApi("setWebhook", {
      url: `${webhookOrigin(env)}/webhook`,
      secret_token: secretToken
    }, env);
    if (!hookRes || !hookRes.ok) {
      return;
    }
    await tgApi("setMyCommands", {
      commands: [
        { command: "start", description: "\u{1F680} Start / \u0633\u0627\u062E\u062A \u0648 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0644\u06CC\u0633\u062A" },
        { command: "boards", description: "\u{1F4CB} All my lists / \u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627\u06CC \u0645\u0646" },
        { command: "newboard", description: "\u2795 New list / \u0644\u06CC\u0633\u062A \u062C\u062F\u06CC\u062F" },
        { command: "lang", description: "\u{1F310} \u062A\u063A\u06CC\u06CC\u0631 \u0632\u0628\u0627\u0646 (\u0641\u0627\u0631\u0633\u06CC / English)" }
      ]
    }, env);
    await sysStub.fetch("https://do.internal/do/sys-version-set", {
      method: "POST",
      body: JSON.stringify({ version: APP_VERSION })
    });
    memorySyncedVersion = APP_VERSION;
  } catch (err) {
  }
}
__name(autoMaintenanceIfNeeded, "autoMaintenanceIfNeeded");
// Daily Google Drive backup: exports every known board as one JSON file.
async function getBackupMeta(env) {
  const sysStub = getBoardStub(env, "system_meta");
  const res = await sysStub.fetch("https://do.internal/do/backup-meta-get", { method: "POST", body: JSON.stringify({}) });
  if (!res.ok) return {};
  const parsed = await res.json();
  return parsed.meta || {};
}
__name(getBackupMeta, "getBackupMeta");
async function setBackupMeta(env, patch) {
  const sysStub = getBoardStub(env, "system_meta");
  await sysStub.fetch("https://do.internal/do/backup-meta-set", { method: "POST", body: JSON.stringify({ meta: patch }) });
}
__name(setBackupMeta, "setBackupMeta");
async function getGoogleAccessToken(env) {
  const params = new URLSearchParams({
    client_id: String(env.GOOGLE_CLIENT_ID || ""),
    client_secret: String(env.GOOGLE_CLIENT_SECRET || ""),
    refresh_token: String(env.GOOGLE_REFRESH_TOKEN || ""),
    grant_type: "refresh_token"
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString()
  });
  if (!res.ok) throw new Error(`Google token request failed (${res.status})`);
  const data = await res.json();
  if (!data.access_token) throw new Error("Google token response missing access_token");
  return data.access_token;
}
__name(getGoogleAccessToken, "getGoogleAccessToken");
async function driveFindOrCreateBackupFolder(env, accessToken) {
  const meta = await getBackupMeta(env);
  const headers = { Authorization: `Bearer ${accessToken}` };
  if (meta.drive_folder_id) {
    const check = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(meta.drive_folder_id)}?fields=id,trashed`, { headers });
    if (check.ok) {
      const info = await check.json();
      if (info && info.id && !info.trashed) return info.id;
    }
  }
  const q = encodeURIComponent("name = 'Merkoo Backups' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
  const listRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`, { headers });
  if (listRes.ok) {
    const list = await listRes.json();
    if (list.files && list.files.length > 0) {
      await setBackupMeta(env, { drive_folder_id: list.files[0].id });
      return list.files[0].id;
    }
  }
  const createRes = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Merkoo Backups", mimeType: "application/vnd.google-apps.folder" })
  });
  if (!createRes.ok) throw new Error(`Drive folder create failed (${createRes.status})`);
  const folder = await createRes.json();
  await setBackupMeta(env, { drive_folder_id: folder.id });
  return folder.id;
}
__name(driveFindOrCreateBackupFolder, "driveFindOrCreateBackupFolder");
async function driveUploadBackupFile(env, accessToken, folderId, fileName, jsonText) {
  const boundary = `merkoo_backup_${Date.now()}`;
  const metadata = JSON.stringify({ name: fileName, parents: [folderId] });
  const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${jsonText}\r\n--${boundary}--`;
  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": `multipart/related; boundary=${boundary}` },
    body
  });
  if (!res.ok) throw new Error(`Drive upload failed (${res.status})`);
  return res.json();
}
__name(driveUploadBackupFile, "driveUploadBackupFile");
function tehranDateString(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
__name(tehranDateString, "tehranDateString");
async function runDailyBackup(env) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_REFRESH_TOKEN) {
    return { ok: false, reason: "google_secrets_missing" };
  }
  try {
    const sysStub = getBoardStub(env, "system_meta");
    const regRes = await sysStub.fetch("https://do.internal/do/backup-registry", { method: "POST", body: JSON.stringify({}) });
    const reg = regRes.ok ? await regRes.json() : { chats: [] };
    const chatIds = Array.isArray(reg.chats) ? reg.chats.slice(0, MAX_BACKUP_REGISTERED) : [];
    const now = new Date();
    // Batched parallel loads (a strictly sequential loop over thousands
    // of boards risks the cron time/subrequest budget) and an
    // incrementally built payload string instead of holding every board
    // object plus a second pretty-printed copy in RAM.
    const parts = [];
    let boardCount = 0;
    for (let i = 0; i < chatIds.length; i += 20) {
      const batch = chatIds.slice(i, i + 20);
      const loaded = await Promise.all(batch.map(async (cid) => {
        try { return [cid, await loadBoardState(env, cid)]; }
        catch (e) { return [cid, null]; } // one corrupt board must not abort the backup
      }));
      for (const [cid, data] of loaded) {
        if (!data) continue;
        parts.push(JSON.stringify(cid) + ":" + JSON.stringify(data));
        boardCount++;
      }
    }
    const payload = "{\"app\":\"Merkoo\",\"version\":" + JSON.stringify(APP_VERSION) +
      ",\"exported_at\":" + JSON.stringify(now.toISOString()) +
      ",\"board_count\": " + boardCount + ",\"boards\":{" + parts.join(",") + "}}";
    const accessToken = await getGoogleAccessToken(env);
    const folderId = await driveFindOrCreateBackupFolder(env, accessToken);
    const fileName = `merkoo-backup-${tehranDateString(now)}.json`;
    const uploaded = await driveUploadBackupFile(env, accessToken, folderId, fileName, payload);
    await setBackupMeta(env, {
      last_backup_at: now.toISOString(),
      last_backup_file_id: uploaded.id || null,
      last_backup_file_name: fileName,
      last_backup_boards: boardCount,
      last_backup_ok: true
    });
    return { ok: true, fileId: uploaded.id || null, boards: boardCount };
  } catch (err) {
    try {
      await setBackupMeta(env, { last_backup_at: new Date().toISOString(), last_backup_ok: false, last_backup_error: String(err && err.message || err).slice(0, 300) });
    } catch (e) {
    }
    return { ok: false, reason: String(err && err.message || err) };
  }
}
__name(runDailyBackup, "runDailyBackup");
// Safe data shaping for the Mini App client.
function buildClientPayload(chatData, viewerId, sessionToken = null, extra = null) {
  const isOwner = isBoardOwner(chatData, viewerId);
  const canEdit = hasEditAccess(chatData, viewerId);
  const safePartnersForOwner = {};
  if (isOwner) {
    for (const [k, v] of Object.entries(chatData.active_partners)) {
      safePartnersForOwner[k] = { name: v.name, can_edit: v.can_edit };
    }
  }
  const res = {
    chat_id: chatData.chat_id,
    board_id: chatData.chat_id,
    board_title: chatData.board_title || "",
    owner_id: boardOwnerId(chatData),
    lang: chatData.lang,
    currency: chatData.currency,
    use_catalog: chatData.use_catalog,
    show_unit_badge: chatData.show_unit_badge,
    auto_archive_old: chatData.auto_archive_days > 0,
    auto_archive_days: chatData.auto_archive_days || 0,
    partner_can_edit: chatData.partner_can_edit,
    cat_sort: chatData.cat_sort,
    item_sort_mode: chatData.item_sort_mode,
    cat_updated_at: chatData.cat_updated_at,
    show_chat_buttons: chatData.show_chat_buttons,
    viewer_can_edit: canEdit,
    active_partners: safePartnersForOwner,
    blocked_partners: isOwner ? chatData.blocked_partners : [],
    categories: chatData.categories,
    catalog: canEdit ? chatData.catalog : [],
    items: chatData.items,
    tasks: chatData.tasks,
    history: canEdit ? chatData.history.map(({ userId, ...event }) => event) : [],
    archive: getUserArchive(chatData, viewerId),
  };
  if (sessionToken) {
    res.session_token = sessionToken;
  }
  if (extra && typeof extra === "object") Object.assign(res, extra);
  return res;
}
__name(buildClientPayload, "buildClientPayload");
function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY"
    }
  });
}
__name(jsonResponse, "jsonResponse");

// Main HTTP routes for the Mini App, API, and Telegram webhook.
var worker_default = {
  async fetch(request, env, ctx) {
    if (!hasConfiguredBotToken(env)) {
      return jsonResponse({ error: "Service unavailable: BOT_TOKEN secret is not configured." }, 503);
    }
    if (!env.BOARD_DO) {
      return jsonResponse({ error: "Service unavailable: BOARD_DO Durable Object is not bound." }, 503);
    }
    const url = new URL(request.url);
    const botUsername = env.BOT_USERNAME || "Merkoobot";
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(autoMaintenanceIfNeeded(env));
    }
    if (url.pathname === "/app") {
      const cspNonce = genRandom128BitHex();
      const walletQrData = "https://api.qrserver.com/v1/create-qr-code/?size=243x243&format=png&ecc=H&qzone=4&data=" + encodeURIComponent(WALLET_ADDRESS);
      return new Response(getMiniAppHtml({ safeBotUser: escapeHtml(botUsername), safeNonce: escapeHtml(cspNonce), walletQrData, walletAddress: WALLET_ADDRESS, safeWalletAddress: escapeHtml(WALLET_ADDRESS), appVersion: APP_VERSION }), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": `default-src 'self' https://telegram.org https://cdn.jsdelivr.net https://fonts.googleapis.com https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; script-src 'self' 'nonce-${cspNonce}' https://telegram.org https://cdn.jsdelivr.net; img-src 'self' data: https://api.qrserver.com; connect-src 'self'; frame-ancestors https://web.telegram.org https://*.telegram.org;`
        }
      });
    }
    if (url.pathname.startsWith("/api/agent/v1/")) {
      return handleAgentApiRequest(request, url, env);
    }
    if (url.pathname === "/api/list" && request.method === "POST") {
      const reqOrigin = request.headers.get("Origin");
      if (reqOrigin && reqOrigin !== url.origin && reqOrigin !== webhookOrigin(env)) {
        return jsonResponse({ error: "Forbidden origin" }, 403);
      }
      const initHeader = request.headers.get("X-Telegram-Init-Data") || "";
      const sessHeader = request.headers.get("X-Merkoo-Session") || "";
      const initVerification = await verifyTelegramInitData(initHeader, env.BOT_TOKEN, 1800);
      const body = await readBoundedJsonStream(request, MAX_BODY_BYTES);
      if (!body) {
        return jsonResponse({ error: "Invalid or oversized JSON payload" }, 400);
      }
      const chatId = String(body.chatId || "");
      if (!isValidBoardId(chatId)) {
        return jsonResponse({ error: "Invalid chatId" }, 400);
      }
      // Stateless authentication BEFORE board rate-limit accounting and
      // BEFORE any Durable Object access: an unauthenticated request must
      // not consume the victim board's quota, instantiate its DO, or
      // register it for backup.
      let statelessSession = null;
      if (!initVerification && sessHeader) {
        statelessSession = await verifySessionTokenStateless(sessHeader, chatId, env.BOT_TOKEN);
      }
      if (!initVerification && !statelessSession) {
        const clientIp = request.headers.get("CF-Connecting-IP") || "anon";
        if (!checkBoundedRateLimit(ipRateLimitMap, 8e3, `ip_${clientIp}`, 90, 6e4)) {
          return jsonResponse({ error: "Too many unauthenticated requests from this IP." }, 429);
        }
        return jsonResponse({ error: "Unauthorized: Session expired or revoked. Please reopen Merkoo from Telegram." }, 401);
      }
      if (!checkBoundedRateLimit(boardRateLimitMap, 1e4, `brd_${chatId}`, 120, 6e4)) {
        return jsonResponse({ error: "This board is receiving too many requests. Please wait a moment." }, 429);
      }
      const rawStored = await loadBoardState(env, chatId);
      const chatData = normalizeChatData(rawStored, chatId);
      let verifiedUser = initVerification ? initVerification.user : null;
      let authDateSec = initVerification ? initVerification.authDate : 0;
      let authenticatedViaFreshInitData = Boolean(initVerification);
      if (!verifiedUser && statelessSession && rawStored) {
        const expectedEpoch = getExpectedUserEpoch(chatData, statelessSession.user.id);
        if (expectedEpoch && timingSafeEqualStr(statelessSession.epoch, expectedEpoch)) {
          verifiedUser = statelessSession.user;
          authDateSec = statelessSession.authDate;
        }
      }
      if (!verifiedUser) {
        return jsonResponse({ error: "Unauthorized: Session expired or revoked. Please reopen Merkoo from Telegram." }, 401);
      }
      const userId = String(verifiedUser.id);
      const userName = sanitizeText([verifiedUser.first_name, verifiedUser.last_name].filter(Boolean).join(" ") || verifiedUser.username || "User", 120);
      if (!checkBoundedRateLimit(userRateLimitMap, 1e4, `usr_${userId}`, 60, 6e4)) {
        return jsonResponse({ error: "Too many requests. Please wait a moment." }, 429);
      }
      const t = I18N[chatData.lang] || I18N.fa;
      const ownerId = boardOwnerId(chatData);
      const viewerIsOwner = userId === ownerId;
      if (!rawStored && userId !== chatId) {
        return jsonResponse({ error: t.permDenied }, 403);
      }
      if (chatData.deleted) {
        return jsonResponse({ error: t.permDenied }, 403);
      }
      let needsDoWrite = Boolean(rawStored && sanitizeNumber(rawStored.defaults_version, 0, 2, 0) < 2);
      let isJoiningWithInvite = false;
      let joiningInviteKey = "";
      if (viewerIsOwner) {
        const hadFullToken = Boolean(
          rawStored && rawStored.invite_token && String(rawStored.invite_token).length >= 32 && rawStored.auth_epoch && String(rawStored.auth_epoch).length >= 32
        );
        if (!hadFullToken) needsDoWrite = true;
      }
      if (!viewerIsOwner) {
        if (isUserBlocked(chatData, userId)) {
          return jsonResponse({ error: t.permDenied }, 403);
        }
        if (!Object.hasOwn(chatData.active_partners, userId)) {
          const providedInviteKey = String(body.inviteKey || "");
          if (!providedInviteKey || !timingSafeEqualStr(providedInviteKey, chatData.invite_token)) {
            return jsonResponse({ error: t.permDenied }, 403);
          }
          if (Object.keys(chatData.active_partners).length >= 100) {
            return jsonResponse({ error: t.permDenied }, 403);
          }
          chatData.active_partners[userId] = {
            name: userName,
            can_edit: false,
            auth_epoch: genRandom128BitHex()
          };
          isJoiningWithInvite = true;
          joiningInviteKey = providedInviteKey;
          needsDoWrite = true;
        } else if (userName && userName !== "User" && chatData.active_partners[userId].name !== userName) {
          chatData.active_partners[userId].name = userName;
          needsDoWrite = true;
        }
      }
      const currentUserEpoch = getExpectedUserEpoch(chatData, userId);
      const issuedSessionToken = authenticatedViaFreshInitData && !sessHeader && currentUserEpoch ? await createSessionToken(verifiedUser, authDateSec, chatId, currentUserEpoch, env.BOT_TOKEN) : null;
      if (body.action === "get") {
        if (viewerIsOwner && chatId !== ownerId && !chatData.categories_isolated) {
          // Boards created before categories were isolated inherited the
          // personal board's folders; drop inherited empty ones once.
          const personalForCats = await loadPersonalBoard(env, ownerId);
          const personalCats = new Set(personalForCats.categories || []);
          const usedCats = new Set([
            ...(chatData.items || []).map((i) => i.category),
            ...(chatData.catalog || []).map((c) => c.category)
          ]);
          chatData.categories = (chatData.categories || []).filter((c) => !personalCats.has(c) || usedCats.has(c));
          chatData.categories_isolated = true;
          needsDoWrite = true;
        }
        if (sweepOldDoneItems(chatData, new Date().toISOString().slice(0, 10))) {
          needsDoWrite = true;
        }
        if (needsDoWrite) {
          const saved = await saveBoardStateDetailed(env, chatData, userId, {
            requireEditAccess: false,
            isJoiningWithInvite,
            inviteKey: joiningInviteKey,
            recordVisit: true
          });
          if (!saved.ok && isJoiningWithInvite) {
            return saveFailureResponse(saved, t);
          }
          // Non-joining read: the board loaded fine; a conflict/storage
          // failure on the opportunistic migration/sweep write is
          // retried on the next open instead of failing the read.
        }
        const analytics = chatData.analytics;
        analytics.opens_total = Math.min(1e12, analytics.opens_total + 1);
        if (!analytics.unique_visitors.includes(userId) && analytics.unique_visitors.length < 2000) {
          analytics.unique_visitors.push(userId);
        }
        analytics.last_visit_at = Date.now();
        const agentExtra = hasEditAccess(chatData, userId)
          ? { agent_api: publicAgentApiStatus(await getAgentApiRecord(env, chatId, userId)) }
          : {};
        if (viewerIsOwner) {
          agentExtra.boards = await boardsForOwner(env, ownerId, chatData);
        }
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken, agentExtra));
      }

      if (["create_board", "rename_board", "delete_board", "all_boards"].includes(body.action)) {
        if (!viewerIsOwner) {
          return jsonResponse({ error: t.permDenied }, 403);
        }
        if (body.action === "all_boards") {
          return jsonResponse({ ok: true, boards_summary: await allBoardsSummary(env, ownerId) });
        }
        const personal = String(chatData.chat_id) === ownerId ? chatData : await loadPersonalBoard(env, ownerId);
        if (body.action === "create_board") {
          const title = sanitizeText(body.title || "", 60);
          if (!title) return jsonResponse({ error: "board_title_required" }, 400);
          if (sanitizeBoardRegistry(personal.boards, ownerId).length >= 20) {
            return jsonResponse({ error: "board_limit" }, 400);
          }
          const newBoardId = `${ownerId}-${genRandom128BitHex().slice(0, 8)}`;
          const newBoard = normalizeChatData(null, newBoardId);
          newBoard.owner_id = ownerId;
          newBoard.board_title = title;
          newBoard.categories_isolated = true;
          newBoard.lang = chatData.lang;
          newBoard.currency = chatData.currency;
          const createdSave = await saveBoardStateDetailed(env, newBoard, ownerId, { requireEditAccess: false });
          if (!createdSave.ok) return saveFailureResponse(createdSave, t);
          let registrySave = null;
          for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
              const freshPersonal = await loadPersonalBoard(env, ownerId);
              personal.boards = freshPersonal.boards;
              personal.doc_rev = freshPersonal.doc_rev;
            }
            if (!sanitizeBoardRegistry(personal.boards, ownerId).some((b) => b.id === newBoardId)) {
              personal.boards = [...sanitizeBoardRegistry(personal.boards, ownerId), { id: newBoardId, title }];
            }
            registrySave = await saveBoardStateDetailed(env, personal, ownerId, { requireEditAccess: false });
            if (registrySave.ok || registrySave.error !== "conflict") break;
          }
          if (!registrySave.ok) return saveFailureResponse(registrySave, t);
          return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken, {
            boards: boardRegistryList(personal, ownerId),
            created_board_id: newBoardId
          }));
        }
        const targetBoardId = String(body.boardId || "");
        if (!isValidBoardId(targetBoardId)) {
          return jsonResponse({ error: "invalid_board" }, 400);
        }
        const targetRaw = targetBoardId === String(chatData.chat_id) ? chatData : await loadBoardState(env, targetBoardId);
        if (!targetRaw) return jsonResponse({ error: "board_not_found" }, 404);
        const target = normalizeChatData(targetRaw, targetBoardId);
        if (boardOwnerId(target) !== ownerId) {
          return jsonResponse({ error: t.permDenied }, 403);
        }
        if (body.action === "rename_board") {
          const title = sanitizeText(body.title || "", 60);
          if (!title && targetBoardId !== ownerId) return jsonResponse({ error: "board_title_required" }, 400);
          target.board_title = title;
          const renameSave = await saveBoardStateDetailed(env, target, ownerId, { requireEditAccess: false });
          if (!renameSave.ok) return saveFailureResponse(renameSave, t);
          if (targetBoardId === ownerId) {
            personal.board_title = title;
          } else {
            personal.boards = sanitizeBoardRegistry(personal.boards, ownerId).map((b) => b.id === targetBoardId ? { ...b, title } : b);
          }
          if (String(personal.chat_id) !== String(target.chat_id)) {
            const personalSave = await saveBoardStateDetailed(env, personal, ownerId, { requireEditAccess: false });
            if (!personalSave.ok) return saveFailureResponse(personalSave, t);
          }
          const current = targetBoardId === String(chatData.chat_id) ? target : chatData;
          return jsonResponse(buildClientPayload(current, userId, issuedSessionToken, {
            boards: boardRegistryList(personal, ownerId)
          }));
        }
        // delete_board: personal board cannot be deleted
        if (targetBoardId === ownerId) {
          return jsonResponse({ error: "cannot_delete_personal_board" }, 400);
        }
        target.deleted = true;
        target.items = [];
        target.tasks = [];
        target.active_partners = {};
        target.blocked_partners = [];
        target.invite_token = genRandom128BitHex();
        target.selected_item = null;
        const deleteSave = await saveBoardStateDetailed(env, target, ownerId, { requireEditAccess: false });
        if (!deleteSave.ok) return saveFailureResponse(deleteSave, t);
        await syncPinnedMessage(target, env);
        personal.boards = sanitizeBoardRegistry(personal.boards, ownerId).filter((b) => b.id !== targetBoardId);
        const personalDeleteSave = await saveBoardStateDetailed(env, personal, ownerId, { requireEditAccess: false });
        if (!personalDeleteSave.ok) return saveFailureResponse(personalDeleteSave, t);
        const currentAfterDelete = targetBoardId === String(chatData.chat_id) ? personal : chatData;
        return jsonResponse(buildClientPayload(currentAfterDelete, userId, issuedSessionToken, {
          boards: boardRegistryList(personal, ownerId),
          deleted_board_id: targetBoardId
        }));
      }
      if (body.action === "create_agent_token" || body.action === "revoke_agent_token") {
        if (!hasEditAccess(chatData, userId)) {
          return jsonResponse({ error: t.permDenied }, 403);
        }
        if (body.action === "create_agent_token") {
          const created = await createAgentApiToken(env, chatId, userId);
          if (!created) return jsonResponse({ error: "Agent token could not be created." }, 500);
          return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken, {
            agent_api: publicAgentApiStatus(created.record),
            agent_api_token: created.token
          }));
        }
        const revokedOk = await revokeAgentApiToken(env, chatId, userId);
        if (!revokedOk) return jsonResponse({ error: "Agent token could not be revoked." }, 500);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken, {
          agent_api: publicAgentApiStatus(null)
        }));
      }
      if (["set_partner_access", "remove_partner", "unblock_partner", "rotate_invite", "set_chat_buttons", "set_lang", "wipe_all", "clear_history"].includes(body.action)) {
        if (!viewerIsOwner) {
          return jsonResponse({ error: t.permDenied }, 403);
        }
        let blockUid = null;
        let unblockUid = null;
        let revokeAgentUid = null;
        if (body.action === "set_partner_access") {
          const targetUid = String(body.targetUid || "");
          if (isValidTelegramId(targetUid) && Object.hasOwn(chatData.active_partners, targetUid)) {
            chatData.active_partners[targetUid].can_edit = Boolean(body.allowed);
            chatData.active_partners[targetUid].auth_epoch = genRandom128BitHex();
            if (!body.allowed) revokeAgentUid = targetUid;
          }
        } else if (body.action === "remove_partner") {
          const targetUid = String(body.targetUid || "");
          if (isValidTelegramId(targetUid)) {
            blockUid = targetUid;
            revokeAgentUid = targetUid;
            delete chatData.active_partners[targetUid];
            if (!chatData.blocked_partners.includes(targetUid)) {
              chatData.blocked_partners.push(targetUid);
              if (chatData.blocked_partners.length > 100) {
                chatData.blocked_partners = chatData.blocked_partners.slice(-100);
              }
            }
            chatData.invite_token = genRandom128BitHex();
          }
        } else if (body.action === "unblock_partner") {
          const targetUid = String(body.targetUid || "");
          if (isValidTelegramId(targetUid)) {
            unblockUid = targetUid;
            chatData.blocked_partners = chatData.blocked_partners.filter((id) => id !== targetUid);
          }
        } else if (body.action === "rotate_invite") {
          chatData.invite_token = genRandom128BitHex();
        } else if (body.action === "set_chat_buttons") {
          chatData.show_chat_buttons = Boolean(body.show);
          chatData.selected_item = null;
        } else if (body.action === "set_lang" && ["en", "fa"].includes(body.lang)) {
          chatData.lang = body.lang;
        } else if (body.action === "clear_history") {
          chatData.history = [];
        } else if (body.action === "wipe_all") {
          chatData.items = [];
          chatData.tasks = [];
          chatData.catalog = [];
          chatData.categories = [];
          chatData.history = [];
          chatData.cat_updated_at = {};
          chatData.selected_item = null;
        }
        const ownerSave = await saveBoardStateDetailed(env, chatData, userId, {
          isOwnerSecurityAction: true,
          blockUid,
          unblockUid
        });
        if (!ownerSave.ok) return saveFailureResponse(ownerSave, t);
        if (revokeAgentUid && !await revokeAgentApiToken(env, chatId, revokeAgentUid)) {
          return jsonResponse({ error: "Agent token could not be revoked." }, 500);
        }
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (!hasEditAccess(chatData, userId)) {
        return jsonResponse({ error: t.permDenied }, 403);
      }
      if (body.action === "set_currency" && ALLOWED_CURRENCIES.includes(body.currency)) {
        chatData.currency = body.currency;
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "set_use_catalog") {
        chatData.use_catalog = Boolean(body.use_catalog);
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "set_show_unit_badge") {
        chatData.show_unit_badge = Boolean(body.show_unit_badge);
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "set_auto_archive_days" || body.action === "set_auto_archive_old") {
        const days = body.action === "set_auto_archive_days" ? Number(body.auto_archive_days) : (body.auto_archive_old ? 30 : 0);
        if (!Number.isInteger(days) || days < 0 || days > 365) {
          return jsonResponse({ error: "invalid_auto_archive_days" }, 400);
        }
        chatData.auto_archive_days = days;
        chatData.auto_archive_old = days > 0;
        sweepOldDoneItems(chatData, new Date().toISOString().slice(0, 10));
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "set_cat_sort" && ALLOWED_SORTS.includes(body.cat_sort)) {
        chatData.cat_sort = body.cat_sort;
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "set_item_sort_mode" && ALLOWED_ITEM_SORT_MODES.includes(body.item_sort_mode)) {
        chatData.item_sort_mode = body.item_sort_mode;
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "reorder_items" && Array.isArray(body.item_ids)) {
        const targetKey = body.listType === "tasks" ? "tasks" : "items";
        const targetList = chatData[targetKey];
        const category = targetKey === "items" ? sanitizeText(body.category, 50) : "";
        const group = targetKey === "items" ? targetList.filter((item) => item.category === category) : [...targetList];
        const requested = [...new Set(body.item_ids.map((id) => String(id)).filter((id) => group.some((item) => item.id === id)))];
        group.forEach((item) => { if (!requested.includes(item.id)) requested.push(item.id); });
        const byId = new Map(group.map((item) => [item.id, item]));
        const orderedGroup = requested.map((id) => byId.get(id)).filter(Boolean);
        if (targetKey === "tasks") {
          chatData.tasks = orderedGroup;
        } else {
          let next = 0;
          chatData.items = targetList.map((item) => item.category === category ? orderedGroup[next++] : item);
        }
        chatData.item_sort_mode = "manual";
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "reorder_cats" && Array.isArray(body.categories)) {
        const existingSet = new Set(chatData.categories);
        const cleaned = body.categories.map((c) => sanitizeText(c, 50)).filter((c) => isSafeStringKey(c) && existingSet.has(c));
        const unique = [...new Set(cleaned)];
        chatData.categories.forEach((oldCat) => {
          if (!unique.includes(oldCat)) unique.push(oldCat);
        });
        if (unique.length > 0) {
          chatData.categories = unique.slice(0, 50);
          chatData.cat_sort = "default";
          const ok = await saveBoardStateDetailed(env, chatData, userId);
          if (!ok.ok) return saveFailureResponse(ok, t);
          await syncPinnedMessage(chatData, env);
        }
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "rename_cat" && body.oldCategory && body.newCategory) {
        const oldCat = sanitizeText(body.oldCategory, 50);
        const newCat = sanitizeText(body.newCategory, 50);
        if (isSafeStringKey(oldCat) && isSafeStringKey(newCat) && oldCat !== newCat && chatData.categories.includes(oldCat)) {
          chatData.categories = chatData.categories.map((c) => c === oldCat ? newCat : c);
          chatData.categories = [...new Set(chatData.categories)];
          chatData.items.forEach((item) => {
            if (item.category === oldCat) item.category = newCat;
          });
          chatData.catalog.forEach((c) => {
            if (c.category === oldCat) c.category = newCat;
          });
          if (Object.hasOwn(chatData.cat_updated_at, oldCat)) {
            chatData.cat_updated_at[newCat] = Date.now();
            delete chatData.cat_updated_at[oldCat];
          }
          const ok = await saveBoardStateDetailed(env, chatData, userId);
          if (!ok.ok) return saveFailureResponse(ok, t);
          await syncPinnedMessage(chatData, env);
        }
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "save_catalog" && body.title) {
        const cleanTitle = sanitizeText(body.title, 160);
        if (!cleanTitle) return jsonResponse({ error: "title_required" }, 400);
        const price = sanitizeNumber(body.price, 0, MAX_PRICE_VAL, 0);
        const unit = ALLOWED_UNITS.includes(body.unit) ? body.unit : "pcs";
        const category = sanitizeText(body.category, 50);
        if (!isSafeStringKey(category) || !chatData.categories.includes(category)) {
          return jsonResponse({ error: t.catRequiredErr }, 400);
        }
        const key = normalizeTitleKey(cleanTitle);
        const existingIdx = chatData.catalog.findIndex((c) => normalizeTitleKey(c.title) === key);
        if (existingIdx >= 0) {
          chatData.catalog[existingIdx].title = cleanTitle;
          chatData.catalog[existingIdx].price = price;
          chatData.catalog[existingIdx].unit = unit;
          chatData.catalog[existingIdx].category = category;
        } else if (chatData.catalog.length < 500) {
          chatData.catalog.push({ id: genShortId(), title: cleanTitle, price, unit, category });
        }
        chatData.cat_updated_at[category] = Date.now();
        const ok = await saveBoardStateDetailed(env, chatData, userId);
        if (!ok.ok) return saveFailureResponse(ok, t);
        await syncPinnedMessage(chatData, env);
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      if (body.action === "del_catalog") {
        const cIdx = findEntryIndex(chatData.catalog, body.catalogId ?? body.index);
        if (cIdx >= 0) {
          const removedCatItem = chatData.catalog.splice(cIdx, 1)[0];
          const removedKey = normalizeTitleKey(removedCatItem.title);
          chatData.items.forEach((item) => {
            if (normalizeTitleKey(item.title) === removedKey) {
              item.price = 0;
            }
          });
          const ok = await saveBoardStateDetailed(env, chatData, userId);
          if (!ok.ok) return saveFailureResponse(ok, t);
          await syncPinnedMessage(chatData, env);
        }
        return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
      }
      const targetKey = body.listType === "tasks" ? "tasks" : "items";
      chatData.chat_tab = body.listType === "tasks" ? "tasks" : "shop";
      const idx = findEntryIndex(chatData[targetKey], body.itemId ?? body.index);
      const todayIso = sanitizeIsoDate(body.clientDate);
      if (body.action === "add" && body.title) {
        if (chatData[targetKey].length >= 500) {
          return jsonResponse({ error: "List limit reached (500 items)." }, 400);
        }
        const cleanTitle = sanitizeText(body.title, 160);
        if (!cleanTitle) return jsonResponse({ error: "title_required" }, 400);
        let finalPrice = sanitizeNumber(body.price, 0, MAX_PRICE_VAL, 0);
        let finalUnit = ALLOWED_UNITS.includes(body.unit) ? body.unit : "pcs";
        let finalCat = sanitizeText(body.category, 50);
        if (targetKey === "items") {
          if (!chatData.categories.length || !isSafeStringKey(finalCat) || !chatData.categories.includes(finalCat)) {
            return jsonResponse({ error: t.catRequiredErr }, 400);
          }
          if (chatData.use_catalog) {
            const match = findCatalogMatch(chatData.catalog, cleanTitle);
            if (match) {
              if (!finalPrice) finalPrice = sanitizeNumber(match.price, 0, MAX_PRICE_VAL, 0);
              if ((!body.unit || body.unit === "pcs") && ALLOWED_UNITS.includes(match.unit)) finalUnit = match.unit;
            }
          }
          chatData.cat_updated_at[finalCat] = Date.now();
        }
        const hasDueDate = body.due_date !== undefined && body.due_date !== null && String(body.due_date).trim() !== "";
        if (hasDueDate && targetKey !== "tasks") {
          return jsonResponse({ error: "due_date_tasks_only" }, 400);
        }
        const dueDate = hasDueDate ? sanitizeOptionalIsoDate(body.due_date) : null;
        if (hasDueDate && !dueDate) {
          return jsonResponse({ error: "invalid_due_date" }, 400);
        }
        const newCount = sanitizeCount(body.count);
        chatData[targetKey].push({
          id: genShortId(),
          title: cleanTitle,
          qty: sanitizeText(body.qty || "", 160),
          count: newCount,
          unit: finalUnit,
          price: finalPrice,
          category: finalCat,
          done: false,
          due_date: dueDate,
          bought_date: null,
          bought_by: null
        });
        recordHistory(chatData, {
          type: "added",
          listType: body.listType,
          title: cleanTitle,
          category: finalCat,
          count: newCount,
          qty: body.qty || "",
          unit: finalUnit,
          price: finalPrice,
          user: userName,
          userId: userId
        });
      } else if (body.action === "edit" && idx >= 0) {
        const cleanTitle = sanitizeText(body.title, 160);
        if (!cleanTitle) return jsonResponse({ error: "title_required" }, 400);
        const editedPrice = sanitizeNumber(body.price, 0, MAX_PRICE_VAL, 0);
        const editedUnit = ALLOWED_UNITS.includes(body.unit) ? body.unit : chatData[targetKey][idx].unit || "pcs";
        const editedCount = sanitizeCount(body.count);
        if (targetKey === "items") {
          const reqCat = sanitizeText(body.category, 50);
          if (!chatData.categories.length || !isSafeStringKey(reqCat) || !chatData.categories.includes(reqCat)) {
            return jsonResponse({ error: t.catRequiredErr }, 400);
          }
          chatData[targetKey][idx].category = reqCat;
          chatData.cat_updated_at[reqCat] = Date.now();
        }
        if (Object.prototype.hasOwnProperty.call(body, "due_date")) {
          const hasDueDate = body.due_date !== undefined && body.due_date !== null && String(body.due_date).trim() !== "";
          if (targetKey === "items" && hasDueDate) {
            return jsonResponse({ error: "due_date_tasks_only" }, 400);
          }
          const dueDate = hasDueDate ? sanitizeOptionalIsoDate(body.due_date) : null;
          if (hasDueDate && !dueDate) {
            return jsonResponse({ error: "invalid_due_date" }, 400);
          }
          chatData[targetKey][idx].due_date = targetKey === "tasks" ? dueDate : null;
        }
        chatData[targetKey][idx].title = cleanTitle;
        chatData[targetKey][idx].qty = sanitizeText(body.qty || "", 160);
        chatData[targetKey][idx].count = editedCount;
        chatData[targetKey][idx].unit = editedUnit;
        chatData[targetKey][idx].price = editedPrice;
        if (targetKey === "items") {
          const key = normalizeTitleKey(cleanTitle);
          const cIdx = chatData.catalog.findIndex((c) => normalizeTitleKey(c.title) === key);
          // Deleting a price-bank entry requires an explicit clear
          // while the catalog is in use. Editing an item with price 0
          // (or with use_catalog off, where price is not even shown)
          // must never silently drop its catalog entry.
          if (chatData.use_catalog && body.clearCatalog === true) {
            if (cIdx >= 0) {
              chatData.catalog.splice(cIdx, 1);
            }
          } else if (chatData.use_catalog && editedPrice > 0) {
            if (cIdx >= 0) {
              chatData.catalog[cIdx].price = editedPrice;
              chatData.catalog[cIdx].unit = editedUnit;
            } else if (chatData.catalog.length < 500) {
              chatData.catalog.push({
                id: genShortId(),
                title: cleanTitle,
                price: editedPrice,
                unit: editedUnit,
                category: chatData[targetKey][idx].category
              });
            }
          }
        }
        recordHistory(chatData, {
          type: "edited",
          listType: body.listType,
          title: cleanTitle,
          category: chatData[targetKey][idx].category || "",
          count: editedCount,
          qty: body.qty || "",
          unit: editedUnit,
          price: editedPrice,
          user: userName,
          userId: userId
        });
      } else if (body.action === "toggle" && idx >= 0) {
        const item = chatData[targetKey][idx];
        if (!item.done) {
          if (chatData.auto_archive_days > 0) {
            item.done = true;
            item.bought_date = todayIso;
            item.bought_by = userId;
            if (targetKey === "items" && item.category && chatData.categories.includes(item.category)) {
              chatData.cat_updated_at[item.category] = Date.now();
            }
            recordHistory(chatData, {
              type: targetKey === "tasks" ? "completed" : "bought",
              listType: body.listType,
              title: item.title,
              category: item.category || "",
              count: item.count,
              qty: item.qty || "",
              unit: item.unit || "pcs",
              price: item.price || 0,
              user: userName,
              userId: userId
            });
            chatData.selected_item = null;
          } else {
            const doneItem = chatData[targetKey].splice(idx, 1)[0];
            doneItem.done = true;
            doneItem.bought_date = todayIso;
            if (targetKey === "items" && doneItem.category && chatData.categories.includes(doneItem.category)) {
              chatData.cat_updated_at[doneItem.category] = Date.now();
            }
            archiveItemEntry(chatData, userId, userName, targetKey === "items" ? "purchases" : "tasks", doneItem, todayIso);
            recordHistory(chatData, {
              type: targetKey === "tasks" ? "completed" : "bought",
              listType: body.listType,
              title: doneItem.title,
              category: doneItem.category || "",
              count: doneItem.count,
              qty: doneItem.qty || "",
              unit: doneItem.unit || "pcs",
              price: doneItem.price || 0,
              user: userName,
              userId: userId
            });
            chatData.selected_item = null;
          }
        } else {
          item.done = false;
          item.bought_date = null;
          item.bought_by = null;
          recordHistory(chatData, {
            type: targetKey === "tasks" ? "reopened" : "unbought",
            listType: body.listType,
            title: item.title,
            category: item.category || "",
            count: item.count,
            qty: item.qty || "",
            unit: item.unit || "pcs",
            price: item.price || 0,
            user: userName,
            userId: userId
          });
        }
        sweepOldDoneItems(chatData, todayIso);
} else if (body.action === "delete" && idx >= 0) {
        const removed = chatData[targetKey].splice(idx, 1)[0];
        chatData.selected_item = null;
        recordHistory(chatData, {
          type: "deleted",
          listType: body.listType,
          title: removed.title,
          category: removed.category || "",
          count: removed.count,
          qty: removed.qty || "",
          unit: removed.unit || "pcs",
          price: removed.price || 0,
          user: userName,
          userId: userId
        });
      } else if (body.action === "archive" && idx >= 0) {
        const archived = chatData[targetKey].splice(idx, 1)[0];
        archiveItemEntry(chatData, userId, userName, targetKey === "items" ? "purchases" : "tasks", archived, archived.bought_date || todayIso);
        chatData.selected_item = null;
        recordHistory(chatData, {
          type: "archived",
          listType: body.listType,
          title: archived.title,
          category: archived.category || "",
          count: archived.count,
          qty: archived.qty || "",
          unit: archived.unit || "pcs",
          price: archived.price || 0,
          user: userName,
          userId: userId
        });
      } else if (body.action === "restore_archived" && body.archiveId) {
        const kind = body.kind === "tasks" ? "tasks" : "purchases";
        const restoreTargetKey = kind === "tasks" ? "tasks" : "items";
        if (chatData[restoreTargetKey].length >= MAX_LIST_ITEMS) {
          return jsonResponse({ error: "List limit reached (500 items)." }, 400);
        }
        const entry = removeArchivedEntry(chatData, userId, kind, String(body.archiveId));
        if (entry) {
          const restoreKey = kind === "tasks" ? "tasks" : "items";
          let newId = entry.id;
          if (chatData[restoreKey].some((it) => it.id === newId)) newId = genShortId();
          chatData[restoreKey].push({
            id: newId,
            title: entry.title,
            qty: entry.qty || "",
            count: entry.count ?? null,
            unit: entry.unit || "pcs",
            price: entry.price || 0,
            category: entry.category || "",
            done: false,
            due_date: kind === "tasks" ? sanitizeOptionalIsoDate(entry.due_date) : null,
            bought_date: null,
            bought_by: null
          });
          recordHistory(chatData, {
            type: "restored",
            listType: restoreKey === "tasks" ? "tasks" : "shopping",
            title: entry.title,
            category: entry.category || "",
            count: entry.count,
            qty: entry.qty || "",
            unit: entry.unit || "pcs",
            price: entry.price || 0,
            user: userName,
            userId: userId
          });
        }
      } else if (body.action === "delete_archived" && body.archiveId) {
        const kind = body.kind === "tasks" ? "tasks" : "purchases";
        const entry = removeArchivedEntry(chatData, userId, kind, String(body.archiveId));
        if (entry) {
          recordHistory(chatData, {
            type: "archived_deleted",
            listType: kind === "tasks" ? "tasks" : "shopping",
            title: entry.title,
            category: entry.category || "",
            count: entry.count,
            qty: entry.qty || "",
            unit: entry.unit || "pcs",
            price: entry.price || 0,
            user: userName,
            userId: userId
          });
        }
      } else if (body.action === "clear_archive") {
        const kind = body.kind === "tasks" ? "tasks" : body.kind === "all" ? "all" : "purchases";
        // No history record: a bulk clear of your own archive is a personal
        // maintenance action; the per-item events already live in history.
        if ((kind === "all" || kind === "purchases") && chatData.archives[userId]) {
          chatData.archives[userId].purchases = [];
        }
        if ((kind === "all" || kind === "tasks") && chatData.archives[userId]) {
          chatData.archives[userId].tasks = [];
        }
      } else if (body.action === "add_cat" && body.category) {
        const cleanCat = sanitizeText(body.category, 50);
        if (isSafeStringKey(cleanCat) && !chatData.categories.includes(cleanCat) && chatData.categories.length < 50) {
          chatData.categories.push(cleanCat);
          chatData.cat_updated_at[cleanCat] = Date.now();
          recordHistory(chatData, { type: "category_added", title: cleanCat, category: cleanCat, user: userName, userId });
        }
      } else if (body.action === "del_cat" && body.category) {
        const delCat = sanitizeText(body.category, 50);
        chatData.categories = chatData.categories.filter((c) => c !== delCat);
        // Items must not keep a deleted folder (the folder box would
        // reappear from orphan items): move them to the first remaining
        // folder, or remove them when no folder remains.
        const fallbackCat = chatData.categories[0] || "";
        if (fallbackCat) {
          (chatData.items || []).forEach((it) => { if (it.category === delCat) it.category = fallbackCat; });
          (chatData.catalog || []).forEach((c) => { if (c.category === delCat) c.category = fallbackCat; });
        } else {
          chatData.items = (chatData.items || []).filter((it) => it.category !== delCat);
          chatData.catalog = (chatData.catalog || []).filter((c) => c.category !== delCat);
        }
        recordHistory(chatData, { type: "category_deleted", title: delCat, category: delCat, user: userName, userId });
        if (Object.hasOwn(chatData.cat_updated_at, delCat)) {
          delete chatData.cat_updated_at[delCat];
        }
      }
      const saved = await saveBoardStateDetailed(env, chatData, userId);
      if (!saved.ok) {
        return saveFailureResponse(saved, t);
      }
      await syncPinnedMessage(chatData, env);
      return jsonResponse(buildClientPayload(chatData, userId, issuedSessionToken));
    }
    if (url.pathname === "/webhook" && request.method === "POST") {
      const expectedSecret = await getWebhookSecret(env.BOT_TOKEN);
      const incomingSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
      if (!incomingSecret || !timingSafeEqualStr(incomingSecret, expectedSecret)) {
        return new Response("Forbidden", { status: 403 });
      }
      const update = await readBoundedJsonStream(request, MAX_BODY_BYTES);
      if (!update) {
        return new Response("Bad Request", { status: 400 });
      }
      if (update.inline_query) {
        const q = update.inline_query;
        const ownerId = String(q.from.id);
        if (!isValidTelegramId(ownerId)) return new Response("OK");
        const personalRaw = await loadBoardState(env, ownerId);
        let personal = normalizeChatData(personalRaw, ownerId);
        const hadFullToken = Boolean(
          personalRaw && personalRaw.invite_token && String(personalRaw.invite_token).length >= 32 && personalRaw.auth_epoch && String(personalRaw.auth_epoch).length >= 32
        );
        if (!hadFullToken) {
          const tokenSave = await saveBoardStateDetailed(env, personal, ownerId, { requireEditAccess: false });
          if (!tokenSave.ok && tokenSave.error === "conflict") {
            // Use the token that actually got stored, so the Mini App
            // link in the inline result is not dead on arrival.
            const freshPersonal = normalizeChatData(await loadBoardState(env, ownerId), ownerId);
            personal.invite_token = freshPersonal.invite_token;
            personal.auth_epoch = freshPersonal.auth_epoch;
            personal.doc_rev = freshPersonal.doc_rev;
          }
        }
        const queryText = String(q.query || "").trim();
        let boards = boardRegistryList(personal, ownerId);
        if (queryText.startsWith("b:")) {
          const wanted = queryText.slice(2).trim();
          boards = boards.filter((b) => b.id === wanted);
        }
        const results = [];
        for (const b of boards.slice(0, 20)) {
          const raw = b.id === ownerId ? personalRaw : await loadBoardState(env, b.id);
          if (!raw && b.id !== ownerId) continue;
          const data = b.id === ownerId ? personal : normalizeChatData(raw, b.id);
          if (data.deleted) continue;
          const view = await renderTelegramMessage(data, env);
          const boardName = data.board_title || b.title || (data.lang === "fa" ? "\u0644\u06CC\u0633\u062A \u0645\u0646" : "My list");
          const pending = (data.items || []).filter((i) => !i.done).length + (data.tasks || []).filter((i) => !i.done).length;
          results.push({
            type: "article",
            id: `merkoo_${b.id}_${Date.now()}`,
            title: `\u{1F4CC} ${boardName} \u2014 Merkoo`,
            description: data.lang === "fa"
              ? `${pending} \u0645\u0648\u0631\u062F \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647 \u2014 \u0627\u06CC\u0646 \u0644\u06CC\u0633\u062A \u062F\u0631 \u0627\u06CC\u0646 \u0686\u062A \u067E\u06CC\u0646 \u0645\u06CC\u200C\u0634\u0648\u062F`
              : `${pending} pending \u2014 this list will be pinned in this chat`,
            input_message_content: { message_text: view.text, parse_mode: "HTML" },
            reply_markup: view.reply_markup
          });
        }
        await tgApi("answerInlineQuery", {
          inline_query_id: q.id,
          results,
          cache_time: 1,
          is_personal: true
        }, env);
        return new Response("OK");
      }
      if (update.chosen_inline_result) {
        const cir = update.chosen_inline_result;
        if (cir.inline_message_id && cir.from && isValidTelegramId(cir.from.id)) {
          const ownerId = String(cir.from.id);
          const parts = String(cir.result_id || "").split("_");
          let boardId = parts.length >= 3 && parts[0] === "merkoo" && isValidBoardId(parts[1]) ? parts[1] : ownerId;
          const raw = await loadBoardState(env, boardId);
          let chatData = normalizeChatData(raw, boardId);
          if (boardOwnerId(chatData) !== ownerId) {
            boardId = ownerId;
            chatData = normalizeChatData(await loadBoardState(env, ownerId), ownerId);
          }
          registerInlineMessageId(chatData, cir.inline_message_id);
          const cirSave = await saveBoardStateDetailed(env, chatData, ownerId, { requireEditAccess: false });
          if (!cirSave.ok && cirSave.error === "conflict") {
            const fresh = normalizeChatData(await loadBoardState(env, boardId), boardId);
            if (boardOwnerId(fresh) === ownerId) {
              registerInlineMessageId(fresh, cir.inline_message_id);
              await saveBoardState(env, fresh, ownerId, { requireEditAccess: false });
            }
          }
        }
        return new Response("OK");
      }
      if (update.callback_query) {
        const cb = update.callback_query;
        const clickerId = String(cb.from.id);
        if (!isValidTelegramId(clickerId)) return new Response("OK");
        const clickerName = sanitizeText(cb.from.first_name || cb.from.username || "Partner", 60);
        if (cb.data === "botlang_fa" || cb.data === "botlang_en") {
          const newLang = cb.data === "botlang_fa" ? "fa" : "en";
          let chatData2 = normalizeChatData(await loadBoardState(env, clickerId), clickerId);
          chatData2.lang = newLang;
          const langSave = await saveBoardStateDetailed(env, chatData2, clickerId);
          if (!langSave.ok) {
            await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: saveFailedText(newLang), show_alert: true }, env);
            return new Response("OK");
          }
          await syncPinnedMessage(chatData2, env);
          await tgApi("answerCallbackQuery", {
            callback_query_id: cb.id,
            text: newLang === "fa" ? "\u2705 \u0632\u0628\u0627\u0646 \u0628\u0647 \u0641\u0627\u0631\u0633\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0631\u062F" : "\u2705 Language switched to English"
          }, env);
          return new Response("OK");
        }
        if (cb.data === "boards_all") {
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id }, env);
          const summary = await allBoardsSummary(env, clickerId);
          const personal = await loadPersonalBoard(env, clickerId);
          const fa = personal.lang === "fa";
          const linesOut = [fa ? "\u{1F4CB} *\u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627*" : "\u{1F4CB} *All my lists*"];
          const keyboard = [];
          for (const b of summary) {
            const name = b.title || (fa ? "\u0644\u06CC\u0633\u062A \u0645\u0646" : "My list");
            linesOut.push("");
            linesOut.push(`*${name}* \u2014 \u{1F6D2} ${b.pending_items.length} \u00B7 \u2705 ${b.pending_tasks.length}`);
            for (const title of b.pending_items.slice(0, 10)) linesOut.push(`\u{1F534} ${title}`);
            for (const title of b.pending_tasks.slice(0, 10)) linesOut.push(`\u{1F4DD} ${title}`);
            const rawB = await loadBoardState(env, b.id);
            const invite = rawB && rawB.invite_token ? String(rawB.invite_token) : "";
            keyboard.push([
              { text: `\u{1F4C2} ${name}`, url: `https://t.me/${botUsername}/${env.APP_SHORT_NAME || "app"}?startapp=${b.id}_${invite}` },
              { text: fa ? "\u{1F4CC} \u067E\u06CC\u0646 \u062F\u0631 \u0686\u062A" : "\u{1F4CC} Pin in a chat", switch_inline_query: `b:${b.id}` }
            ]);
          }
          await tgApi("sendMessage", {
            chat_id: clickerId,
            text: truncateTelegramText(linesOut.join("\n")),
            parse_mode: "Markdown",
            reply_markup: { inline_keyboard: keyboard }
          }, env);
          return new Response("OK");
        }
        const parts = String(cb.data || "").split("_");
        const actionType = parts[0];
        if (actionType === "noop") {
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id }, env);
          return new Response("OK");
        }
        if (actionType === "tab") {
          const targetTab = parts[1];
          const chatId2 = parts[2];
          if (!isValidBoardId(chatId2)) return new Response("OK");
          const rawStored2 = await loadBoardState(env, chatId2);
          if (!rawStored2) return new Response("OK");
          let chatData2 = normalizeChatData(rawStored2, chatId2);
          if (isUserBlocked(chatData2, clickerId) || !hasEditAccess(chatData2, clickerId)) {
            const t2 = I18N[chatData2.lang] || I18N.fa;
            await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: t2.permDenied, show_alert: true }, env);
            return new Response("OK");
          }
          if (cb.inline_message_id && clickerId === boardOwnerId(chatData2)) {
            registerInlineMessageId(chatData2, cb.inline_message_id);
          }
          chatData2.chat_tab = targetTab === "tasks" ? "tasks" : "shop";
          chatData2.selected_item = null;
          const tabSave = await saveBoardStateDetailed(env, chatData2, clickerId);
          if (!tabSave.ok) {
            await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: saveFailedText(chatData2.lang), show_alert: true }, env);
            return new Response("OK");
          }
          await syncPinnedMessage(chatData2, env);
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id }, env);
          return new Response("OK");
        }
        if (actionType === "unsel") {
          const chatId2 = parts[1];
          if (!isValidBoardId(chatId2)) return new Response("OK");
          const rawStored2 = await loadBoardState(env, chatId2);
          if (!rawStored2) return new Response("OK");
          let chatData2 = normalizeChatData(rawStored2, chatId2);
          if (isUserBlocked(chatData2, clickerId) || !hasEditAccess(chatData2, clickerId)) return new Response("OK");
          if (cb.inline_message_id && clickerId === boardOwnerId(chatData2)) {
            registerInlineMessageId(chatData2, cb.inline_message_id);
          }
          chatData2.selected_item = null;
          const unselSave = await saveBoardStateDetailed(env, chatData2, clickerId);
          if (!unselSave.ok) {
            await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: saveFailedText(chatData2.lang), show_alert: true }, env);
            return new Response("OK");
          }
          await syncPinnedMessage(chatData2, env);
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id }, env);
          return new Response("OK");
        }
        const listPrefix = parts[1];
        const chatId = parts[2];
        const itemToken = parts[3];
        if (!isValidBoardId(chatId) || !itemToken) return new Response("OK");
        const targetKey = listPrefix === "t" ? "tasks" : "items";
        const rawStored = await loadBoardState(env, chatId);
        if (!rawStored) return new Response("OK");
        let chatData = normalizeChatData(rawStored, chatId);
        const t = I18N[chatData.lang] || I18N.fa;
        if (isUserBlocked(chatData, clickerId) || !hasEditAccess(chatData, clickerId)) {
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: t.permDenied, show_alert: true }, env);
          return new Response("OK");
        }
        if (cb.inline_message_id && clickerId === boardOwnerId(chatData)) {
          registerInlineMessageId(chatData, cb.inline_message_id);
        }
        const targetList = chatData[targetKey];
        const idx = findEntryIndex(targetList, itemToken);
        const entry = idx >= 0 ? targetList[idx] : null;
        if (!entry) {
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id }, env);
          return new Response("OK");
        }
        if (actionType === "sel") {
          const itemKey = `${listPrefix}_${entry.id}`;
          chatData.selected_item = chatData.selected_item === itemKey ? null : itemKey;
          const selSave = await saveBoardStateDetailed(env, chatData, clickerId);
          if (!selSave.ok) {
            await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: saveFailedText(chatData.lang), show_alert: true }, env);
            return new Response("OK");
          }
          await syncPinnedMessage(chatData, env);
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id }, env);
          return new Response("OK");
        }
        let callbackAnswerText = null;
        if (actionType === "tog") {
          const togToday = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
          if (!entry.done) {
            if (chatData.auto_archive_days > 0) {
              entry.done = true;
              entry.bought_date = togToday;
              entry.bought_by = clickerId;
              if (listPrefix === "s" && entry.category && chatData.categories.includes(entry.category)) {
                chatData.cat_updated_at[entry.category] = Date.now();
              }
              recordHistory(chatData, {
                type: listPrefix === "t" ? "completed" : "bought",
                listType: listPrefix === "t" ? "tasks" : "shopping",
                title: entry.title,
                category: entry.category || "",
                count: entry.count,
                qty: entry.qty || "",
                unit: entry.unit || "pcs",
                price: entry.price || 0,
                user: clickerName,
                userId: clickerId
              });
            } else {
              const doneEntry = targetList.splice(idx, 1)[0];
              doneEntry.done = true;
              doneEntry.bought_date = togToday;
              if (listPrefix === "s" && doneEntry.category && chatData.categories.includes(doneEntry.category)) {
                chatData.cat_updated_at[doneEntry.category] = Date.now();
              }
              archiveItemEntry(chatData, clickerId, clickerName, listPrefix === "t" ? "tasks" : "purchases", doneEntry, doneEntry.bought_date);
              recordHistory(chatData, {
                type: listPrefix === "t" ? "completed" : "bought",
                listType: listPrefix === "t" ? "tasks" : "shopping",
                title: doneEntry.title,
                category: doneEntry.category || "",
                count: doneEntry.count,
                qty: doneEntry.qty || "",
                unit: doneEntry.unit || "pcs",
                price: doneEntry.price || 0,
                user: clickerName,
                userId: clickerId
              });
            }
          } else {
            entry.done = false;
            entry.bought_date = null;
            entry.bought_by = null;
            recordHistory(chatData, {
              type: listPrefix === "t" ? "reopened" : "unbought",
              listType: listPrefix === "t" ? "tasks" : "shopping",
              title: entry.title,
              category: entry.category || "",
              count: entry.count,
              qty: entry.qty || "",
              unit: entry.unit || "pcs",
              price: entry.price || 0,
              user: clickerName,
              userId: clickerId
            });
          }
          sweepOldDoneItems(chatData, togToday);
          chatData.selected_item = null;
          callbackAnswerText = entry.title;
        } else if (actionType === "del") {
          const removed = targetList.splice(idx, 1)[0];
          recordHistory(chatData, {
            type: "deleted",
            listType: listPrefix === "t" ? "tasks" : "shopping",
            title: removed.title,
            category: removed.category || "",
            count: removed.count,
            qty: removed.qty || "",
            unit: removed.unit || "pcs",
            price: removed.price || 0,
            user: clickerName,
            userId: clickerId
          });
          chatData.selected_item = null;
          callbackAnswerText = `\u{1F5D1} ${removed.title}`;
        }
        const cbSave = await saveBoardStateDetailed(env, chatData, clickerId);
        if (!cbSave.ok) {
          await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: saveFailedText(chatData.lang), show_alert: true }, env);
          return new Response("OK");
        }
        await syncPinnedMessage(chatData, env);
        await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: callbackAnswerText || undefined }, env);
        return new Response("OK");
      }
      if (update.message) {
        const msg = update.message;
        const chatId = String(msg.chat.id);
        const senderId = String(msg.from && msg.from.id || chatId);
        if (!isValidTelegramId(chatId) || !isValidTelegramId(senderId)) return new Response("OK");
        const senderName = sanitizeText(msg.from && (msg.from.first_name || msg.from.username) || "Owner", 60);
        const text = (msg.text || "").trim();
        if (!text) return new Response("OK");
        const appShortName = env.APP_SHORT_NAME || "app";
        const isGroupChat = ["group", "supergroup"].includes(String(msg.chat.type || ""));
        let rawStored = await loadBoardState(env, chatId);
        if (!rawStored && isGroupChat && /^\/(start|list)(@\w+)?(\s|$)/.test(text)) {
          // Bot added to a group: that group gets its own board.
          const groupBoard = normalizeChatData(null, chatId);
          groupBoard.owner_id = senderId;
          groupBoard.board_title = sanitizeText(msg.chat.title || "", 60);
          groupBoard.categories_isolated = true;
          const personalForGroup = await loadPersonalBoard(env, senderId);
          groupBoard.lang = personalForGroup.lang;
          groupBoard.currency = personalForGroup.currency;
          const groupSave = await saveBoardStateDetailed(env, groupBoard, senderId, { requireEditAccess: false });
          if (!groupSave.ok) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(groupBoard.lang) }, env);
            return new Response("OK");
          }
          personalForGroup.boards = [...sanitizeBoardRegistry(personalForGroup.boards, senderId), { id: chatId, title: groupBoard.board_title }];
          const groupRegistrySave = await saveBoardStateDetailed(env, personalForGroup, senderId, { requireEditAccess: false });
          if (!groupRegistrySave.ok) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(groupBoard.lang) }, env);
            return new Response("OK");
          }
          rawStored = groupBoard;
        }
        if (!rawStored && senderId !== chatId) {
          return new Response("OK");
        }
        const hadFullToken = Boolean(
          rawStored && rawStored.invite_token && String(rawStored.invite_token).length >= 32 && rawStored.auth_epoch && String(rawStored.auth_epoch).length >= 32
        );
        let chatData = normalizeChatData(rawStored, chatId);
        let tokenSaveFailed = false;
        if (!hadFullToken && senderId === boardOwnerId(chatData)) {
          const tokenSave = await saveBoardStateDetailed(env, chatData, senderId, { requireEditAccess: false });
          tokenSaveFailed = !tokenSave.ok;
        }
        if (isUserBlocked(chatData, senderId) || !hasEditAccess(chatData, senderId)) {
          return new Response("OK");
        }
        const t = I18N[chatData.lang] || I18N.fa;

        if (/^\/(boards|all)(@\w+)?(\s|$)/.test(text) && senderId === chatId) {
          const summary = await allBoardsSummary(env, senderId);
          const fa = chatData.lang === "fa";
          const linesOut = [fa ? "\u{1F4CB} *\u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627*" : "\u{1F4CB} *All my lists*"];
          const keyboard = [];
          for (const b of summary) {
            const name = b.title || (fa ? "\u0644\u06CC\u0633\u062A \u0645\u0646" : "My list");
            linesOut.push("");
            linesOut.push(`*${name}* \u2014 \u{1F6D2} ${b.pending_items.length} \u00B7 \u2705 ${b.pending_tasks.length}`);
            for (const title of b.pending_items.slice(0, 10)) linesOut.push(`\u{1F534} ${title}`);
            for (const title of b.pending_tasks.slice(0, 10)) linesOut.push(`\u{1F4DD} ${title}`);
            const rawB = await loadBoardState(env, b.id);
            const invite = rawB && rawB.invite_token ? String(rawB.invite_token) : "";
            keyboard.push([
              { text: `\u{1F4C2} ${name}`, url: `https://t.me/${botUsername}/${appShortName}?startapp=${b.id}_${invite}` },
              { text: fa ? "\u{1F4CC} \u067E\u06CC\u0646 \u062F\u0631 \u0686\u062A" : "\u{1F4CC} Pin in a chat", switch_inline_query: `b:${b.id}` }
            ]);
          }
          await tgApi("sendMessage", {
            chat_id: chatId,
            text: truncateTelegramText(linesOut.join("\n")),
            parse_mode: "Markdown",
            reply_markup: { inline_keyboard: keyboard }
          }, env);
          return new Response("OK");
        }
        if (/^\/newboard(@\w+)?(\s|$)/.test(text) && senderId === chatId) {
          const title = sanitizeText(text.replace(/^\/newboard(@\w+)?\s*/, ""), 60);
          const fa = chatData.lang === "fa";
          if (!title) {
            await tgApi("sendMessage", { chat_id: chatId, text: fa ? "\u0627\u0633\u0645 \u0644\u06CC\u0633\u062A \u0631\u0648 \u0628\u0646\u0648\u06CC\u0633: /newboard \u062E\u0631\u06CC\u062F" : "Write a name: /newboard Shopping" }, env);
            return new Response("OK");
          }
          if (sanitizeBoardRegistry(chatData.boards, senderId).length >= 20) {
            await tgApi("sendMessage", { chat_id: chatId, text: fa ? "\u0628\u0647 \u0633\u0642\u0641 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627 \u0631\u0633\u06CC\u062F\u06CC." : "Board limit reached." }, env);
            return new Response("OK");
          }
          const newBoardId = `${senderId}-${genRandom128BitHex().slice(0, 8)}`;
          const newBoard = normalizeChatData(null, newBoardId);
          newBoard.owner_id = senderId;
          newBoard.board_title = title;
          newBoard.categories_isolated = true;
          newBoard.lang = chatData.lang;
          newBoard.currency = chatData.currency;
          const newBoardSave = await saveBoardStateDetailed(env, newBoard, senderId, { requireEditAccess: false });
          if (!newBoardSave.ok) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(chatData.lang) }, env);
            return new Response("OK");
          }
          chatData.boards = [...sanitizeBoardRegistry(chatData.boards, senderId), { id: newBoardId, title }];
          const newBoardRegistrySave = await saveBoardStateDetailed(env, chatData, senderId, { requireEditAccess: false });
          if (!newBoardRegistrySave.ok) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(chatData.lang) }, env);
            return new Response("OK");
          }
          await tgApi("sendMessage", {
            chat_id: chatId,
            text: fa ? `\u2705 \u0644\u06CC\u0633\u062A \u00AB${title}\u00BB \u0633\u0627\u062E\u062A\u0647 \u0634\u062F. \u0628\u0627 \u062F\u06A9\u0645\u0647 \u067E\u06CC\u0646 \u062A\u0648 \u0686\u062A \u0645\u0648\u0631\u062F\u0646\u0638\u0631 \u067E\u06CC\u0646\u0634 \u06A9\u0646.` : `\u2705 List "${title}" created. Pin it in the chat you want.`,
            reply_markup: { inline_keyboard: [[
              { text: `\u{1F4C2} ${title}`, url: `https://t.me/${botUsername}/${appShortName}?startapp=${newBoardId}_${newBoard.invite_token}` },
              { text: fa ? "\u{1F4CC} \u067E\u06CC\u0646 \u062F\u0631 \u0686\u062A" : "\u{1F4CC} Pin in a chat", switch_inline_query: `b:${newBoardId}` }
            ]] }
          }, env);
          return new Response("OK");
        }
        if (text.startsWith("/lang")) {
          if (senderId !== chatId) return new Response("OK");
          chatData.lang = chatData.lang === "fa" ? "en" : "fa";
          const msgLangSave = await saveBoardStateDetailed(env, chatData, senderId);
          if (!msgLangSave.ok) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(chatData.lang) }, env);
            return new Response("OK");
          }
          await syncPinnedMessage(chatData, env);
        }
        if (text.startsWith("/start") || text.startsWith("/lang")) {
          if (tokenSaveFailed && text.startsWith("/start")) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(chatData.lang) }, env);
            return new Response("OK");
          }
          if (isGroupChat && text.startsWith("/start")) {
            const view = await renderTelegramMessage(chatData, env);
            await tgApi("sendMessage", {
              chat_id: chatId,
              text: view.text,
              parse_mode: "HTML",
              reply_markup: view.reply_markup
            }, env);
            return new Response("OK");
          }
          if (senderId !== chatId) return new Response("OK");
          const welcomeText = `\u{1F44B} *\u0628\u0647 Merkoo \u062E\u0648\u0634 \u0622\u0645\u062F\u06CC\u062F!* | *Welcome to Merkoo!*

\u{1F1EE}\u{1F1F7} *\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0633\u0627\u062E\u062A \u0648 \u067E\u06CC\u0646 \u06A9\u0631\u062F\u0646 \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F (\u0632\u0646\u062F\u0647):*
\u06F1. \u0631\u0648\u06CC \u062F\u06A9\u0645\u0647 *\u{1F4CC} \u0627\u0631\u0633\u0627\u0644 \u0644\u06CC\u0633\u062A \u0628\u0647 \u0686\u062A* \u0628\u0632\u0646\u06CC\u062F \u0648 \u0686\u062A \u0645\u0648\u0631\u062F \u0646\u0638\u0631 \u0631\u0627 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.
\u06F2. \u067E\u06CC\u0627\u0645 \u0627\u0631\u0633\u0627\u0644\u200C\u0634\u062F\u0647 \u0631\u0627 \u062F\u0631 \u0622\u0646 \u0686\u062A *\u067E\u06CC\u0646 (Pin)* \u06A9\u0646\u06CC\u062F.
\u06F3. \u0631\u0648\u06CC *Open Merkoo* \u0628\u0632\u0646\u06CC\u062F \u062A\u0627 \u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u060C \u0645\u062D\u0635\u0648\u0644\u0627\u062A \u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u06CC \u0631\u0627 \u0645\u062F\u06CC\u0631\u06CC\u062A \u06A9\u0646\u06CC\u062F!

\u{1F1EC}\u{1F1E7} *How to create & pin your shared list:*
1\uFE0F\u20E3 Tap *\u{1F4CC} Share Board to a Chat* and choose your chat.
2\uFE0F\u20E3 *Pin* the sent message in that chat.
3\uFE0F\u20E3 Tap *Open Merkoo* to manage your Price DB, shopping items, and tasks!`;
          await tgApi("sendMessage", {
            chat_id: chatId,
            text: welcomeText,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: "Open Merkoo", url: `https://t.me/${botUsername}/${appShortName}?startapp=${chatId}_${chatData.invite_token}` }],
                [{ text: "\u{1F4CC} \u0627\u0631\u0633\u0627\u0644 \u0644\u06CC\u0633\u062A \u0628\u0647 \u0686\u062A / Share Board to a Chat", switch_inline_query: "list" }],
                [{ text: "\u{1F4CB} \u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627 / All my lists", callback_data: "boards_all" }],
                [
                  { text: "\u{1F1EE}\u{1F1F7} \u0641\u0627\u0631\u0633\u06CC", callback_data: "botlang_fa" },
                  { text: "\u{1F1EC}\u{1F1E7} English", callback_data: "botlang_en" }
                ]
              ]
            }
          }, env);
          return new Response("OK");
        }
        const lines = text.split("\n").map((s) => sanitizeText(s, 160)).filter(Boolean).slice(0, 30);
        let needsCategoryWarning = false;
        let addedCount = 0;
        let skippedCount = 0;
        lines.forEach((line) => {
          if (line.startsWith("!") || /^task:/i.test(line)) {
            const cleanTask = sanitizeText(line.replace(/^(!|task:\s*)/i, ""), 160);
            if (!cleanTask || chatData.tasks.length >= 500) { skippedCount++; return; }
            if (cleanTask && chatData.tasks.length < 500) {
              chatData.tasks.push({ id: genShortId(), title: cleanTask, qty: "", done: false, due_date: null, bought_date: null });
              recordHistory(chatData, {
                type: "added",
                listType: "tasks",
                title: cleanTask,
                user: senderName,
                userId: senderId
              });
              addedCount++;
            }
          } else if (chatData.items.length >= 500) {
            skippedCount++;
          } else if (chatData.items.length < 500) {
            const match = chatData.use_catalog ? findCatalogMatch(chatData.catalog, line) : null;
            const cat = match && match.category && chatData.categories.includes(match.category) ? match.category : chatData.categories[0] || "";
            if (!cat) {
              needsCategoryWarning = true;
              skippedCount++;
              return;
            }
            const itemPrice = match ? sanitizeNumber(match.price, 0, MAX_PRICE_VAL, 0) : 0;
            const itemUnit = match && ALLOWED_UNITS.includes(match.unit) ? match.unit : "pcs";
            chatData.cat_updated_at[cat] = Date.now();
            chatData.items.push({
              id: genShortId(),
              title: line,
              qty: "",
              count: 1,
              unit: itemUnit,
              price: itemPrice,
              category: cat,
              done: false,
              bought_date: null
            });
            recordHistory(chatData, {
              type: "added",
              listType: "shopping",
              title: line,
              category: cat,
              count: 1,
              unit: itemUnit,
              price: itemPrice,
              user: senderName,
              userId: senderId
            });
            addedCount++;
          }
        });
        const fa = chatData.lang === "fa";
        if (addedCount > 0) {
          const quickSave = await saveBoardStateDetailed(env, chatData, senderId);
          if (!quickSave.ok) {
            await tgApi("sendMessage", { chat_id: chatId, text: saveFailedText(chatData.lang) }, env);
            return new Response("OK");
          }
          await syncPinnedMessage(chatData, env);
        }
        // Never claim success for lines that were not added, and never
        // discard the valid lines because a later line failed.
        let replyText;
        if (addedCount > 0 && skippedCount === 0) {
          replyText = fa ? "\u2705 \u0628\u0647 \u0644\u06CC\u0633\u062A \u0627\u0636\u0627\u0641\u0647 \u0634\u062F!" : "\u2705 Added to your board!";
        } else if (addedCount > 0) {
          replyText = (fa
            ? `\u2705 ${addedCount} \u0645\u0648\u0631\u062F \u0627\u0636\u0627\u0641\u0647 \u0634\u062F\u061B ${skippedCount} \u0645\u0648\u0631\u062F \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062F.`
            : `\u2705 Added ${addedCount}; ${skippedCount} could not be added.`) +
            (needsCategoryWarning ? "\n" + t.catRequiredErr : "");
        } else if (needsCategoryWarning) {
          replyText = t.catRequiredErr;
        } else {
          replyText = fa
            ? "\u26A0\uFE0F \u0686\u06CC\u0632\u06CC \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062F (\u0645\u062A\u0646 \u062E\u0627\u0644\u06CC \u06CC\u0627 \u0644\u06CC\u0633\u062A \u067E\u0631 \u0627\u0633\u062A)."
            : "\u26A0\uFE0F Nothing was added (empty text or the list is full).";
        }
        await tgApi("sendMessage", { chat_id: chatId, text: replyText }, env);
        return new Response("OK");
      }
      return new Response("OK");
    }
    return new Response(`Merkoo SaaS Bot & Mini App (${APP_VERSION} \u2014 Pure Durable Object Engine) is active! \u{1F680}`);
  },
  async scheduled(event, env, ctx) {
    await runDailyBackup(env);
  }
};
export {
  MerkooBoardDO,
  worker_default as default
};
