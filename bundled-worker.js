var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
import { DurableObject } from "cloudflare:workers";

// miniapp.js
function getMiniAppHtml({ safeBotUser, safeNonce, walletQrData, walletAddress, safeWalletAddress, appVersion }) {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
  <title>Merkoo</title>
  <link rel="preconnect" href="https://cdn.jsdelivr.net">
  <link href="https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@v30.1.0/dist/font-face.css" rel="stylesheet">
  <script nonce="${safeNonce}" src="https://telegram.org/js/telegram-web-app.js"><\/script>
  <script nonce="${safeNonce}" src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js" crossorigin="anonymous"><\/script>
  <style>
    /* ============================================================
       Merkoo Mini App \u2014 Design System v6
       Modern \xB7 Minimal \xB7 Professional. Grouped lists, big touch
       targets, one token-driven layer. JS hooks preserved:
       --primary/--primary-fg/--accent/--accent-fg set inline by JS;
       .dark / .monochrome-theme on <html>; .title-wrap is the
       Sortable drag handle; .item stays a direct child of
       .folder-items; all ids and data-act attributes unchanged.
       ============================================================ */
    :root {
      --primary: #111318;
      --primary-fg: #ffffff;
      --accent: #111318;
      --accent-fg: #ffffff;
      --tint: var(--accent);
      --tint-fg: var(--accent-fg);
      --bg: #f4f4f6;
      --card: #ffffff;
      --folder-bg: #ececf1;
      --item-bg: #ffffff;
      --item-border: #e3e3ea;
      --field: #f1f1f5;
      --text: #0b0b10;
      --muted: #71717e;
      --border: #e4e4ea;
      --btn-bg: #ececf1;
      --tab-bg: rgba(255, 255, 255, 0.88);
      --danger: #e5484d;
      --success: #18a058;
      --warning: #e8930c;
      --info: #2e7cf6;
      --check-ring: #a6a6b4;
      --shadow: 0 1px 2px rgba(16, 16, 24, 0.05), 0 10px 30px rgba(16, 16, 24, 0.05);
      --menu-shadow: 0 16px 44px rgba(16, 16, 24, 0.16), 0 3px 10px rgba(16, 16, 24, 0.08);
      --r-lg: 24px;
      --r-md: 16px;
      --r-sm: 12px;
      --ease: cubic-bezier(0.32, 0.72, 0.24, 1);
    }
    html.monochrome-theme {
      --tint: var(--primary);
      --tint-fg: var(--primary-fg);
    }
    html.dark, body.dark {
      --bg: #0a0a0c;
      --card: #17171b;
      --folder-bg: #101014;
      --item-bg: #1c1c21;
      --item-border: #2a2a31;
      --field: #232329;
      --text: #f5f5f7;
      --muted: #9b9ba6;
      --border: #292930;
      --btn-bg: #232329;
      --tab-bg: rgba(23, 23, 27, 0.88);
      --danger: #f26d6d;
      --success: #3fb96f;
      --warning: #f5a524;
      --info: #5ea2ff;
      --check-ring: #64646f;
      --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 32px rgba(0, 0, 0, 0.35);
      --menu-shadow: 0 18px 48px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.5);
    }

    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html { height: 100%; }
    body {
      margin: 0;
      min-height: 100dvh;
      background: var(--bg);
      color: var(--text);
      font-family: "Vazir", "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 15px;
      line-height: 1.55;
      overscroll-behavior-y: none;
    }
    button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; padding: 0; }
    input, select { font: inherit; color: var(--text); }
    svg { display: block; }
    ::selection { background: color-mix(in srgb, var(--tint) 26%, transparent); }
    :focus-visible { outline: 2px solid var(--tint); outline-offset: 2px; }

    @keyframes sheetUp { from { transform: translateY(26px); opacity: 0.4; } to { transform: translateY(0); opacity: 1; } }
    @keyframes fadeUp { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    @keyframes popIn { from { transform: translateY(-4px) scale(0.98); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
    @keyframes itemIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

    /* ---------- App frame ---------- */
    .app-container {
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      padding: calc(10px + env(safe-area-inset-top, 0px)) 14px calc(118px + env(safe-area-inset-bottom, 0px));
      touch-action: pan-y;
    }
    .main-content { display: flex; flex-direction: column; gap: 13px; }
    .board-layout { display: flex; flex-direction: column; gap: 15px; }
    .compose-column, .list-column { min-width: 0; }
    .list-column { display: flex; flex-direction: column; }

    /* ---------- Brand bar ---------- */
    .brand-actions { display: flex; align-items: center; gap: 8px; margin-inline-start: auto; }
    .brand-action {
      width: 41px; height: 41px; flex: 0 0 auto;
      display: grid; place-items: center;
      background: var(--card); border: 1px solid var(--border); border-radius: 50%;
      color: var(--text); text-decoration: none; box-shadow: var(--shadow);
      transition: transform 0.15s var(--ease), border-color 0.15s, color 0.15s;
    }
    .brand-action:active { transform: scale(0.93); }
    .brand-action svg { width: 19px; height: 19px; fill: currentColor; }
    .brand-action > span { display: none; }
    .brand-action.active { border-color: var(--tint); color: var(--tint); }

    /* ---------- Bottom tab bar ---------- */
    .top-nav {
      position: fixed; z-index: 250;
      left: 50%; transform: translateX(-50%);
      bottom: calc(10px + env(safe-area-inset-bottom, 0px));
      width: min(calc(100vw - 16px), 520px);
      display: flex; align-items: stretch; gap: 2px;
      padding: 5px;
      background: var(--tab-bg);
      border: 1px solid var(--border); border-radius: 25px;
      box-shadow: var(--menu-shadow);
      backdrop-filter: blur(22px) saturate(1.4);
      -webkit-backdrop-filter: blur(22px) saturate(1.4);
    }
    .tabs { display: flex; flex: 1 1 0; gap: 2px; }
    .nav-actions { display: flex; flex: 1 1 0; gap: 2px; }
    .tab, .nav-btn {
      flex: 1 1 0; min-width: 0;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      padding: 7px 2px 5px; border-radius: 19px;
      color: var(--muted); font-size: 0.63rem; font-weight: 750;
      position: relative;
      transition: background 0.2s var(--ease), color 0.2s, transform 0.12s var(--ease);
    }
    .tab:active, .nav-btn:active { transform: scale(0.95); }
    .nav-item-icon { display: grid; place-items: center; }
    .nav-item-icon svg { width: 23px; height: 23px; fill: currentColor; }
    .nav-icon-cutout { fill: var(--card); }
    .tab-lbl, .nav-item-label { line-height: 1.1; white-space: nowrap; }
    .tab.active, .nav-btn.active { color: var(--tint); background: color-mix(in srgb, var(--tint) 13%, transparent); }
    .badge {
      position: absolute; top: 3px; inset-inline-end: calc(50% - 25px);
      min-width: 19px; height: 19px; padding: 0 5px;
      display: grid; place-items: center;
      background: var(--tint); color: var(--tint-fg);
      border-radius: 999px; font-size: 0.66rem; font-weight: 850; line-height: 1;
    }
    .badge { display: none !important; }

    /* ---------- Budget bar ---------- */
    .budget-bar {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow);
      overflow: hidden;
    }
    .budget-summary {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 13px 15px; cursor: pointer; user-select: none;
    }
    .budget-stats { display: flex; flex-wrap: wrap; gap: 7px; min-width: 0; }
    .stat-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 7px 12px; border-radius: 999px;
      background: var(--folder-bg); font-size: 0.83rem; font-weight: 800; white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .stat-chip.spent { background: color-mix(in srgb, var(--success) 14%, transparent); color: var(--success); }
    .stat-chip.pending { background: color-mix(in srgb, var(--info) 13%, transparent); color: var(--info); }
    .filter-toggle-btn { font-size: 0.79rem; font-weight: 750; color: var(--muted); white-space: nowrap; }
    .date-filter-panel { display: none; flex-direction: column; gap: 11px; padding: 2px 15px 15px; }
    .date-filter-panel.open { display: flex; animation: fadeUp 0.22s var(--ease); }
    .quick-date-btns { display: flex; gap: 8px; }
    .q-btn {
      flex: 1; height: 39px; border-radius: 12px;
      background: var(--folder-bg); font-size: 0.81rem; font-weight: 750; color: var(--muted);
      transition: background 0.18s, color 0.18s;
    }
    .q-btn.active { background: var(--tint); color: var(--tint-fg); }
    .date-row { display: flex; align-items: center; gap: 8px; font-size: 0.81rem; font-weight: 700; color: var(--muted); }
    .date-row input { flex: 1; min-width: 0; }
    .months-breakdown-title { font-size: 0.79rem; font-weight: 800; color: var(--muted); }
    .months-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .month-card {
      background: var(--folder-bg); border: 1.5px solid transparent; border-radius: 14px;
      padding: 9px 11px; cursor: pointer; transition: border-color 0.18s, background 0.18s, transform 0.12s var(--ease);
    }
    .month-card:active { transform: scale(0.97); }
    .month-name { display: block; font-size: 0.72rem; font-weight: 700; color: var(--muted); }
    .month-val { display: block; font-size: 0.83rem; font-weight: 850; margin-top: 1px; font-variant-numeric: tabular-nums; }
    .month-card.active { border-color: var(--tint); background: color-mix(in srgb, var(--tint) 10%, transparent); }

    /* ---------- Board heading ---------- */
    .board-heading { padding: 2px 4px 0; }
    .board-heading-title { display: flex; align-items: center; gap: 12px; }
    .board-heading-icon {
      width: 45px; height: 45px; flex: 0 0 auto;
      display: grid; place-items: center;
      background: color-mix(in srgb, var(--tint) 11%, transparent);
      border-radius: 15px;
    }
    .board-heading-icon svg { width: 23px; height: 23px; fill: var(--tint); }
    .board-bar { display: flex; gap: 8px; padding: 10px 4px 0; flex-wrap: wrap; }
    .board-bar[hidden] { display: none; }
    .board-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--card); color: var(--text); font: inherit; font-size: 0.86rem; font-weight: 800; cursor: pointer; }
    .board-chip.current { border-color: var(--tint); color: var(--tint); }
    .board-row { display: flex; align-items: center; gap: 8px; padding: 10px 2px; border-bottom: 1px solid var(--border); }
    .board-row:last-child { border-bottom: none; }
    .board-row-main { flex: 1; min-width: 0; text-align: start; background: none; border: none; color: var(--text); font: inherit; cursor: pointer; padding: 4px 0; }
    .board-row-name { font-weight: 900; font-size: 0.95rem; }
    .board-row-meta { color: var(--muted); font-size: 0.76rem; margin-top: 2px; }
    .board-row-btn { flex: 0 0 auto; min-height: 34px; padding: 0 11px; border-radius: 999px; border: 1px solid var(--border); background: var(--card); color: var(--text); font: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer; }
    .board-row-btn.danger { color: var(--danger); }
    .all-board-block { padding: 10px 2px; border-bottom: 1px solid var(--border); }
    .all-board-block:last-child { border-bottom: none; }
    .all-board-name { font-weight: 900; margin-bottom: 4px; }
    .all-board-item { color: var(--muted); font-size: 0.84rem; padding: 2px 0; }
    .board-heading h1 { margin: 0; font-size: 1.32rem; font-weight: 900; line-height: 1.3; letter-spacing: -0.01em; }
    .board-caption { font-size: 0.8rem; font-weight: 700; color: var(--muted); }

    /* ---------- Compose / quick add ---------- */
    .compose-card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow); padding: 12px;
    }
    .compose-card-heading { display: flex; align-items: center; }
    .compose-card-heading > span:first-child { display: none; }
    .compose-card-mark { display: none; }
    .quick-add-toggle {
      width: 100%; height: 50px;
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      border-radius: 15px;
      background: var(--tint); color: var(--tint-fg);
      font-size: 0.95rem; font-weight: 850;
      transition: transform 0.15s var(--ease), background 0.2s, color 0.2s;
    }
    .quick-add-toggle:active { transform: scale(0.98); }
    .quick-add-toggle.active { background: var(--btn-bg); color: var(--muted); }
    .quick-add-plus { font-size: 1.18rem; font-weight: 800; line-height: 1; }
    .form-box { display: flex; flex-direction: column; gap: 9px; margin-top: 12px; animation: fadeUp 0.22s var(--ease); }
    .form-box.collapsed { display: none; }
    .compose-card .form-box.collapsed { display: none !important; }
    .form-heading { display: flex; align-items: center; justify-content: space-between; font-size: 0.87rem; }
    .form-close {
      width: 31px; height: 31px; display: grid; place-items: center;
      border-radius: 10px; background: var(--btn-bg); color: var(--muted); font-size: 0.8rem;
    }
    .form-grid-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(118px, 38%); gap: 8px; width: 100%; }
    .form-grid-top.tasks-mode { grid-template-columns: 1fr; }
    .form-grid-meta { display: grid; grid-template-columns: minmax(64px, 22%) minmax(84px, 28%) minmax(0, 1fr); gap: 8px; width: 100%; }
    .form-grid-meta.no-price-mode { grid-template-columns: minmax(80px, 35%) minmax(0, 1fr); }
    .form-grid-bottom { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; width: 100%; }
    .task-date-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; width: 100%; }
    .task-date-row label { grid-column: 1 / -1; font-size: 0.8rem; font-weight: 750; color: var(--muted); }
    .task-date-clear { height: 48px; padding: 0 14px; border-radius: 15px; background: var(--btn-bg); color: var(--muted); font-size: 0.82rem; font-weight: 800; white-space: nowrap; }
    .date-picker-input { cursor: pointer; text-align: center; font-variant-numeric: tabular-nums; }
    .task-date-trigger { height: 48px; width: 100%; padding: 0 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: var(--field); border: 1.5px solid transparent; border-radius: var(--r-md); color: var(--text); font-size: 0.92rem; font-weight: 750; text-align: start; transition: border-color 0.18s, background 0.18s, box-shadow 0.18s; }
    .task-date-trigger:active { border-color: var(--tint); background: var(--card); box-shadow: 0 0 0 3.5px color-mix(in srgb, var(--tint) 14%, transparent); }
    .task-date-trigger .task-date-placeholder { color: var(--muted); opacity: 0.75; }
    .task-date-trigger-icon { flex: 0 0 auto; font-size: 1.05rem; }
    .modal-backdrop.calendar-backdrop { z-index: 500; align-items: center; padding: 18px; }
    .modal.calendar-modal { width: min(100%, 340px); max-width: 340px; padding: 14px; gap: 9px; background: var(--card); border: 1px solid var(--border); border-radius: 24px; box-shadow: var(--menu-shadow); animation: popIn 0.2s var(--ease); }
    .modal.calendar-modal::before { display: none; }
    .calendar-head { display: grid; grid-template-columns: 36px minmax(0, 1fr) 36px; align-items: center; gap: 8px; }
    .calendar-nav { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 12px; background: var(--btn-bg); color: var(--text); font-size: 1.2rem; line-height: 1; direction: ltr; }
    .calendar-nav:active { transform: scale(0.94); }
    .calendar-title-wrap { min-width: 0; text-align: center; }
    .calendar-month-title { font-size: 0.98rem; font-weight: 900; line-height: 1.35; }
    .calendar-selected-label { display: none; margin-top: 2px; color: var(--muted); font-size: 0.78rem; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .calendar-weekdays, .calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px; }
    .calendar-weekday { padding: 2px 0 4px; text-align: center; color: var(--muted); font-size: 0.72rem; font-weight: 850; }
    .calendar-day { height: 38px; min-height: 38px; display: grid; place-items: center; border-radius: 11px; background: transparent; color: var(--text); font-size: 0.86rem; font-weight: 750; font-variant-numeric: tabular-nums; transition: background 0.15s, color 0.15s, transform 0.12s var(--ease); }
    .calendar-day:active { transform: scale(0.92); }
    .calendar-day.outside { color: var(--muted); opacity: 0.38; }
    .calendar-day.today { box-shadow: inset 0 0 0 1.5px var(--tint); color: var(--tint); }
    .calendar-day.selected { background: var(--tint); color: var(--tint-fg); box-shadow: none; }
    .calendar-footer { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7px; }
    .calendar-footer button { height: 40px; border-radius: 12px; background: var(--btn-bg); color: var(--text); font-size: 0.84rem; font-weight: 850; }
    .calendar-footer button:active { transform: scale(0.97); }
    .calendar-footer .calendar-today-btn { background: color-mix(in srgb, var(--tint) 14%, transparent); color: var(--tint); }

    /* ---------- Fields ---------- */
    input, select {
      width: 100%; height: 48px; padding: 0 14px;
      background: var(--field); border: 1.5px solid transparent; border-radius: var(--r-md);
      font-size: 16px; outline: none; min-width: 0;
      transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
    }
    input::placeholder { color: var(--muted); opacity: 0.75; }
    input:focus, select:focus {
      border-color: var(--tint); background: var(--card);
      box-shadow: 0 0 0 3.5px color-mix(in srgb, var(--tint) 14%, transparent);
    }
    html.dark select { color-scheme: dark; }
    .center-inp { text-align: center; }
    .field-group { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .field-label { font-size: 0.8rem; font-weight: 750; color: var(--muted); }

    /* ---------- Buttons ---------- */
    .add-btn {
      height: 48px; padding: 0 20px; border-radius: 15px; white-space: nowrap;
      background: var(--tint); color: var(--tint-fg);
      font-size: 0.92rem; font-weight: 850;
      transition: transform 0.15s var(--ease), opacity 0.15s;
    }
    .add-btn:active { transform: scale(0.97); }
    .secondary-btn {
      width: 100%; height: 48px; border-radius: 15px;
      background: var(--btn-bg); color: var(--text);
      font-size: 0.87rem; font-weight: 800;
      transition: transform 0.15s var(--ease);
    }
    .secondary-btn:active { transform: scale(0.98); }
    .danger-btn {
      height: 40px; padding: 0 15px; border-radius: 13px; white-space: nowrap;
      background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger);
      font-size: 0.84rem; font-weight: 800;
      transition: transform 0.15s var(--ease), background 0.15s, color 0.15s;
    }
    .danger-btn:active { transform: scale(0.97); }
    .danger-btn.confirming { background: var(--danger); color: #fff; }
    #wipeDataSection .danger-btn { width: 100%; height: 48px; background: var(--danger); color: #fff; }
    .close-btn {
      width: 36px; height: 36px; flex: 0 0 auto;
      display: grid; place-items: center; border-radius: 50%;
      background: var(--btn-bg); color: var(--muted); font-size: 0.84rem;
      transition: transform 0.15s var(--ease);
    }
    .close-btn:active { transform: scale(0.92); }
    .act-btn {
      width: 36px; height: 36px; flex: 0 0 auto;
      display: grid; place-items: center; border-radius: 12px;
      transition: background 0.15s, transform 0.12s var(--ease);
    }
    .act-btn:active { transform: scale(0.9); }
    .act-btn:hover { background: var(--folder-bg); }
    .act-btn svg { width: 19px; height: 19px; fill: var(--muted); }
    .actions { display: flex; align-items: center; gap: 2px; flex: 0 0 auto; }

    /* ---------- Custom dropdown ---------- */
    .custom-dd { position: relative; min-width: 0; }
    .custom-dd-trigger {
      width: 100%; height: 48px; padding: 0 14px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      background: var(--field); border: 1.5px solid transparent; border-radius: var(--r-md);
      font-size: 16px; text-align: start; cursor: pointer;
      transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
    }
    .custom-dd.open { z-index: 1200; }
    .custom-dd.open .custom-dd-trigger {
      border-color: var(--tint); background: var(--card);
      box-shadow: 0 0 0 3.5px color-mix(in srgb, var(--tint) 14%, transparent);
    }
    .custom-dd-label { display: inline-flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .custom-dd-arrow {
      width: 16px; height: 16px; flex: 0 0 auto;
      fill: none; stroke: var(--muted); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round;
      transition: transform 0.22s var(--ease), stroke 0.18s;
    }
    .custom-dd.open .custom-dd-arrow { transform: rotate(180deg); stroke: var(--tint); }
    .custom-dd-menu {
      position: absolute; top: calc(100% + 6px); inset-inline: 0; z-index: 1201;
      display: none; max-height: min(280px, 45vh); overflow-y: auto;
      background: var(--card); border: 1px solid var(--border); border-radius: var(--r-md);
      box-shadow: var(--menu-shadow); padding: 5px;
    }
    .custom-dd.open .custom-dd-menu { display: block; animation: popIn 0.18s var(--ease); }
    .custom-dd-opt {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 11px 12px; border-radius: 11px; font-size: 0.92rem; cursor: pointer;
    }
    .custom-dd-opt:hover { background: var(--folder-bg); }
    .custom-dd-opt.selected { color: var(--tint); font-weight: 800; background: color-mix(in srgb, var(--tint) 9%, transparent); }

    /* ---------- Category toolbar ---------- */
    .cat-toolbar { display: flex; align-items: flex-start; gap: 7px; margin-bottom: 11px; }
    .cat-bar {
      flex: 1 1 auto; min-width: 0;
      display: flex; gap: 7px; overflow-x: auto; padding-bottom: 2px;
      scrollbar-width: none; cursor: grab;
    }
    .cat-bar::-webkit-scrollbar { display: none; }
    .cat-bar.dragging-scroll { cursor: grabbing; }
    .cat-pill {
      flex: 0 0 auto; height: 40px; padding: 0 14px;
      display: inline-flex; align-items: center; gap: 5px;
      background: var(--card); border: 1px solid var(--border); border-radius: 999px;
      font-size: 0.82rem; font-weight: 750; white-space: nowrap;
      transition: background 0.18s, color 0.18s, border-color 0.18s, transform 0.15s var(--ease);
    }
    .cat-pill:active { transform: scale(0.96); }
    .cat-pill.active { background: var(--tint); border-color: var(--tint); color: var(--tint-fg); }
    .cat-mini-icon { width: 15px; height: 15px; display: inline-grid; place-items: center; opacity: 0.75; }
    .cat-mini-icon svg { width: 13px; height: 13px; fill: currentColor; }
    .cat-action-btn {
      flex: 0 0 auto; height: 40px; padding: 0 12px;
      display: inline-flex; align-items: center; gap: 6px;
      background: var(--card); border: 1px solid var(--border); border-radius: 999px;
      font-size: 0.79rem; font-weight: 750; white-space: nowrap;
      transition: background 0.18s, color 0.18s, border-color 0.18s;
    }
    .cat-action-btn svg { width: 15px; height: 15px; fill: currentColor; }
    .cat-action-btn.dashed { border-style: dashed; background: transparent; color: var(--muted); }
    .cat-action-btn.active-panel { background: var(--tint); border-color: var(--tint); color: var(--tint-fg); }
    .sub-bar-box {
      display: none; gap: 7px; margin-bottom: 12px;
      background: var(--card); border: 1px solid var(--border); border-radius: var(--r-md);
      box-shadow: var(--shadow); padding: 10px;
    }
    .sub-bar-box.open { display: flex; animation: fadeUp 0.2s var(--ease); }
    #newCatBox.open { align-items: center; }
    #newCatBox input { flex: 1; }
    .sort-options-grid { display: flex; flex-wrap: wrap; gap: 7px; }
    .sort-chip {
      height: 37px; padding: 0 13px; border-radius: 999px;
      background: var(--folder-bg); font-size: 0.79rem; font-weight: 750; color: var(--muted);
      transition: background 0.18s, color 0.18s;
    }
    .sort-chip.active { background: var(--tint); color: var(--tint-fg); }

    /* ---------- Folders: one card, grouped rows ---------- */
    .list { display: flex; flex-direction: column; gap: 13px; }
    .folder-box {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow); overflow: hidden;
      animation: fadeUp 0.24s var(--ease);
    }
    .folder-header {
      display: flex; align-items: center; gap: 10px;
      padding: 13px 15px; cursor: pointer; user-select: none;
    }
    .folder-drag-handle { color: var(--muted); cursor: grab; font-size: 0.92rem; padding: 2px; touch-action: none; flex: 0 0 auto; }
    .folder-tile {
      width: 39px; height: 39px; flex: 0 0 auto;
      display: grid; place-items: center;
      background: var(--folder-bg); border-radius: 13px; font-size: 1.02rem;
    }
    .folder-head-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    .folder-name { font-size: 0.96rem; font-weight: 850; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .folder-sub { font-size: 0.75rem; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; }
    .folder-cost-sub { color: var(--muted); font-weight: 700; }
    .folder-title-wrap { display: flex; align-items: center; gap: 7px; min-width: 0; }
    .folder-edit-btn {
      width: 31px; height: 31px; flex: 0 0 auto;
      display: grid; place-items: center; border-radius: 10px;
      background: var(--btn-bg); color: var(--muted); font-size: 0.8rem;
    }
    .folder-count {
      width: 31px; height: 31px; flex: 0 0 auto;
      display: grid; place-items: center; border-radius: 50%;
      background: var(--folder-bg); color: var(--muted);
    }
    .chevron-icon { display: inline-block; font-size: 0.7rem; transition: transform 0.25s var(--ease); }
    .folder-box.collapsed .chevron-icon { transform: rotate(-90deg); }
    .folder-items { display: flex; flex-direction: column; }
    .folder-box.collapsed .folder-items { display: none; }
    .sortable-ghost { opacity: 0.35; }
    .sortable-drag { box-shadow: var(--menu-shadow); }

    /* ---------- Item rows ---------- */
    .item {
      padding: 12px 15px; cursor: pointer;
      animation: itemIn 0.18s var(--ease);
      transition: background 0.18s;
    }
    .folder-items > .item + .item { border-top: 1px solid var(--border); }
    .folder-items > .item.expanded { background: color-mix(in srgb, var(--folder-bg) 55%, transparent); }
    .item.ltr-item { direction: ltr; }
    .item.rtl-item { direction: rtl; }
    .item-main { display: flex; align-items: flex-start; gap: 12px; }
    .status-toggle-btn {
      width: 31px; height: 31px; flex: 0 0 auto; margin-top: 1px;
      display: grid; place-items: center; border-radius: 50%;
      border: 2.2px solid var(--check-ring);
      background: color-mix(in srgb, var(--muted) 10%, transparent); color: transparent;
      transition: background 0.18s, border-color 0.18s, transform 0.12s var(--ease);
    }
    button.status-toggle-btn:active { transform: scale(0.88); }
    button.status-toggle-btn:hover { border-color: var(--success); }
    .status-toggle-btn svg { width: 16px; height: 16px; fill: #fff; }
    .item.done .status-toggle-btn { background: var(--success); border-color: var(--success); }
    .item-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; column-gap: 8px; row-gap: 3px; }
    .title-wrap { min-width: 0; }
    .item .title { font-size: 0.95rem; font-weight: 700; line-height: 1.5; word-break: break-word; }
    .item.done .title { text-decoration: line-through; color: var(--muted); }
    .item-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
    .meta-badge {
      display: inline-flex; align-items: center;
      background: var(--folder-bg); color: var(--muted);
      padding: 2.5px 8px; border-radius: 999px; font-size: 0.69rem; font-weight: 800; white-space: nowrap;
    }
    .folder-items > .item .meta-badge { background: color-mix(in srgb, var(--muted) 13%, transparent); }
    .meta-badge.price-tag { background: color-mix(in srgb, var(--success) 13%, transparent); color: var(--success); }
    .note-indicator { font-size: 0.84rem; }
    .item-side { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .item-price { font-size: 0.89rem; font-weight: 850; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .item-chev {
      width: 16px; height: 16px;
      fill: none; stroke: var(--muted); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round;
      transition: transform 0.25s var(--ease);
    }
    .item.expanded .item-chev { transform: rotate(180deg); }
    .item-details-panel {
      display: none; margin-top: 10px;
      background: var(--folder-bg); border-radius: 13px;
      padding: 9px 12px; font-size: 0.78rem; line-height: 1.9; color: var(--muted);
    }
    .item.expanded .item-details-panel { display: block; animation: fadeUp 0.18s var(--ease); }
    .item-details-panel b { color: var(--text); }
    .item-actions { display: none; gap: 8px; margin-top: 11px; }
    .item.expanded .item-actions { display: flex; animation: fadeUp 0.18s var(--ease); }
    .mini-btn {
      flex: 1; height: 41px;
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      border-radius: 12px; background: var(--card);
      border: 1px solid var(--border);
      transition: transform 0.12s var(--ease), background 0.15s;
    }
    .mini-btn:active { transform: scale(0.96); }
    .mini-btn svg { width: 18px; height: 18px; fill: var(--muted); }
    .mini-btn.danger { background: color-mix(in srgb, var(--danger) 9%, transparent); border-color: transparent; }
    .mini-btn.danger svg { fill: var(--danger); }
    .empty, .history-empty, .empty-cat {
      text-align: center; color: var(--muted);
      font-size: 0.88rem; font-weight: 600; line-height: 1.95;
      padding: 32px 16px;
      border: 1.5px dashed var(--border); border-radius: var(--r-lg);
      background: color-mix(in srgb, var(--card) 55%, transparent);
    }

    /* ---------- Modals \u2192 bottom sheets ---------- */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 300;
      display: none; align-items: flex-end; justify-content: center;
      background: rgba(8, 8, 12, 0.55);
      backdrop-filter: blur(8px) saturate(1.2);
      -webkit-backdrop-filter: blur(8px) saturate(1.2);
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      width: 100%; max-width: 500px; max-height: 92dvh; overflow-y: auto;
      display: flex; flex-direction: column; gap: 12px;
      background: var(--bg); border: 1px solid var(--border); border-bottom: 0;
      border-radius: 28px 28px 0 0;
      padding: 16px 17px calc(18px + env(safe-area-inset-bottom, 0px));
      box-shadow: var(--menu-shadow);
      animation: sheetUp 0.32s var(--ease);
    }
    .modal::before {
      content: ""; flex: 0 0 auto;
      width: 40px; height: 4.5px; border-radius: 999px;
      background: var(--border); margin: -6px auto 2px;
    }
    @media (min-width: 560px) {
      .modal-backdrop { align-items: center; padding: 16px; }
      .modal { border-radius: 28px; border-bottom: 1px solid var(--border); animation: popIn 0.24s var(--ease); }
      .modal::before { display: none; }
    }
    .modal-header {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      font-size: 1.06rem; font-weight: 850;
    }
    .modal-header > span:first-child { min-width: 0; }

    /* ---------- Full-page views (history / catalog / settings) ---------- */
    body.page-view-active .app-container { height: 0; min-height: 0; margin: 0; padding: 0 !important; }
    body.page-view-active .app-container > :not(.top-nav) { display: none !important; }
    .modal-backdrop.page-view {
      display: block !important; position: relative; inset: auto; z-index: 1;
      width: 100%;
      min-height: calc(100dvh - 78px - env(safe-area-inset-top, 0px));
      padding: calc(12px + env(safe-area-inset-top, 0px)) 14px calc(112px + env(safe-area-inset-bottom, 0px));
      background: transparent; backdrop-filter: none; -webkit-backdrop-filter: none;
    }
    .modal-backdrop.page-view .modal {
      width: 100%; max-width: 520px; height: auto; min-height: 0; max-height: none;
      margin: 0 auto; overflow: visible;
      background: transparent; border: 0; border-radius: 0;
      padding: 2px 0 18px; box-shadow: none;
      animation: fadeUp 0.24s var(--ease);
    }
    .modal-backdrop.page-view .modal::before { display: none; }
    .modal-backdrop.page-view .modal-header { justify-content: flex-start; margin-bottom: 2px; }
    .modal-backdrop.page-view .modal-header .close-btn { display: none; }

    /* ---------- Settings ---------- */
    .settings-card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow);
      padding: 16px; display: flex; flex-direction: column; gap: 13px;
    }
    .settings-card-header { font-size: 0.96rem; font-weight: 850; }
    .setting-block { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    .setting-label { font-size: 0.8rem; font-weight: 750; color: var(--muted); }
    .setting-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .setting-row + .setting-row { border-top: 1px solid var(--border); padding-top: 13px; }
    .setting-row-info { min-width: 0; }
    .setting-row-title { font-size: 0.89rem; font-weight: 700; line-height: 1.65; }
    .setting-row-desc { display: block; font-size: 0.72rem; color: var(--muted); font-weight: 600; margin-top: 3px; line-height: 1.6; }
    .agent-api-status { font-size: 0.8rem; font-weight: 750; color: var(--muted); line-height: 1.7; }
    .agent-api-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
    .agent-api-input-row { display: flex; gap: 8px; min-width: 0; }
    .agent-api-input {
      flex: 1 1 auto; min-width: 0; height: 44px; padding: 0 12px;
      direction: ltr; text-align: left; font-family: ui-monospace, monospace; font-size: 0.72rem;
      background: var(--folder-bg); color: var(--text); border: 1px solid var(--border); border-radius: 13px;
    }
    .agent-api-copy-btn {
      flex: 0 0 auto; height: 44px; padding: 0 14px; border-radius: 13px;
      background: var(--btn-bg); color: var(--text); font-size: 0.8rem; font-weight: 800;
    }
    .agent-api-token-box[hidden] { display: none !important; }
    .agent-api-actions { display: flex; gap: 8px; }
    .agent-api-actions .secondary-btn { flex: 1 1 0; width: auto; }
    .agent-api-actions .danger-btn { flex: 1 1 0; height: 48px; border-radius: 15px; }
    .seg-group {
      display: flex; gap: 3px; padding: 3px;
      background: var(--folder-bg); border-radius: 14px;
    }
    .seg-btn {
      flex: 1 1 0; min-width: 0; height: 39px; padding: 0 8px; border-radius: 11px;
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      font-size: 0.81rem; font-weight: 750; color: var(--muted); white-space: nowrap;
      transition: background 0.18s, color 0.18s, box-shadow 0.18s, transform 0.12s var(--ease);
    }
    .seg-btn:active { transform: scale(0.97); }
    .seg-btn.active { background: var(--card); color: var(--text); box-shadow: 0 1px 4px rgba(16, 16, 24, 0.14); }
    html.dark .seg-btn.active { background: #2c2c33; }
    .color-row { display: flex; flex-wrap: wrap; gap: 10px; }
    .color-swatch {
      width: 37px; height: 37px; border-radius: 50%; cursor: pointer;
      border: 1px solid var(--border);
      transition: transform 0.15s var(--ease), box-shadow 0.15s;
    }
    .color-swatch:active { transform: scale(0.9); }
    .color-swatch.active { box-shadow: 0 0 0 2.5px var(--card), 0 0 0 5px var(--tint); }
    .mono-swatch { background: linear-gradient(135deg, #111318 50%, #f5f5f7 50%); }
    .switch { position: relative; flex: 0 0 auto; width: 51px; height: 31px; display: inline-block; }
    .switch input { position: absolute; opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute; inset: 0; border-radius: 999px; cursor: pointer;
      background: var(--btn-bg); transition: background 0.22s var(--ease);
    }
    .slider::before {
      content: ""; position: absolute; top: 3px; inset-inline-start: 3px;
      width: 25px; height: 25px; border-radius: 50%;
      background: #fff; box-shadow: 0 1px 4px rgba(16, 16, 24, 0.3);
      transition: transform 0.22s var(--ease);
    }
    .switch input:checked + .slider { background: var(--tint); }
    [dir="ltr"] .switch input:checked + .slider::before { transform: translateX(20px); }
    [dir="rtl"] .switch input:checked + .slider::before { transform: translateX(-20px); }
    .partner-row {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 0; border-bottom: 1px solid var(--border);
      font-size: 0.89rem; font-weight: 700;
    }
    .partner-row:last-child { border-bottom: 0; }
    .partner-actions { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }

    /* ---------- History ---------- */
    .history-modal-actions { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
    #historyModal .danger-btn { height: 35px; padding: 0 12px; font-size: 0.79rem; border-radius: 11px; }
    .history-toolbar { min-width: 0; }
    .history-filter-card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow);
      padding: 13px; display: flex; flex-direction: column; gap: 10px;
    }
    .history-filter-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
    .history-filter-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
    .history-filter-field > span { font-size: 0.72rem; font-weight: 750; color: var(--muted); }
    .history-filter-field input, .history-filter-field select { height: 44px; font-size: 15px; }
    .history-filter-field.full, .full { grid-column: 1 / -1; }
    .history-date-range { display: none; grid-template-columns: 1fr 1fr; gap: 9px; }
    .history-date-range.open { display: grid; }
    .history-date-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; font-size: 0.72rem; font-weight: 750; color: var(--muted); }
    .history-date-field input { height: 44px; font-size: 15px; }
    .history-toolbar-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.75rem; color: var(--muted); }
    .history-reset-btn {
      height: 33px; padding: 0 12px; border-radius: 999px;
      background: var(--folder-bg); font-size: 0.75rem; font-weight: 750; color: var(--muted);
    }
    .history-list { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    #historyModal.page-view .history-list { max-height: none; overflow-y: visible; padding: 2px 2px 10px; }
    .history-card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-md); box-shadow: var(--shadow);
      padding: 12px 14px; animation: itemIn 0.18s var(--ease);
    }
    .history-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 5px; }
    .history-badge {
      padding: 4px 10px; border-radius: 999px;
      font-size: 0.69rem; font-weight: 850; white-space: nowrap;
      background: var(--folder-bg); color: var(--muted);
    }
    .history-badge.bought, .history-badge.completed { background: color-mix(in srgb, var(--success) 14%, transparent); color: var(--success); }
    .history-badge.added { background: color-mix(in srgb, var(--info) 13%, transparent); color: var(--info); }
    .history-badge.edited { background: color-mix(in srgb, var(--warning) 15%, transparent); color: var(--warning); }
    .history-badge.deleted { background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger); }
    .history-time { font-size: 0.71rem; font-weight: 700; color: var(--muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .history-title { font-size: 0.91rem; font-weight: 750; line-height: 1.55; word-break: break-word; }
    .history-meta { font-size: 0.77rem; color: var(--muted); margin-top: 3px; line-height: 1.85; }

    /* ---------- Archive ---------- */
    #archiveModal.page-view .history-list { max-height: none; overflow-y: visible; padding: 2px 2px 10px; }
    .archive-summary { display: flex; flex-wrap: wrap; gap: 2px 14px; align-items: center; justify-content: center; margin-bottom: 10px; padding: 2px 4px; font-size: 0.78rem; color: var(--muted); font-weight: 650; }
    .archive-summary b { color: var(--text); font-weight: 800; }
    .archive-entry-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .archive-entry-top .history-title { flex: 1 1 auto; min-width: 0; }
    .archive-toolbar { display: flex; gap: 8px; align-items: center; }
    .archive-toolbar .archive-search-field { flex: 1 1 0; min-width: 0; }
    .archive-toolbar .archive-search-field span { display: none; }
    .archive-filter-toggle { position: relative; flex: 0 0 auto; height: 40px; padding: 0 14px; border-radius: 999px; background: var(--folder-bg); color: var(--text); font-size: 0.8rem; font-weight: 750; border: 1px solid transparent; cursor: pointer; display: flex; align-items: center; gap: 6px; }
    .archive-filter-toggle.active { background: var(--chip-active-bg); color: var(--chip-active-text); }
    .archive-filter-toggle.has-filters { border-color: var(--chip-active-bg); }
    .arch-filter-badge { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--danger); color: #fff; font-size: 0.65rem; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
    .arch-filter-badge[hidden] { display: none; }
    #archiveFilterBody { display: flex; flex-direction: column; gap: 10px; }
    #archiveFilterBody[hidden] { display: none; }
    #historyFilterBody { display: flex; flex-direction: column; gap: 10px; }
    #historyFilterBody[hidden] { display: none; }
    .archive-scope-row { display: flex; gap: 8px; margin-bottom: 10px; }
    .archive-scope-row .sort-chip { flex: 1 1 0; min-width: 0; justify-content: center; padding: 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.78rem; }
    .archive-chip-group { display: flex; flex-direction: column; gap: 6px; }
    .archive-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .archive-chips .sort-chip { flex: 0 0 auto; height: 32px; padding: 0 12px; font-size: 0.78rem; }
    .archive-month { font-size: 0.85rem; font-weight: 850; margin: 16px 2px 8px; color: var(--muted); }
    .archive-footer-actions { display: flex; gap: 8px; }
    .history-reset-btn.danger { background: color-mix(in srgb, var(--danger) 10%, transparent); color: var(--danger); }
    .archive-sec-title { font-size: 0.9rem; font-weight: 850; margin: 6px 2px 8px; }
    .archive-entry-actions { display: flex; gap: 8px; margin-top: 9px; }
    .archive-entry-actions .mini-btn { height: 34px; padding: 0 12px; font-size: 0.8rem; border-radius: 10px; }

    /* ---------- Catalog / price bank: one grouped card ---------- */
    .catalog-list {
      display: flex; flex-direction: column;
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow);
      padding: 2px 15px;
    }
    .catalog-list > .empty { border: 0; background: transparent; }
    .catalog-row {
      display: flex; align-items: center; gap: 10px;
      padding: 13px 0; animation: itemIn 0.18s var(--ease);
    }
    .catalog-row + .catalog-row { border-top: 1px solid var(--border); }
    .catalog-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .catalog-title { font-size: 0.92rem; font-weight: 750; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .catalog-sub { font-size: 0.73rem; color: var(--muted); }
    .catalog-price-tag {
      flex: 0 0 auto; padding: 5px 11px; border-radius: 999px;
      background: color-mix(in srgb, var(--success) 13%, transparent); color: var(--success);
      font-size: 0.83rem; font-weight: 850; white-space: nowrap; font-variant-numeric: tabular-nums;
    }
    .catalog-form-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 8px; width: 100%; }

    /* ---------- Community & donate ---------- */
    .community-Section { min-width: 0; }
    .comm-links { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
    .comm-link {
      display: inline-flex; align-items: center; gap: 7px;
      height: 39px; padding: 0 15px;
      background: var(--card); border: 1px solid var(--border); border-radius: 999px;
      font-size: 0.81rem; font-weight: 750; color: var(--text); text-decoration: none;
      transition: border-color 0.18s, transform 0.15s var(--ease);
    }
    .comm-link:active { transform: scale(0.96); }
    .comm-link svg { width: 16px; height: 16px; fill: var(--text); }
    .comm-link.active-tab { border-color: var(--tint); color: var(--tint); }
    .donate-card {
      display: none; flex-direction: column; align-items: center; gap: 11px;
      margin-top: 10px; padding: 17px;
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--r-lg); box-shadow: var(--shadow);
    }
    .donate-card.open { display: flex; animation: fadeUp 0.22s var(--ease); }
    .qr-box { position: relative; background: #fff; padding: 10px; border-radius: 18px; }
    .qr-box img { width: 168px; height: 168px; display: block; border-radius: 10px; }
    .ton-badge {
      position: absolute; bottom: -8px; inset-inline-end: -8px;
      width: 36px; height: 36px; border-radius: 50%;
      display: grid; place-items: center;
      background: #0098ea; border: 2.5px solid var(--card);
    }
    .ton-badge svg { width: 18px; height: 18px; fill: #fff; }
    .wallet-addr-box {
      direction: ltr; text-align: center; word-break: break-all;
      font-family: ui-monospace, monospace; font-size: 0.68rem; line-height: 1.7;
      background: var(--folder-bg); border-radius: 11px; padding: 9px 11px; width: 100%;
    }
    .copy-wallet-btn {
      width: 100%; height: 48px; border-radius: 15px;
      background: var(--tint); color: var(--tint-fg);
      font-size: 0.89rem; font-weight: 850;
      transition: transform 0.15s var(--ease);
    }
    .copy-wallet-btn:active { transform: scale(0.98); }
    .ton-note { margin: 0; font-size: 0.73rem; color: var(--muted); text-align: center; }
    .credits-footer { text-align: center; color: var(--muted); font-size: 0.73rem; line-height: 1.95; padding: 4px 0 2px; }
    .credits-footer b { color: var(--text); }

    /* ---------- Scrollbars ---------- */
    .modal::-webkit-scrollbar, .custom-dd-menu::-webkit-scrollbar, .history-list::-webkit-scrollbar { width: 5px; }
    .modal::-webkit-scrollbar-thumb, .custom-dd-menu::-webkit-scrollbar-thumb, .history-list::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }

    /* ---------- Small screens ---------- */
    @media (max-width: 380px) {
      .tab, .nav-btn { font-size: 0.6rem; }
      .nav-item-icon svg { width: 21px; height: 21px; }
      .form-grid-meta { grid-template-columns: minmax(56px, 22%) minmax(74px, 28%) minmax(0, 1fr); }
      .history-filter-grid { grid-template-columns: 1fr; }
      .history-filter-field.full { grid-column: auto; }
      .catalog-form-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .catalog-form-grid .add-btn { grid-column: 1 / -1; }
      .brand-name { font-size: 1.02rem; }
    }
    /* ---------- Animated tab icons (play when a tab becomes active) ---------- */
    @keyframes iconCart { 0% { transform: translateY(0) rotate(0deg); } 30% { transform: translateY(-3.5px) rotate(-5deg); } 55% { transform: translateY(0.5px) rotate(3deg); } 78% { transform: translateY(-1.5px) rotate(-1.5deg); } 100% { transform: translateY(0) rotate(0deg); } }
    @keyframes iconPop { 0% { transform: scale(1); } 35% { transform: scale(1.22) rotate(-3deg); } 65% { transform: scale(0.94); } 100% { transform: scale(1); } }
    @keyframes iconSpinBack { 0% { transform: rotate(0deg); } 100% { transform: rotate(-360deg); } }
    @keyframes iconSlide { 0% { transform: translateX(0); } 30% { transform: translateX(1.8px); } 60% { transform: translateX(-1.4px); } 100% { transform: translateX(0); } }
    .nav-item-icon svg { transform-origin: 50% 50%; }
    #tabShopping.active .nav-item-icon svg { animation: iconCart 0.55s var(--ease); }
    #tabTasks.active .nav-item-icon svg { animation: iconPop 0.45s var(--ease); }
    #btnOpenHistory.active .nav-item-icon svg { animation: iconSpinBack 0.6s var(--ease); }
    #btnOpenArchive.active .nav-item-icon svg { animation: iconSpinBack 0.6s var(--ease); }
    #btnOpenSettings .nav-item-icon svg { fill: none; stroke: currentColor; stroke-width: 2.1; stroke-linecap: round; }
    #btnOpenSettings .nav-item-icon svg circle { fill: var(--tab-bg); }
    #btnOpenSettings.active .nav-item-icon svg { animation: iconSlide 0.5s var(--ease); }
    .tab:active .nav-item-icon svg, .nav-btn:active .nav-item-icon svg { transform: scale(0.85); }

    /* ---------- Responsive: tablets, iPad & desktop (Telegram Windows) ---------- */
    @media (min-width: 700px) {
      body { font-size: 15.5px; }
      .app-container { max-width: 680px; padding-inline: 20px; }
      .modal-backdrop.page-view .modal { max-width: 680px; }
      .top-nav { width: min(calc(100vw - 24px), 600px); }
    }
    @media (min-width: 1024px) {
      .app-container { max-width: 1080px; padding-inline: 24px; }
      .board-layout { display: grid; grid-template-columns: 350px minmax(0, 1fr); gap: 20px; align-items: start; }
      .compose-column { position: sticky; top: calc(14px + env(safe-area-inset-top, 0px)); }
      .modal-backdrop.page-view { padding-inline: 24px; }
      .modal-backdrop.page-view .modal { max-width: 880px; }
      .top-nav { width: min(calc(100vw - 24px), 640px); }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  </style>
</head>
<body>
<div class="app-container">
    <div class="top-nav">
      <div class="tabs">
        <button type="button" class="tab active" id="tabShopping" data-act="switch-tab" data-val="shopping"><span class="nav-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 3.4h2.1c.6 0 1.1.4 1.2 1l.5 2.1h14a1 1 0 0 1 1 1.3l-2.2 7.5a2 2 0 0 1-1.9 1.4H8a2 2 0 0 1-2-1.6L4.5 5.4H2.6a1 1 0 1 1 0-2Z"/><path d="M8.3 11h9.4l-.8 2.7H8.8L8.3 11Z" fill="var(--tab-bg)"/><circle cx="9" cy="20" r="1.7"/><circle cx="18" cy="20" r="1.7"/></svg></span><span class="tab-lbl" id="lblNavShop">\u062E\u0631\u06CC\u062F</span><span class="badge" id="countShopping">0</span></button>
        <button type="button" class="tab" id="tabTasks" data-act="switch-tab" data-val="tasks"><span class="nav-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H6.7A2.7 2.7 0 0 0 4 5.7v13.6A2.7 2.7 0 0 0 6.7 22h10.6a2.7 2.7 0 0 0 2.7-2.7V5.7A2.7 2.7 0 0 0 17.3 3H16v2H8V3Z"/><path d="M9 2h6a1 1 0 0 1 1 1v3H8V3a1 1 0 0 1 1-1Z"/><path class="nav-icon-cutout" d="M8 10h8v1.5H8zm0 4h8v1.5H8zm0 4h5v1.5H8z"/></svg></span><span class="tab-lbl" id="lblNavTasks">\u06A9\u0627\u0631\u0647\u0627</span><span class="badge" id="countTasks">0</span></button>
      </div>
      <div class="nav-actions">
        <button type="button" class="nav-btn" id="btnOpenHistory" data-act="open-history" title="\u062A\u0627\u0631\u06CC\u062E\u0686\u0647 / History"><span class="nav-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 1-9.1 5.8L1 6h5v5L4.6 9.6A7.5 7.5 0 1 0 12 4.5V2Z"/><circle class="nav-icon-cutout" cx="12" cy="12" r="6.8"/><path d="M11 7h2v5.1l3.1 1.8-1 1.7-4.1-2.4V7Z"/></svg></span><span class="nav-item-label" id="lblNavHistory">\u062A\u0627\u0631\u06CC\u062E\u0686\u0647</span></button>
        <button type="button" class="nav-btn" id="btnOpenArchive" data-act="open-archive" title="\u0622\u0631\u0634\u06CC\u0648 / Archive"><span class="nav-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18l-1.6 18H4.6L3 3Zm4 4v2h10V7H7Zm0 5v2h7v-2H7Z"/></svg></span><span class="nav-item-label" id="lblNavArchive">\u0622\u0631\u0634\u06CC\u0648</span></button>
        <button type="button" class="nav-btn" id="btnOpenSettings" data-act="open-settings" title="\u062A\u0646\u0638\u06CC\u0645\u0627\u062A / Settings"><span class="nav-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.2h8.2M18.4 7.2H20M4 12h2.6M12.8 12H20M4 16.8h10.6M18.8 16.8H20"/><circle cx="15.2" cy="7.2" r="2.4"/><circle cx="9.6" cy="12" r="2.4"/><circle cx="15.8" cy="16.8" r="2.4"/></svg></span><span class="nav-item-label" id="lblNavSettings">\u062A\u0646\u0638\u06CC\u0645\u0627\u062A</span></button>
      </div>
    </div>
    <main class="main-content">
      <div class="budget-bar" id="budgetBar">
        <div class="budget-summary" data-act="toggle-date-filter"><div class="budget-stats"><span class="stat-chip spent" id="lblTotalSpent">\u{1F7E2} \u062E\u0631\u062C\u200C\u0634\u062F\u0647: 0</span><span class="stat-chip pending" id="lblTotalPending">\u{1F534} \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F: 0</span></div><span class="filter-toggle-btn" id="lblDateRangeBtn">\u{1F4C5} \u0641\u06CC\u0644\u062A\u0631 \u25BE</span></div>
        <div class="date-filter-panel" id="dateFilterPanel"><div class="quick-date-btns"><button type="button" class="q-btn active" id="qBtnMonth" data-act="quick-date" data-val="month">\u0627\u06CC\u0646 \u0645\u0627\u0647</button><button type="button" class="q-btn" id="qBtnAll" data-act="quick-date" data-val="all">\u0647\u0645\u0647 \u062A\u0627\u0631\u06CC\u062E\u200C\u0647\u0627</button></div><div class="date-row"><span id="lblFromDate">\u0627\u0632:</span><input type="text" id="filterStartDate" class="date-picker-input" readonly data-act="open-date-picker" data-target="filterStartDate" placeholder="\u2014" /><span id="lblToDate">\u062A\u0627:</span><input type="text" id="filterEndDate" class="date-picker-input" readonly data-act="open-date-picker" data-target="filterEndDate" placeholder="\u2014" /></div><div class="months-breakdown-title" id="lblMonthsTitle">\u{1F4CA} \u0644\u06CC\u0633\u062A \u0645\u0627\u0647\u200C\u0647\u0627 (\u0645\u062C\u0645\u0648\u0639 \u062E\u0631\u06CC\u062F \u0647\u0631 \u0645\u0627\u0647):</div><div class="months-grid" id="monthsBreakdownGrid"></div></div>
      </div>
      <div class="board-heading">
        <div class="board-heading-title"><span class="board-heading-icon"><svg id="boardHeadingIcon" viewBox="0 0 24 24"><path d="M3 3h18l-1.6 18H4.6L3 3Zm4 4v2h10V7H7Zm0 5v2h7v-2H7Z"/></svg></span><div><h1 id="boardTitle">\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F</h1><span class="board-caption" id="boardCount">0</span></div><div class="brand-actions"><button type="button" class="brand-action" id="btnOpenCatalog" data-act="open-catalog" title="Price database" aria-label="Price database"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 12.1 12 20.8a1.7 1.7 0 0 1-2.4 0L2.5 13.7V3.5h10.2l8 8a.4.4 0 0 1 0 .6Z"/><circle cx="7.4" cy="7.4" r="1.7"/></svg><span id="lblNavCatalog">\u0642\u06CC\u0645\u062A</span></button><a class="brand-action" id="myOwnBotBtn" href="https://t.me/${safeBotUser}?start=welcome" style="display:none;" title="My List" aria-label="My List"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 14 5H10l2-3ZM5 7h14a3 3 0 0 1 3 3v7a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-7a3 3 0 0 1 3-3Z"/><circle cx="8.5" cy="12" r="1.2"/><circle cx="15.5" cy="12" r="1.2"/></svg><span id="lblNavBot">\u0631\u0628\u0627\u062A</span></a></div></div>
      </div>
      <div class="board-bar" id="boardBar" hidden></div>
      <div class="board-layout">
        <section class="compose-column">
          <div class="compose-card"><div class="compose-card-heading"><span id="lblComposeTitle">\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u0648\u0631\u062F</span><button type="button" class="quick-add-toggle" id="quickAddToggle" data-act="toggle-add-form" aria-expanded="false"><span class="quick-add-plus">+</span><span id="lblQuickAdd">\u0627\u0641\u0632\u0648\u062F\u0646</span></button></div>
            <div class="form-box collapsed" id="addFormBox">
              <div class="form-heading"><strong id="lblFormHeading">\u0645\u0648\u0631\u062F \u062C\u062F\u06CC\u062F</strong><button type="button" class="form-close" data-act="toggle-add-form" aria-label="Close">\u2715</button></div>
              <div class="form-grid-top" id="formTopRow"><input type="text" id="newItem" maxlength="160" autocomplete="off" /><div class="custom-dd" id="dd_newCategory"></div></div>
              <div class="form-grid-meta" id="shopMetaRow"><input type="number" id="newCount" class="center-inp" min="0.01" max="1000000" step="any" placeholder="\u0645\u0642\u062F\u0627\u0631 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)" /><div class="custom-dd" id="dd_newUnit"></div><input type="number" id="newPrice" min="0" max="1000000000000" step="any" placeholder="\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)" /></div>
              <div class="task-date-row" id="taskDateRow" style="display:none;"><label id="lblTaskDate">\u{1F4C5} \u062A\u0627\u0631\u06CC\u062E \u06A9\u0627\u0631 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)</label><input type="hidden" id="newTaskDate" /><button type="button" class="task-date-trigger" id="taskDateTrigger" data-act="open-date-picker" data-target="newTaskDate"><span id="lblTaskDateValue" class="task-date-placeholder">\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0627\u0631\u06CC\u062E</span><span class="task-date-trigger-icon">\u{1F4C5}</span></button><button type="button" class="task-date-clear" id="btnClearTaskDate" data-act="clear-task-date">\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646</button></div>
              <div class="form-grid-bottom"><input type="text" id="newQty" maxlength="160" autocomplete="off" /><button type="button" class="add-btn" id="btnAdd" data-act="add-item">\u0627\u0641\u0632\u0648\u062F\u0646</button></div>
            </div>
          </div>
        </section>
        <section class="list-column">
          <div class="cat-toolbar" id="catToolbar"><button type="button" class="cat-action-btn" id="btnSortCats" data-act="toggle-sort-box" title="Sort Folders"><svg viewBox="0 0 24 24"><path d="M4 6h16v2H4zm3 5h10v2H7zm3 5h4v2h-4z"/></svg><span id="lblSortBtn">\u0645\u0631\u062A\u0628\u200C\u0633\u0627\u0632\u06CC \u067E\u0648\u0634\u0647\u200C\u0647\u0627</span></button><button type="button" class="cat-action-btn" id="btnSortList" data-act="toggle-item-sort-box"><svg viewBox="0 0 24 24"><path d="M4 6h16v2H4zm0 5h10v2H4zm0 5h7v2H4zm13-1 3 3-3 3v-2h-3v-2h3z"/></svg><span id="lblSortList">\u0645\u0631\u062A\u0628\u200C\u0633\u0627\u0632\u06CC \u0644\u06CC\u0633\u062A</span></button><button type="button" class="cat-action-btn dashed" id="btnAddCatTop" data-act="toggle-new-cat-box"><span class="quick-add-plus">+</span><span id="lblNewCatShort">\u067E\u0648\u0634\u0647</span></button></div>
          <div class="sub-bar-box" id="sortCatBox"><div class="sort-options-grid"><button type="button" class="sort-chip" id="sortOpt_updated" data-act="sort-cat" data-val="updated">\u{1F552} \u0622\u062E\u0631\u06CC\u0646 \u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC</button><button type="button" class="sort-chip" id="sortOpt_name" data-act="sort-cat" data-val="name">\u{1F524} \u0628\u0631 \u0627\u0633\u0627\u0633 \u0646\u0627\u0645</button><button type="button" class="sort-chip" id="sortOpt_count" data-act="sort-cat" data-val="count">\u{1F4CA} \u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0645\u062D\u0635\u0648\u0644</button><button type="button" class="sort-chip" id="sortOpt_default" data-act="sort-cat" data-val="default">\u{1F4CC} \u062A\u0631\u062A\u06CC\u0628 \u062F\u0633\u062A\u06CC</button></div></div>
          <div class="sub-bar-box" id="itemSortBox"><div class="sort-options-grid"><button type="button" class="sort-chip" data-act="set-item-sort" data-val="status" id="itemSortStatus">\u062E\u0631\u06CC\u062F\u0646\u0634\u062F\u0647\u200C\u0647\u0627 \u0628\u0627\u0644\u0627\u060C \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647\u200C\u0647\u0627 \u067E\u0627\u06CC\u06CC\u0646</button><button type="button" class="sort-chip" data-act="set-item-sort" data-val="manual" id="itemSortManual">\u0686\u06CC\u0646\u0634 \u0645\u062D\u0641\u0648\u0638\u200C\u0634\u062F\u0647</button></div></div>
          <div class="sub-bar-box" id="newCatBox"><input type="text" id="directCatInput" maxlength="50" autocomplete="off" /><button type="button" class="add-btn" id="btnSaveCat" data-act="create-cat">\u062B\u0628\u062A \u067E\u0648\u0634\u0647</button></div>
          <div id="listContainer" class="list"></div>
        </section>
      </div>
    </main>
  </div>
  <!-- Themed Date Picker Modal -->
  <div class="modal-backdrop calendar-backdrop" id="datePickerModal" dir="ltr">
    <div class="modal calendar-modal">
      <div class="calendar-head">
        <button type="button" class="calendar-nav" id="btnCalendarPrev" data-act="date-picker-prev" aria-label="Previous month">\u2039</button>
        <div class="calendar-title-wrap"><div class="calendar-month-title" id="calendarMonthTitle"></div><div class="calendar-selected-label" id="calendarSelectedLabel"></div></div>
        <button type="button" class="calendar-nav" id="btnCalendarNext" data-act="date-picker-next" aria-label="Next month">\u203A</button>
      </div>
      <div class="calendar-weekdays" id="calendarWeekdays"></div>
      <div class="calendar-grid" id="calendarGrid"></div>
      <div class="calendar-footer">
        <button type="button" id="btnCalendarClear" data-act="date-picker-clear">Clear</button>
        <button type="button" class="calendar-today-btn" id="btnCalendarToday" data-act="date-picker-today">Today</button>
        <button type="button" id="btnCalendarClose" data-act="date-picker-close">Close</button>
      </div>
    </div>
  </div>

  <!-- Boards (multi-list) Modal -->
  <div class="modal-backdrop" id="boardsModal">
    <div class="modal" style="max-width:440px;">
      <div class="modal-header">
        <span id="lblBoardsTitle">\u{1F4CB} \u0644\u06CC\u0633\u062A\u200C\u0647\u0627\u06CC \u0645\u0646</span>
        <button type="button" class="close-btn" data-act="close-boards">\u2715</button>
      </div>
      <div class="settings-card">
        <div class="field-group">
          <label class="field-label" id="lblNewBoardField">\u0646\u0627\u0645 \u0644\u06CC\u0633\u062A \u062C\u062F\u06CC\u062F:</label>
          <input type="text" id="newBoardInput" maxlength="60" autocomplete="off" />
        </div>
        <button type="button" class="add-btn" style="width:100%;" id="btnCreateBoard" data-act="create-board">\u2795 \u0633\u0627\u062E\u062A \u0644\u06CC\u0633\u062A</button>
        <div id="boardsListContainer"></div>
      </div>
      <div class="settings-card">
        <strong id="lblAllBoardsTitle">\u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627</strong>
        <div id="allBoardsContainer"></div>
      </div>
    </div>
  </div>

  <!-- Rename Category Modal -->
  <div class="modal-backdrop" id="renameCatModal">
    <div class="modal" style="max-width:380px;">
      <div class="modal-header">
        <span id="lblRenameCatTitle">\u270F\uFE0F \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0646\u0627\u0645 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC</span>
        <button type="button" class="close-btn" data-act="close-rename-cat">\u2715</button>
      </div>
      <div class="settings-card">
        <div class="field-group">
          <label class="field-label" id="lblRenameCatField">\u0646\u0627\u0645 \u062C\u062F\u06CC\u062F \u067E\u0648\u0634\u0647:</label>
          <input type="text" id="renameCatInput" maxlength="50" autocomplete="off" />
        </div>
        <button type="button" class="add-btn" style="width:100%;" id="btnSaveRenameCat" data-act="save-rename-cat">\u0630\u062E\u06CC\u0631\u0647 \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A</button>
        <button type="button" class="danger-btn" style="width:100%; height:44px;" id="btnDeleteCat" data-act="remove-cat" data-cat="">\u062D\u0630\u0641 \u067E\u0648\u0634\u0647</button>
      </div>
    </div>
  </div>

  <!-- Activity History Bank Modal -->
  <div class="modal-backdrop" id="historyModal">
    <div class="modal">
      <div class="modal-header">
        <span id="lblHistoryModalTitle">\u{1F4DC} \u0628\u0627\u0646\u06A9 \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u0648 \u0641\u0639\u0627\u0644\u06CC\u062A\u200C\u0647\u0627</span>
        <div class="history-modal-actions">
          <button type="button" class="danger-btn" id="btnClearHistory" style="display:none;" data-act="clear-history">\u{1F9F9} \u067E\u0627\u06A9\u0633\u0627\u0632\u06CC</button>
          <button type="button" class="close-btn" data-act="close-history">\u2715</button>
        </div>
      </div>
      <div class="history-toolbar">
        <div class="history-filter-card">
          <div class="archive-toolbar">
            <label class="history-filter-field archive-search-field">
              <span id="lblHistorySearch">\u062C\u0633\u062A\u062C\u0648</span>
              <input type="search" id="historySearch" maxlength="100" autocomplete="off" placeholder="\u{1F50D} \u0645\u062D\u0635\u0648\u0644\u060C \u067E\u0648\u0634\u0647 \u06CC\u0627 \u0647\u0645\u06A9\u0627\u0631" />
            </label>
            <button type="button" class="archive-filter-toggle" id="btnHistoryFilters" data-act="hist-toggle-filters"><span id="lblHistoryFilters">\u2699\uFE0F \u0641\u06CC\u0644\u062A\u0631</span><span class="arch-filter-badge" id="historyFilterBadge" hidden></span></button>
          </div>
          <div id="historyFilterBody" hidden>
            <div class="archive-chip-group">
              <span class="history-filter-label" id="lblHistoryRange">\u0628\u0627\u0632\u0647 \u062A\u0627\u0631\u06CC\u062E</span>
              <div class="archive-chips" id="historyRangeChips"></div>
            </div>
            <div class="archive-chip-group">
              <span class="history-filter-label" id="lblHistoryScope">\u0646\u0648\u0639 \u0641\u0647\u0631\u0633\u062A</span>
              <div class="archive-chips" id="historyScopeChips"></div>
            </div>
            <div class="archive-chip-group">
              <span class="history-filter-label" id="lblHistoryType">\u0646\u0648\u0639 \u0631\u0648\u06CC\u062F\u0627\u062F</span>
              <div class="archive-chips" id="historyTypeChips"></div>
            </div>
            <div class="history-date-range" id="historyDateRange">
              <label class="history-date-field"><span id="lblHistoryFrom">\u0627\u0632</span><input type="text" id="historyDateFrom" class="date-picker-input" readonly data-act="open-date-picker" data-target="historyDateFrom" placeholder="\u2014" /></label>
              <label class="history-date-field"><span id="lblHistoryTo">\u062A\u0627</span><input type="text" id="historyDateTo" class="date-picker-input" readonly data-act="open-date-picker" data-target="historyDateTo" placeholder="\u2014" /></label>
            </div>
            <div class="history-toolbar-footer">
              <span id="historyResultCount"></span>
              <button type="button" class="history-reset-btn" id="btnResetHistoryFilters" data-act="hist-reset">\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627</button>
            </div>
          </div>
        </div>
      </div>
      <div class="history-list" id="historyListContainer"></div>
    </div>
  </div>

  <!-- My Archive Modal -->
  <div class="modal-backdrop" id="archiveModal">
    <div class="modal">
      <div class="modal-header">
        <span id="lblArchiveModalTitle">\u{1F5C4}\uFE0F \u0622\u0631\u0634\u06CC\u0648 \u0645\u0646</span>
        <button type="button" class="close-btn" data-act="close-archive">\u2715</button>
      </div>
      <div class="archive-summary" id="archiveSummary"></div>
      <div class="archive-scope-row" id="archiveScopeRow">
        <button type="button" class="sort-chip active" data-act="arch-scope" data-val="all" id="archScopeAll">\u0647\u0645\u0647</button>
        <button type="button" class="sort-chip" data-act="arch-scope" data-val="purchases" id="archScopePurchases">\u{1F6D2} \u062E\u0631\u06CC\u062F\u0647\u0627</button>
        <button type="button" class="sort-chip" data-act="arch-scope" data-val="tasks" id="archScopeTasks">\u2705 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647</button>
      </div>
      <div class="history-filter-card">
        <div class="archive-toolbar">
          <label class="history-filter-field archive-search-field">
            <span id="lblArchiveSearch">\u062C\u0633\u062A\u062C\u0648</span>
            <input type="search" id="archiveSearch" maxlength="100" autocomplete="off" placeholder="\u{1F50D} \u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644 \u06CC\u0627 \u06A9\u0627\u0631\u2026" />
          </label>
          <button type="button" class="archive-filter-toggle" id="btnArchiveFilters" data-act="arch-toggle-filters"><span id="lblArchiveFilters">\u2699\uFE0F \u0641\u06CC\u0644\u062A\u0631</span><span class="arch-filter-badge" id="archiveFilterBadge" hidden></span></button>
        </div>
        <div id="archiveFilterBody" hidden>
        <div class="archive-chip-group">
          <span class="history-filter-label" id="lblArchiveDate">\u0628\u0627\u0632\u0647 \u062A\u0627\u0631\u06CC\u062E</span>
          <div class="archive-chips" id="archivePresetChips"></div>
        </div>
        <div class="archive-chip-group">
          <span class="history-filter-label" id="lblArchiveSort">\u0645\u0631\u062A\u0628\u200C\u0633\u0627\u0632\u06CC</span>
          <div class="archive-chips" id="archiveSortChips"></div>
        </div>
        <div class="archive-chip-group" id="archiveCatField">
          <span class="history-filter-label" id="lblArchiveCat">\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062E\u0631\u06CC\u062F</span>
          <div class="archive-chips" id="archiveCategoryChips"></div>
        </div>
        <div class="history-date-range" id="archiveDateRange">
          <label class="history-date-field"><span id="lblArchiveFrom">\u0627\u0632</span><input type="text" id="archiveDateFrom" class="date-picker-input" readonly data-act="open-date-picker" data-target="archiveDateFrom" placeholder="\u2014" /></label>
          <label class="history-date-field"><span id="lblArchiveTo">\u062A\u0627</span><input type="text" id="archiveDateTo" class="date-picker-input" readonly data-act="open-date-picker" data-target="archiveDateTo" placeholder="\u2014" /></label>
        </div>
        <div class="history-toolbar-footer">
          <span id="archiveResultCount"></span>
          <div class="archive-footer-actions">
            <button type="button" class="history-reset-btn" id="btnResetArchiveFilters" data-act="arch-reset">\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627</button>
            <button type="button" class="history-reset-btn danger" id="btnClearArchive" data-act="clear-archive">\u{1F9F9} \u067E\u0627\u06A9\u0633\u0627\u0632\u06CC \u0622\u0631\u0634\u06CC\u0648</button>
          </div>
        </div>
        </div>
      </div>
      <div class="history-list" id="archiveListContainer"></div>
    </div>
  </div>

  <!-- Price Database Modal -->
  <div class="modal-backdrop" id="catalogModal">
    <div class="modal">
      <div class="modal-header">
        <span id="lblCatalogModalTitle">\u{1F3F7} \u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A \u0645\u062D\u0635\u0648\u0644\u0627\u062A</span>
        <button type="button" class="close-btn" data-act="close-catalog">\u2715</button>
      </div>

      <div class="seg-group">
        <button type="button" class="seg-btn" id="catCurrIRT" data-act="set-currency" data-val="IRT">\u062A\u0648\u0645\u0627\u0646</button>
        <button type="button" class="seg-btn" id="catCurrIRR" data-act="set-currency" data-val="IRR">\u0631\u06CC\u0627\u0644</button>
        <button type="button" class="seg-btn" id="catCurrUSD" data-act="set-currency" data-val="USD">$</button>
        <button type="button" class="seg-btn" id="catCurrEUR" data-act="set-currency" data-val="EUR">\u20AC</button>
        <button type="button" class="seg-btn" id="catCurrGBP" data-act="set-currency" data-val="GBP">\xA3</button>
      </div>

      <div class="settings-card" style="padding:10px;">
        <div class="form-grid-top">
          <input type="text" id="catProdName" maxlength="160" autocomplete="off" placeholder="\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644" />
          <div class="custom-dd" id="dd_catProdCategory"></div>
        </div>
        <div class="catalog-form-grid">
          <div class="custom-dd" id="dd_catProdUnit"></div>
          <input type="number" id="catProdPrice" min="0" max="1000000000000" step="any" placeholder="\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F" />
          <button type="button" class="add-btn" id="btnSaveCatalog" data-act="save-catalog">\u062B\u0628\u062A</button>
        </div>
      </div>

      <div class="catalog-list" id="catalogListContainer"></div>
    </div>
  </div>

  <!-- Edit Item Modal -->
  <div class="modal-backdrop" id="editModal">
    <div class="modal">
      <div class="modal-header">
        <span id="lblEditTitle">\u270F\uFE0F \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u0648\u0631\u062F</span>
        <button type="button" class="close-btn" data-act="close-edit">\u2715</button>
      </div>

      <div class="settings-card">
        <div class="field-group">
          <label class="field-label" id="lblEditFieldTitle">\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644 / \u0639\u0646\u0648\u0627\u0646 \u06A9\u0627\u0631:</label>
          <input type="text" id="editTitleInput" maxlength="160" autocomplete="off" />
        </div>

        <div class="form-grid-meta" id="editShopMetaRow" style="align-items:flex-end;">
          <div class="field-group">
            <label class="field-label" id="lblEditFieldCount">\u0645\u0642\u062F\u0627\u0631:</label>
            <input type="number" id="editCountInput" class="center-inp" min="0.01" max="1000000" step="any" />
          </div>
          <div class="field-group">
            <label class="field-label" id="lblEditFieldUnit">\u0648\u0627\u062D\u062F:</label>
            <div class="custom-dd" id="dd_editUnitSelect"></div>
          </div>
          <div class="field-group" id="editPriceGroup">
            <label class="field-label" id="lblEditFieldPrice">\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F:</label>
            <input type="number" id="editPriceInput" min="0" max="1000000000000" step="any" placeholder="0" />
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" id="lblEditFieldNote">\u062A\u0648\u0636\u06CC\u062D\u0627\u062A / \u06CC\u0627\u062F\u062F\u0627\u0634\u062A:</label>
          <input type="text" id="editQtyInput" maxlength="160" autocomplete="off" />
        </div>

        <div class="task-date-row" id="editTaskDateRow" style="display:none;"><label id="lblEditTaskDate">\u{1F4C5} \u062A\u0627\u0631\u06CC\u062E \u06A9\u0627\u0631 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)</label><input type="hidden" id="editTaskDate" /><button type="button" class="task-date-trigger" id="editTaskDateTrigger" data-act="open-date-picker" data-target="editTaskDate"><span id="lblEditTaskDateValue" class="task-date-placeholder">\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0627\u0631\u06CC\u062E</span><span class="task-date-trigger-icon">\u{1F4C5}</span></button><button type="button" class="task-date-clear" id="btnClearEditTaskDate" data-act="clear-edit-task-date">\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646</button></div>

        <div class="field-group" id="editCatGroup">
          <label class="field-label" id="lblEditFieldCat">\u067E\u0648\u0634\u0647 (\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC):</label>
          <div class="custom-dd" id="dd_editCatSelect"></div>
        </div>

        <button type="button" class="add-btn" style="width:100%;margin-top:4px;" id="btnSaveEdit" data-act="save-edit">\u0630\u062E\u06CC\u0631\u0647 \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A</button>
      </div>
    </div>
  </div>

  <!-- Settings Modal -->
  <div class="modal-backdrop" id="settingsModal">
    <div class="modal">
      <div class="modal-header">
        <span id="lblSettingsTitle">\u2699\uFE0F \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u06CC\u0646\u06CC\u200C\u0627\u067E</span>
        <button type="button" class="close-btn" data-act="close-settings">\u2715</button>
      </div>

      <div class="settings-card">
        <div class="settings-card-header" id="hdrAppearance">\u{1F3A8} \u0638\u0627\u0647\u0631 \u0648 \u0632\u0628\u0627\u0646 \u0628\u0631\u0646\u0627\u0645\u0647</div>
        
        <div class="setting-block">
          <span class="setting-label" id="lblLangSetting">\u0632\u0628\u0627\u0646 \u0628\u0631\u0646\u0627\u0645\u0647 (Language)</span>
          <div class="seg-group">
            <button type="button" class="seg-btn" id="langFa" data-act="set-lang" data-val="fa">\u{1F1EE}\u{1F1F7} \u0641\u0627\u0631\u0633\u06CC</button>
            <button type="button" class="seg-btn" id="langEn" data-act="set-lang" data-val="en">\u{1F1EC}\u{1F1E7} English</button>
          </div>
        </div>

        <div class="setting-block">
          <span class="setting-label" id="lblThemeMode">\u062D\u0627\u0644\u062A \u0646\u0645\u0627\u06CC\u0634 (Theme)</span>
          <div class="seg-group">
            <button type="button" class="seg-btn" id="thmSystem" data-act="set-theme" data-val="system">\u{1F4F1} \u0633\u06CC\u0633\u062A\u0645</button>
            <button type="button" class="seg-btn" id="thmLight" data-act="set-theme" data-val="light">\u2600\uFE0F \u0631\u0648\u0634\u0646</button>
            <button type="button" class="seg-btn" id="thmDark" data-act="set-theme" data-val="dark">\u{1F319} \u062A\u06CC\u0631\u0647</button>
          </div>
        </div>

        <div class="setting-block">
          <span class="setting-label" id="lblAccent">\u0631\u0646\u06AF \u0627\u0635\u0644\u06CC \u0628\u0631\u0646\u0627\u0645\u0647 (Accent Color)</span>
          <div class="color-row" id="colorSwatches"></div>
        </div>
      </div>

      <div class="settings-card" id="settingsListCard" style="display:none;">
        <div class="settings-card-header" id="hdrListAndPrice">\u{1F3F7} \u0645\u062F\u06CC\u0631\u06CC\u062A \u0642\u06CC\u0645\u062A\u060C \u0648\u0627\u062D\u062F\u0647\u0627 \u0648 \u0686\u06CC\u0646\u0634</div>

        <div class="setting-row">
          <div class="setting-row-info">
            <span class="setting-row-title" id="lblUseCatalogTitle">\u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A \u0648 \u0645\u062D\u0627\u0633\u0628\u0647 \u0628\u0648\u062F\u062C\u0647</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="chkUseCatalog">
            <span class="slider"></span>
          </label>
        </div>


        <div class="setting-block" id="currencySettingBlock">
          <span class="setting-label" id="lblCurrencyTitle">\u0648\u0627\u062D\u062F \u067E\u0648\u0644 (Currency)</span>
          <div class="seg-group">
            <button type="button" class="seg-btn" id="currIRT" data-act="set-currency" data-val="IRT">\u062A\u0648\u0645\u0627\u0646</button>
            <button type="button" class="seg-btn" id="currIRR" data-act="set-currency" data-val="IRR">\u0631\u06CC\u0627\u0644</button>
            <button type="button" class="seg-btn" id="currUSD" data-act="set-currency" data-val="USD">\u062F\u0644\u0627\u0631 ($)</button>
            <button type="button" class="seg-btn" id="currEUR" data-act="set-currency" data-val="EUR">\u06CC\u0648\u0631\u0648 (\u20AC)</button>
            <button type="button" class="seg-btn" id="currGBP" data-act="set-currency" data-val="GBP">\u067E\u0648\u0646\u062F (\xA3)</button>
          </div>
        </div>

        <div class="setting-block">
          <span class="setting-label" id="lblCatSortSetting">\u062A\u0631\u062A\u06CC\u0628 \u0646\u0645\u0627\u06CC\u0634 \u067E\u0648\u0634\u0647\u200C\u0647\u0627</span>
          <div class="sort-options-grid">
            <button type="button" class="sort-chip" id="setSort_updated" data-act="sort-cat" data-val="updated">\u{1F552} \u0622\u062E\u0631\u06CC\u0646 \u062A\u063A\u06CC\u06CC\u0631</button>
            <button type="button" class="sort-chip" id="setSort_name" data-act="sort-cat" data-val="name">\u{1F524} \u062D\u0631\u0648\u0641 \u0627\u0644\u0641\u0628\u0627</button>
            <button type="button" class="sort-chip" id="setSort_count" data-act="sort-cat" data-val="count">\u{1F4CA} \u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0622\u06CC\u062A\u0645</button>
            <button type="button" class="sort-chip" id="setSort_default" data-act="sort-cat" data-val="default">\u{1F4CC} \u0686\u06CC\u0646\u0634 \u062F\u0633\u062A\u06CC</button>
          </div>
        </div>

      </div>

      <div class="settings-card" id="settingsQtyCard" style="display:none;">
        <div class="settings-card-header" id="hdrQtySection">\u{1F522} \u0646\u0645\u0627\u06CC\u0634 \u062A\u0639\u062F\u0627\u062F \u0648 \u0648\u0627\u062D\u062F</div>
        <div class="setting-row">
          <div class="setting-row-info">
            <span class="setting-row-title" id="lblShowUnitsTitle">\u0646\u0645\u0627\u06CC\u0634 \u062A\u06AF \u0645\u0642\u062F\u0627\u0631 \u0648 \u0648\u0627\u062D\u062F (\u0645\u062B\u0644 \u06F1 \u06A9\u06CC\u0644\u0648 / \u06F1 \u0639\u062F\u062F)</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="chkShowUnits">
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-card" id="settingsAutoArchiveCard" style="display:none;">
        <div class="settings-card-header" id="hdrAutoArchive">\u{1F5C4}\uFE0F \u0628\u0627\u06CC\u06AF\u0627\u0646\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631</div>
        <div class="setting-row">
          <div class="setting-row-info">
            <span class="setting-row-title" id="lblAutoArchiveTitle">\u0628\u0627\u06CC\u06AF\u0627\u0646\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631 \u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0642\u062F\u06CC\u0645\u06CC</span>
            <span class="setting-row-desc" id="lblAutoArchiveDesc">\u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647 \u0628\u0639\u062F \u0627\u0632 \u06F3\u06F0 \u0631\u0648\u0632 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u0628\u0647 \u0622\u0631\u0634\u06CC\u0648 \u0645\u06CC\u200C\u0631\u0648\u0646\u062F. (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636: \u062E\u0627\u0645\u0648\u0634)</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="chkAutoArchiveOld">
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-card" id="settingsAgentApiCard" style="display:none;">
        <div class="settings-card-header" id="hdrAgentApi">\u{1F916} \u0627\u062A\u0635\u0627\u0644 \u0627\u06CC\u062C\u0646\u062A (API)</div>
        <span class="setting-row-desc" id="lblAgentApiDesc"></span>
        <div class="agent-api-status" id="agentApiStatus"></div>
        <div class="agent-api-field">
          <span class="setting-label" id="lblAgentApiEndpoint">\u0622\u062F\u0631\u0633 API</span>
          <div class="agent-api-input-row">
            <input class="agent-api-input" id="agentApiEndpoint" type="text" readonly>
            <button type="button" class="agent-api-copy-btn" id="btnCopyAgentEndpoint" data-act="copy-agent-endpoint">\u06A9\u067E\u06CC \u0622\u062F\u0631\u0633</button>
          </div>
        </div>
        <div class="agent-api-field agent-api-token-box" id="agentApiTokenBox" hidden>
          <span class="setting-label" id="lblAgentApiToken">\u062A\u0648\u06A9\u0646 \u062C\u062F\u06CC\u062F</span>
          <div class="agent-api-input-row">
            <input class="agent-api-input" id="agentApiTokenValue" type="text" readonly>
            <button type="button" class="agent-api-copy-btn" id="btnCopyAgentToken" data-act="copy-agent-token">\u06A9\u067E\u06CC \u062A\u0648\u06A9\u0646</button>
          </div>
        </div>
        <div class="agent-api-actions">
          <button type="button" class="secondary-btn" id="btnCreateAgentToken" data-act="create-agent-token">\u0633\u0627\u062E\u062A \u062A\u0648\u06A9\u0646 \u0627\u06CC\u062C\u0646\u062A</button>
          <button type="button" class="danger-btn" id="btnRevokeAgentToken" data-act="revoke-agent-token">\u0628\u0627\u0637\u0644 \u06A9\u0631\u062F\u0646 \u062A\u0648\u06A9\u0646</button>
        </div>
      </div>

      <div class="settings-card" id="ownerSettingsCard" style="display:none;">
        <div class="settings-card-header" id="hdrOwnerSection">\u{1F465} \u0645\u062F\u06CC\u0631\u06CC\u062A \u0686\u062A \u062A\u0644\u06AF\u0631\u0627\u0645 \u0648 \u0647\u0645\u06A9\u0627\u0631\u0627\u0646</div>


        <div class="setting-row">
          <div class="setting-row-info">
            <span class="setting-row-title" id="lblChatBtnsTitle">\u062F\u06A9\u0645\u0647\u200C\u0647\u0627\u06CC \u0634\u06CC\u0634\u0647\u200C\u0627\u06CC \u062F\u0631 \u0686\u062A \u062A\u0644\u06AF\u0631\u0627\u0645</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="chkChatBtns">
            <span class="slider"></span>
          </label>
        </div>

        <div class="setting-block">
          <span class="setting-label" id="lblPermTitle">\u0647\u0645\u06A9\u0627\u0631\u0627\u0646 \u0645\u062A\u0635\u0644 \u0628\u0647 \u0627\u06CC\u0646 \u0644\u06CC\u0633\u062A:</span>
          <div id="partnersListContainer"></div>
          <div id="blockedPartnersContainer"></div>
        </div>

        <button type="button" class="secondary-btn" id="btnRotateInvite" data-act="rotate-invite">
          \u{1F504} \u0633\u0627\u062E\u062A \u0644\u06CC\u0646\u06A9 \u062F\u0639\u0648\u062A \u062C\u062F\u06CC\u062F (\u0627\u0628\u0637\u0627\u0644 \u0644\u06CC\u0646\u06A9\u200C\u0647\u0627\u06CC \u0642\u0628\u0644\u06CC)
        </button>
      </div>

      <div class="settings-card" id="wipeDataSection" style="display:none;">
        <div class="settings-card-header" style="color:var(--danger);" id="lblDangerZone">\u26A0\uFE0F \u0645\u0646\u0637\u0642\u0647 \u062D\u0633\u0627\u0633 \u0648 \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC</div>
        <button type="button" class="danger-btn" id="btnWipeData" data-act="wipe-data"></button>
      </div>

      <div class="community-Section">
        <div class="comm-links">
          <a class="comm-link" href="https://github.com/kiaashkan" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            GitHub
          </a>
          <a class="comm-link" href="https://t.me/kiaashkan" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24"><path d="M19 8h-1.81c-.45-.78-1.07-1.45-1.82-1.96l1.22-1.22c.39-.39.39-1.02 0-1.41-.39-.39-1.02-.39-1.41 0l-1.97 1.97C12.82 5.15 12.42 5 12 5s-.82.15-1.21.38L8.82 3.41c-.39-.39-1.02-.39-1.41 0-.39.39-.39 1.02 0 1.41l1.22 1.22C7.88 6.55 7.26 7.22 6.81 8H5c-.55 0-1 .45-1 1s.45 1 1 1h1.09c-.05.33-.09.66-.09 1v1H5c-.55 0-1 .45-1 1s.45 1 1 1h1v1c0 .34.04.67.09 1H5c-.55 0-1 .45-1 1s.45 1 1 1h1.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H19c.55 0 1-.45 1-1s-.45-1-1-1h-1.09c.05-.33.09-.66.09-1v-1h1c.55 0 1-.45 1-1s-.45-1-1-1h-1v-1c0-.34-.04-.67-.09-1H19c.55 0 1-.45 1-1s-.45-1-1-1zm-5 8h-4v-2h4v2zm0-4h-4v-2h4v2z"/></svg>
            Report a bug
          </a>
          <button type="button" class="comm-link" id="donateToggleBtn" data-act="toggle-donate">
            <span style="color:#ef4444;">\u2764\uFE0F</span> Donate
          </button>
        </div>

        <div class="donate-card" id="donateCard">
          <div class="qr-box">
            <img src="${walletQrData}" alt="TON Wallet QR for the configured address" referrerpolicy="no-referrer" />
            <div class="ton-badge">
              <svg viewBox="0 0 24 24"><path d="M5 7h14L12 19 5 7z"/><path d="M12 7v12"/></svg>
            </div>
          </div>
          <div class="wallet-addr-box">${safeWalletAddress}</div>
          <button type="button" class="copy-wallet-btn" id="copyWalletBtn" data-act="copy-wallet">
            Copy TON / GRAM wallet address
          </button>
          <p class="ton-note">TON and supported tokens (GRAM) on the TON network only</p>
        </div>
      </div>

      <div class="credits-footer">
        Developed by <b>KiAashkan</b> with guidance from <b>Argon</b><br>
        <span>Merkoo Mini App \u2014 ${appVersion}</span>
      </div>
    </div>
  </div>

  <script nonce="${safeNonce}">
    const tg = window.Telegram.WebApp;
    try {
      if (tg.ready) tg.ready();
      if (tg.expand) tg.expand();
      if (typeof tg.disableVerticalSwipes === 'function') {
        tg.disableVerticalSwipes();
      }
    } catch (e) {}

    const WALLET_ADDRESS = ${JSON.stringify(walletAddress)};
    const urlParams = new URLSearchParams(window.location.search);
    const currentUser = tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
    const currentUserId = currentUser ? String(currentUser.id) : '';

    const rawStartParam = String((tg.initDataUnsafe && tg.initDataUnsafe.start_param) || urlParams.get('chat_id') || currentUserId || '');
    const paramParts = rawStartParam.split('_');
    let chatId = paramParts[0] || currentUserId;
    let inviteKey = paramParts[1] || '';
    let boards = [];
    let boardTitle = '';
    let editingBoardId = null;
    let allBoardsSummary = [];

    let sessionToken = '';

    function boardOwnerOf(id) {
      const m = String(id || '').match(/^(d{1,16})-[a-f0-9]{8}$/);
      return m ? m[1] : String(id || '');
    }
    let isOwner = Boolean(currentUserId && chatId && String(currentUserId) === boardOwnerOf(chatId));
    if (!isOwner) {
      document.getElementById('myOwnBotBtn').style.display = 'inline-flex';
    }

    const catBarEl = document.getElementById('catBar');
    let isMouseDownOnCatBar = false;
    let catBarStartX = 0;
    let catBarScrollStart = 0;
    let catBarDragged = false;

    if (catBarEl) {
    catBarEl.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        const dirMultiplier = document.documentElement.dir === 'rtl' ? -1 : 1;
        catBarEl.scrollLeft += (e.deltaY * dirMultiplier);
      }
    }, { passive: false });

    catBarEl.addEventListener('mousedown', (e) => {
      isMouseDownOnCatBar = true;
      catBarDragged = false;
      catBarStartX = e.pageX;
      catBarScrollStart = catBarEl.scrollLeft;
    });
    }

    window.addEventListener('mousemove', (e) => {
      if (!isMouseDownOnCatBar) return;
      const dx = e.pageX - catBarStartX;
      if (Math.abs(dx) > 5) {
        catBarDragged = true;
        catBarEl.classList.add('dragging-scroll');
        catBarEl.scrollLeft = catBarScrollStart - dx;
      }
    });

    window.addEventListener('mouseup', () => {
      if (isMouseDownOnCatBar) {
        isMouseDownOnCatBar = false;
        setTimeout(() => {
          catBarDragged = false;
          catBarEl.classList.remove('dragging-scroll');
        }, 30);
      }
    });

    const DEFAULT_ACCENT = 'mono';
    const COLORS = [DEFAULT_ACCENT, '#10b981', '#d9024d', '#2563eb', '#8b5cf6', '#d97706'];
    const UNITS = [
      { id: 'pcs', fa: '\u0639\u062F\u062F', en: 'pcs' },
      { id: 'kg', fa: '\u06A9\u06CC\u0644\u0648', en: 'kg' },
      { id: 'g', fa: '\u06AF\u0631\u0645', en: 'g' },
      { id: 'pack', fa: '\u0628\u0633\u062A\u0647', en: 'pack' },
      { id: 'tray', fa: '\u0634\u0627\u0646\u0647', en: 'tray' },
      { id: 'bottle', fa: '\u0628\u0637\u0631\u06CC', en: 'bottle' },
      { id: 'l', fa: '\u0644\u06CC\u062A\u0631', en: 'L' }
    ];
    const MONTH_NAMES = {
      fa: ["\u0698\u0627\u0646\u0648\u06CC\u0647", "\u0641\u0648\u0631\u06CC\u0647", "\u0645\u0627\u0631\u0633", "\u0622\u0648\u0631\u06CC\u0644", "\u0645\u0647", "\u0698\u0648\u0626\u0646", "\u0698\u0648\u0626\u06CC\u0647", "\u0627\u0648\u062A", "\u0633\u067E\u062A\u0627\u0645\u0628\u0631", "\u0627\u06A9\u062A\u0628\u0631", "\u0646\u0648\u0627\u0645\u0628\u0631", "\u062F\u0633\u0627\u0645\u0628\u0631"],
      en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    };

    const STRINGS = {
      fa: {
        shop: "\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F", tasks: "\u06A9\u0627\u0631\u0647\u0627",
        boardsTitle: "\u{1F4CB} \u0644\u06CC\u0633\u062A\u200C\u0647\u0627\u06CC \u0645\u0646", myList: "\u0644\u06CC\u0633\u062A \u0645\u0646", allBoards: "\u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627",
        newBoardField: "\u0646\u0627\u0645 \u0644\u06CC\u0633\u062A \u062C\u062F\u06CC\u062F:",
        createBoard: "\u2795 \u0633\u0627\u062E\u062A \u0644\u06CC\u0633\u062A", renameBoard: "\u0630\u062E\u06CC\u0631\u0647 \u0646\u0627\u0645", pinBoard: "\u{1F4CC} \u067E\u06CC\u0646 \u062F\u0631 \u0686\u062A",
        editBoardName: "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0646\u0627\u0645", deleteBoard: "\u062D\u0630\u0641",
        deleteCatSure: "\u0628\u0631\u0627\u06CC \u062D\u0630\u0641 \u0642\u0637\u0639\u06CC\u060C \u062F\u0648\u0628\u0627\u0631\u0647 \u0628\u0632\u0646", deleteBoardConfirm: "\u0627\u06CC\u0646 \u0644\u06CC\u0633\u062A \u0648 \u0647\u0645\u0647\u200C\u06CC \u0645\u0648\u0631\u062F\u0647\u0627\u06CC\u0634 \u062D\u0630\u0641 \u0634\u0648\u062F\u061F",
        boardPending: "\u0645\u0648\u0631\u062F \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647", boardCurrent: "\u0641\u0639\u0644\u06CC",
        navShop: "\u062E\u0631\u06CC\u062F", navTasks: "\u06A9\u0627\u0631\u0647\u0627", navPrices: "\u0642\u06CC\u0645\u062A", navHistory: "\u062A\u0627\u0631\u06CC\u062E\u0686\u0647", navArchive: "\u0622\u0631\u0634\u06CC\u0648", navBot: "\u0631\u0628\u0627\u062A", navSettings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A",
        add: "\u0627\u0641\u0632\u0648\u062F\u0646", itemPh: "\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644", taskPh: "\u0639\u0646\u0648\u0627\u0646 \u06A9\u0627\u0631 \u0627\u0646\u062C\u0627\u0645\u06CC",
        countPh: "\u0645\u0642\u062F\u0627\u0631 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)", priceAutoPh: "\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)", priceManualPh: "\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)",
        qtyPh: "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)", taskDateOptional: "\u{1F4C5} \u062A\u0627\u0631\u06CC\u062E \u06A9\u0627\u0631 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)", taskDate: "\u062A\u0627\u0631\u06CC\u062E \u06A9\u0627\u0631: ", clearDate: "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646", chooseDate: "\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0627\u0631\u06CC\u062E", today: "\u0627\u0645\u0631\u0648\u0632", close: "\u0628\u0633\u062A\u0646", allCats: "\u0647\u0645\u0647 \u067E\u0648\u0634\u0647\u200C\u0647\u0627",
        noCategoryOpt: "\u2795 \u0633\u0627\u062E\u062A \u067E\u0648\u0634\u0647",
        catRequiredAlert: "\u26A0\uFE0F \u0644\u0637\u0641\u0627\u064B \u0627\u0628\u062A\u062F\u0627 \u06CC\u06A9 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC (\u067E\u0648\u0634\u0647) \u0628\u0633\u0627\u0632\u06CC\u062F \u0648 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F!",
        networkErr: "\u26A0\uFE0F \u0627\u0631\u062A\u0628\u0627\u0637 \u0642\u0637\u0639 \u0627\u0633\u062A \u06CC\u0627 \u0633\u0631\u0648\u0631 \u067E\u0627\u0633\u062E \u0646\u062F\u0627\u062F. \u0648\u0631\u0648\u062F\u06CC \u0634\u0645\u0627 \u062D\u0641\u0638 \u0634\u062F\u061B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.",
        conflictErr: "\u26A0\uFE0F \u0644\u06CC\u0633\u062A \u0647\u0645\u200C\u0632\u0645\u0627\u0646 \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0631\u062F. \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.",
        sortBtn: "\u0645\u0631\u062A\u0628\u200C\u0633\u0627\u0632\u06CC \u067E\u0648\u0634\u0647\u200C\u0647\u0627", sortList: "\u0645\u0631\u062A\u0628\u200C\u0633\u0627\u0632\u06CC \u0644\u06CC\u0633\u062A", sortPendingFirst: "\u062E\u0631\u06CC\u062F\u0646\u0634\u062F\u0647\u200C\u0647\u0627 \u0628\u0627\u0644\u0627\u060C \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647\u200C\u0647\u0627 \u067E\u0627\u06CC\u06CC\u0646", sortManual: "\u062A\u0631\u062A\u06CC\u0628 \u0645\u062D\u0641\u0648\u0638\u200C\u0634\u062F\u0647", newCatShort: "\u067E\u0648\u0634\u0647",
        newCatPh: "\u0646\u0627\u0645 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062C\u062F\u06CC\u062F", saveCat: "\u062B\u0628\u062A \u067E\u0648\u0634\u0647",
        renameCatTitle: "\u270F\uFE0F \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0646\u0627\u0645 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC", deleteCatBtn: "\u062D\u0630\u0641 \u067E\u0648\u0634\u0647", renameCatField: "\u0646\u0627\u0645 \u062C\u062F\u06CC\u062F \u067E\u0648\u0634\u0647:",
        sortUpdated: "\u{1F552} \u0622\u062E\u0631\u06CC\u0646 \u062A\u063A\u06CC\u06CC\u0631", sortName: "\u{1F524} \u062D\u0631\u0648\u0641 \u0627\u0644\u0641\u0628\u0627", sortCount: "\u{1F4CA} \u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0622\u06CC\u062A\u0645", sortDefault: "\u{1F4CC} \u0686\u06CC\u0646\u0634 \u062F\u0633\u062A\u06CC",
        catSortSetting: "\u062A\u0631\u062A\u06CC\u0628 \u0646\u0645\u0627\u06CC\u0634 \u067E\u0648\u0634\u0647\u200C\u0647\u0627",
        emptyShop: "\u062F\u0631 \u0627\u06CC\u0646 \u0628\u0627\u0632\u0647 \u0645\u062D\u0635\u0648\u0644\u06CC \u0646\u06CC\u0633\u062A! \u{1F6D2}", emptyTasks: "\u06A9\u0627\u0631\u06CC \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A! \u{1F4CB}",
        editTitle: "\u270F\uFE0F \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u0648\u0631\u062F",
        editFieldTitle: "\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644 / \u0639\u0646\u0648\u0627\u0646 \u06A9\u0627\u0631:", editFieldCount: "\u0645\u0642\u062F\u0627\u0631:", editFieldUnit: "\u0648\u0627\u062D\u062F:", editFieldPrice: "\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F:", editFieldNote: "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A / \u06CC\u0627\u062F\u062F\u0627\u0634\u062A:", editFieldCat: "\u067E\u0648\u0634\u0647 (\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC):",
        resetItemMetaBtn: "\u{1F504} \u0631\u06CC\u0633\u062A \u0648\u0627\u062D\u062F \u0628\u0647 \xAB\u06F1 \u0639\u062F\u062F\xBB \u0648 \u062D\u0630\u0641 \u0642\u06CC\u0645\u062A \u0627\u06CC\u0646 \u0645\u062D\u0635\u0648\u0644",
        save: "\u0630\u062E\u06CC\u0631\u0647 \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A", settings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u06CC\u0646\u06CC\u200C\u0627\u067E",
        hdrAppearance: "\u{1F3A8} \u0638\u0627\u0647\u0631 \u0648 \u0632\u0628\u0627\u0646 \u0628\u0631\u0646\u0627\u0645\u0647",
        langSetting: "\u0632\u0628\u0627\u0646 \u0628\u0631\u0646\u0627\u0645\u0647 (Language)",
        appearance: "\u062D\u0627\u0644\u062A \u0646\u0645\u0627\u06CC\u0634 (Theme)",
        thmSys: "\u{1F4F1} \u0633\u06CC\u0633\u062A\u0645", thmLight: "\u2600\uFE0F \u0631\u0648\u0634\u0646", thmDark: "\u{1F319} \u062A\u06CC\u0631\u0647",
        accent: "\u0631\u0646\u06AF \u0627\u0635\u0644\u06CC \u0628\u0631\u0646\u0627\u0645\u0647 (Accent Color)",
        hdrListAndPrice: "\u{1F3F7} \u0645\u062F\u06CC\u0631\u06CC\u062A \u0642\u06CC\u0645\u062A\u060C \u0648\u0627\u062D\u062F\u0647\u0627 \u0648 \u0686\u06CC\u0646\u0634",
        hdrQtySection: "\u{1F522} \u0646\u0645\u0627\u06CC\u0634 \u062A\u0639\u062F\u0627\u062F \u0648 \u0648\u0627\u062D\u062F",
        useCatTitle: "\u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A \u0648 \u0645\u062D\u0627\u0633\u0628\u0647 \u0628\u0648\u062F\u062C\u0647",
        showUnitsTitle: "\u0646\u0645\u0627\u06CC\u0634 \u062A\u06AF \u0645\u0642\u062F\u0627\u0631 \u0648 \u0648\u0627\u062D\u062F (\u0645\u062B\u0644 \u06F1 \u06A9\u06CC\u0644\u0648 / \u06F1 \u0639\u062F\u062F)", hdrAutoArchive: "\u{1F5C4}\uFE0F \u0628\u0627\u06CC\u06AF\u0627\u0646\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631", autoArchiveTitle: "\u0628\u0627\u06CC\u06AF\u0627\u0646\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631 \u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0642\u062F\u06CC\u0645\u06CC", autoArchiveDesc: "\u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647 \u0628\u0639\u062F \u0627\u0632 \u06F3\u06F0 \u0631\u0648\u0632 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u0628\u0647 \u0622\u0631\u0634\u06CC\u0648 \u0645\u06CC\u200C\u0631\u0648\u0646\u062F. (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636: \u062E\u0627\u0645\u0648\u0634)",
        currTitle: "\u0648\u0627\u062D\u062F \u067E\u0648\u0644 (Currency)",
                hdrAgentApi: "\u{1F916} \u0627\u062A\u0635\u0627\u0644 \u0627\u06CC\u062C\u0646\u062A (API)",
        agentApiDesc: "\u0627\u06CC\u062C\u0646\u062A \u0628\u0627 \u0627\u06CC\u0646 \u062A\u0648\u06A9\u0646 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u06A9\u0627\u0631\u0647\u0627 \u0631\u0627 \u0628\u062E\u0648\u0627\u0646\u062F\u060C \u0645\u0648\u0631\u062F \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u062F \u0648 \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647 \u06CC\u0627 \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647 \u0639\u0644\u0627\u0645\u062A \u0628\u0632\u0646\u062F. \u062D\u0630\u0641 \u0645\u0648\u0631\u062F \u0648 \u062A\u063A\u06CC\u06CC\u0631 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u0645\u06A9\u0646 \u0646\u06CC\u0633\u062A.",
        agentApiInactive: "\u0647\u0646\u0648\u0632 \u062A\u0648\u06A9\u0646\u06CC \u0633\u0627\u062E\u062A\u0647 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.",
        agentApiActive: "\u062A\u0648\u06A9\u0646 \u0641\u0639\u0627\u0644 \u0627\u0633\u062A",
        agentApiAccess: "\u062E\u0648\u0627\u0646\u062F\u0646 \u0648 \u0648\u06CC\u0631\u0627\u06CC\u0634",
        agentApiCreated: "\u0633\u0627\u062E\u062A\u0647\u200C\u0634\u062F\u0647 \u062F\u0631",
        agentApiLastUsed: "\u0622\u062E\u0631\u06CC\u0646 \u0627\u0633\u062A\u0641\u0627\u062F\u0647",
        agentApiEndpoint: "\u0622\u062F\u0631\u0633 API",
        agentApiToken: "\u062A\u0648\u06A9\u0646 \u062C\u062F\u06CC\u062F \u2014 \u0647\u0645\u06CC\u0646 \u062D\u0627\u0644\u0627 \u06A9\u067E\u06CC \u06A9\u0646\u061B \u062F\u0648\u0628\u0627\u0631\u0647 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F",
        agentApiCopyEndpoint: "\u06A9\u067E\u06CC \u0622\u062F\u0631\u0633",
        agentApiCopyToken: "\u06A9\u067E\u06CC \u062A\u0648\u06A9\u0646",
        agentApiCopied: "\u06A9\u067E\u06CC \u0634\u062F \u2713",
        agentApiCreate: "\u0633\u0627\u062E\u062A \u062A\u0648\u06A9\u0646 \u0627\u06CC\u062C\u0646\u062A",
        agentApiRotate: "\u0633\u0627\u062E\u062A \u062A\u0648\u06A9\u0646 \u062C\u062F\u06CC\u062F",
        agentApiRevoke: "\u0628\u0627\u0637\u0644 \u06A9\u0631\u062F\u0646 \u062A\u0648\u06A9\u0646",
        agentApiRotateConfirm: "\u062A\u0648\u06A9\u0646 \u0642\u0628\u0644\u06CC \u0641\u0648\u0631\u0627\u064B \u0628\u0627\u0637\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F. \u062A\u0648\u06A9\u0646 \u062C\u062F\u06CC\u062F \u0633\u0627\u062E\u062A\u0647 \u0634\u0648\u062F\u061F",
        agentApiRevokeConfirm: "\u0627\u062A\u0635\u0627\u0644 \u0627\u06CC\u062C\u0646\u062A \u0642\u0637\u0639 \u0648 \u062A\u0648\u06A9\u0646 \u0628\u0627\u0637\u0644 \u0634\u0648\u062F\u061F",
hdrOwnerSection: "\u{1F465} \u0645\u062F\u06CC\u0631\u06CC\u062A \u0686\u062A \u062A\u0644\u06AF\u0631\u0627\u0645 \u0648 \u0647\u0645\u06A9\u0627\u0631\u0627\u0646",
        chatBtnsTitle: "\u062F\u06A9\u0645\u0647\u200C\u0647\u0627\u06CC \u0634\u06CC\u0634\u0647\u200C\u0627\u06CC \u062F\u0631 \u0686\u062A \u062A\u0644\u06AF\u0631\u0627\u0645",
        permTitle: "\u0647\u0645\u06A9\u0627\u0631\u0627\u0646 \u0645\u062A\u0635\u0644 \u0628\u0647 \u0627\u06CC\u0646 \u0644\u06CC\u0633\u062A:",
        rotateInviteBtn: "\u{1F504} \u0633\u0627\u062E\u062A \u0644\u06CC\u0646\u06A9 \u062F\u0639\u0648\u062A \u062C\u062F\u06CC\u062F (\u0627\u0628\u0637\u0627\u0644 \u0644\u06CC\u0646\u06A9\u200C\u0647\u0627\u06CC \u0642\u0628\u0644\u06CC)",
        rotateInviteDone: "\u2705 \u0644\u06CC\u0646\u06A9 \u062F\u0639\u0648\u062A \u062C\u062F\u06CC\u062F \u0633\u0627\u062E\u062A\u0647 \u0634\u062F \u0648 \u067E\u06CC\u0627\u0645\u200C\u0647\u0627\u06CC \u067E\u06CC\u0646\u200C\u0634\u062F\u0647 \u0628\u0631\u0648\u0632 \u0634\u062F\u0646\u062F!",
        unblockBtn: "\u{1F513} \u0631\u0641\u0639 \u0645\u0633\u062F\u0648\u062F\u06CC\u062A",
        dangerZone: "\u26A0\uFE0F \u0645\u0646\u0637\u0642\u0647 \u062D\u0633\u0627\u0633 \u0648 \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC",
        wipeBtn1: "\u{1F5D1} \u062D\u0630\u0641 \u06A9\u0627\u0645\u0644 \u062A\u0645\u0627\u0645 \u062F\u0627\u062F\u0647\u200C\u0647\u0627 \u0648 \u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A",
        wipeBtn2: "\u26A0\uFE0F \u0645\u0637\u0645\u0626\u0646\u06CC\u061F (\u06A9\u0644\u06CC\u06A9 \u0645\u062C\u062F\u062F = \u062D\u0630\u0641 \u0646\u0647\u0627\u06CC\u06CC \u0647\u0645\u0647 \u0627\u0637\u0644\u0627\u0639\u0627\u062A)",
        spentPrefix: "\u{1F7E2} \u062E\u0631\u062C\u200C\u0634\u062F\u0647: ", pendingPrefix: "\u{1F534} \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F: ",
        dateRangeBtn: "\u{1F4C5} \u0641\u06CC\u0644\u062A\u0631 \u25BE", thisMonthBtn: "\u0627\u06CC\u0646 \u0645\u0627\u0647", allDatesBtn: "\u0647\u0645\u0647 \u062A\u0627\u0631\u06CC\u062E\u200C\u0647\u0627",
        fromLbl: "\u0627\u0632:", toLbl: "\u062A\u0627:",
        monthsTitle: "\u{1F4CA} \u0644\u06CC\u0633\u062A \u0645\u0627\u0647\u200C\u0647\u0627 (\u0645\u062C\u0645\u0648\u0639 \u062E\u0631\u06CC\u062F \u0647\u0631 \u0645\u0627\u0647):",
        catModalTitle: "\u{1F3F7} \u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A \u0645\u062D\u0635\u0648\u0644\u0627\u062A",
        catNamePh: "\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644", catPricePh: "\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F", catSaveBtn: "\u062B\u0628\u062A",
        catEmpty: "\u0647\u0646\u0648\u0632 \u0645\u062D\u0635\u0648\u0644\u06CC \u062F\u0631 \u0628\u0627\u0646\u06A9 \u0642\u06CC\u0645\u062A \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.",
        histModalTitle: "\u{1F4DC} \u0628\u0627\u0646\u06A9 \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u0648 \u0641\u0639\u0627\u0644\u06CC\u062A\u200C\u0647\u0627",
        histAll: "\u0647\u0645\u0647", histBought: "\u{1F7E2} \u062E\u0631\u06CC\u062F\u0647", histUnbought: "\u{1F534} \u0646\u0627\u062A\u0645\u0627\u0645", histCompleted: "\u2705 \u0627\u0646\u062C\u0627\u0645 \u0634\u062F", histReopened: "\u21A9 \u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0646\u0627\u062A\u0645\u0627\u0645", histDeleted: "\u{1F5D1} \u062D\u0630\u0641\u200C\u0634\u062F\u0647", histAdded: "\u2795 \u0627\u0641\u0632\u0648\u062F\u0647", histEdited: "\u270F\uFE0F \u0648\u06CC\u0631\u0627\u06CC\u0634",
        histSearchLabel: "\u062C\u0633\u062A\u200C\u0648\u062C\u0648", histRangeLabel: "\u0628\u0627\u0632\u0647 \u0632\u0645\u0627\u0646\u06CC", histScopeLabel: "\u0641\u0647\u0631\u0633\u062A", histTypeLabel: "\u0646\u0648\u0639 \u0631\u0648\u06CC\u062F\u0627\u062F", histTypeAll: "\u0647\u0645\u0647 \u0631\u0648\u06CC\u062F\u0627\u062F\u0647\u0627",
        histSearchPh: "\u{1F50D} \u0645\u062D\u0635\u0648\u0644\u060C \u067E\u0648\u0634\u0647 \u06CC\u0627 \u0647\u0645\u06A9\u0627\u0631", histRangeAll: "\u0647\u0645\u0647 \u062A\u0627\u0631\u06CC\u062E\u200C\u0647\u0627", histRangeToday: "\u0627\u0645\u0631\u0648\u0632", histRange7d: "\u06F7 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631", histRange30d: "\u06F3\u06F0 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631", histRangeCustom: "\u0628\u0627\u0632\u0647 \u062F\u0644\u062E\u0648\u0627\u0647", histScopeAll: "\u0647\u0645\u0647 \u0641\u0647\u0631\u0633\u062A\u200C\u0647\u0627", histScopeShopping: "\u{1F6D2} \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F", histScopeTasks: "\u{1F4CB} \u06A9\u0627\u0631\u0647\u0627", histFrom: "\u0627\u0632", histTo: "\u062A\u0627", histReset: "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627", histFilters: "\u2699\uFE0F \u0641\u06CC\u0644\u062A\u0631", histResults: "\u0631\u0648\u06CC\u062F\u0627\u062F",
        histEmpty: "\u0647\u0646\u0648\u0632 \u0631\u0648\u06CC\u062F\u0627\u062F\u06CC \u062F\u0631 \u0628\u0627\u0646\u06A9 \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.", histNoMatch: "\u0628\u0627 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627\u06CC \u0641\u0639\u0644\u06CC \u0631\u0648\u06CC\u062F\u0627\u062F\u06CC \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.",
        histClearBtn: "\u{1F9F9} \u067E\u0627\u06A9\u0633\u0627\u0632\u06CC", histClearConfirm: "\u062A\u0645\u0627\u0645 \u0631\u0648\u06CC\u062F\u0627\u062F\u0647\u0627\u06CC \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u062D\u0630\u0641 \u0634\u0648\u0646\u062F\u061F \u0627\u06CC\u0646 \u0639\u0645\u0644 \u0628\u0631\u06AF\u0634\u062A\u200C\u067E\u0630\u06CC\u0631 \u0646\u06CC\u0633\u062A.",
        act_added: "\u2795 \u0627\u0641\u0632\u0648\u062F\u0647 \u0634\u062F", act_bought: "\u{1F7E2} \u062E\u0631\u06CC\u062F \u0634\u062F", act_unbought: "\u{1F534} \u0646\u0627\u062A\u0645\u0627\u0645 \u0634\u062F", act_completed: "\u2705 \u0627\u0646\u062C\u0627\u0645 \u0634\u062F", act_reopened: "\u21A9 \u0628\u0647 \u0646\u0627\u062A\u0645\u0627\u0645 \u0628\u0631\u06AF\u0634\u062A", act_deleted: "\u{1F5D1} \u062D\u0630\u0641 \u0634\u062F", act_edited: "\u270F\uFE0F \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0634\u062F", act_archived: "\u{1F5C4}\uFE0F \u0622\u0631\u0634\u06CC\u0648 \u0634\u062F", act_restored: "\u21A9\uFE0F \u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u06CC \u0634\u062F", act_archived_deleted: "\u{1F5D1} \u0627\u0632 \u0622\u0631\u0634\u06CC\u0648 \u062D\u0630\u0641 \u0634\u062F",
        boughtOn: "\u062A\u0627\u0631\u06CC\u062E \u062E\u0631\u06CC\u062F: ", notBoughtYet: "\u062F\u0631 \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F", perUnit: "\u0647\u0631 ",
        archModalTitle: "\u{1F5C4}\uFE0F \u0622\u0631\u0634\u06CC\u0648 \u0645\u0646", archPurchases: "\u062E\u0631\u06CC\u062F\u0647\u0627", archTasks: "\u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647", archScopeTasks: "\u2705 \u06A9\u0627\u0631\u0647\u0627", archEmptyPurchases: "\u0647\u0646\u0648\u0632 \u062E\u0631\u06CC\u062F\u06CC \u0622\u0631\u0634\u06CC\u0648 \u0646\u0634\u062F\u0647.", archEmptyTasks: "\u0647\u0646\u0648\u0632 \u06A9\u0627\u0631 \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647\u200C\u0627\u06CC \u0622\u0631\u0634\u06CC\u0648 \u0646\u0634\u062F\u0647.", archDateDone: "\u0627\u0646\u062C\u0627\u0645 \u0634\u062F\u0647 \u062F\u0631: ", archDateArchived: "\u0622\u0631\u0634\u06CC\u0648 \u0634\u062F\u0647 \u062F\u0631: ", archStatusBought: "\u{1F7E2} \u062E\u0631\u06CC\u062F \u0634\u062F\u0647", archStatusNotBought: "\u26AA \u062E\u0631\u06CC\u062F \u0646\u0634\u062F\u0647", archStatusDone: "\u2705 \u0627\u0646\u062C\u0627\u0645 \u0634\u062F\u0647", archStatusNotDone: "\u23F3 \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F\u0647", archRestore: "\u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u06CC", archDelete: "\u062D\u0630\u0641 \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0634\u0647", archDeleteConfirm: "\u0627\u06CC\u0646 \u0645\u0648\u0631\u062F \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0634\u0647 \u0627\u0632 \u0622\u0631\u0634\u06CC\u0648 \u062D\u0630\u0641 \u0634\u0648\u062F\u061F", archAll: "\u0647\u0645\u0647", archSearchLabel: "\u062C\u0633\u062A\u062C\u0648", archSearchPh: "\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644 \u06CC\u0627 \u06A9\u0627\u0631\u2026", archDateLabel: "\u0628\u0627\u0632\u0647 \u062A\u0627\u0631\u06CC\u062E", archPresetAll: "\u0647\u0645\u0647 \u062A\u0627\u0631\u06CC\u062E\u200C\u0647\u0627", archPresetToday: "\u0627\u0645\u0631\u0648\u0632", archPreset7d: "\u06F7 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631", archPreset30d: "\u06F3\u06F0 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631", archPresetMonth: "\u0627\u06CC\u0646 \u0645\u0627\u0647", archPresetCustom: "\u0628\u0627\u0632\u0647 \u062F\u0644\u062E\u0648\u0627\u0647", archSortLabel: "\u0645\u0631\u062A\u0628\u200C\u0633\u0627\u0632\u06CC", archSortNew: "\u062C\u062F\u06CC\u062F\u062A\u0631\u06CC\u0646 \u0627\u0648\u0644", archSortOld: "\u0642\u062F\u06CC\u0645\u06CC\u200C\u062A\u0631\u06CC\u0646 \u0627\u0648\u0644", archSortPrice: "\u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0642\u06CC\u0645\u062A", archSortName: "\u0646\u0627\u0645 (\u0627\u0644\u0641\u0628\u0627)", archCatLabel: "\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062E\u0631\u06CC\u062F", archCatAll: "\u0647\u0645\u0647 \u062F\u0633\u062A\u0647\u200C\u0647\u0627", archReset: "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627", archFilters: "\u2699\uFE0F \u0641\u06CC\u0644\u062A\u0631", archResults: "\u0645\u0648\u0631\u062F", archStatPurchases: "\u062E\u0631\u06CC\u062F", archStatSpent: "\u0645\u062C\u0645\u0648\u0639 \u0647\u0632\u06CC\u0646\u0647", archStatTasks: "\u06A9\u0627\u0631 \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647", archClear: "\u067E\u0627\u06A9\u0633\u0627\u0632\u06CC \u0622\u0631\u0634\u06CC\u0648", archClearConfirmAll: "\u0647\u0645\u0647\u200C\u06CC \u0622\u0631\u0634\u06CC\u0648 (\u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647) \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0634\u0647 \u067E\u0627\u06A9 \u0634\u0648\u062F\u061F", archClearConfirmPurchases: "\u0622\u0631\u0634\u06CC\u0648 \u062E\u0631\u06CC\u062F\u0647\u0627 \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0634\u0647 \u067E\u0627\u06A9 \u0634\u0648\u062F\u061F", archClearConfirmTasks: "\u0622\u0631\u0634\u06CC\u0648 \u06A9\u0627\u0631\u0647\u0627\u06CC \u0627\u0646\u062C\u0627\u0645\u200C\u0634\u062F\u0647 \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0634\u0647 \u067E\u0627\u06A9 \u0634\u0648\u062F\u061F", archEmptyFiltered: "\u0628\u0627 \u0627\u06CC\u0646 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627 \u0686\u06CC\u0632\u06CC \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.",
      },
      en: {
        shop: "Shopping", tasks: "Tasks",
        boardsTitle: "\u{1F4CB} My lists", myList: "My list", allBoards: "All lists",
        newBoardField: "New list name:",
        createBoard: "\u2795 Create list", renameBoard: "Save name", pinBoard: "\u{1F4CC} Pin in a chat",
        editBoardName: "Rename", deleteBoard: "Delete",
        deleteCatSure: "Tap again to delete", deleteBoardConfirm: "Delete this list and all its items?",
        boardPending: "pending", boardCurrent: "current",
        navShop: "Shop", navTasks: "Tasks", navPrices: "Prices", navHistory: "History", navArchive: "Archive", navBot: "Bot", navSettings: "Settings",
        add: "Add", itemPh: "Product name", taskPh: "Task title",
        countPh: "Quantity (optional)", priceAutoPh: "Unit Price (optional)", priceManualPh: "Unit Price (optional)",
        qtyPh: "Note / Details (optional)", taskDateOptional: "\u{1F4C5} Task date (optional)", taskDate: "Task date: ", clearDate: "Clear", chooseDate: "Choose date", today: "Today", close: "Close", allCats: "All Folders",
        noCategoryOpt: "\u2795 New Folder",
        catRequiredAlert: "\u26A0\uFE0F Please create and select a category (folder) first!",
        networkErr: "\u26A0\uFE0F You are offline or the server did not respond. Your input is kept \u2014 please try again.",
        conflictErr: "\u26A0\uFE0F The list changed at the same time. Please try again.",
        sortBtn: "Sort Folders", sortList: "Sort List", sortPendingFirst: "Pending first, completed last", sortManual: "Keep current order", newCatShort: "Folder",
        newCatPh: "New category name", saveCat: "Save",
        renameCatTitle: "\u270F\uFE0F Rename Category", deleteCatBtn: "Delete folder", renameCatField: "New folder name:",
        sortUpdated: "\u{1F552} Recently Updated", sortName: "\u{1F524} By Name (A-Z)", sortCount: "\u{1F4CA} Most Items", sortDefault: "\u{1F4CC} Custom Order",
        catSortSetting: "Folder Sort Order",
        emptyShop: "No items in this view! \u{1F6D2}", emptyTasks: "No pending tasks! \u{1F4CB}",
        editTitle: "\u270F\uFE0F Edit Entry",
        editFieldTitle: "Item / Task Name:", editFieldCount: "Qty:", editFieldUnit: "Unit:", editFieldPrice: "Unit Price:", editFieldNote: "Note / Description:", editFieldCat: "Folder (Category):",
        resetItemMetaBtn: "\u{1F504} Reset unit to '1 pcs' & clear price",
        save: "Save Changes", settings: "Mini App Settings",
        hdrAppearance: "\u{1F3A8} Appearance & Language",
        langSetting: "App Language",
        appearance: "Theme Mode",
        thmSys: "\u{1F4F1} System", thmLight: "\u2600\uFE0F Light", thmDark: "\u{1F319} Dark",
        accent: "Accent Color",
        hdrListAndPrice: "\u{1F3F7} Pricing, Units & Sorting",
        hdrQtySection: "\u{1F522} Count & Unit Display",
        useCatTitle: "Price DB & Budget Tracking",
        showUnitsTitle: "Show Quantity & Unit Badges (e.g. 1 kg / 1 pcs)", hdrAutoArchive: "\u{1F5C4}\uFE0F Auto-archive", autoArchiveTitle: "Auto-archive old purchases and tasks", autoArchiveDesc: "Bought items and completed tasks move to the archive automatically after 30 days. (Default: off)",
        currTitle: "Currency Unit",
                hdrAgentApi: "\u{1F916} Agent connection (API)",
        agentApiDesc: "With this token, an agent can read shopping items and tasks, add items, and mark them done or pending. It cannot delete items or change settings.",
        agentApiInactive: "No token has been created yet.",
        agentApiActive: "Token is active",
        agentApiAccess: "Read and edit",
        agentApiCreated: "Created",
        agentApiLastUsed: "Last used",
        agentApiEndpoint: "API endpoint",
        agentApiToken: "New token \u2014 copy it now; it will not be shown again",
        agentApiCopyEndpoint: "Copy endpoint",
        agentApiCopyToken: "Copy token",
        agentApiCopied: "Copied \u2713",
        agentApiCreate: "Create agent token",
        agentApiRotate: "Create new token",
        agentApiRevoke: "Revoke token",
        agentApiRotateConfirm: "The old token will stop working immediately. Create a new token?",
        agentApiRevokeConfirm: "Disconnect the agent and revoke the token?",
hdrOwnerSection: "\u{1F465} Telegram Chat & Partners",
        chatBtnsTitle: "Inline Buttons in Telegram Chat",
        permTitle: "Connected Partners:",
        rotateInviteBtn: "\u{1F504} Generate New Invite Link (Revoke Old Links)",
        rotateInviteDone: "\u2705 New invite link generated and pinned boards updated!",
        unblockBtn: "\u{1F513} Unblock",
        dangerZone: "\u26A0\uFE0F Danger Zone & Reset",
        wipeBtn1: "\u{1F5D1} Wipe All List Data & Price DB",
        wipeBtn2: "\u26A0\uFE0F Are you sure? Tap again to permanently delete!",
        spentPrefix: "\u{1F7E2} Spent: ", pendingPrefix: "\u{1F534} To Buy: ",
        dateRangeBtn: "\u{1F4C5} Filter \u25BE", thisMonthBtn: "This Month", allDatesBtn: "All Dates",
        fromLbl: "From:", toLbl: "To:",
        monthsTitle: "\u{1F4CA} Monthly Breakdown (Tap a month to filter):",
        catModalTitle: "\u{1F3F7} Product Price Database",
        catNamePh: "Product name", catPricePh: "Unit price", catSaveBtn: "Save",
        catEmpty: "No products saved in Price DB yet.",
        histModalTitle: "\u{1F4DC} Activity & History Bank",
        histAll: "All", histBought: "\u{1F7E2} Bought", histUnbought: "\u{1F534} Pending", histCompleted: "\u2705 Completed", histReopened: "\u21A9 Reopened", histDeleted: "\u{1F5D1} Deleted", histAdded: "\u2795 Added", histEdited: "\u270F\uFE0F Edited",
        histSearchLabel: "Search", histRangeLabel: "Date range", histScopeLabel: "List", histTypeLabel: "Activity", histTypeAll: "All activities",
        histSearchPh: "\u{1F50D} Product, folder, or partner", histRangeAll: "All dates", histRangeToday: "Today", histRange7d: "Last 7 days", histRange30d: "Last 30 days", histRangeCustom: "Custom range", histScopeAll: "All lists", histScopeShopping: "\u{1F6D2} Shopping list", histScopeTasks: "\u{1F4CB} Tasks", histFrom: "From", histTo: "To", histReset: "Reset filters", histFilters: "\u2699\uFE0F Filters", histResults: "events",
        histEmpty: "No activity recorded in history yet.", histNoMatch: "No events match the current filters.",
        histClearBtn: "\u{1F9F9} Clear", histClearConfirm: "Delete all history events? This cannot be undone.",
        act_added: "\u2795 Added", act_bought: "\u{1F7E2} Bought", act_unbought: "\u{1F534} Marked Pending", act_completed: "\u2705 Completed", act_reopened: "\u21A9 Marked Incomplete", act_deleted: "\u{1F5D1} Deleted", act_edited: "\u270F\uFE0F Edited", act_archived: "\u{1F5C4}\uFE0F Archived", act_restored: "\u21A9\uFE0F Restored", act_archived_deleted: "\u{1F5D1} Deleted from archive",
        boughtOn: "Bought on: ", notBoughtYet: "In shopping list", perUnit: "per ",
        archModalTitle: "\u{1F5C4}\uFE0F My Archive", archPurchases: "Purchases", archTasks: "Completed tasks", archScopeTasks: "\u2705 Tasks", archEmptyPurchases: "No purchases archived yet.", archEmptyTasks: "No completed tasks archived yet.", archDateDone: "Completed on: ", archDateArchived: "Archived on: ", archStatusBought: "\u{1F7E2} Bought", archStatusNotBought: "\u26AA Not bought", archStatusDone: "\u2705 Done", archStatusNotDone: "\u23F3 Not done", archRestore: "Restore", archDelete: "Delete forever", archDeleteConfirm: "Permanently delete this from the archive?", archAll: "All", archSearchLabel: "Search", archSearchPh: "Product or task name\u2026", archDateLabel: "Date range", archPresetAll: "All dates", archPresetToday: "Today", archPreset7d: "Last 7 days", archPreset30d: "Last 30 days", archPresetMonth: "This month", archPresetCustom: "Custom range", archSortLabel: "Sort", archSortNew: "Newest first", archSortOld: "Oldest first", archSortPrice: "Highest price", archSortName: "Name (A\u2013Z)", archCatLabel: "Purchase category", archCatAll: "All categories", archReset: "Reset filters", archFilters: "\u2699\uFE0F Filters", archResults: "entries", archStatPurchases: "Purchases", archStatSpent: "Total spent", archStatTasks: "Tasks done", archClear: "Clear archive", archClearConfirmAll: "Permanently clear the whole archive (purchases and tasks)?", archClearConfirmPurchases: "Permanently clear the purchases archive?", archClearConfirmTasks: "Permanently clear the completed-tasks archive?", archEmptyFiltered: "Nothing matches these filters.",
      }
    };

    const ddValues = {
      newCategory: '',
      newUnit: 'pcs',
      catProdCategory: '',
      catProdUnit: 'pcs',
      editUnitSelect: 'pcs',
      editCatSelect: ''
    };

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }

    function safeNum(val, min = 0, max = 1000000000000, fallback = 0) {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      if (n < min) return min;
      if (n > max) return max;
      return n;
    }

    function safeCount(val) {
      if (val === null || val === undefined || (typeof val === 'string' && val.trim() === '')) return null;
      return safeNum(val, 0.01, 1000000, null);
    }

    function renderCustomDropdown(ddKey, options, currentVal, iconPrefix = '') {
      const container = document.getElementById('dd_' + ddKey);
      if (!container) return;

      if (!options || options.length === 0) {
        const s = STRINGS[lang] || STRINGS.fa;
        ddValues[ddKey] = '';
        container.innerHTML = \`
          <button type="button" class="custom-dd-trigger empty-cat" data-act="open-new-cat-prompt">
            <span class="custom-dd-label"><span>\${escapeHtml(s.noCategoryOpt)}</span></span>
          </button>
        \`;
        container._ddOptions = [];
        return;
      }

      if (currentVal !== undefined && currentVal !== null && options.some(o => o.value === currentVal)) {
        ddValues[ddKey] = currentVal;
      }
      const val = ddValues[ddKey];
      const activeOpt = options.find(o => o.value === val) || options[0];
      ddValues[ddKey] = activeOpt.value;

      container.innerHTML = \`
        <button type="button" class="custom-dd-trigger" data-act="dd-toggle" data-dd="\${escapeHtml(ddKey)}">
          <span class="custom-dd-label">\${iconPrefix ? \`<span>\${iconPrefix}</span>\` : ''}<span>\${escapeHtml(activeOpt.label)}</span></span>
          <svg class="custom-dd-arrow" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        <div class="custom-dd-menu">
          \${options.map((o, i) => \`
            <div class="custom-dd-opt \${o.value === activeOpt.value ? 'selected' : ''}" data-act="dd-select" data-dd="\${escapeHtml(ddKey)}" data-idx="\${i}">
              <span>\${iconPrefix ? \`\${iconPrefix} \` : ''}\${escapeHtml(o.label)}</span>
              \${o.value === activeOpt.value ? '<span>\u2713</span>' : ''}
            </div>
          \`).join('')}
        </div>
      \`;
      container._ddOptions = options;
      container._ddIcon = iconPrefix;
    }

    function openNewCatPrompt() {
      const box = document.getElementById('newCatBox');
      if (!box.classList.contains('open')) {
        toggleNewCatBox();
      } else {
        document.getElementById('directCatInput').focus();
      }
    }

    function toggleCustomDropdown(ddKey) {
      const target = document.getElementById('dd_' + ddKey);
      if (!target) return;
      const wasOpen = target.classList.contains('open');
      document.querySelectorAll('.custom-dd.open').forEach(el => el.classList.remove('open'));
      if (!wasOpen) target.classList.add('open');
    }

    function selectCustomDropdownOption(ddKey, idx) {
      const container = document.getElementById('dd_' + ddKey);
      if (!container || !container._ddOptions || !container._ddOptions[idx]) return;
      const chosen = container._ddOptions[idx];
      ddValues[ddKey] = chosen.value;
      container.classList.remove('open');
      renderCustomDropdown(ddKey, container._ddOptions, chosen.value, container._ddIcon);
    }

    function getUnitLabel(unitId) {
      const u = UNITS.find(x => x.id === (unitId || 'pcs')) || UNITS[0];
      return lang === 'en' ? u.en : u.fa;
    }

    function populateUnitSelects() {
      const unitOpts = UNITS.map(u => ({ value: u.id, label: lang === 'en' ? u.en : u.fa }));
      ['newUnit', 'catProdUnit', 'editUnitSelect'].forEach(key => {
        renderCustomDropdown(key, unitOpts, ddValues[key] || 'pcs', '');
      });
    }

    function getTodayIso() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return \`\${y}-\${m}-\${day}\`;
    }

    function getMonthBoundsFor(year, monthIndex0) {
      const m = String(monthIndex0 + 1).padStart(2, '0');
      const lastDay = new Date(year, monthIndex0 + 1, 0).getDate();
      return {
        start: \`\${year}-\${m}-01\`,
        end: \`\${year}-\${m}-\${String(lastDay).padStart(2, '0')}\`
      };
    }

    function getMonthBounds() {
      const d = new Date();
      return getMonthBoundsFor(d.getFullYear(), d.getMonth());
    }

    function normalizeKey(str) {
      return String(str || '').trim().toLowerCase().replace(/\u064A/g, '\u06CC').replace(/\u0643/g, '\u06A9').replace(/\\s+/g, ' ');
    }

    let activeTab = 'shopping';
    let currentView = 'shopping';
    let selectedCategoryFilter = 'ALL';
    let lang = localStorage.getItem('merkoo_lang') || 'fa';
    let themeMode = localStorage.getItem('merkoo_theme') || 'system';
    if (localStorage.getItem('merkoo_theme_revision') !== 'merkoo-v5') {
      localStorage.setItem('merkoo_accent_v24', DEFAULT_ACCENT);
      localStorage.setItem('merkoo_theme_revision', 'merkoo-v5');
    }
    const rawSavedAccent = localStorage.getItem('merkoo_accent_v24');
    let accentColor = COLORS.includes(rawSavedAccent) ? rawSavedAccent : DEFAULT_ACCENT;
    let currency = 'IRT';
    let useCatalog = false;
    let showUnitBadge = false;
    let autoArchiveOld = false;
    let agentApiStatus = null;
    let agentApiNewToken = '';
    let catSort = 'count';
    let itemSortMode = 'status';
    let itemSortables = [];
    let catUpdatedAt = {};

    const defaultBounds = getMonthBounds();
    let dateFilterMode = 'month';
    let selectedMonthKey = defaultBounds.start.slice(0, 7);
    let filterStart = defaultBounds.start;
    let filterEnd = defaultBounds.end;

    document.getElementById('filterStartDate').value = filterStart;
    document.getElementById('filterEndDate').value = filterEnd;

    let shoppingItems = [];
    let todoTasks = [];
    let categories = [];
    let catalog = [];
    let historyLogs = [];
    let myArchive = { purchases: [], tasks: [] };
    let historyFilter = 'all';
    let historyScope = 'all';
    let historyRange = 'all';
    let historyFiltersOpen = false;
    let activePartners = {};
    let blockedPartners = [];
    let viewerCanEdit = false;
    let openLocalFolders = [];
    let tasksFolderOpen = true;
    let showChatButtons = false;
    let expandedKey = null;
    let editingItemId = null;
    let editingListType = null;
    let renamingOldCatName = null;
    let datePickerTargetId = null;
    let datePickerViewYear = new Date().getFullYear();
    let datePickerViewMonth = new Date().getMonth();
    let wipeConfirmStep = 0;

    let foldersSortable = null;

    function isRTLText(str) {
      return /[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/.test(String(str || ''));
    }

    function formatMoney(amount) {
      const numStr = safeNum(amount, 0, 100000000000000, 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
      if (currency === 'USD') return '$' + numStr;
      if (currency === 'EUR') return '\u20AC' + numStr;
      if (currency === 'GBP') return '\xA3' + numStr;
      if (currency === 'IRT') return lang === 'en' ? (numStr + ' Toman') : (numStr + ' \u062A\u0648\u0645\u0627\u0646');
      return lang === 'en' ? (numStr + ' Rial') : (numStr + ' \u0631\u06CC\u0627\u0644');
    }

    function formatDateTime(ts) {
      if (!ts) return '';
      const d = new Date(Number(ts));
      if (isNaN(d.getTime())) return '';
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return \`\${y}-\${m}-\${day} | \${hh}:\${mm}\`;
    }

    function parseIsoDateParts(value) {
      const match = String(value || '').match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
      if (!match) return null;
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      const date = new Date(year, month, day);
      if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
      return { year, month, day, date };
    }
    function isoFromDateParts(year, month, day) {
      return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    }
    function formatPickerDate(value) {
      const parts = parseIsoDateParts(value);
      if (!parts) return '';
      try {
        return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(parts.date);
      } catch (e) { return value; }
    }
    function updateTaskDateTrigger() {
      const input = document.getElementById('newTaskDate');
      const label = document.getElementById('lblTaskDateValue');
      if (!input || !label) return;
      const s = STRINGS[lang] || STRINGS.fa;
      label.innerText = input.value ? formatPickerDate(input.value) : s.chooseDate;
      label.classList.toggle('task-date-placeholder', !input.value);
    }
    function setTaskDateValue(value) {
      document.getElementById('newTaskDate').value = value || '';
      updateTaskDateTrigger();
    }
    function updateEditTaskDateTrigger() {
      const input = document.getElementById('editTaskDate');
      const label = document.getElementById('lblEditTaskDateValue');
      if (!input || !label) return;
      const s = STRINGS[lang] || STRINGS.fa;
      label.innerText = input.value ? formatPickerDate(input.value) : s.chooseDate;
      label.classList.toggle('task-date-placeholder', !input.value);
    }
    function setEditTaskDateValue(value) {
      document.getElementById('editTaskDate').value = value || '';
      updateEditTaskDateTrigger();
    }
    function renderDatePicker() {
      const s = STRINGS[lang] || STRINGS.fa;
      const target = datePickerTargetId ? document.getElementById(datePickerTargetId) : null;
      const selected = target ? target.value : '';
      const selectedParts = parseIsoDateParts(selected);
      const today = new Date();
      const todayIso = isoFromDateParts(today.getFullYear(), today.getMonth(), today.getDate());
      const monthDate = new Date(datePickerViewYear, datePickerViewMonth, 1);
      try {
        document.getElementById('calendarMonthTitle').innerText = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(monthDate);
      } catch (e) {
        document.getElementById('calendarMonthTitle').innerText = datePickerViewYear + '-' + String(datePickerViewMonth + 1).padStart(2, '0');
      }
      document.getElementById('calendarSelectedLabel').innerText = selected ? formatPickerDate(selected) : 'Choose date';
      document.getElementById('btnCalendarPrev').innerText = '\u2039';
      document.getElementById('btnCalendarNext').innerText = '\u203A';
      document.getElementById('btnCalendarClear').innerText = 'Clear';
      document.getElementById('btnCalendarToday').innerText = 'Today';
      document.getElementById('btnCalendarClose').innerText = 'Close';
      const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
      document.getElementById('calendarWeekdays').innerHTML = weekdays.map(day => '<div class="calendar-weekday">' + day + '</div>').join('');
      const weekStart = 0;
      const offset = (monthDate.getDay() - weekStart + 7) % 7;
      const start = new Date(datePickerViewYear, datePickerViewMonth, 1 - offset);
      let html = '';
      for (let i = 0; i < 42; i++) {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const iso = isoFromDateParts(date.getFullYear(), date.getMonth(), date.getDate());
        const classes = ['calendar-day'];
        if (date.getMonth() !== datePickerViewMonth) classes.push('outside');
        if (iso === todayIso) classes.push('today');
        if (selectedParts && iso === selected) classes.push('selected');
        html += '<button type="button" class="' + classes.join(' ') + '" data-act="date-picker-day" data-val="' + iso + '">' + date.getDate() + '</button>';
      }
      document.getElementById('calendarGrid').innerHTML = html;
    }
    function openDatePicker(targetId) {
      const target = document.getElementById(targetId);
      if (!target) return;
      datePickerTargetId = targetId;
      const parts = parseIsoDateParts(target.value);
      const base = parts ? parts.date : new Date();
      datePickerViewYear = base.getFullYear();
      datePickerViewMonth = base.getMonth();
      renderDatePicker();
      document.getElementById('datePickerModal').classList.add('open');
    }
    function closeDatePicker() {
      document.getElementById('datePickerModal').classList.remove('open');
      datePickerTargetId = null;
    }
    function moveDatePickerMonth(delta) {
      const date = new Date(datePickerViewYear, datePickerViewMonth + delta, 1);
      datePickerViewYear = date.getFullYear();
      datePickerViewMonth = date.getMonth();
      renderDatePicker();
    }
    function setDatePickerValue(value) {
      const target = datePickerTargetId ? document.getElementById(datePickerTargetId) : null;
      if (!target) return;
      target.value = value || '';
      if (datePickerTargetId === 'newTaskDate') updateTaskDateTrigger();
      if (datePickerTargetId === 'editTaskDate') updateEditTaskDateTrigger();
      target.dispatchEvent(new Event('change', { bubbles: true }));
      closeDatePicker();
    }

    function findInCatalog(title) {
      if (!useCatalog) return null;
      const k = normalizeKey(title);
      if (!k) return null;
      return catalog.find(c => normalizeKey(c.title) === k) || null;
    }

    function getItemUnitPrice(item) {
      if (!useCatalog) return 0;
      const p = safeNum(item.price, 0, 1000000000000, 0);
      if (p > 0) return p;
      const match = findInCatalog(item.title);
      return match ? safeNum(match.price, 0, 1000000000000, 0) : 0;
    }

    function getItemUnit(item) {
      if (item.unit && item.unit !== 'pcs') return item.unit;
      if (useCatalog) {
        const match = findInCatalog(item.title);
        if (match && match.unit) return match.unit;
      }
      return item.unit || 'pcs';
    }

    function getSortedCategories() {
      const counts = Object.create(null);
      shoppingItems.forEach(item => {
        const c = item.category || '';
        if (c) counts[c] = (counts[c] || 0) + 1;
      });

      const list = [...categories];
      if (catSort === 'name') {
        list.sort((a, b) => String(a).localeCompare(String(b), lang === 'fa' ? 'fa' : 'en'));
      } else if (catSort === 'updated') {
        list.sort((a, b) => (Number(catUpdatedAt[b]) || 0) - (Number(catUpdatedAt[a]) || 0));
      } else if (catSort === 'count') {
        list.sort((a, b) => (Number(counts[b]) || 0) - (Number(counts[a]) || 0));
      }
      return list;
    }

    function initCategorySortables(canEdit) {
      if (typeof Sortable === 'undefined') return;

      const listEl = document.getElementById('listContainer');
      if (foldersSortable) {
        foldersSortable.destroy();
        foldersSortable = null;
      }
      if (canEdit && activeTab === 'shopping' && listEl) {
        foldersSortable = new Sortable(listEl, {
          animation: 200,
          handle: '.folder-drag-handle',
          draggable: '.folder-box',
          delay: 150,
          delayOnTouchOnly: true,
          touchStartThreshold: 8,
          fallbackTolerance: 5,
          ghostClass: 'sortable-ghost',
          dragClass: 'sortable-drag',
          onEnd: () => {
            const movedOrder = Array.from(listEl.querySelectorAll('.folder-box'))
              .map(el => el.getAttribute('data-cat'))
              .filter(Boolean);
            const fullOrder = [...movedOrder];
            categories.forEach(c => {
              if (!fullOrder.includes(c)) fullOrder.push(c);
            });
            if (fullOrder.length > 0) {
              categories = fullOrder;
              catSort = 'default';
              apiCall('reorder_cats', { categories: fullOrder });
            }
          }
        });
      }
      initItemSortables(canEdit);
    }

    function initItemSortables(canEdit) {
      itemSortables.forEach(sortable => sortable.destroy());
      itemSortables = [];
      if (typeof Sortable === 'undefined' || !canEdit || itemSortMode !== 'manual') return;
      const containers = activeTab === 'shopping'
        ? Array.from(document.querySelectorAll('#listContainer .folder-items'))
        : [document.getElementById('tasksFolderItems')].filter(Boolean);
      containers.forEach(container => {
        const folder = container.closest('.folder-box');
        const category = folder ? folder.getAttribute('data-cat') || '' : '';
        itemSortables.push(new Sortable(container, {
          animation: 180,
          handle: '.title-wrap',
          draggable: '.item',
          delay: 150,
          delayOnTouchOnly: true,
          touchStartThreshold: 8,
          fallbackTolerance: 5,
          ghostClass: 'sortable-ghost',
          dragClass: 'sortable-drag',
          onEnd: () => {
            const itemIds = Array.from(container.querySelectorAll(':scope > .item')).map(el => el.getAttribute('data-id')).filter(Boolean);
            apiCall('reorder_items', { listType: activeTab === 'tasks' ? 'tasks' : 'shopping', category, item_ids: itemIds });
          }
        }));
      });
    }

    function toggleSortBox() {
      const sortBox = document.getElementById('sortCatBox');
      const newBox = document.getElementById('newCatBox');
      document.getElementById('itemSortBox').classList.remove('open');
      document.getElementById('btnSortList').classList.remove('active-panel');
      newBox.classList.remove('open');
      document.getElementById('btnAddCatTop').classList.remove('active-panel');
      sortBox.classList.toggle('open');
      document.getElementById('btnSortCats').classList.toggle('active-panel', sortBox.classList.contains('open'));
    }

    function changeCategorySort(mode) {
      catSort = mode;
      document.getElementById('sortCatBox').classList.remove('open');
      document.getElementById('btnSortCats').classList.remove('active-panel');
      apiCall('set_cat_sort', { cat_sort: mode });
    }

    function toggleItemSortBox() {
      const box = document.getElementById('itemSortBox');
      document.getElementById('sortCatBox').classList.remove('open');
      document.getElementById('newCatBox').classList.remove('open');
      document.getElementById('btnSortCats').classList.remove('active-panel');
      document.getElementById('btnAddCatTop').classList.remove('active-panel');
      box.classList.toggle('open');
      document.getElementById('btnSortList').classList.toggle('active-panel', box.classList.contains('open'));
    }

    function setItemSortMode(mode) {
      if (!['status', 'manual'].includes(mode)) return;
      itemSortMode = mode;
      document.getElementById('itemSortBox').classList.remove('open');
      document.getElementById('btnSortList').classList.remove('active-panel');
      applyLanguageUI();
      render();
      apiCall('set_item_sort_mode', { item_sort_mode: mode });
    }

    function toggleDateFilterPanel() {
      document.getElementById('dateFilterPanel').classList.toggle('open');
    }

    function setQuickDateRange(mode) {
      dateFilterMode = mode;
      document.getElementById('qBtnMonth').classList.toggle('active', mode === 'month');
      document.getElementById('qBtnAll').classList.toggle('active', mode === 'all');
      if (mode === 'month') {
        const b = getMonthBounds();
        filterStart = b.start;
        filterEnd = b.end;
        selectedMonthKey = b.start.slice(0, 7);
        document.getElementById('filterStartDate').value = filterStart;
        document.getElementById('filterEndDate').value = filterEnd;
      } else {
        filterStart = '';
        filterEnd = '';
        selectedMonthKey = '';
        document.getElementById('filterStartDate').value = '';
        document.getElementById('filterEndDate').value = '';
      }
      render();
    }

    function selectSpecificMonth(year, monthIndex0) {
      dateFilterMode = 'specific_month';
      document.getElementById('qBtnMonth').classList.remove('active');
      document.getElementById('qBtnAll').classList.remove('active');
      const b = getMonthBoundsFor(year, monthIndex0);
      filterStart = b.start;
      filterEnd = b.end;
      selectedMonthKey = b.start.slice(0, 7);
      document.getElementById('filterStartDate').value = filterStart;
      document.getElementById('filterEndDate').value = filterEnd;
      render();
    }

    function onCustomDateChange() {
      dateFilterMode = 'custom';
      selectedMonthKey = '';
      document.getElementById('qBtnMonth').classList.remove('active');
      document.getElementById('qBtnAll').classList.remove('active');
      filterStart = document.getElementById('filterStartDate').value;
      filterEnd = document.getElementById('filterEndDate').value;
      render();
    }

    function isBoughtInDateRange(item) {
      if (!item.done) return false;
      if (!filterStart && !filterEnd) return true;
      const bDate = String(item.bought_date || item.date || getTodayIso());
      if (filterStart && bDate < filterStart) return false;
      if (filterEnd && bDate > filterEnd) return false;
      return true;
    }

    function shouldDisplayShoppingItem(item) {
      if (!item.done) return true;
      return isBoughtInDateRange(item);
    }

    function renderMonthsBreakdown() {
      const grid = document.getElementById('monthsBreakdownGrid');
      const currentYear = new Date().getFullYear();
      const mNames = MONTH_NAMES[lang] || MONTH_NAMES.fa;

      const monthlyTotals = new Array(12).fill(0);
      shoppingItems.forEach(item => {
        if (!item.done) return;
        const bDate = String(item.bought_date || item.date || '');
        if (bDate.startsWith(String(currentYear) + '-')) {
          const mIdx = parseInt(bDate.slice(5, 7), 10) - 1;
          if (mIdx >= 0 && mIdx < 12) {
            monthlyTotals[mIdx] += safeCount(item.count) * getItemUnitPrice(item);
          }
        }
      });

      grid.innerHTML = mNames.map((mName, idx) => {
        const mKey = \`\${currentYear}-\${String(idx + 1).padStart(2, '0')}\`;
        const isActive = selectedMonthKey === mKey;
        return \`
          <div class="month-card \${isActive ? 'active' : ''}" data-act="select-month" data-year="\${currentYear}" data-month="\${idx}">
            <span class="month-name">\${mName}</span>
            <span class="month-val">\${formatMoney(monthlyTotals[idx])}</span>
          </div>
        \`;
      }).join('');
    }

    function applyThemeAndColor() {
      let useDark = false;
      if (themeMode === 'dark') useDark = true;
      else if (themeMode === 'light') useDark = false;
      else {
        useDark = (tg.colorScheme === 'dark') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      }
      document.documentElement.classList.toggle('dark', useDark);
      document.body.classList.toggle('dark', useDark);

      const isMonochrome = accentColor === 'mono' || !COLORS.includes(accentColor);
      const monoPrimary = useDark ? '#f5f5f5' : '#111111';
      const monoFg = useDark ? '#111318' : '#ffffff';
      const selectedAccent = isMonochrome ? (useDark ? '#303030' : monoPrimary) : accentColor;
      const accentRgb = selectedAccent.match(/^#([0-9a-f]{6})$/i);
      const accentChannels = accentRgb ? [0, 2, 4].map((offset) => parseInt(accentRgb[1].slice(offset, offset + 2), 16) / 255) : [0.2, 0.35, 0.85];
      const accentLuminance = accentChannels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
      const accentForeground = isMonochrome
        ? (useDark ? '#f5f5f5' : monoFg)
        : (accentLuminance > 0.42 ? '#111318' : '#ffffff');
      document.documentElement.classList.toggle('monochrome-theme', isMonochrome);
      document.body.classList.toggle('monochrome-theme', isMonochrome);
      document.documentElement.style.setProperty('--primary', monoPrimary);
      document.documentElement.style.setProperty('--primary-fg', monoFg);
      document.documentElement.style.setProperty('--accent', selectedAccent);
      document.documentElement.style.setProperty('--accent-fg', accentForeground);

      const bgHex = useDark ? '#0a0a0c' : '#f4f4f6';
      try {
        if (tg.setBackgroundColor) tg.setBackgroundColor(bgHex);
        if (tg.setHeaderColor) tg.setHeaderColor(bgHex);
      } catch (e) {}

      ['system', 'light', 'dark'].forEach(m => {
        const el = document.getElementById('thm' + m.charAt(0).toUpperCase() + m.slice(1));
        if (el) el.classList.toggle('active', themeMode === m);
      });
      renderColorSwatches();
    }

    function setThemeMode(mode) {
      themeMode = mode;
      localStorage.setItem('merkoo_theme', mode);
      applyThemeAndColor();
    }

    function setAccentColor(color) {
      if (!COLORS.includes(color)) return;
      accentColor = color;
      localStorage.setItem('merkoo_accent_v24', color);
      applyThemeAndColor();
    }

    function setCurrency(curr) {
      currency = curr;
      apiCall('set_currency', { currency: curr });
    }

    function setUseCatalog(enabled) {
      useCatalog = Boolean(enabled);
      apiCall('set_use_catalog', { use_catalog: useCatalog });
    }

    function setShowUnitBadge(enabled) {
      showUnitBadge = Boolean(enabled);
      apiCall('set_show_unit_badge', { show_unit_badge: showUnitBadge });
    }

    function setAutoArchiveOld(enabled) {
      autoArchiveOld = Boolean(enabled);
      apiCall('set_auto_archive_old', { auto_archive_old: autoArchiveOld });
    }


    function renderColorSwatches() {
      const box = document.getElementById('colorSwatches');
      box.innerHTML = COLORS.map(c => {
        if (c === 'mono') {
          return \`<div class="color-swatch mono-swatch \${accentColor === 'mono' ? 'active' : ''}" title="Black & White (Auto)" data-act="set-accent" data-val="mono"></div>\`;
        }
        return \`<div class="color-swatch \${c === accentColor ? 'active' : ''}" style="background:\${c}" data-act="set-accent" data-val="\${c}"></div>\`;
      }).join('');
    }

    function toggleDonateCard() {
      const card = document.getElementById('donateCard');
      const btn = document.getElementById('donateToggleBtn');
      card.classList.toggle('open');
      btn.classList.toggle('active-tab', card.classList.contains('open'));
    }

    function copyWalletAddress() {
      const btn = document.getElementById('copyWalletBtn');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(WALLET_ADDRESS);
      } else {
        const temp = document.createElement('textarea');
        temp.value = WALLET_ADDRESS;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      const orig = btn.innerText;
      btn.innerText = "\u2705 Copied to clipboard!";
      setTimeout(() => { btn.innerText = orig; }, 2000);
    }

    function applyLanguageUI() {
      const s = STRINGS[lang] || STRINGS.fa;
      document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
      populateUnitSelects();

      document.getElementById('lblNavShop').innerText = s.navShop;
      document.getElementById('lblNavTasks').innerText = s.navTasks;
      document.getElementById('lblNavCatalog').innerText = s.navPrices;
      document.getElementById('lblNavHistory').innerText = s.navHistory;
      document.getElementById('lblNavArchive').innerText = s.navArchive;
      document.getElementById('lblNavBot').innerText = s.navBot;
      document.getElementById('lblNavSettings').innerText = s.navSettings;
      document.getElementById('btnAdd').innerText = s.add;
      document.getElementById('lblQuickAdd').innerText = s.add;
      document.getElementById('lblComposeTitle').innerText = s.add;
      document.getElementById('lblFormHeading').innerText = s.add;
      document.getElementById('newItem').placeholder = activeTab === 'shopping' ? s.itemPh : s.taskPh;
      document.getElementById('newCount').placeholder = s.countPh;
      document.getElementById('editCountInput').placeholder = s.countPh;
      document.getElementById('newPrice').placeholder = useCatalog ? s.priceAutoPh : s.priceManualPh;
      document.getElementById('newQty').placeholder = s.qtyPh;
      document.getElementById('lblTaskDate').innerText = s.taskDateOptional;
      document.getElementById('btnClearTaskDate').innerText = s.clearDate;
      document.getElementById('lblEditTaskDate').innerText = s.taskDateOptional;
      document.getElementById('btnClearEditTaskDate').innerText = s.clearDate;
      updateTaskDateTrigger();
      updateEditTaskDateTrigger();
      if (document.getElementById('datePickerModal').classList.contains('open')) renderDatePicker();
      document.getElementById('lblSortBtn').innerText = s.sortBtn;
      document.getElementById('lblSortList').innerText = s.sortList;
      document.getElementById('itemSortStatus').innerText = s.sortPendingFirst;
      document.getElementById('itemSortManual').innerText = s.sortManual;
      document.getElementById('itemSortStatus').classList.toggle('active', itemSortMode === 'status');
      document.getElementById('itemSortManual').classList.toggle('active', itemSortMode === 'manual');
      document.getElementById('lblNewCatShort').innerText = s.newCatShort;
      document.getElementById('directCatInput').placeholder = s.newCatPh;
      document.getElementById('btnSaveCat').innerText = s.saveCat;

      document.getElementById('lblRenameCatTitle').innerText = s.renameCatTitle;
      document.getElementById('lblRenameCatField').innerText = s.renameCatField;
      document.getElementById('btnSaveRenameCat').innerText = s.save;
      document.getElementById('btnDeleteCat').innerText = s.deleteCatBtn;
      document.getElementById('btnDeleteCat').dataset.step = '0';

      document.getElementById('lblHistoryModalTitle').innerText = s.histModalTitle;
      document.getElementById('lblArchiveModalTitle').innerText = s.archModalTitle;
      document.getElementById('lblArchiveSearch').innerText = s.archSearchLabel;
      document.getElementById('lblArchiveDate').innerText = s.archDateLabel;
      document.getElementById('lblArchiveSort').innerText = s.archSortLabel;
      document.getElementById('lblArchiveCat').innerText = s.archCatLabel;
      document.getElementById('archiveSearch').placeholder = s.archSearchPh;
      document.getElementById('lblArchiveFrom').innerText = s.histFrom;
      document.getElementById('lblArchiveTo').innerText = s.histTo;
      document.getElementById('btnResetArchiveFilters').innerText = s.archReset;
      document.getElementById('btnClearArchive').innerText = s.archClear;
      document.getElementById('archScopeAll').innerText = s.archAll;
      document.getElementById('archScopePurchases').innerText = '\u{1F6D2} ' + s.archPurchases;
      document.getElementById('archScopeTasks').innerText = s.archScopeTasks;
      document.getElementById('lblArchiveFilters').innerText = s.archFilters;
      document.getElementById('lblHistorySearch').innerText = s.histSearchLabel;
      document.getElementById('lblHistoryRange').innerText = s.histRangeLabel;
      document.getElementById('lblHistoryScope').innerText = s.histScopeLabel;
      document.getElementById('lblHistoryType').innerText = s.histTypeLabel;
      document.getElementById('historySearch').placeholder = s.histSearchPh;
      document.getElementById('lblHistoryFilters').innerText = s.histFilters;
      document.getElementById('lblHistoryFrom').innerText = s.histFrom;
      document.getElementById('lblHistoryTo').innerText = s.histTo;
      document.getElementById('btnResetHistoryFilters').innerText = s.histReset;
      document.getElementById('btnClearHistory').innerText = s.histClearBtn;

      document.getElementById('lblCatSortSetting').innerText = s.catSortSetting;
      ['updated', 'name', 'count', 'default'].forEach(k => {
        const keyMap = { updated: s.sortUpdated, name: s.sortName, count: s.sortCount, default: s.sortDefault };
        const b1 = document.getElementById('sortOpt_' + k);
        const b2 = document.getElementById('setSort_' + k);
        if (b1) { b1.innerText = keyMap[k]; b1.classList.toggle('active', catSort === k); }
        if (b2) { b2.innerText = keyMap[k]; b2.classList.toggle('active', catSort === k); }
      });

      document.getElementById('lblEditTitle').innerText = s.editTitle;
      document.getElementById('lblEditFieldTitle').innerText = s.editFieldTitle;
      document.getElementById('lblEditFieldCount').innerText = s.editFieldCount;
      document.getElementById('lblEditFieldUnit').innerText = s.editFieldUnit;
      document.getElementById('lblEditFieldPrice').innerText = s.editFieldPrice;
      document.getElementById('lblEditFieldNote').innerText = s.editFieldNote;
      document.getElementById('lblEditFieldCat').innerText = s.editFieldCat;
      document.getElementById('btnSaveEdit').innerText = s.save;

      document.getElementById('lblSettingsTitle').innerText = "\u2699\uFE0F " + s.settings;
      document.getElementById('hdrAppearance').innerText = s.hdrAppearance;
      document.getElementById('lblLangSetting').innerText = s.langSetting;
      document.getElementById('lblThemeMode').innerText = s.appearance;
      document.getElementById('thmSystem').innerText = s.thmSys;
      document.getElementById('thmLight').innerText = s.thmLight;
      document.getElementById('thmDark').innerText = s.thmDark;
      document.getElementById('lblAccent').innerText = s.accent;

      document.getElementById('hdrListAndPrice').innerText = s.hdrListAndPrice;
      document.getElementById('hdrQtySection').innerText = s.hdrQtySection;
      document.getElementById('lblUseCatalogTitle').innerText = s.useCatTitle;
      document.getElementById('chkUseCatalog').checked = useCatalog === true;

      document.getElementById('lblShowUnitsTitle').innerText = s.showUnitsTitle;
      document.getElementById('chkShowUnits').checked = showUnitBadge === true;

      document.getElementById('hdrAutoArchive').innerText = s.hdrAutoArchive;
      document.getElementById('lblAutoArchiveTitle').innerText = s.autoArchiveTitle;
      document.getElementById('lblAutoArchiveDesc').innerText = s.autoArchiveDesc;
      document.getElementById('chkAutoArchiveOld').checked = autoArchiveOld === true;
      renderAgentApiCard();

      document.getElementById('lblCurrencyTitle').innerText = s.currTitle;

      document.getElementById('hdrOwnerSection').innerText = s.hdrOwnerSection;

      document.getElementById('lblChatBtnsTitle').innerText = s.chatBtnsTitle;
      document.getElementById('chkChatBtns').checked = showChatButtons === true;

      document.getElementById('lblPermTitle').innerText = s.permTitle;
      document.getElementById('btnRotateInvite').innerText = s.rotateInviteBtn;
      document.getElementById('lblDangerZone').innerText = s.dangerZone;
      document.getElementById('lblDateRangeBtn').innerText = s.dateRangeBtn;
      document.getElementById('qBtnMonth').innerText = s.thisMonthBtn;
      document.getElementById('qBtnAll').innerText = s.allDatesBtn;
      document.getElementById('lblFromDate').innerText = s.fromLbl;
      document.getElementById('lblToDate').innerText = s.toLbl;
      document.getElementById('lblMonthsTitle').innerText = s.monthsTitle;
      document.getElementById('lblCatalogModalTitle').innerText = s.catModalTitle;
      document.getElementById('catProdName').placeholder = s.catNamePh;
      document.getElementById('catProdPrice').placeholder = s.catPricePh;
      document.getElementById('btnSaveCatalog').innerText = s.catSaveBtn;
      document.getElementById('langFa').classList.toggle('active', lang === 'fa');
      document.getElementById('langEn').classList.toggle('active', lang === 'en');

      ['IRT', 'IRR', 'USD', 'EUR', 'GBP'].forEach(c => {
        const b1 = document.getElementById('curr' + c);
        const b2 = document.getElementById('catCurr' + c);
        if (b1) b1.classList.toggle('active', currency === c);
        if (b2) b2.classList.toggle('active', currency === c);
      });
      resetWipeButton();
    }

    function setLanguage(newLang) {
      lang = newLang;
      localStorage.setItem('merkoo_lang', newLang);
      applyLanguageUI();
      if (isOwner) apiCall('set_lang', { lang: newLang });
      else render();
    }

    function switchTab(view) {
      const validViews = ['shopping', 'tasks', 'history', 'catalog', 'settings', 'archive'];
      if (!validViews.includes(view)) view = 'shopping';
      currentView = view;
      if (view === 'shopping' || view === 'tasks') activeTab = view;
      const isShopping = activeTab === 'shopping';
      document.body.classList.toggle('page-view-active', !['shopping', 'tasks'].includes(view));
      document.getElementById('tabShopping').classList.toggle('active', view === 'shopping');
      document.getElementById('tabTasks').classList.toggle('active', view === 'tasks');
      document.getElementById('btnOpenCatalog').classList.toggle('active', view === 'catalog');
      document.getElementById('btnOpenHistory').classList.toggle('active', view === 'history');
      document.getElementById('btnOpenSettings').classList.toggle('active', view === 'settings');
      document.getElementById('btnOpenArchive').classList.toggle('active', view === 'archive');
      document.getElementById('formTopRow').classList.toggle('tasks-mode', !isShopping);
      document.getElementById('dd_newCategory').style.display = isShopping ? 'block' : 'none';
      ['historyModal', 'catalogModal', 'settingsModal', 'archiveModal'].forEach(id => {
        const page = document.getElementById(id);
        page.classList.remove('open', 'page-view');
      });
      const pageId = { history: 'historyModal', catalog: 'catalogModal', settings: 'settingsModal', archive: 'archiveModal' }[view];
      if (pageId) document.getElementById(pageId).classList.add('page-view');
      if (!isShopping) {
        document.getElementById('newCatBox').classList.remove('open');
        document.getElementById('sortCatBox').classList.remove('open');
        document.getElementById('itemSortBox').classList.remove('open');
      }
      applyLanguageUI();
      render();
      if (view === 'history') renderHistoryModalList();
      if (view === 'archive') renderArchiveModalList();
      if (view === 'catalog') renderCatalogModalList();
    }

    async function apiCall(action, payload = {}) {
      if (!chatId) return null;
      const s = STRINGS[lang] || STRINGS.fa;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        alert(s.networkErr);
        return null;
      }
      const targetTab = payload.listType || activeTab;
      let data = null;
      // A 409 means a concurrent edit won and this action was NOT saved,
      // so re-sending the same action is safe (no duplicate).
      for (let attempt = 0; attempt < 3; attempt++) {
        let res;
        try {
          const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = controller ? setTimeout(() => controller.abort(), 15000) : null;
          try {
            res = await fetch('/api/list', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Telegram-Init-Data': (tg && tg.initData) ? tg.initData : '',
                'X-Merkoo-Session': sessionToken || ''
              },
              body: JSON.stringify({
                action,
                chatId,
                inviteKey,
                listType: targetTab,
                ...payload
              }),
              signal: controller ? controller.signal : undefined
            });
          } finally {
            if (timer) clearTimeout(timer);
          }
        } catch (e) {
          alert(s.networkErr);
          return null;
        }
        data = await res.json().catch(() => null);
        if (res.status === 409 && data && data.error === 'conflict' && attempt < 2) {
          await new Promise(r => setTimeout(r, 300 * (attempt + 1)));
          continue;
        }
        if (!res.ok || !data || data.error) {
          alert(data && data.error === 'conflict' ? s.conflictErr
            : data && data.error ? data.error : s.networkErr);
          return null;
        }
        break;
      }
      if (action === 'all_boards') {
        allBoardsSummary = Array.isArray(data.boards_summary) ? data.boards_summary : [];
        renderBoardsModal();
        return data;
      }
      if (data.session_token) {
        sessionToken = data.session_token;
        try {
          const map = JSON.parse(localStorage.getItem('merkoo_sessions') || '{}');
          map[chatId] = sessionToken;
          localStorage.setItem('merkoo_sessions', JSON.stringify(map));
        } catch (e) {}
      }
      if (Array.isArray(data.boards)) boards = data.boards;
      if ((data.owner_id && String(data.owner_id) === String(currentUserId)) || boards.length) isOwner = true;
      if (typeof data.board_title === 'string') boardTitle = data.board_title;
      if (data.created_board_id) {
        const createdId = data.created_board_id;
        setTimeout(() => switchBoard(createdId), 0);
      }
      if (data.deleted_board_id && data.deleted_board_id === chatId) {
        setTimeout(() => switchBoard(currentUserId), 0);
      }
      shoppingItems = data.items || [];
      todoTasks = data.tasks || [];
      categories = Array.isArray(data.categories) ? data.categories : [];
      catalog = data.catalog || [];
      historyLogs = data.history || [];
      myArchive = data.archive && typeof data.archive === 'object' ? { purchases: Array.isArray(data.archive.purchases) ? data.archive.purchases : [], tasks: Array.isArray(data.archive.tasks) ? data.archive.tasks : [] } : { purchases: [], tasks: [] };
      activePartners = data.active_partners || {};
      blockedPartners = data.blocked_partners || [];
      viewerCanEdit = Boolean(data.viewer_can_edit);
      catUpdatedAt = data.cat_updated_at || {};
      if (data.cat_sort) catSort = data.cat_sort;
      if (['status', 'manual'].includes(data.item_sort_mode)) itemSortMode = data.item_sort_mode;
      if (data.currency) currency = data.currency;
      if (typeof data.use_catalog === 'boolean') useCatalog = data.use_catalog;
      if (typeof data.show_unit_badge === 'boolean') showUnitBadge = data.show_unit_badge;
      if (typeof data.auto_archive_old === 'boolean') autoArchiveOld = data.auto_archive_old;
      if (data.agent_api && typeof data.agent_api === 'object') {
        agentApiStatus = data.agent_api;
        if (!agentApiStatus.enabled) agentApiNewToken = '';
      } else if (!viewerCanEdit) {
        agentApiStatus = null;
        agentApiNewToken = '';
      }
      if (typeof data.agent_api_token === 'string' && data.agent_api_token) {
        agentApiNewToken = data.agent_api_token;
      }
      showChatButtons = Boolean(data.show_chat_buttons);
      renderBoardBar();
      renderBoardsModal();
      applyLanguageUI();
      render();
      renderCatalogModalList();
      renderHistoryModalList();
      renderArchiveModalList();
      return data;
    }


    function boardDisplayName(b) {
      const s = STRINGS[lang] || STRINGS.fa;
      if (b && b.title) return b.title;
      if (b && String(b.id) === String(chatId) && boardTitle) return boardTitle;
      return s.myList;
    }

    function renderBoardBar() {
      const bar = document.getElementById('boardBar');
      if (!bar) return;
      const s = STRINGS[lang] || STRINGS.fa;
      if (!boards.length) { bar.hidden = true; bar.innerHTML = ''; return; }
      bar.hidden = false;
      let html = '';
      boards.forEach(b => {
        const current = String(b.id) === String(chatId);
        html += '<button type="button" class="board-chip' + (current ? ' current' : '') + '" data-act="switch-board" data-id="' + escapeHtml(b.id) + '">' + (current ? '\u{1F4CC} ' : '') + escapeHtml(boardDisplayName(b)) + '</button>';
      });
      html += '<button type="button" class="board-chip" data-act="open-boards">' + escapeHtml(s.createBoard) + '</button>';
      bar.innerHTML = html;
    }

    function renderBoardsModal() {
      const s = STRINGS[lang] || STRINGS.fa;
      const titleEl = document.getElementById('lblBoardsTitle');
      if (titleEl) titleEl.textContent = s.boardsTitle;
      const fieldEl = document.getElementById('lblNewBoardField');
      if (fieldEl) fieldEl.textContent = s.newBoardField;
      const createBtn = document.getElementById('btnCreateBoard');
      if (createBtn) createBtn.textContent = editingBoardId ? s.renameBoard : s.createBoard;
      const allTitle = document.getElementById('lblAllBoardsTitle');
      if (allTitle) allTitle.textContent = s.allBoards;
      const list = document.getElementById('boardsListContainer');
      if (list) {
        list.innerHTML = boards.map(b => {
          const current = String(b.id) === String(chatId);
          const summary = allBoardsSummary.find(x => String(x.id) === String(b.id));
          const pending = summary ? (summary.pending_items.length + summary.pending_tasks.length) : null;
          let row = '<div class="board-row">';
          row += '<button type="button" class="board-row-main" data-act="switch-board" data-id="' + escapeHtml(b.id) + '"><div class="board-row-name">' + escapeHtml(boardDisplayName(b)) + (current ? ' \xB7 ' + escapeHtml(s.boardCurrent) : '') + '</div>';
          if (pending !== null) row += '<div class="board-row-meta">' + pending + ' ' + escapeHtml(s.boardPending) + '</div>';
          row += '</button>';
          row += '<button type="button" class="board-row-btn" data-act="pin-board" data-id="' + escapeHtml(b.id) + '">' + escapeHtml(s.pinBoard) + '</button>';
          row += '<button type="button" class="board-row-btn" data-act="rename-board" data-id="' + escapeHtml(b.id) + '" data-title="' + escapeHtml(b.title || '') + '">' + escapeHtml(s.editBoardName) + '</button>';
          if (!b.personal) row += '<button type="button" class="board-row-btn danger" data-act="delete-board" data-id="' + escapeHtml(b.id) + '">' + escapeHtml(s.deleteBoard) + '</button>';
          row += '</div>';
          return row;
        }).join('');
      }
      const all = document.getElementById('allBoardsContainer');
      if (all) {
        all.innerHTML = allBoardsSummary.map(b => {
          let block = '<div class="all-board-block"><div class="all-board-name">' + escapeHtml(b.title || s.myList) + '</div>';
          b.pending_items.forEach(t => { block += '<div class="all-board-item">\u{1F534} ' + escapeHtml(t) + '</div>'; });
          b.pending_tasks.forEach(t => { block += '<div class="all-board-item">\u{1F4DD} ' + escapeHtml(t) + '</div>'; });
          if (!b.pending_items.length && !b.pending_tasks.length) block += '<div class="all-board-item">\u2014</div>';
          block += '</div>';
          return block;
        }).join('');
      }
    }

    async function openBoardsModal() {
      document.getElementById('boardsModal').classList.add('open');
      renderBoardsModal();
      await apiCall('all_boards');
    }

    function closeBoardsModal() {
      document.getElementById('boardsModal').classList.remove('open');
      editingBoardId = null;
      const inp = document.getElementById('newBoardInput');
      if (inp) inp.value = '';
      renderBoardsModal();
    }

    async function switchBoard(boardId) {
      if (!boardId || String(boardId) === String(chatId)) { closeBoardsModal(); return; }
      chatId = String(boardId);
      inviteKey = '';
      isOwner = Boolean(currentUserId && String(currentUserId) === boardOwnerOf(chatId)) || boards.some(b => String(b.id) === chatId);
      try {
        const map = JSON.parse(localStorage.getItem('merkoo_sessions') || '{}');
        sessionToken = map[chatId] || '';
      } catch (e) { sessionToken = ''; }
      closeBoardsModal();
      await apiCall('get');
    }

    async function createOrRenameBoard() {
      const inp = document.getElementById('newBoardInput');
      const title = inp.value.trim();
      if (!title) { inp.focus(); return; }
      if (editingBoardId) {
        const target = editingBoardId;
        const result = await apiCall('rename_board', { boardId: target, title });
        if (!result) return;
        editingBoardId = null;
        inp.value = '';
        await apiCall('all_boards');
      } else {
        const result = await apiCall('create_board', { title });
        if (!result) return;
        inp.value = '';
      }
    }

    function pinBoard(boardId) {
      const query = 'b:' + boardId;
      if (tg && typeof tg.switchInlineQuery === 'function') {
        tg.switchInlineQuery(query, ['users', 'groups', 'channels']);
      }
    }

    async function deleteBoard(boardId) {
      const s = STRINGS[lang] || STRINGS.fa;
      if (!window.confirm(s.deleteBoardConfirm)) return;
      await apiCall('delete_board', { boardId });
      await apiCall('all_boards');
    }

    function toggleExpand(key) {
      expandedKey = (expandedKey === key) ? null : key;
      render();
    }

    function toggleLocalFolder(catName) {
      if (openLocalFolders.includes(catName)) {
        openLocalFolders = openLocalFolders.filter(c => c !== catName);
      } else {
        openLocalFolders.push(catName);
      }
      render();
    }

    function toggleTasksFolder() {
      tasksFolderOpen = !tasksFolderOpen;
      render();
    }

    function toggleNewCatBox() {
      const box = document.getElementById('newCatBox');
      const sortBox = document.getElementById('sortCatBox');
      document.getElementById('itemSortBox').classList.remove('open');
      document.getElementById('btnSortList').classList.remove('active-panel');
      sortBox.classList.remove('open');
      document.getElementById('btnSortCats').classList.remove('active-panel');
      box.classList.toggle('open');
      document.getElementById('btnAddCatTop').classList.toggle('active-panel', box.classList.contains('open'));
      if (box.classList.contains('open')) {
        document.getElementById('directCatInput').focus();
      }
    }

    function toggleAddForm() {
      const form = document.getElementById('addFormBox');
      const button = document.getElementById('quickAddToggle');
      const isOpen = form.classList.toggle('collapsed') === false;
      button.classList.toggle('active', isOpen);
      button.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) setTimeout(() => document.getElementById('newItem').focus(), 40);
    }

    async function createDirectCategory() {
      const inp = document.getElementById('directCatInput');
      const name = inp.value.trim();
      if (!name) return;
      // Do NOT filter to the new (empty) folder: there is no visible
      // filter bar to get back from, so every other folder would vanish
      // until refresh. Keep showing all folders; just preselect the new
      // folder for the next item.
      selectedCategoryFilter = 'ALL';
      ddValues.newCategory = name;
      if (!openLocalFolders.includes(name)) openLocalFolders.push(name);
      const result = await apiCall('add_cat', { category: name });
      if (!result) return; // keep the typed name for retry
      inp.value = '';
      document.getElementById('newCatBox').classList.remove('open');
      document.getElementById('btnAddCatTop').classList.remove('active-panel');
    }

    function openRenameCatModal(oldName) {
      if (!oldName) return;
      renamingOldCatName = oldName;
      document.getElementById('btnDeleteCat').setAttribute('data-cat', oldName);
      resetDeleteCatButton();
      const inp = document.getElementById('renameCatInput');
      inp.value = oldName;
      document.getElementById('renameCatModal').classList.add('open');
      setTimeout(() => inp.focus(), 60);
    }

    function closeRenameCatModal() {
      document.getElementById('renameCatModal').classList.remove('open');
      renamingOldCatName = null;
    }

    async function saveCategoryRename() {
      if (!renamingOldCatName) return;
      const newName = document.getElementById('renameCatInput').value.trim();
      if (!newName || newName === renamingOldCatName) {
        closeRenameCatModal();
        return;
      }
      const oldName = renamingOldCatName;
      const result = await apiCall('rename_cat', { oldCategory: oldName, newCategory: newName });
      if (!result) return; // modal stays open with the typed name
      closeRenameCatModal();
      if (selectedCategoryFilter === oldName) selectedCategoryFilter = newName;
      if (ddValues.newCategory === oldName) ddValues.newCategory = newName;
      if (openLocalFolders.includes(oldName)) {
        openLocalFolders = openLocalFolders.map(c => c === oldName ? newName : c);
      }
      render();
    }

    function renderCategories(canEdit) {
      const s = STRINGS[lang] || STRINGS.fa;
      const orderedCats = getSortedCategories();
      const catOpts = orderedCats.map(c => ({ value: c, label: c }));

      const desiredNewCat = (selectedCategoryFilter !== 'ALL' && orderedCats.includes(selectedCategoryFilter))
        ? selectedCategoryFilter
        : (orderedCats.includes(ddValues.newCategory) ? ddValues.newCategory : (orderedCats[0] || ''));

      renderCustomDropdown('newCategory', catOpts, desiredNewCat, '\u{1F4C2}');
      renderCustomDropdown('editCatSelect', catOpts, orderedCats.includes(ddValues.editCatSelect) ? ddValues.editCatSelect : (orderedCats[0] || ''), '\u{1F4C2}');
      renderCustomDropdown('catProdCategory', catOpts, orderedCats.includes(ddValues.catProdCategory) ? ddValues.catProdCategory : (orderedCats[0] || ''), '\u{1F4C2}');

      document.getElementById('btnAddCatTop').style.display = canEdit ? 'inline-flex' : 'none';
      document.getElementById('btnSortCats').style.display = canEdit ? 'inline-flex' : 'none';

      const bar = document.getElementById('catBar');
      if (!bar) return;
      let pills = \`<button type="button" class="cat-pill \${selectedCategoryFilter === 'ALL' ? 'active' : ''}" data-act="filter-cat" data-cat="ALL">\${s.allCats}</button>\`;
      orderedCats.forEach(c => {
        const editIcon = canEdit
          ? \`<span class="cat-mini-icon" data-act="rename-cat-modal" data-cat="\${escapeHtml(c)}" title="Edit">\u270E</span>\`
          : '';
        const delIcon = canEdit
          ? \`<span class="cat-mini-icon" data-act="remove-cat" data-cat="\${escapeHtml(c)}" title="Delete">\u2715</span>\`
          : '';
        pills += \`<button type="button" class="cat-pill \${selectedCategoryFilter === c ? 'active' : ''}" data-act="filter-cat" data-cat="\${escapeHtml(c)}">\u{1F4C2} \${escapeHtml(c)} \${editIcon}\${delIcon}</button>\`;
      });
      bar.innerHTML = pills;
    }

    function filterCat(cat) {
      if (catBarDragged) return;
      selectedCategoryFilter = cat;
      if (cat !== 'ALL') {
        ddValues.newCategory = cat;
        if (!openLocalFolders.includes(cat)) openLocalFolders.push(cat);
      }
      render();
    }

    function renderPartnersList() {
      const s = STRINGS[lang] || STRINGS.fa;
      const container = document.getElementById('partnersListContainer');
      const blockedBox = document.getElementById('blockedPartnersContainer');
      const uids = Object.keys(activePartners);

      if (uids.length === 0) {
        container.innerHTML = '<div style="font-size:0.76rem;color:var(--muted);padding:4px 0;">\u0647\u0646\u0648\u0632 \u0647\u0645\u06A9\u0627\u0631\u06CC \u0627\u0632 \u0637\u0631\u06CC\u0642 \u0627\u06CC\u0646 \u0686\u062A \u0648\u0627\u0631\u062F \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.</div>';
      } else {
        container.innerHTML = uids.map(uid => {
          const p = activePartners[uid];
          const isAllowed = p.can_edit === true;
          return \`
            <div class="partner-row">
              <span>\u{1F464} \${escapeHtml(p.name || 'User')}</span>
              <div class="partner-actions">
                <button type="button" class="seg-btn \${isAllowed ? 'active' : ''}" style="min-width:90px;height:30px;border:1px solid var(--border);" data-act="toggle-partner" data-uid="\${escapeHtml(uid)}" data-allow="\${!isAllowed}">
                  \${isAllowed ? '\u{1F513} \u0648\u06CC\u0631\u0627\u06CC\u0634' : '\u{1F441} \u0645\u0634\u0627\u0647\u062F\u0647'}
                </button>
                <button type="button" class="act-btn" style="color:var(--danger);" data-act="remove-partner" data-uid="\${escapeHtml(uid)}" title="Block & Remove">\u{1F5D1}</button>
              </div>
            </div>
          \`;
        }).join('');
      }

      if (blockedBox) {
        if (!blockedPartners || blockedPartners.length === 0) {
          blockedBox.innerHTML = '';
        } else {
          blockedBox.innerHTML = blockedPartners.map(bUid => \`
            <div class="partner-row" style="opacity:0.75;margin-top:4px;">
              <span>\u{1F6AB} ID: \${escapeHtml(bUid)}</span>
              <button type="button" class="seg-btn" style="max-width:110px;height:30px;border:1px solid var(--border);" data-act="unblock-partner" data-uid="\${escapeHtml(bUid)}">\${s.unblockBtn}</button>
            </div>
          \`).join('');
        }
      }
    }

    function togglePartnerAccess(uid, allow) {
      if (!isOwner) return;
      apiCall('set_partner_access', { targetUid: uid, allowed: allow });
    }

    function removePartner(uid) {
      if (!isOwner) return;
      apiCall('remove_partner', { targetUid: uid });
    }

    function unblockPartner(uid) {
      if (!isOwner) return;
      apiCall('unblock_partner', { targetUid: uid });
    }

    function formatAgentApiDate(ts) {
      if (!ts) return '';
      try {
        return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US', {
          year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(new Date(ts));
      } catch (e) {
        return new Date(ts).toISOString().slice(0, 10);
      }
    }

    function renderAgentApiCard() {
      const card = document.getElementById('settingsAgentApiCard');
      if (!card) return;
      const s = STRINGS[lang] || STRINGS.fa;
      const enabled = Boolean(agentApiStatus && agentApiStatus.enabled);
      document.getElementById('hdrAgentApi').innerText = s.hdrAgentApi;
      document.getElementById('lblAgentApiDesc').innerText = s.agentApiDesc;
      document.getElementById('lblAgentApiEndpoint').innerText = s.agentApiEndpoint;
      document.getElementById('lblAgentApiToken').innerText = s.agentApiToken;
      document.getElementById('btnCopyAgentEndpoint').innerText = s.agentApiCopyEndpoint;
      document.getElementById('btnCopyAgentToken').innerText = s.agentApiCopyToken;
      document.getElementById('btnCreateAgentToken').innerText = enabled ? s.agentApiRotate : s.agentApiCreate;
      const revokeBtn = document.getElementById('btnRevokeAgentToken');
      revokeBtn.innerText = s.agentApiRevoke;
      revokeBtn.style.display = enabled ? 'block' : 'none';
      document.getElementById('agentApiEndpoint').value = window.location.origin + '/api/agent/v1/summary';
      const tokenBox = document.getElementById('agentApiTokenBox');
      tokenBox.hidden = !agentApiNewToken;
      document.getElementById('agentApiTokenValue').value = agentApiNewToken || '';
      const statusEl = document.getElementById('agentApiStatus');
      if (!enabled) {
        statusEl.innerText = s.agentApiInactive;
      } else {
        let text = s.agentApiActive + ' \u2022 ' + s.agentApiAccess;
        if (agentApiStatus.created_at) text += ' \u2022 ' + s.agentApiCreated + ' ' + formatAgentApiDate(agentApiStatus.created_at);
        if (agentApiStatus.last_used_at) text += ' \u2022 ' + s.agentApiLastUsed + ' ' + formatAgentApiDate(agentApiStatus.last_used_at);
        statusEl.innerText = text;
      }
    }

    async function copyAgentApiValue(kind, btn) {
      const s = STRINGS[lang] || STRINGS.fa;
      const input = document.getElementById(kind === 'token' ? 'agentApiTokenValue' : 'agentApiEndpoint');
      const value = input ? input.value : '';
      if (!value) return;
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch (e) {}
      }
      if (!copied && input) {
        input.focus();
        input.select();
        try { copied = document.execCommand('copy'); } catch (e) {}
      }
      if (btn && copied) {
        btn.innerText = s.agentApiCopied;
        setTimeout(renderAgentApiCard, 1800);
      }
    }

    async function createAgentToken() {
      if (!isOwner && !viewerCanEdit) return;
      const s = STRINGS[lang] || STRINGS.fa;
      if (agentApiStatus && agentApiStatus.enabled && !confirm(s.agentApiRotateConfirm)) return;
      agentApiNewToken = '';
      await apiCall('create_agent_token');
      renderAgentApiCard();
    }

    async function revokeAgentToken() {
      if (!isOwner && !viewerCanEdit) return;
      const s = STRINGS[lang] || STRINGS.fa;
      if (!confirm(s.agentApiRevokeConfirm)) return;
      agentApiNewToken = '';
      await apiCall('revoke_agent_token');
      renderAgentApiCard();
    }

    async function rotateInviteLink() {
      if (!isOwner) return;
      const s = STRINGS[lang] || STRINGS.fa;
      await apiCall('rotate_invite');
      alert(s.rotateInviteDone);
    }

    function render() {
      const s = STRINGS[lang] || STRINGS.fa;
      document.getElementById('countShopping').innerText = shoppingItems.length;
      document.getElementById('countTasks').innerText = todoTasks.length;
      const activeCount = activeTab === 'shopping' ? shoppingItems.length : todoTasks.length;
      document.getElementById('boardTitle').innerText = activeTab === 'shopping' ? s.shop : s.tasks;
      document.getElementById('boardCount').innerText = String(activeCount) + (lang === 'fa' ? ' \u0645\u0648\u0631\u062F' : (activeCount === 1 ? ' item' : ' items'));
      document.getElementById('boardHeadingIcon').innerHTML = activeTab === 'shopping'
        ? '<path d="M3 3h18l-1.6 18H4.6L3 3Zm4 4v2h10V7H7Zm0 5v2h7v-2H7Z"/>'
        : '<path d="M8 3H6.5A2.5 2.5 0 0 0 4 5.5v14A2.5 2.5 0 0 0 6.5 22h11a2.5 2.5 0 0 0 2.5-2.5v-14A2.5 2.5 0 0 0 17.5 3H16v2h1.5a.5.5 0 0 1 .5.5v14a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-14a.5.5 0 0 1 .5-.5H8V3Zm1-1h6a1 1 0 0 1 1 1v4H8V3a1 1 0 0 1 1-1Zm1.2 11.8 1.4-1.4 1.4 1.4 2.8-2.8 1.4 1.4-4.2 4.2-2.8-2.8Z"/>';

      const canEdit = isOwner || viewerCanEdit;
      document.getElementById('quickAddToggle').style.display = canEdit ? 'inline-flex' : 'none';
      document.getElementById('addFormBox').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('btnOpenCatalog').style.display = (canEdit && useCatalog) ? 'inline-flex' : 'none';
      document.getElementById('btnOpenHistory').style.display = canEdit ? 'inline-flex' : 'none';
      document.getElementById('btnOpenArchive').style.display = canEdit ? 'inline-flex' : 'none';

      document.getElementById('settingsListCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('settingsQtyCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('settingsAutoArchiveCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('settingsAgentApiCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('ownerSettingsCard').style.display = isOwner ? 'flex' : 'none';
      document.getElementById('wipeDataSection').style.display = isOwner ? 'flex' : 'none';

      const shopMetaEl = document.getElementById('shopMetaRow');
      const newPriceInp = document.getElementById('newPrice');
      const budgetBarEl = document.getElementById('budgetBar');

      document.getElementById('taskDateRow').style.display = activeTab === 'tasks' ? 'grid' : 'none';
      if (activeTab === 'shopping') {
        shopMetaEl.style.display = 'grid';
        shopMetaEl.classList.toggle('no-price-mode', !useCatalog);
        newPriceInp.style.display = useCatalog ? 'block' : 'none';
        budgetBarEl.style.display = useCatalog ? 'flex' : 'none';
        document.getElementById('catToolbar').style.display = 'flex';
      } else {
        shopMetaEl.style.display = 'none';
        budgetBarEl.style.display = 'none';
        document.getElementById('catToolbar').style.display = 'none';
      }

      if (isOwner) {
        document.getElementById('chkChatBtns').checked = showChatButtons === true;
        renderPartnersList();
      }

      let spentSum = 0, pendingSum = 0;
      if (useCatalog) {
        shoppingItems.forEach(item => {
          const lineTotal = safeCount(item.count) * getItemUnitPrice(item);
          if (item.done) {
            if (isBoughtInDateRange(item)) spentSum += lineTotal;
          } else {
            pendingSum += lineTotal;
          }
        });
      }
      document.getElementById('lblTotalSpent').innerText = s.spentPrefix + formatMoney(spentSum);
      document.getElementById('lblTotalPending').innerText = s.pendingPrefix + formatMoney(pendingSum);

      renderMonthsBreakdown();
      renderCategories(canEdit);

      const container = document.getElementById('listContainer');
      const rawList = activeTab === 'shopping' ? shoppingItems : todoTasks;

      if (selectedCategoryFilter !== 'ALL' && !categories.includes(selectedCategoryFilter)) {
        selectedCategoryFilter = 'ALL';
      }
      const filteredList = rawList.filter(item => {
        if (activeTab === 'shopping') {
          if (!shouldDisplayShoppingItem(item)) return false;
          if (selectedCategoryFilter !== 'ALL' && item.category !== selectedCategoryFilter) {
            return false;
          }
        }
        return true;
      });

      if (activeTab === 'tasks' && itemSortMode === 'status') {
        filteredList.sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)));
      }

      if (filteredList.length === 0) {
        container.innerHTML = \`<div class="empty">\${activeTab === 'shopping' ? s.emptyShop : s.emptyTasks}</div>\`;
        initCategorySortables(canEdit);
        return;
      }

      if (activeTab === 'shopping') {
        const grouped = Object.create(null);
        filteredList.forEach(item => {
          const c = item.category || categories[0] || '\u2014';
          if (!grouped[c]) grouped[c] = [];
          grouped[c].push(item);
        });

        const orderedCats = getSortedCategories();
        Object.keys(grouped).forEach(c => {
          if (!orderedCats.includes(c)) orderedCats.push(c);
        });

        let html = '';
        orderedCats.forEach(c => {
          if (!grouped[c] || grouped[c].length === 0) return;
          // Keep each folder's pending items first and move purchased items to its end.
          if (itemSortMode === 'status') grouped[c].sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)));
          const doneCount = grouped[c].filter(x => x.done).length;
          const folderSpent = useCatalog
            ? grouped[c].reduce((acc, x) => acc + (safeCount(x.count) * getItemUnitPrice(x)), 0)
            : 0;
          const folderCostBadge = (useCatalog && folderSpent > 0) ? \`<span class="folder-cost-sub">\u2022 \${formatMoney(folderSpent)}</span>\` : '';
          const isFolded = !openLocalFolders.includes(c);
          const dragHandleHtml = canEdit
            ? \`<span class="folder-drag-handle" data-act="noop-stop" title="Drag to reorder">\u283F</span>\`
            : '';
          const editBtnHtml = canEdit
            ? \`<button type="button" class="folder-edit-btn" data-act="rename-cat-modal" data-cat="\${escapeHtml(c)}" title="Rename">\u270E</button>\`
            : '';
          html += \`
            <div class="folder-box \${isFolded ? 'collapsed' : ''}" data-cat="\${escapeHtml(c)}">
              <div class="folder-header" data-act="toggle-folder" data-cat="\${escapeHtml(c)}">
                \${dragHandleHtml}
                <span class="folder-tile">\u{1F4C2}</span>
                <div class="folder-head-text">
                  <span class="folder-name">\${escapeHtml(c)}</span>
                  <span class="folder-sub">\${doneCount} / \${grouped[c].length} \${folderCostBadge}</span>
                </div>
                \${editBtnHtml}
                <span class="folder-count"><span class="chevron-icon">\u25BE</span></span>
              </div>
              <div class="folder-items">
                \${grouped[c].map(item => renderItemCard(item, canEdit)).join('')}
              </div>
            </div>
          \`;
        });
        container.innerHTML = html;
      } else {
        const doneCount = filteredList.filter(x => x.done).length;
        container.innerHTML = \`
          <div class="folder-box \${tasksFolderOpen ? '' : 'collapsed'}" id="tasksFolderBox">
            <div class="folder-header" data-act="toggle-tasks-folder">
              <span class="folder-tile">\u{1F4CB}</span>
              <div class="folder-head-text">
                <span class="folder-name">\${escapeHtml(s.tasks)}</span>
                <span class="folder-sub">\${doneCount} / \${filteredList.length}</span>
              </div>
              <span class="folder-count"><span class="chevron-icon">\u25BE</span></span>
            </div>
            <div class="folder-items" id="tasksFolderItems">
              \${filteredList.map(item => renderItemCard(item, canEdit)).join('')}
            </div>
          </div>
        \`;
      }

      initCategorySortables(canEdit);
    }

    function renderItemCard(item, canEdit) {
      const s = STRINGS[lang] || STRINGS.fa;
      const rtlClass = isRTLText(item.title) ? 'rtl-item' : 'ltr-item';
      const itemId = String(item.id);
      const markDoneLabel = activeTab === 'tasks' ? s.act_completed : s.act_bought;
      const undoDoneLabel = activeTab === 'tasks' ? s.act_reopened : s.act_unbought;
      const key = activeTab + '_' + itemId;
      const isExpanded = expandedKey === key;
      const count = safeCount(item.count);
      const unitId = activeTab === 'shopping' ? getItemUnit(item) : 'pcs';
      const unitLbl = getUnitLabel(unitId);
      const price = (activeTab === 'shopping' && useCatalog) ? getItemUnitPrice(item) : 0;
      const total = (count || 0) * price;

      let metaHtml = '';
      if (activeTab === 'shopping' && showUnitBadge && count !== null) {
        metaHtml += \`<span class="meta-badge">\${count} \${escapeHtml(unitLbl)}</span>\`;
      }
      if (activeTab === 'tasks' && item.due_date) {
        metaHtml += '<span class="meta-badge">\u{1F4C5} ' + escapeHtml(item.due_date) + '</span>';
      }
      if (item.qty && item.qty.trim()) {
        metaHtml += '<span class="note-indicator">\u{1F4AC}</span>';
      }
      const priceHtml = (activeTab === 'shopping' && useCatalog && total > 0)
        ? \`<span class="item-price">\${formatMoney(total)}</span>\` : '';

      let detailsLines = [];
      if (activeTab === 'shopping') {
        if (count !== null) detailsLines.push(\`\u{1F4E6} \${count} \${escapeHtml(unitLbl)}\`);
        if (useCatalog && price > 0) {
          detailsLines.push(\`\u{1F4B0} \${formatMoney(price)} = <b>\${formatMoney(total)}</b>\`);
        }
        if (item.done && item.bought_date) {
          detailsLines.push(\`\u2705 \${s.boughtOn}<b>\${escapeHtml(item.bought_date)}</b>\`);
        } else {
          detailsLines.push(\`\u23F3 \${s.notBoughtYet}\`);
        }
      }
      if (activeTab === 'tasks' && item.due_date) {
        detailsLines.push('\u{1F4C5} ' + s.taskDate + '<b>' + escapeHtml(item.due_date) + '</b>');
      }
      if (item.qty && item.qty.trim()) {
        detailsLines.push(\`\u{1F4CC} \${escapeHtml(item.qty)}\`);
      }

      return \`
        <div class="item \${rtlClass} \${item.done ? 'done' : ''} \${isExpanded ? 'expanded' : ''}" data-id="\${escapeHtml(itemId)}" data-act="toggle-expand" data-key="\${escapeHtml(key)}">
          <div class="item-main">
            \${canEdit ? \`
              <button type="button" class="status-toggle-btn" data-act="toggle-item" data-id="\${escapeHtml(itemId)}" title="\${item.done ? undoDoneLabel : markDoneLabel}" aria-label="\${item.done ? undoDoneLabel : markDoneLabel}">\${item.done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>' : ''}</button>
            \` : \`
              <span class="status-toggle-btn" aria-label="\${item.done ? markDoneLabel : undoDoneLabel}">\${item.done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>' : ''}</span>
            \`}
            <div class="item-body title-wrap">
              <span class="title">\${escapeHtml(item.title)}</span>
              \${metaHtml ? \`<span class="item-meta">\${metaHtml}</span>\` : ''}
            </div>
            <div class="item-side">
              \${priceHtml}
              <svg class="item-chev" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
          </div>
          \${detailsLines.length > 0 ? \`<div class="item-details-panel">\${detailsLines.join(' &nbsp;|&nbsp; ')}</div>\` : ''}
          \${canEdit ? \`
          <div class="item-actions">
            <button type="button" class="mini-btn" data-act="edit-item" data-id="\${escapeHtml(itemId)}" title="Edit" aria-label="Edit">
              <svg viewBox="0 0 24 24"><path d="m3 17.25 11.6-11.6 3.75 3.75L6.75 21H3v-3.75ZM20.7 7.05a1 1 0 0 0 0-1.4l-2.35-2.36a1 1 0 0 0-1.42 0l-1.3 1.3 3.76 3.76 1.31-1.3Z"/></svg>
            </button>
            <button type="button" class="mini-btn" data-act="archive-item" data-id="\${escapeHtml(itemId)}" title="Archive" aria-label="Archive">
              <svg viewBox="0 0 24 24"><path d="M3 3h18l-1.6 18H4.6L3 3Zm4 4v2h10V7H7Zm0 5v2h7v-2H7Z"/></svg>
            </button>
            <button type="button" class="mini-btn danger" data-act="delete-item" data-id="\${escapeHtml(itemId)}" title="Delete" aria-label="Delete">
              <svg viewBox="0 0 24 24"><path d="M8 4V3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1h4a1 1 0 1 1 0 2h-1v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6H4a1 1 0 1 1 0-2h4Zm2 0h4V3h-4v1Zm-3 2v13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6H7Z"/><path d="M9 8h2v9H9zm4 0h2v9h-2z"/></svg>
            </button>
          </div>\` : ''}
        </div>
      \`;
    }

    async function addItem() {
      const s = STRINGS[lang] || STRINGS.fa;
      const titleInput = document.getElementById('newItem');
      const qtyInput = document.getElementById('newQty');
      const countInput = document.getElementById('newCount');
      const priceInput = document.getElementById('newPrice');
      const taskDateInput = document.getElementById('newTaskDate');

      const title = titleInput.value.trim();
      const qty = qtyInput.value.trim();
      const count = safeCount(countInput.value);
      const unit = ddValues.newUnit || 'pcs';
      const price = useCatalog ? safeNum(priceInput.value, 0, 1000000000000, 0) : 0;
      const category = (ddValues.newCategory || '').trim();
      const dueDate = activeTab === 'tasks' ? taskDateInput.value : '';

      if (!title) return;

      if (activeTab === 'shopping' && (!categories.length || !category || !categories.includes(category))) {
        alert(s.catRequiredAlert);
        openNewCatPrompt();
        return;
      }

      const result = await apiCall('add', { title, qty, count, unit, price, category, due_date: dueDate || null });
      if (!result) return; // keep the form filled for retry
      titleInput.value = '';
      qtyInput.value = '';
      countInput.value = '';
      priceInput.value = '';
      setTaskDateValue('');
      ddValues.newUnit = 'pcs';
      populateUnitSelects();
    }

    function toggleItem(itemId) {
      apiCall('toggle', { itemId, clientDate: getTodayIso() });
    }
    function deleteItem(itemId) {
      apiCall('delete', { itemId });
    }

    function openHistoryModal() {
      switchTab('history');
    }
    function closeHistoryModal() {
      switchTab(activeTab);
    }
    function openArchiveModal() {
      switchTab('archive');
    }
    function closeArchiveModal() {
      switchTab(activeTab);
    }
    function archiveItem(itemId) {
      apiCall('archive', { itemId });
    }
    function restoreArchived(kind, archiveId) {
      apiCall('restore_archived', { archiveId, kind });
    }
    function deleteArchived(kind, archiveId) {
      const s = STRINGS[lang] || STRINGS.fa;
      if (!window.confirm(s.archDeleteConfirm)) return;
      apiCall('delete_archived', { archiveId, kind });
    }
    let archiveFilter = { scope: 'all', search: '', preset: 'all', from: '', to: '', category: 'all', sort: 'new' };
    let archiveFiltersOpen = false;
    function archiveDateInRange(e) {
      const d = e.date || '';
      const p = archiveFilter.preset;
      if (p === 'all') return true;
      if (!d) {
        if (p === 'custom') return !archiveFilter.from && !archiveFilter.to;
        return false;
      }
      const today = new Date().toISOString().slice(0, 10);
      if (p === 'today') return d === today;
      if (p === '7d' || p === '30d') {
        const n = p === '7d' ? 7 : 30;
        const from = new Date(Date.now() - (n - 1) * 86400000).toISOString().slice(0, 10);
        return d >= from && d <= today;
      }
      if (p === 'month') return d.slice(0, 7) === today.slice(0, 7);
      if (p === 'custom') {
        if (archiveFilter.from && d < archiveFilter.from) return false;
        if (archiveFilter.to && d > archiveFilter.to) return false;
        return true;
      }
      return true;
    }
    function filterArchiveEntries(list, kind) {
      const q = normalizeKey(archiveFilter.search || '');
      return list.filter((e) => {
        if (q && !normalizeKey(e.title).includes(q) && !normalizeKey(e.category || '').includes(q)) return false;
        if (!archiveDateInRange(e)) return false;
        if (kind === 'purchases' && archiveFilter.category !== 'all' && (e.category || '') !== archiveFilter.category) return false;
        return true;
      });
    }
    function sortArchiveEntries(list) {
      const s = archiveFilter.sort;
      const arr = [...list];
      if (s === 'old') arr.sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.archived_at || 0) - (b.archived_at || 0));
      else if (s === 'price') arr.sort((a, b) => ((b.price || 0) * (b.count || 1)) - ((a.price || 0) * (a.count || 1)));
      else if (s === 'name') arr.sort((a, b) => String(a.title).localeCompare(String(b.title), lang === 'fa' ? 'fa' : 'en'));
      else arr.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.archived_at || 0) - (a.archived_at || 0));
      return arr;
    }
    function archiveMonthLabel(ym) {
      const parts = String(ym).split('-');
      if (parts.length !== 2) return ym;
      try {
        return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-gregory' : 'en', { month: 'long', year: 'numeric' }).format(new Date(Number(parts[0]), Number(parts[1]) - 1, 1));
      } catch (e) { return ym; }
    }
    function archiveEntryHtml(e, kind, s) {
      const metaParts = [];
      if (kind === 'purchases') {
        if (e.count !== null && e.count !== undefined) metaParts.push(\`\u{1F4E6} \${e.count} \${escapeHtml(getUnitLabel(e.unit || 'pcs'))}\`);
        if (e.price > 0) metaParts.push(\`\u{1F4B0} \${formatMoney(e.price * (e.count || 1))}\`);
        if (e.category) metaParts.push(escapeHtml(e.category));
      }
      if (kind === 'tasks' && e.due_date) metaParts.push('\u{1F4C5} ' + s.taskDate + escapeHtml(e.due_date));
      if (e.qty && e.qty.trim()) metaParts.push(\`\u{1F4CC} \${escapeHtml(e.qty)}\`);
      const dateLabel = kind === 'purchases' ? s.boughtOn : s.archDateDone;
      const fmtTs = (ms) => {
        try { return new Date(ms).toISOString().slice(0, 10); } catch (err) { return '\u2014'; }
      };
      const statusBadge = kind === 'purchases'
        ? (e.done === false ? \`<span class="history-badge">\${s.archStatusNotBought}</span>\` : \`<span class="history-badge bought">\${s.archStatusBought}</span>\`)
        : (e.done === false ? \`<span class="history-badge">\${s.archStatusNotDone}</span>\` : \`<span class="history-badge completed">\${s.archStatusDone}</span>\`);
      const dateHtml = e.done === false
        ? \`<div class="history-meta">\${s.archDateArchived}<b>\${fmtTs(e.archived_at)}</b></div>\`
        : \`<div class="history-meta">\${dateLabel}<b>\${escapeHtml(e.date || '\u2014')}</b> \u2022 \${s.archDateArchived}<b>\${fmtTs(e.archived_at)}</b></div>\`;
      return \`<div class="history-card">
        <div class="archive-entry-top"><div class="history-title">\${escapeHtml(e.title)}</div>\${statusBadge}</div>
        \${metaParts.length > 0 ? \`<div class="history-meta">\${metaParts.join(' \u2022 ')}</div>\` : ''}
        \${dateHtml}
        <div class="archive-entry-actions">
          <button type="button" class="mini-btn" data-act="restore-archived" data-kind="\${kind}" data-id="\${escapeHtml(e.id)}">\u21A9\uFE0F \${s.archRestore}</button>
          <button type="button" class="mini-btn danger" data-act="delete-archived" data-kind="\${kind}" data-id="\${escapeHtml(e.id)}">\u{1F5D1}\uFE0F \${s.archDelete}</button>
        </div>
      </div>\`;
    }
    function archiveSectionHtml(icon, title, entries, kind, s, emptyText) {
      let html = \`<div class="archive-sec-title">\${icon} \${escapeHtml(title)} (\${entries.length})</div>\`;
      if (entries.length === 0) {
        html += \`<div class="history-empty">\${escapeHtml(emptyText)}</div>\`;
        return html;
      }
      const byMonth = {};
      entries.forEach((e) => {
        const key = (e.date || '').slice(0, 7) || '\u2014';
        (byMonth[key] = byMonth[key] || []).push(e);
      });
      Object.keys(byMonth).sort((a, b) => b.localeCompare(a)).forEach((key) => {
        const monthEntries = byMonth[key];
        const total = kind === 'purchases' ? monthEntries.reduce((sum, e) => sum + (e.price || 0) * (e.count || 1), 0) : 0;
        html += \`<div class="archive-month">\u{1F4C5} \${escapeHtml(archiveMonthLabel(key))} (\${monthEntries.length})\${total > 0 ? \` \u2022 \u{1F4B0} \${formatMoney(total)}\` : ''}</div>\`;
        html += monthEntries.map((e) => archiveEntryHtml(e, kind, s)).join('');
      });
      return html;
    }
    function renderArchiveModalList() {
      const s = STRINGS[lang] || STRINGS.fa;
      const box = document.getElementById('archiveListContainer');
      if (!box) return;
      const presetLabels = { all: s.archPresetAll, today: s.archPresetToday, '7d': s.archPreset7d, '30d': s.archPreset30d, month: s.archPresetMonth, custom: s.archPresetCustom };
      document.getElementById('archivePresetChips').innerHTML = Object.entries(presetLabels).map(([v, l]) => \`<button type="button" class="sort-chip\${archiveFilter.preset === v ? ' active' : ''}" data-act="arch-chip" data-group="preset" data-val="\${v}">\${escapeHtml(l)}</button>\`).join('');
      const sortLabels = { new: s.archSortNew, old: s.archSortOld, price: s.archSortPrice, name: s.archSortName };
      document.getElementById('archiveSortChips').innerHTML = Object.entries(sortLabels).map(([v, l]) => \`<button type="button" class="sort-chip\${archiveFilter.sort === v ? ' active' : ''}" data-act="arch-chip" data-group="sort" data-val="\${v}">\${escapeHtml(l)}</button>\`).join('');
      if (archiveFilter.category !== 'all' && !categories.includes(archiveFilter.category)) archiveFilter.category = 'all';
      document.getElementById('archiveCategoryChips').innerHTML = \`<button type="button" class="sort-chip\${archiveFilter.category === 'all' ? ' active' : ''}" data-act="arch-chip" data-group="category" data-val="all">\${escapeHtml(s.archCatAll)}</button>\` + categories.map((c) => \`<button type="button" class="sort-chip\${archiveFilter.category === c ? ' active' : ''}" data-act="arch-chip" data-group="category" data-val="\${escapeHtml(c)}">\${escapeHtml(c)}</button>\`).join('');
      document.getElementById('archiveCatField').style.display = archiveFilter.scope === 'tasks' ? 'none' : '';
      document.getElementById('archiveDateRange').classList.toggle('open', archiveFilter.preset === 'custom');
      document.querySelectorAll('#archiveScopeRow .sort-chip').forEach((b) => b.classList.toggle('active', b.getAttribute('data-val') === archiveFilter.scope));
      const purchases = sortArchiveEntries(filterArchiveEntries(myArchive.purchases || [], 'purchases'));
      const tasks = sortArchiveEntries(filterArchiveEntries(myArchive.tasks || [], 'tasks'));
      const filtersActive = archiveFilter.search.trim() !== '' || archiveFilter.preset !== 'all' || archiveFilter.category !== 'all' || archiveFilter.from !== '' || archiveFilter.to !== '';
      const spent = purchases.reduce((sum, e) => sum + (e.price || 0) * (e.count || 1), 0);
      const scopePurchases = archiveFilter.scope !== 'tasks';
      const scopeTasks = archiveFilter.scope !== 'purchases';
      document.getElementById('archiveSummary').innerHTML = \`<span>\u{1F6D2} <b>\${purchases.length}</b> \${escapeHtml(s.archStatPurchases)}</span><span>\u{1F4B0} \${escapeHtml(s.archStatSpent)}: <b>\${formatMoney(spent)}</b></span><span>\u2705 <b>\${tasks.length}</b> \${escapeHtml(s.archStatTasks)}</span>\`;
      const visibleCount = (scopePurchases ? purchases.length : 0) + (scopeTasks ? tasks.length : 0);
      document.getElementById('archiveResultCount').innerText = \`\${visibleCount} \${s.archResults}\`;
      const activeFilters = (archiveFilter.search.trim() !== '' ? 1 : 0) + (archiveFilter.preset !== 'all' ? 1 : 0) + (archiveFilter.category !== 'all' ? 1 : 0) + (archiveFilter.sort !== 'new' ? 1 : 0) + ((archiveFilter.from !== '' || archiveFilter.to !== '') ? 1 : 0);
      const filterBadge = document.getElementById('archiveFilterBadge');
      filterBadge.hidden = activeFilters === 0;
      filterBadge.innerText = activeFilters > 0 ? String(activeFilters) : '';
      const filterBtn = document.getElementById('btnArchiveFilters');
      filterBtn.classList.toggle('has-filters', activeFilters > 0);
      filterBtn.classList.toggle('active', archiveFiltersOpen);
      const emptyText = filtersActive ? s.archEmptyFiltered : null;
      let html = '';
      if (archiveFilter.scope !== 'tasks') {
        html += archiveSectionHtml('\u{1F6D2}', s.archPurchases, purchases, 'purchases', s, emptyText || s.archEmptyPurchases);
      }
      if (archiveFilter.scope !== 'purchases') {
        html += archiveSectionHtml('\u2705', s.archTasks, tasks, 'tasks', s, emptyText || s.archEmptyTasks);
      }
      box.innerHTML = html;
    }
    function setArchiveScope(v) {
      archiveFilter.scope = v;
      renderArchiveModalList();
    }
    function toggleArchiveFilters() {
      archiveFiltersOpen = !archiveFiltersOpen;
      document.getElementById('archiveFilterBody').hidden = !archiveFiltersOpen;
      document.getElementById('btnArchiveFilters').classList.toggle('active', archiveFiltersOpen);
    }
    function setArchivePreset(v) {
      archiveFilter.preset = v;
      renderArchiveModalList();
    }
    function resetArchiveFilters() {
      archiveFilter = { scope: 'all', search: '', preset: 'all', from: '', to: '', category: 'all', sort: 'new' };
      document.getElementById('archiveSearch').value = '';
      document.getElementById('archiveDateFrom').value = '';
      document.getElementById('archiveDateTo').value = '';
      renderArchiveModalList();
    }
    function clearArchive() {
      const s = STRINGS[lang] || STRINGS.fa;
      const msg = archiveFilter.scope === 'tasks' ? s.archClearConfirmTasks : archiveFilter.scope === 'purchases' ? s.archClearConfirmPurchases : s.archClearConfirmAll;
      if (!window.confirm(msg)) return;
      apiCall('clear_archive', { kind: archiveFilter.scope });
    }
    function setHistoryFilter(f) {
      historyFilter = f;
      renderHistoryModalList();
    }
    function setHistoryScope(scope) {
      historyScope = scope;
      renderHistoryModalList();
    }
    function setHistoryRange(v) {
      historyRange = v;
      renderHistoryModalList();
    }
    function toggleHistoryFilters() {
      historyFiltersOpen = !historyFiltersOpen;
      document.getElementById('historyFilterBody').hidden = !historyFiltersOpen;
      document.getElementById('btnHistoryFilters').classList.toggle('active', historyFiltersOpen);
    }
    function resetHistoryFilters() {
      historyFilter = 'all';
      historyScope = 'all';
      historyRange = 'all';
      document.getElementById('historySearch').value = '';
      document.getElementById('historyDateFrom').value = '';
      document.getElementById('historyDateTo').value = '';
      document.getElementById('historyDateRange').classList.remove('open');
      setHistoryFilter('all');
      setHistoryScope('all');
    }
    function renderHistoryModalList() {
      const s = STRINGS[lang] || STRINGS.fa;
      const box = document.getElementById('historyListContainer');
      const clearBtn = document.getElementById('btnClearHistory');
      if (!box) return;

      const search = normalizeKey(document.getElementById('historySearch').value);
      const range = historyRange;
      const historyRangeLabels = { all: s.histRangeAll, today: s.histRangeToday, '7d': s.histRange7d, '30d': s.histRange30d, custom: s.histRangeCustom };
      document.getElementById('historyRangeChips').innerHTML = Object.entries(historyRangeLabels).map(([v, l]) => \`<button type="button" class="sort-chip\${historyRange === v ? ' active' : ''}" data-act="hist-chip" data-group="range" data-val="\${v}">\${escapeHtml(l)}</button>\`).join('');
      const historyScopeLabels = { all: s.histScopeAll, shopping: s.histScopeShopping, tasks: s.histScopeTasks };
      document.getElementById('historyScopeChips').innerHTML = Object.entries(historyScopeLabels).map(([v, l]) => \`<button type="button" class="sort-chip\${historyScope === v ? ' active' : ''}" data-act="hist-chip" data-group="scope" data-val="\${v}">\${escapeHtml(l)}</button>\`).join('');
      const historyTypeLabels = { all: s.histTypeAll, bought: s.histBought, unbought: s.histUnbought, completed: s.histCompleted, reopened: s.histReopened, added: s.histAdded, edited: s.histEdited, deleted: s.histDeleted, archived: s.act_archived, restored: s.act_restored };
      document.getElementById('historyTypeChips').innerHTML = Object.entries(historyTypeLabels).map(([v, l]) => \`<button type="button" class="sort-chip\${historyFilter === v ? ' active' : ''}" data-act="hist-chip" data-group="type" data-val="\${v}">\${escapeHtml(l)}</button>\`).join('');
      document.getElementById('historyDateRange').classList.toggle('open', historyRange === 'custom');
      const fromValue = document.getElementById('historyDateFrom').value;
      const toValue = document.getElementById('historyDateTo').value;
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      let minTs = null;
      let maxTs = null;
      if (range === 'today') {
        minTs = todayStart;
        maxTs = todayStart + 86400000;
      } else if (range === '7d' || range === '30d') {
        const days = range === '7d' ? 7 : 30;
        minTs = todayStart - ((days - 1) * 86400000);
        maxTs = todayStart + 86400000;
      } else if (range === 'custom') {
        if (fromValue) minTs = new Date(fromValue + 'T00:00:00').getTime();
        if (toValue) maxTs = new Date(toValue + 'T23:59:59.999').getTime() + 1;
      }
      const allLogs = Array.isArray(historyLogs) ? historyLogs : [];
      const filtered = allLogs.filter(h => {
        const eventType = h.listType === 'tasks' ? ({ bought: 'completed', unbought: 'reopened' }[h.type] || h.type) : h.type;
        if (historyFilter !== 'all' && eventType !== historyFilter) return false;
        if (historyScope !== 'all' && h.listType !== historyScope) return false;
        const ts = Number(h.ts);
        if ((minTs !== null || maxTs !== null) && (!Number.isFinite(ts) || (minTs !== null && ts < minTs) || (maxTs !== null && ts >= maxTs))) return false;
        if (search) {
          const searchable = normalizeKey([h.title, h.category, h.user, h.type, h.listType].join(' '));
          if (!searchable.includes(search)) return false;
        }
        return true;
      });
      filtered.sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));
      const countEl = document.getElementById('historyResultCount');
      if (countEl) countEl.textContent = \`\${filtered.length} / \${allLogs.length} \${s.histResults}\`;
      const activeHistFilters = (search !== '' ? 1 : 0) + (historyRange !== 'all' ? 1 : 0) + (historyScope !== 'all' ? 1 : 0) + (historyFilter !== 'all' ? 1 : 0) + ((fromValue !== '' || toValue !== '') ? 1 : 0);
      const histBadge = document.getElementById('historyFilterBadge');
      histBadge.hidden = activeHistFilters === 0;
      histBadge.innerText = activeHistFilters > 0 ? String(activeHistFilters) : '';
      const histBtn = document.getElementById('btnHistoryFilters');
      histBtn.classList.toggle('has-filters', activeHistFilters > 0);
      histBtn.classList.toggle('active', historyFiltersOpen);

      if (clearBtn) {
        clearBtn.style.display = (isOwner && allLogs.length > 0) ? 'block' : 'none';
      }

      if (filtered.length === 0) {
        const emptyMessage = allLogs.length === 0 ? s.histEmpty : s.histNoMatch;
        box.innerHTML = \`<div class="history-empty">\${escapeHtml(emptyMessage)}</div>\`;
        return;
      }

      box.innerHTML = filtered.map(h => {
        const eventType = h.listType === 'tasks' ? ({ bought: 'completed', unbought: 'reopened' }[h.type] || h.type) : h.type;
        const badgeLabel = s['act_' + eventType] || escapeHtml(eventType);
        const unitLbl = getUnitLabel(h.unit || 'pcs');
        const itemCount = safeCount(h.count);
        const safePrice = safeNum(h.price, 0, 1000000000000, 0);
        const total = itemCount * safePrice;
        const metaParts = [];
        if (h.category) metaParts.push(\`\u{1F4C2} \${escapeHtml(h.category)}\`);
        if (h.listType !== 'tasks' && itemCount !== null) {
          metaParts.push(\`\u{1F522} \${itemCount} \${escapeHtml(unitLbl)}\`);
        }
        if (useCatalog && total > 0) metaParts.push(\`\u{1F4B0} \${formatMoney(total)}\`);
        if (h.user) metaParts.push(\`\u{1F464} \${escapeHtml(h.user)}\`);

        return \`
          <div class="history-card">
            <div class="history-top">
              <span class="history-badge \${escapeHtml(h.type)}">\${badgeLabel}</span>
              <span class="history-time">\u{1F552} \${escapeHtml(formatDateTime(h.ts))}</span>
            </div>
            <div class="history-title">\${escapeHtml(h.title)}</div>
            \${metaParts.length > 0 ? \`<div class="history-meta">\${metaParts.join(' \u2022 ')}</div>\` : ''}
          </div>
        \`;
      }).join('');
    }
    function clearHistoryLogs() {
      if (!isOwner) return;
      const s = STRINGS[lang] || STRINGS.fa;
      if (!window.confirm(s.histClearConfirm)) return;
      apiCall('clear_history');
    }

    function openCatalogModal() {
      switchTab('catalog');
    }
    function closeCatalogModal() {
      switchTab(activeTab);
    }
    function renderCatalogModalList() {
      const s = STRINGS[lang] || STRINGS.fa;
      const box = document.getElementById('catalogListContainer');
      if (!catalog || catalog.length === 0) {
        box.innerHTML = \`<div class="empty" style="padding:16px 0;">\${s.catEmpty}</div>\`;
        return;
      }
      box.innerHTML = catalog.map(c => {
        const uLabel = getUnitLabel(c.unit || 'pcs');
        const cid = String(c.id);
        return \`
          <div class="catalog-row">
            <div class="catalog-info">
              <span class="catalog-title">\${escapeHtml(c.title)}</span>
              <span class="catalog-sub">\u{1F4C2} \${escapeHtml(c.category || '\u2014')} \u2022 \${s.perUnit}\${escapeHtml(uLabel)}</span>
            </div>
            <span class="catalog-price-tag">\${formatMoney(c.price)}</span>
            <div class="actions">
              <button type="button" class="act-btn" data-act="fill-catalog" data-id="\${escapeHtml(cid)}">
                <svg viewBox="0 0 24 24"><path d="m3 17.25 11.6-11.6 3.75 3.75L6.75 21H3v-3.75ZM20.7 7.05a1 1 0 0 0 0-1.4l-2.35-2.36a1 1 0 0 0-1.42 0l-1.3 1.3 3.76 3.76 1.31-1.3Z"/></svg>
              </button>
              <button type="button" class="act-btn" data-act="del-catalog" data-id="\${escapeHtml(cid)}">
                <svg viewBox="0 0 24 24"><path d="M8 4V3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1h4a1 1 0 1 1 0 2h-1v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6H4a1 1 0 1 1 0-2h4Zm2 0h4V3h-4v1Zm-3 2v13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6H7Z"/><path d="M9 8h2v9H9zm4 0h2v9h-2z"/></svg>
              </button>
            </div>
          </div>
        \`;
      }).join('');
    }
    function fillCatalogForm(cid) {
      const c = catalog.find(x => String(x.id) === String(cid));
      if (!c) return;
      document.getElementById('catProdName').value = c.title;
      document.getElementById('catProdPrice').value = c.price;
      ddValues.catProdUnit = c.unit || 'pcs';
      if (c.category && categories.includes(c.category)) {
        ddValues.catProdCategory = c.category;
      }
      populateUnitSelects();
      renderCategories(isOwner || viewerCanEdit);
      document.getElementById('catProdPrice').focus();
    }
    async function saveCatalogItem() {
      const s = STRINGS[lang] || STRINGS.fa;
      const nameInp = document.getElementById('catProdName');
      const priceInp = document.getElementById('catProdPrice');
      const title = nameInp.value.trim();
      const price = safeNum(priceInp.value, 0, 1000000000000, 0);
      const unit = ddValues.catProdUnit || 'pcs';
      const category = (ddValues.catProdCategory || '').trim();
      if (!title) return;
      if (!categories.length || !category) {
        alert(s.catRequiredAlert);
        closeCatalogModal();
        openNewCatPrompt();
        return;
      }
      const result = await apiCall('save_catalog', { title, price, unit, category });
      if (!result) return;
      nameInp.value = '';
      priceInp.value = '';
      ddValues.catProdUnit = 'pcs';
      populateUnitSelects();
    }
    function deleteCatalogItem(catalogId) {
      apiCall('del_catalog', { catalogId });
    }

    function openEditModal(itemId) {
      editingItemId = String(itemId);
      editingListType = activeTab;
      const list = editingListType === 'shopping' ? shoppingItems : todoTasks;
      const item = list.find(x => String(x.id) === editingItemId);
      if (!item) return;

      const orderedCats = getSortedCategories();
      document.getElementById('editTitleInput').value = item.title || '';
      document.getElementById('editQtyInput').value = item.qty || '';
      setEditTaskDateValue(editingListType === 'tasks' ? (item.due_date || '') : '');
      document.getElementById('editCountInput').value = safeCount(item.count) ?? '';
      const currentPrice = getItemUnitPrice(item);
      document.getElementById('editPriceInput').value = currentPrice > 0 ? currentPrice : '';

      ddValues.editUnitSelect = getItemUnit(item) || 'pcs';
      ddValues.editCatSelect = (item.category && orderedCats.includes(item.category)) ? item.category : (orderedCats[0] || '');
      populateUnitSelects();
      renderCustomDropdown('editCatSelect', orderedCats.map(c => ({ value: c, label: c })), ddValues.editCatSelect, '\u{1F4C2}');

      const metaRow = document.getElementById('editShopMetaRow');
      const editTaskDateRow = document.getElementById('editTaskDateRow');
      const catGroup = document.getElementById('editCatGroup');
      const editPriceGrp = document.getElementById('editPriceGroup');

      if (editingListType === 'shopping') {
        metaRow.style.display = 'grid';
        metaRow.classList.toggle('no-price-mode', !useCatalog);
        editPriceGrp.style.display = useCatalog ? 'flex' : 'none';
        catGroup.style.display = 'flex';
        editTaskDateRow.style.display = 'none';
      } else {
        metaRow.style.display = 'none';
        catGroup.style.display = 'none';
        editTaskDateRow.style.display = 'grid';
      }

      document.getElementById('editModal').classList.add('open');
      setTimeout(() => document.getElementById('editTitleInput').focus(), 60);
    }

    function closeEditModal() {
      document.getElementById('editModal').classList.remove('open');
      editingItemId = null;
      editingListType = null;
    }

    async function saveEdit(clearCatalogLink = false) {
      if (!editingItemId || !editingListType) return;
      const s = STRINGS[lang] || STRINGS.fa;
      const title = document.getElementById('editTitleInput').value.trim();
      const qty = document.getElementById('editQtyInput').value.trim();
      const count = safeCount(document.getElementById('editCountInput').value);
      const unit = ddValues.editUnitSelect || 'pcs';
      const rawPriceStr = document.getElementById('editPriceInput').value.trim();
      const price = rawPriceStr === '' ? 0 : safeNum(rawPriceStr, 0, 1000000000000, 0);
      const category = (ddValues.editCatSelect || '').trim();
      const dueDate = editingListType === 'tasks' ? document.getElementById('editTaskDate').value : '';
      if (!title) return;
      if (editingListType === 'shopping' && (!categories.length || !category)) {
        alert(s.catRequiredAlert);
        return;
      }

      const idToSave = editingItemId;
      const tabToSave = editingListType;
      const saveBtn = document.getElementById('btnSaveEdit');
      saveBtn.disabled = true;
      try {
        const result = await apiCall('edit', {
          itemId: idToSave,
          listType: tabToSave,
          title,
          qty,
          count,
          unit,
          price,
          category,
          due_date: dueDate || null,
          clearCatalog: Boolean(useCatalog && (clearCatalogLink || rawPriceStr === '' || price === 0))
        });
        if (result) closeEditModal();
      } finally {
        saveBtn.disabled = false;
      }
    }

    function openSettings() {
      const canEdit = isOwner || viewerCanEdit;
      document.getElementById('settingsListCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('settingsQtyCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('settingsAutoArchiveCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('settingsAgentApiCard').style.display = canEdit ? 'flex' : 'none';
      document.getElementById('ownerSettingsCard').style.display = isOwner ? 'flex' : 'none';
      document.getElementById('wipeDataSection').style.display = isOwner ? 'flex' : 'none';
      resetWipeButton();
      switchTab('settings');
    }
    function closeSettings() {
      switchTab(activeTab);
    }

    function removeCategory(name) {
      if (selectedCategoryFilter === name) selectedCategoryFilter = 'ALL';
      apiCall('del_cat', { category: name });
    }
    function resetDeleteCatButton() {
      const btn = document.getElementById('btnDeleteCat');
      if (!btn) return;
      const s = STRINGS[lang] || STRINGS.fa;
      btn.dataset.step = '0';
      btn.textContent = s.deleteCatBtn;
      btn.classList.remove('confirming');
    }

    function setChatButtons(show) {
      if (!isOwner) return;
      apiCall('set_chat_buttons', { show: Boolean(show) });
    }

    function resetWipeButton() {
      wipeConfirmStep = 0;
      const s = STRINGS[lang] || STRINGS.fa;
      const btn = document.getElementById('btnWipeData');
      if (btn) {
        btn.classList.remove('confirming');
        btn.innerText = s.wipeBtn1;
      }
    }

    function handleWipeClick() {
      const s = STRINGS[lang] || STRINGS.fa;
      const btn = document.getElementById('btnWipeData');
      if (wipeConfirmStep === 0) {
        wipeConfirmStep = 1;
        btn.classList.add('confirming');
        btn.innerText = s.wipeBtn2;
      } else {
        resetWipeButton();
        closeSettings();
        selectedCategoryFilter = 'ALL';
        apiCall('wipe_all');
      }
    }

    document.addEventListener('click', (e) => {
      const actEl = e.target.closest('[data-act]');
      if (!actEl) {
        document.querySelectorAll('.custom-dd.open').forEach(el => el.classList.remove('open'));
        return;
      }
      const act = actEl.getAttribute('data-act');
      if (act !== 'dd-toggle' && act !== 'dd-select') {
        document.querySelectorAll('.custom-dd.open').forEach(el => el.classList.remove('open'));
      }

      switch (act) {
        case 'noop-stop':
          e.stopPropagation();
          break;
        case 'switch-tab':
          switchTab(actEl.getAttribute('data-val'));
          break;
        case 'open-catalog':
          openCatalogModal();
          break;
        case 'close-catalog':
          closeCatalogModal();
          break;
        case 'open-history':
          openHistoryModal();
          break;
        case 'close-history':
          closeHistoryModal();
          break;
        case 'open-archive':
          openArchiveModal();
          break;
        case 'close-archive':
          closeArchiveModal();
          break;
        case 'arch-scope':
          setArchiveScope(actEl.getAttribute('data-val') || 'all');
          break;
        case 'arch-toggle-filters':
          toggleArchiveFilters();
          break;
        case 'arch-chip': {
          const g = actEl.getAttribute('data-group'); const v = actEl.getAttribute('data-val');
          if (g === 'preset') setArchivePreset(v);
          else if (g === 'sort') { archiveFilter.sort = v; renderArchiveModalList(); }
          else if (g === 'category') { archiveFilter.category = v; renderArchiveModalList(); }
          break;
        }
        case 'arch-reset':
          resetArchiveFilters();
          break;
        case 'clear-archive':
          clearArchive();
          break;
        case 'open-boards':
          openBoardsModal();
          break;
        case 'close-boards':
          closeBoardsModal();
          break;
        case 'switch-board':
          switchBoard(actEl.getAttribute('data-id'));
          break;
        case 'create-board':
          createOrRenameBoard();
          break;
        case 'rename-board': {
          editingBoardId = actEl.getAttribute('data-id');
          const inp = document.getElementById('newBoardInput');
          inp.value = actEl.getAttribute('data-title') || '';
          renderBoardsModal();
          inp.focus();
          break;
        }
        case 'pin-board':
          pinBoard(actEl.getAttribute('data-id'));
          break;
        case 'delete-board':
          deleteBoard(actEl.getAttribute('data-id'));
          break;
        case 'open-settings':
          openSettings();
          break;
        case 'close-settings':
          closeSettings();
          break;
        case 'toggle-date-filter':
          toggleDateFilterPanel();
          break;
        case 'toggle-add-form':
          toggleAddForm();
          break;
        case 'quick-date':
          setQuickDateRange(actEl.getAttribute('data-val'));
          break;
        case 'select-month':
          selectSpecificMonth(Number(actEl.getAttribute('data-year')), Number(actEl.getAttribute('data-month')));
          break;
        case 'toggle-sort-box':
          toggleSortBox();
          break;
        case 'toggle-item-sort-box':
          toggleItemSortBox();
          break;
        case 'set-item-sort':
          setItemSortMode(actEl.getAttribute('data-val'));
          break;
        case 'toggle-new-cat-box':
          toggleNewCatBox();
          break;
        case 'open-new-cat-prompt':
          openNewCatPrompt();
          break;
        case 'sort-cat':
          changeCategorySort(actEl.getAttribute('data-val'));
          break;
        case 'create-cat':
          createDirectCategory();
          break;
        case 'add-item':
          addItem();
          break;
        case 'clear-task-date':
          setTaskDateValue('');
          break;
        case 'clear-edit-task-date':
          setEditTaskDateValue('');
          break;
        case 'open-date-picker':
          openDatePicker(actEl.getAttribute('data-target'));
          break;
        case 'date-picker-prev':
          moveDatePickerMonth(-1);
          break;
        case 'date-picker-next':
          moveDatePickerMonth(1);
          break;
        case 'date-picker-day':
          setDatePickerValue(actEl.getAttribute('data-val'));
          break;
        case 'date-picker-clear':
          setDatePickerValue('');
          break;
        case 'date-picker-today': {
          const now = new Date();
          setDatePickerValue(isoFromDateParts(now.getFullYear(), now.getMonth(), now.getDate()));
          break;
        }
        case 'date-picker-close':
          closeDatePicker();
          break;
        case 'close-rename-cat':
          closeRenameCatModal();
          break;
        case 'save-rename-cat':
          saveCategoryRename();
          break;
        case 'hist-filter':
          setHistoryFilter(actEl.getAttribute('data-val'));
          break;
        case 'hist-scope':
          setHistoryScope(actEl.getAttribute('data-val'));
          break;
        case 'hist-reset':
          resetHistoryFilters();
          break;
        case 'hist-chip': {
          const g = actEl.getAttribute('data-group'); const v = actEl.getAttribute('data-val');
          if (g === 'range') setHistoryRange(v);
          else if (g === 'scope') setHistoryScope(v);
          else if (g === 'type') setHistoryFilter(v);
          break;
        }
        case 'hist-toggle-filters':
          toggleHistoryFilters();
          break;
        case 'clear-history':
          clearHistoryLogs();
          break;
        case 'set-currency':
          setCurrency(actEl.getAttribute('data-val'));
          break;
        case 'save-catalog':
          saveCatalogItem();
          break;
        case 'fill-catalog':
          fillCatalogForm(actEl.getAttribute('data-id'));
          break;
        case 'del-catalog':
          deleteCatalogItem(actEl.getAttribute('data-id'));
          break;
        case 'close-edit':
          closeEditModal();
          break;
        case 'save-edit':
          saveEdit(false);
          break;
        case 'set-lang':
          setLanguage(actEl.getAttribute('data-val'));
          break;
        case 'set-theme':
          setThemeMode(actEl.getAttribute('data-val'));
          break;
        case 'set-accent':
          setAccentColor(actEl.getAttribute('data-val'));
          break;
        case 'rotate-invite':
          rotateInviteLink();
          break;
        case 'create-agent-token':
          createAgentToken();
          break;
        case 'revoke-agent-token':
          revokeAgentToken();
          break;
        case 'copy-agent-endpoint':
          copyAgentApiValue('endpoint', actEl);
          break;
        case 'copy-agent-token':
          copyAgentApiValue('token', actEl);
          break;
        case 'wipe-data':
          handleWipeClick();
          break;
        case 'toggle-donate':
          toggleDonateCard();
          break;
        case 'copy-wallet':
          copyWalletAddress();
          break;
        case 'dd-toggle':
          e.stopPropagation();
          toggleCustomDropdown(actEl.getAttribute('data-dd'));
          break;
        case 'dd-select':
          e.stopPropagation();
          selectCustomDropdownOption(actEl.getAttribute('data-dd'), Number(actEl.getAttribute('data-idx')));
          break;
        case 'filter-cat':
          filterCat(actEl.getAttribute('data-cat'));
          break;
        case 'rename-cat-modal':
          e.stopPropagation();
          openRenameCatModal(actEl.getAttribute('data-cat'));
          break;
        case 'remove-cat': {
          e.stopPropagation();
          const delBtn = document.getElementById('btnDeleteCat');
          if (actEl === delBtn && delBtn.dataset.step !== '1') {
            const s = STRINGS[lang] || STRINGS.fa;
            delBtn.dataset.step = '1';
            delBtn.textContent = s.deleteCatSure;
            delBtn.classList.add('confirming');
            break;
          }
          removeCategory(actEl.getAttribute('data-cat'));
          document.getElementById('renameCatModal').classList.remove('open');
          resetDeleteCatButton();
          break;
        }
        case 'toggle-folder':
          toggleLocalFolder(actEl.getAttribute('data-cat'));
          break;
        case 'toggle-tasks-folder':
          toggleTasksFolder();
          break;
        case 'toggle-expand':
          toggleExpand(actEl.getAttribute('data-key'));
          break;
        case 'toggle-item':
          e.stopPropagation();
          toggleItem(actEl.getAttribute('data-id'));
          break;
        case 'edit-item':
          e.stopPropagation();
          openEditModal(actEl.getAttribute('data-id'));
          break;
        case 'delete-item':
          e.stopPropagation();
          deleteItem(actEl.getAttribute('data-id'));
          break;
        case 'archive-item':
          e.stopPropagation();
          archiveItem(actEl.getAttribute('data-id'));
          break;
        case 'restore-archived':
          e.stopPropagation();
          restoreArchived(actEl.getAttribute('data-kind'), actEl.getAttribute('data-id'));
          break;
        case 'delete-archived':
          e.stopPropagation();
          deleteArchived(actEl.getAttribute('data-kind'), actEl.getAttribute('data-id'));
          break;
        case 'toggle-partner':
          togglePartnerAccess(actEl.getAttribute('data-uid'), actEl.getAttribute('data-allow') === 'true');
          break;
        case 'remove-partner':
          removePartner(actEl.getAttribute('data-uid'));
          break;
        case 'unblock-partner':
          unblockPartner(actEl.getAttribute('data-uid'));
          break;
      }
    });

    document.getElementById('filterStartDate').addEventListener('change', onCustomDateChange);
    document.getElementById('filterEndDate').addEventListener('change', onCustomDateChange);
    document.getElementById('historySearch').addEventListener('input', renderHistoryModalList);
    document.getElementById('historyDateFrom').addEventListener('change', renderHistoryModalList);
    document.getElementById('historyDateTo').addEventListener('change', renderHistoryModalList);
    document.getElementById('archiveSearch').addEventListener('input', (e) => { archiveFilter.search = e.target.value; renderArchiveModalList(); });
    document.getElementById('archiveDateFrom').addEventListener('change', (e) => { archiveFilter.from = e.target.value; renderArchiveModalList(); });
    document.getElementById('archiveDateTo').addEventListener('change', (e) => { archiveFilter.to = e.target.value; renderArchiveModalList(); });
    document.getElementById('chkUseCatalog').addEventListener('change', (e) => setUseCatalog(e.target.checked));
    document.getElementById('chkShowUnits').addEventListener('change', (e) => setShowUnitBadge(e.target.checked));
    document.getElementById('chkAutoArchiveOld').addEventListener('change', (e) => setAutoArchiveOld(e.target.checked));
    document.getElementById('chkChatBtns').addEventListener('change', (e) => setChatButtons(e.target.checked));

    document.getElementById('directCatInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') createDirectCategory(); });
    ['newItem', 'newCount', 'newPrice', 'newQty'].forEach(id => {
      document.getElementById(id).addEventListener('keypress', (e) => { if (e.key === 'Enter') addItem(); });
    });
    document.getElementById('renameCatInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') saveCategoryRename(); });
    ['catProdName', 'catProdPrice'].forEach(id => {
      document.getElementById(id).addEventListener('keypress', (e) => { if (e.key === 'Enter') saveCatalogItem(); });
    });
    ['editTitleInput', 'editQtyInput'].forEach(id => {
      document.getElementById(id).addEventListener('keypress', (e) => { if (e.key === 'Enter') saveEdit(false); });
    });

    applyThemeAndColor();
    applyLanguageUI();
    if (chatId) apiCall('get');
  <\/script>
</body>
</html>`;
}
__name(getMiniAppHtml, "getMiniAppHtml");

// worker.js
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var APP_VERSION = "v3.40.2";
var TRUSTED_WEBHOOK_ORIGIN = "https://merkoo.kiaashkan.workers.dev";
function webhookOrigin(env) {
  const o = String(env && env.WEBHOOK_ORIGIN || "").trim().replace(/\/+$/, "");
  return /^https:\/\/[^\s/]+$/.test(o) ? o : TRUSTED_WEBHOOK_ORIGIN;
}
__name(webhookOrigin, "webhookOrigin");
__name2(webhookOrigin, "webhookOrigin");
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
var BOARD_CHUNK_CHARS = 3e4;
var MAX_BOARD_JSON_CHARS = 25e5;
var MAX_LIST_ITEMS = 500;
var MAX_CATALOG_ITEMS = 500;
var MAX_PARTNERS = 100;
var MAX_ARCHIVE_TOTAL = 4e3;
var MAX_BACKUP_REGISTERED = 5e3;
function boardChunkKey(gen, i) {
  return "board_data:" + gen + ":" + i;
}
__name(boardChunkKey, "boardChunkKey");
__name2(boardChunkKey, "boardChunkKey");
function isBoardManifest(v) {
  return Boolean(v && typeof v === "object" && v._merkoo_chunks === 1 && /^[0-9]+-[a-f0-9]{16}$/.test(String(v.gen || "")) && Number.isInteger(v.count) && v.count >= 1 && v.count <= Math.ceil(MAX_BOARD_JSON_CHARS / BOARD_CHUNK_CHARS));
}
__name(isBoardManifest, "isBoardManifest");
__name2(isBoardManifest, "isBoardManifest");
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
__name2(readBoardData, "readBoardData");
async function writeBoardData(storage, incoming) {
  const json = JSON.stringify(incoming);
  if (json.length > MAX_BOARD_JSON_CHARS) {
    return { ok: false, error: "storage_limit_exceeded", status: 507 };
  }
  const chunks = [];
  for (let i = 0; i < json.length; ) {
    let end = Math.min(json.length, i + BOARD_CHUNK_CHARS);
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
  chunks.forEach((part, i) => {
    entries[boardChunkKey(gen, i)] = part;
  });
  await storage.put(entries);
  await storage.put("board_data", {
    _merkoo_chunks: 1,
    gen,
    count: chunks.length,
    doc_rev: Number(incoming.doc_rev) || 0,
    owner_id: String(incoming.owner_id || ""),
    chat_id: String(incoming.chat_id || ""),
    json_chars: json.length
  });
  if (isBoardManifest(prev) && prev.gen !== gen) {
    const oldKeys = Array.from({ length: prev.count }, (_, i) => boardChunkKey(prev.gen, i));
    try {
      await storage.delete(oldKeys);
    } catch (e) {
    }
  }
  return { ok: true };
}
__name(writeBoardData, "writeBoardData");
__name2(writeBoardData, "writeBoardData");
var MerkooBoardDO = class extends DurableObject {
  static {
    __name(this, "MerkooBoardDO");
  }
  static {
    __name2(this, "MerkooBoardDO");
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
        const chats = await this.ctx.storage.get("backup_known_chats") || [];
        if (!chats.includes(cid)) {
          chats.push(cid);
          await this.ctx.storage.put("backup_known_chats", chats.slice(-5e3));
        }
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-registry") {
      const chats = await this.ctx.storage.get("backup_known_chats") || [];
      return new Response(JSON.stringify({ chats }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-meta-get") {
      const meta = await this.ctx.storage.get("backup_meta") || {};
      return new Response(JSON.stringify({ meta }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/do/backup-meta-set") {
      const current = await this.ctx.storage.get("backup_meta") || {};
      const merged = { ...current, ...body.meta || {} };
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
          status: 500,
          headers: { "Content-Type": "application/json" }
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
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
      let permBlocked = await this.ctx.storage.get("perm_blocked_map") || {};
      const boardOwnerId2 = String(current && current.owner_id || incoming && incoming.owner_id || boardOwnerIdFromId(chatId));
      const isActorOwner = actorId === boardOwnerId2;
      const existingPartner = Boolean(current && current.active_partners && Object.hasOwn(current.active_partners, actorId));
      const joiningWithInvite = Boolean(
        current && !isActorOwner && !existingPartner && body.isJoiningWithInvite && body.inviteKey && timingSafeEqualStr(String(body.inviteKey), String(current.invite_token || "")) && permBlocked[actorId] !== 1 && !(Array.isArray(current.blocked_partners) && current.blocked_partners.includes(actorId)) && Object.keys(current.active_partners || {}).length < 100
      );
      if (current && body.expectedRev !== null && body.expectedRev !== void 0 && Number(current.doc_rev) !== Number(body.expectedRev) && (isActorOwner || existingPartner || joiningWithInvite)) {
        return new Response(JSON.stringify({ ok: false, error: "conflict", current_rev: Number(current.doc_rev) || 0 }), {
          status: 409,
          headers: { "Content-Type": "application/json" }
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
        incoming.owner_id = current.owner_id || boardOwnerId2;
        incoming.board_title = current.board_title || "";
        incoming.boards = Array.isArray(current.boards) ? current.boards : [];
        incoming.deleted = current.deleted === true;
        incoming.categories_isolated = current.categories_isolated === true;
        incoming.defaults_version = 2;
        const partnerCanEditSettings = existingPartner && current.active_partners[actorId].can_edit === true;
        incoming.use_catalog = needsDefaultsMigration ? false : partnerCanEditSettings ? incoming.use_catalog === true : current.use_catalog === true;
        incoming.show_unit_badge = needsDefaultsMigration ? false : partnerCanEditSettings ? incoming.show_unit_badge === true : current.show_unit_badge === true;
        incoming.cat_sort = needsDefaultsMigration ? "count" : partnerCanEditSettings && ALLOWED_SORTS.includes(incoming.cat_sort) ? incoming.cat_sort : ALLOWED_SORTS.includes(current.cat_sort) ? current.cat_sort : "count";
        incoming.item_sort_mode = partnerCanEditSettings && ALLOWED_ITEM_SORT_MODES.includes(incoming.item_sort_mode) ? incoming.item_sort_mode : ALLOWED_ITEM_SORT_MODES.includes(current.item_sort_mode) ? current.item_sort_mode : "status";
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
      const savedAnalytics = current && current.analytics && typeof current.analytics === "object" ? current.analytics : incoming.analytics || { opens_total: 0, unique_visitors: [], last_visit_at: 0 };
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
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
      if (!written.ok) {
        return new Response(JSON.stringify({ ok: false, error: written.error }), {
          status: written.status || 507,
          headers: { "Content-Type": "application/json" }
        });
      }
      return new Response(JSON.stringify({ ok: true, data: incoming }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response("Not Found", { status: 404 });
  }
};
function getBoardStub(env, name) {
  if (!env || !env.BOARD_DO) {
    throw new Error("CRITICAL: BOARD_DO Durable Object binding is not configured.");
  }
  const id = env.BOARD_DO.idFromName(name);
  return env.BOARD_DO.get(id);
}
__name(getBoardStub, "getBoardStub");
__name2(getBoardStub, "getBoardStub");
async function loadBoardState(env, chatId) {
  const stub = getBoardStub(env, `board_${chatId}`);
  const res = await stub.fetch("https://do.internal/do/get", {
    method: "POST",
    body: JSON.stringify({ chatId: String(chatId) })
  });
  if (res.status >= 500) throw new Error("storage_error");
  if (!res.ok) return null;
  const parsed = await res.json();
  return parsed.data || null;
}
__name(loadBoardState, "loadBoardState");
var memoryBackupRegistered = /* @__PURE__ */ new Set();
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
    while (memoryBackupRegistered.size >= MAX_BACKUP_REGISTERED) {
      memoryBackupRegistered.delete(memoryBackupRegistered.values().next().value);
    }
    memoryBackupRegistered.add(cid);
  } catch (err) {
  }
}
__name(registerChatForBackup, "registerChatForBackup");
__name2(registerChatForBackup, "registerChatForBackup");
__name2(loadBoardState, "loadBoardState");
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
      expectedRev: options.force ? null : options.expectedRev !== void 0 ? options.expectedRev : Number(chatData.doc_rev) || null
    })
  });
  const out = await res.json().catch(() => null);
  if (out && out.ok && !out.revoked) {
    if (out.data && typeof out.data === "object") {
      chatData.doc_rev = out.data.doc_rev;
      for (const f of [
        "use_catalog",
        "show_unit_badge",
        "cat_sort",
        "item_sort_mode",
        "board_title",
        "partner_can_edit",
        "auto_archive_old",
        "currency",
        "lang",
        "show_chat_buttons",
        "categories_isolated",
        "deleted"
      ]) {
        if (f in out.data) chatData[f] = out.data[f];
      }
    }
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
__name2(saveBoardStateDetailed, "saveBoardStateDetailed");
async function saveBoardState(env, chatData, actorId, options = {}) {
  return (await saveBoardStateDetailed(env, chatData, actorId, options)).ok;
}
__name(saveBoardState, "saveBoardState");
__name2(saveBoardState, "saveBoardState");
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
__name2(saveFailureResponse, "saveFailureResponse");
function saveFailedText(lang) {
  return lang === "en" ? "\u26A0\uFE0F Could not save \u2014 please try again." : "\u26A0\uFE0F \u0630\u062E\u06CC\u0631\u0647 \u0646\u0634\u062F \u2014 \u0644\u0637\u0641\u0627\u064B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.";
}
__name(saveFailedText, "saveFailedText");
__name2(saveFailedText, "saveFailedText");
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
__name2(doJsonRequest, "doJsonRequest");
async function getAgentApiRecord(env, chatId, userId) {
  const out = await doJsonRequest(env, `board_${chatId}`, "/do/agent-api-get", {
    chatId: String(chatId),
    userId: String(userId)
  });
  return out && out.record && typeof out.record === "object" ? out.record : null;
}
__name(getAgentApiRecord, "getAgentApiRecord");
__name2(getAgentApiRecord, "getAgentApiRecord");
async function setAgentApiRecord(env, chatId, userId, record) {
  const out = await doJsonRequest(env, `board_${chatId}`, "/do/agent-api-set", {
    chatId: String(chatId),
    userId: String(userId),
    record: record || null
  });
  return Boolean(out && out.ok);
}
__name(setAgentApiRecord, "setAgentApiRecord");
__name2(setAgentApiRecord, "setAgentApiRecord");
async function putAgentTokenIndex(env, hash, record) {
  const out = await doJsonRequest(env, "system_meta", "/do/agent-token-index-put", { hash, record });
  return Boolean(out && out.ok);
}
__name(putAgentTokenIndex, "putAgentTokenIndex");
__name2(putAgentTokenIndex, "putAgentTokenIndex");
async function lookupAgentTokenIndex(env, hash) {
  const out = await doJsonRequest(env, "system_meta", "/do/agent-token-index-get", { hash });
  return out && out.record && typeof out.record === "object" ? out.record : null;
}
__name(lookupAgentTokenIndex, "lookupAgentTokenIndex");
__name2(lookupAgentTokenIndex, "lookupAgentTokenIndex");
async function deleteAgentTokenIndex(env, hash) {
  if (!hash) return true;
  const out = await doJsonRequest(env, "system_meta", "/do/agent-token-index-delete", { hash });
  return Boolean(out && out.ok);
}
__name(deleteAgentTokenIndex, "deleteAgentTokenIndex");
__name2(deleteAgentTokenIndex, "deleteAgentTokenIndex");
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value)));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
__name2(sha256Hex, "sha256Hex");
function genAgentToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return "mrk_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(genAgentToken, "genAgentToken");
__name2(genAgentToken, "genAgentToken");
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
__name2(publicAgentApiStatus, "publicAgentApiStatus");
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
__name2(createAgentApiToken, "createAgentApiToken");
async function revokeAgentApiToken(env, chatId, userId) {
  const old = await getAgentApiRecord(env, chatId, userId);
  const cleared = await setAgentApiRecord(env, chatId, userId, null);
  const indexDeleted = old && old.hash ? await deleteAgentTokenIndex(env, String(old.hash)) : true;
  return Boolean(cleared && indexDeleted);
}
__name(revokeAgentApiToken, "revokeAgentApiToken");
__name2(revokeAgentApiToken, "revokeAgentApiToken");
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
__name2(authenticateAgentApi, "authenticateAgentApi");
async function touchAgentApiRecord(env, auth) {
  const now = Date.now();
  if (auth.record.last_used_at && now - Number(auth.record.last_used_at) <= 36e5) return true;
  const boardTouch = await doJsonRequest(env, `board_${auth.chatId}`, "/do/agent-api-touch", {
    chatId: auth.chatId,
    userId: auth.userId,
    hash: auth.hash,
    last_used_at: now
  });
  if (!boardTouch || !boardTouch.ok) return false;
  const indexTouch = await doJsonRequest(env, "system_meta", "/do/agent-token-index-touch", {
    hash: auth.hash,
    last_used_at: now
  });
  if (!indexTouch || !indexTouch.ok) return false;
  auth.record.last_used_at = now;
  return true;
}
__name(touchAgentApiRecord, "touchAgentApiRecord");
__name2(touchAgentApiRecord, "touchAgentApiRecord");
function agentActorName(chatData, auth) {
  if (String(auth.userId) === boardOwnerId(chatData)) return "Agent API";
  const partner = chatData.active_partners && chatData.active_partners[auth.userId];
  const name = partner ? sanitizeText(partner.name || "", 80) : "";
  return name ? `${name} (Agent API)` : "Agent API";
}
__name(agentActorName, "agentActorName");
__name2(agentActorName, "agentActorName");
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
__name2(agentJsonResponse, "agentJsonResponse");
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
__name2(agentItemView, "agentItemView");
function agentReminderText(pendingShopping, pendingTasks, lang) {
  const titles = /* @__PURE__ */ __name((items) => {
    const shown = items.slice(0, 5).map((item) => item.due_date ? `${item.title} (${item.due_date})` : item.title).join(lang === "fa" ? "\u060C " : ", ");
    const extra = items.length - 5;
    if (extra <= 0) return shown;
    return shown + (lang === "fa" ? ` \u0648 ${extra} \u0645\u0648\u0631\u062F \u062F\u06CC\u06AF\u0631` : ` and ${extra} more`);
  }, "titles");
  if (lang === "fa") {
    if (!pendingShopping.length && !pendingTasks.length) return "\u062E\u0631\u06CC\u062F \u06CC\u0627 \u06A9\u0627\u0631 \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647\u200C\u0627\u06CC \u062F\u0631 \u0645\u0631\u06A9\u0648 \u0646\u062F\u0627\u0631\u06CC.";
    const parts2 = [];
    if (pendingShopping.length) parts2.push(`${pendingShopping.length} \u062E\u0631\u06CC\u062F \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647: ${titles(pendingShopping)}`);
    if (pendingTasks.length) parts2.push(`${pendingTasks.length} \u06A9\u0627\u0631 \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647: ${titles(pendingTasks)}`);
    return parts2.join("\u061B ");
  }
  if (!pendingShopping.length && !pendingTasks.length) return "You have no pending shopping items or tasks in Merkoo.";
  const parts = [];
  if (pendingShopping.length) parts.push(`${pendingShopping.length} pending shopping item(s): ${titles(pendingShopping)}`);
  if (pendingTasks.length) parts.push(`${pendingTasks.length} pending task(s): ${titles(pendingTasks)}`);
  return parts.join("; ");
}
__name(agentReminderText, "agentReminderText");
__name2(agentReminderText, "agentReminderText");
function buildAgentSummary(chatData, url) {
  const statusParam = ["pending", "done", "all"].includes(url.searchParams.get("status")) ? url.searchParams.get("status") : "pending";
  const listParam = ["shopping", "tasks", "all"].includes(url.searchParams.get("list")) ? url.searchParams.get("list") : "all";
  const shoppingAll = (chatData.items || []).map((item) => agentItemView(item, "shopping"));
  const tasksAll = (chatData.tasks || []).map((item) => agentItemView(item, "tasks"));
  const pendingShopping = shoppingAll.filter((item) => !item.done);
  const pendingTasks = tasksAll.filter((item) => !item.done);
  const filterStatus = /* @__PURE__ */ __name((items) => statusParam === "all" ? items : items.filter((item) => item.status === statusParam), "filterStatus");
  const out = {
    ok: true,
    version: APP_VERSION,
    generated_at: (/* @__PURE__ */ new Date()).toISOString(),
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
__name2(buildAgentSummary, "buildAgentSummary");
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
__name2(agentOpenApiDocument, "agentOpenApiDocument");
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
  const todayIso = tehranDateString(/* @__PURE__ */ new Date());
  if (sweepOldDoneItems(chatData, todayIso)) {
    const sweepSave = await saveBoardStateDetailed(env, chatData, auth.userId);
    if (sweepSave.ok) await syncPinnedMessage(chatData, env);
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
    const hasDueDate = body.due_date !== void 0 && body.due_date !== null && String(body.due_date).trim() !== "";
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
    const requestedList = body.list === "tasks" || url.searchParams.get("list") === "tasks" ? "tasks" : body.list === "shopping" || url.searchParams.get("list") === "shopping" ? "shopping" : null;
    const candidates = requestedList ? [requestedList] : ["shopping", "tasks"];
    let foundList = null;
    let foundIndex = -1;
    for (const list of candidates) {
      const key = list === "tasks" ? "tasks" : "items";
      const idx = chatData[key].findIndex((item2) => String(item2.id) === itemId);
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
      if (chatData.auto_archive_old === true) {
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
__name2(handleAgentApiRequest, "handleAgentApiRequest");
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
__name2(checkBoundedRateLimit, "checkBoundedRateLimit");
function hasConfiguredBotToken(env) {
  return Boolean(env && typeof env.BOT_TOKEN === "string" && env.BOT_TOKEN.trim().length >= 20);
}
__name(hasConfiguredBotToken, "hasConfiguredBotToken");
__name2(hasConfiguredBotToken, "hasConfiguredBotToken");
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
__name2(tgApi, "tgApi");
function genShortId() {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 8);
}
__name(genShortId, "genShortId");
__name2(genShortId, "genShortId");
function genRandom128BitHex() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(genRandom128BitHex, "genRandom128BitHex");
__name2(genRandom128BitHex, "genRandom128BitHex");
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
__name2(hmacSha256Hex, "hmacSha256Hex");
async function getWebhookSecret(botToken) {
  return await hmacSha256Hex(botToken, "merkoo_webhook_secret_v1");
}
__name(getWebhookSecret, "getWebhookSecret");
__name2(getWebhookSecret, "getWebhookSecret");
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
__name2(timingSafeEqualStr, "timingSafeEqualStr");
function sanitizeNumber(val, min = 0, max = MAX_PRICE_VAL, fallback = 0) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  if (num < min) return min;
  if (num > max) return max;
  return num;
}
__name(sanitizeNumber, "sanitizeNumber");
__name2(sanitizeNumber, "sanitizeNumber");
function sanitizeCount(val) {
  if (val === null || val === void 0 || typeof val === "string" && val.trim() === "") return null;
  return sanitizeNumber(val, 0.01, MAX_COUNT_VAL, null);
}
__name(sanitizeCount, "sanitizeCount");
__name2(sanitizeCount, "sanitizeCount");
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
__name2(createSessionToken, "createSessionToken");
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
__name2(getExpectedUserEpoch, "getExpectedUserEpoch");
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
__name2(verifySessionTokenStateless, "verifySessionTokenStateless");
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
__name2(verifySessionToken, "verifySessionToken");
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
__name2(verifyTelegramInitData, "verifyTelegramInitData");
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
__name2(readBoundedJsonStream, "readBoundedJsonStream");
function isValidTelegramId(id) {
  return /^-?\d{1,16}$/.test(String(id || ""));
}
__name(isValidTelegramId, "isValidTelegramId");
__name2(isValidTelegramId, "isValidTelegramId");
function isValidBoardId(id) {
  return /^-?\d{1,16}$/.test(String(id || "")) || /^\d{1,16}-[a-f0-9]{8}$/.test(String(id || ""));
}
__name(isValidBoardId, "isValidBoardId");
__name2(isValidBoardId, "isValidBoardId");
function boardOwnerIdFromId(boardId) {
  const str = String(boardId || "");
  const named = str.match(/^(\d{1,16})-[a-f0-9]{8}$/);
  return named ? named[1] : str;
}
__name(boardOwnerIdFromId, "boardOwnerIdFromId");
__name2(boardOwnerIdFromId, "boardOwnerIdFromId");
function boardOwnerId(chatData) {
  if (chatData && isValidTelegramId(chatData.owner_id)) return String(chatData.owner_id);
  return boardOwnerIdFromId(chatData && chatData.chat_id);
}
__name(boardOwnerId, "boardOwnerId");
__name2(boardOwnerId, "boardOwnerId");
function isBoardOwner(chatData, userId) {
  return Boolean(userId) && String(userId) === boardOwnerId(chatData);
}
__name(isBoardOwner, "isBoardOwner");
__name2(isBoardOwner, "isBoardOwner");
function sanitizeBoardRegistry(boards, ownerId) {
  if (!Array.isArray(boards)) return [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const b of boards) {
    if (!b || typeof b !== "object") continue;
    const id = String(b.id || "");
    if (!isValidBoardId(id) || id === String(ownerId) || seen.has(id)) continue;
    if (!id.startsWith("-") && boardOwnerIdFromId(id) !== String(ownerId)) continue;
    seen.add(id);
    out.push({ id, title: sanitizeText(b.title || "", 60) });
    if (out.length >= 20) break;
  }
  return out;
}
__name(sanitizeBoardRegistry, "sanitizeBoardRegistry");
__name2(sanitizeBoardRegistry, "sanitizeBoardRegistry");
function boardRegistryList(personalData, ownerId) {
  const oid = String(ownerId);
  const personalTitle = personalData && personalData.board_title ? sanitizeText(personalData.board_title, 60) : "";
  return [
    { id: oid, title: personalTitle, personal: true },
    ...sanitizeBoardRegistry(personalData && personalData.boards, oid).map((b) => ({ ...b, personal: false }))
  ];
}
__name(boardRegistryList, "boardRegistryList");
__name2(boardRegistryList, "boardRegistryList");
async function loadPersonalBoard(env, ownerId) {
  const raw = await loadBoardState(env, String(ownerId));
  return normalizeChatData(raw, String(ownerId));
}
__name(loadPersonalBoard, "loadPersonalBoard");
__name2(loadPersonalBoard, "loadPersonalBoard");
async function boardsForOwner(env, ownerId, currentData = null) {
  const personal = currentData && String(currentData.chat_id) === String(ownerId) ? currentData : await loadPersonalBoard(env, ownerId);
  return boardRegistryList(personal, ownerId);
}
__name(boardsForOwner, "boardsForOwner");
__name2(boardsForOwner, "boardsForOwner");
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
__name2(allBoardsSummary, "allBoardsSummary");
function isSafeStringKey(str) {
  const s = String(str || "").trim();
  return Boolean(s) && !FORBIDDEN_KEYS.includes(s.toLowerCase());
}
__name(isSafeStringKey, "isSafeStringKey");
__name2(isSafeStringKey, "isSafeStringKey");
function sanitizeText(str, maxLen = 160) {
  return String(str || "").trim().slice(0, maxLen);
}
__name(sanitizeText, "sanitizeText");
__name2(sanitizeText, "sanitizeText");
function sanitizeIsoDate(str) {
  return sanitizeOptionalIsoDate(str) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
__name(sanitizeIsoDate, "sanitizeIsoDate");
__name2(sanitizeIsoDate, "sanitizeIsoDate");
function sanitizeOptionalIsoDate(str) {
  const s = String(str || "").trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (year < 2e3 || year > 2100) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return s;
}
__name(sanitizeOptionalIsoDate, "sanitizeOptionalIsoDate");
__name2(sanitizeOptionalIsoDate, "sanitizeOptionalIsoDate");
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
__name2(escapeHtml, "escapeHtml");
function isRTL(str) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(String(str || ""));
}
__name(isRTL, "isRTL");
__name2(isRTL, "isRTL");
function normalizeTitleKey(str) {
  return String(str || "").trim().toLowerCase().replace(/ي/g, "\u06CC").replace(/ك/g, "\u06A9").replace(/\s+/g, " ");
}
__name(normalizeTitleKey, "normalizeTitleKey");
__name2(normalizeTitleKey, "normalizeTitleKey");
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
var MAX_ARCHIVE_PER_KIND = 1e3;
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
__name2(sanitizeArchiveEntry, "sanitizeArchiveEntry");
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
    unique_visitors: [...new Set((Array.isArray(savedAnalytics.unique_visitors) ? savedAnalytics.unique_visitors : []).map(String).filter(isValidTelegramId))].slice(-2e3),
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
__name2(normalizeChatData, "normalizeChatData");
function getUserArchive(chatData, userId) {
  const uid = String(userId || "");
  const arc = chatData.archives && typeof chatData.archives === "object" ? chatData.archives[uid] : null;
  return {
    purchases: arc && Array.isArray(arc.purchases) ? arc.purchases : [],
    tasks: arc && Array.isArray(arc.tasks) ? arc.tasks : []
  };
}
__name(getUserArchive, "getUserArchive");
__name2(getUserArchive, "getUserArchive");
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
__name2(archiveItemEntry, "archiveItemEntry");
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
__name2(removeArchivedEntry, "removeArchivedEntry");
var AUTO_ARCHIVE_OLD_DAYS = 30;
function sweepOldDoneItems(chatData, todayIso) {
  if (!chatData || chatData.auto_archive_old !== true) return false;
  const today = sanitizeIsoDate(todayIso || "");
  const cutoff = new Date(Date.parse(today + "T00:00:00Z") - AUTO_ARCHIVE_OLD_DAYS * 864e5).toISOString().slice(0, 10);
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
__name2(sweepOldDoneItems, "sweepOldDoneItems");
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
__name2(isUserBlocked, "isUserBlocked");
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
__name2(findEntryIndex, "findEntryIndex");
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
__name2(recordHistory, "recordHistory");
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
__name2(registerInlineMessageId, "registerInlineMessageId");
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
__name2(getSortedCategoryList, "getSortedCategoryList");
function findCatalogMatch(catalog, title) {
  const key = normalizeTitleKey(title);
  if (!key) return null;
  return (catalog || []).find((c) => normalizeTitleKey(c.title) === key) || null;
}
__name(findCatalogMatch, "findCatalogMatch");
__name2(findCatalogMatch, "findCatalogMatch");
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
__name2(hasEditAccess, "hasEditAccess");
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
__name2(appendItemWithActions, "appendItemWithActions");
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
__name2(formatItemLine, "formatItemLine");
var TG_TEXT_LIMIT = 4e3;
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
__name2(truncateTelegramText, "truncateTelegramText");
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
__name2(enforceTelegramKeyboard, "enforceTelegramKeyboard");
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
      html += isFa ? `${boxLines.join("\n")}

` : `<blockquote>${boxLines.join("\n")}</blockquote>
`;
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
    html += isFa ? `${taskLines.join("\n")}
` : `<blockquote>${taskLines.join("\n")}</blockquote>
`;
  }
  if (items.length === 0 && tasks.length === 0) {
    let emptyLines = [t.emptyShop, t.emptyTasks];
    html += isFa ? `
${emptyLines.join("\n")}
` : `
<blockquote>${emptyLines.join("\n")}</blockquote>
`;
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
  let btnTotal = keyboard.reduce((a, r) => a + r.length, 0);
  while (btnTotal > TG_MAX_BUTTONS && keyboard.length > 2) {
    btnTotal -= keyboard[keyboard.length - 2].length;
    keyboard.splice(keyboard.length - 2, 1);
  }
  return { text: truncateTelegramText(html), reply_markup: { inline_keyboard: enforceTelegramKeyboard(keyboard) } };
}
__name(renderTelegramMessage, "renderTelegramMessage");
function sortShoppingItems(items, chatData) {
  const list = [...items];
  return chatData && chatData.item_sort_mode === "manual" ? list : list.sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)));
}
__name(sortShoppingItems, "sortShoppingItems");
__name2(renderTelegramMessage, "renderTelegramMessage");
async function syncPinnedMessage(chatData, env) {
  const ids = new Set(Array.isArray(chatData.inline_message_ids) ? chatData.inline_message_ids : []);
  if (chatData.inline_message_id) ids.add(chatData.inline_message_id);
  const allIds = [...ids].filter(Boolean);
  if (allIds.length === 0) return;
  const view = await renderTelegramMessage(chatData, env);
  const deadIds = [];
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
__name2(syncPinnedMessage, "syncPinnedMessage");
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
__name2(autoMaintenanceIfNeeded, "autoMaintenanceIfNeeded");
async function getBackupMeta(env) {
  const sysStub = getBoardStub(env, "system_meta");
  const res = await sysStub.fetch("https://do.internal/do/backup-meta-get", { method: "POST", body: JSON.stringify({}) });
  if (!res.ok) return {};
  const parsed = await res.json();
  return parsed.meta || {};
}
__name(getBackupMeta, "getBackupMeta");
__name2(getBackupMeta, "getBackupMeta");
async function setBackupMeta(env, patch) {
  const sysStub = getBoardStub(env, "system_meta");
  await sysStub.fetch("https://do.internal/do/backup-meta-set", { method: "POST", body: JSON.stringify({ meta: patch }) });
}
__name(setBackupMeta, "setBackupMeta");
__name2(setBackupMeta, "setBackupMeta");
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
__name2(getGoogleAccessToken, "getGoogleAccessToken");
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
__name2(driveFindOrCreateBackupFolder, "driveFindOrCreateBackupFolder");
async function driveUploadBackupFile(env, accessToken, folderId, fileName, jsonText) {
  const boundary = `merkoo_backup_${Date.now()}`;
  const metadata = JSON.stringify({ name: fileName, parents: [folderId] });
  const body = `--${boundary}\r
Content-Type: application/json; charset=UTF-8\r
\r
${metadata}\r
--${boundary}\r
Content-Type: application/json\r
\r
${jsonText}\r
--${boundary}--`;
  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": `multipart/related; boundary=${boundary}` },
    body
  });
  if (!res.ok) throw new Error(`Drive upload failed (${res.status})`);
  return res.json();
}
__name(driveUploadBackupFile, "driveUploadBackupFile");
__name2(driveUploadBackupFile, "driveUploadBackupFile");
function tehranDateString(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
__name(tehranDateString, "tehranDateString");
__name2(tehranDateString, "tehranDateString");
async function runDailyBackup(env) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_REFRESH_TOKEN) {
    return { ok: false, reason: "google_secrets_missing" };
  }
  try {
    const sysStub = getBoardStub(env, "system_meta");
    const regRes = await sysStub.fetch("https://do.internal/do/backup-registry", { method: "POST", body: JSON.stringify({}) });
    const reg = regRes.ok ? await regRes.json() : { chats: [] };
    const chatIds = Array.isArray(reg.chats) ? reg.chats.slice(0, MAX_BACKUP_REGISTERED) : [];
    const now = /* @__PURE__ */ new Date();
    const parts = [];
    let boardCount = 0;
    for (let i = 0; i < chatIds.length; i += 20) {
      const batch = chatIds.slice(i, i + 20);
      const loaded = await Promise.all(batch.map(async (cid) => {
        try {
          return [cid, await loadBoardState(env, cid)];
        } catch (e) {
          return [cid, null];
        }
      }));
      for (const [cid, data] of loaded) {
        if (!data) continue;
        parts.push(JSON.stringify(cid) + ":" + JSON.stringify(data));
        boardCount++;
      }
    }
    const payload = '{"app":"Merkoo","version":' + JSON.stringify(APP_VERSION) + ',"exported_at":' + JSON.stringify(now.toISOString()) + ',"board_count": ' + boardCount + ',"boards":{' + parts.join(",") + "}}";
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
      await setBackupMeta(env, { last_backup_at: (/* @__PURE__ */ new Date()).toISOString(), last_backup_ok: false, last_backup_error: String(err && err.message || err).slice(0, 300) });
    } catch (e) {
    }
    return { ok: false, reason: String(err && err.message || err) };
  }
}
__name(runDailyBackup, "runDailyBackup");
__name2(runDailyBackup, "runDailyBackup");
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
    auto_archive_old: chatData.auto_archive_old === true,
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
    archive: getUserArchive(chatData, viewerId)
  };
  if (sessionToken) {
    res.session_token = sessionToken;
  }
  if (extra && typeof extra === "object") Object.assign(res, extra);
  return res;
}
__name(buildClientPayload, "buildClientPayload");
__name2(buildClientPayload, "buildClientPayload");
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
__name2(jsonResponse, "jsonResponse");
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
          const personalForCats = await loadPersonalBoard(env, ownerId);
          const personalCats = new Set(personalForCats.categories || []);
          const usedCats = /* @__PURE__ */ new Set([
            ...(chatData.items || []).map((i) => i.category),
            ...(chatData.catalog || []).map((c) => c.category)
          ]);
          chatData.categories = (chatData.categories || []).filter((c) => !personalCats.has(c) || usedCats.has(c));
          chatData.categories_isolated = true;
          needsDoWrite = true;
        }
        if (sweepOldDoneItems(chatData, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10))) {
          needsDoWrite = true;
        }
        if (needsDoWrite) {
          const saved2 = await saveBoardStateDetailed(env, chatData, userId, {
            requireEditAccess: false,
            isJoiningWithInvite,
            inviteKey: joiningInviteKey,
            recordVisit: true
          });
          if (!saved2.ok && isJoiningWithInvite) {
            return saveFailureResponse(saved2, t);
          }
        }
        const analytics = chatData.analytics;
        analytics.opens_total = Math.min(1e12, analytics.opens_total + 1);
        if (!analytics.unique_visitors.includes(userId) && analytics.unique_visitors.length < 2e3) {
          analytics.unique_visitors.push(userId);
        }
        analytics.last_visit_at = Date.now();
        const agentExtra = hasEditAccess(chatData, userId) ? { agent_api: publicAgentApiStatus(await getAgentApiRecord(env, chatId, userId)) } : {};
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
      if (body.action === "set_auto_archive_old") {
        chatData.auto_archive_old = Boolean(body.auto_archive_old);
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
        const targetKey2 = body.listType === "tasks" ? "tasks" : "items";
        const targetList = chatData[targetKey2];
        const category = targetKey2 === "items" ? sanitizeText(body.category, 50) : "";
        const group = targetKey2 === "items" ? targetList.filter((item) => item.category === category) : [...targetList];
        const requested = [...new Set(body.item_ids.map((id) => String(id)).filter((id) => group.some((item) => item.id === id)))];
        group.forEach((item) => {
          if (!requested.includes(item.id)) requested.push(item.id);
        });
        const byId = new Map(group.map((item) => [item.id, item]));
        const orderedGroup = requested.map((id) => byId.get(id)).filter(Boolean);
        if (targetKey2 === "tasks") {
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
        const hasDueDate = body.due_date !== void 0 && body.due_date !== null && String(body.due_date).trim() !== "";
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
          userId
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
          const hasDueDate = body.due_date !== void 0 && body.due_date !== null && String(body.due_date).trim() !== "";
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
          userId
        });
      } else if (body.action === "toggle" && idx >= 0) {
        const item = chatData[targetKey][idx];
        if (!item.done) {
          if (chatData.auto_archive_old === true) {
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
              userId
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
              userId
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
            userId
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
          userId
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
          userId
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
            userId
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
            userId
          });
        }
      } else if (body.action === "clear_archive") {
        const kind = body.kind === "tasks" ? "tasks" : body.kind === "all" ? "all" : "purchases";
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
        const fallbackCat = chatData.categories[0] || "";
        if (fallbackCat) {
          (chatData.items || []).forEach((it) => {
            if (it.category === delCat) it.category = fallbackCat;
          });
          (chatData.catalog || []).forEach((c) => {
            if (c.category === delCat) c.category = fallbackCat;
          });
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
            description: data.lang === "fa" ? `${pending} \u0645\u0648\u0631\u062F \u0627\u0646\u062C\u0627\u0645\u200C\u0646\u0634\u062F\u0647 \u2014 \u0627\u06CC\u0646 \u0644\u06CC\u0633\u062A \u062F\u0631 \u0627\u06CC\u0646 \u0686\u062A \u067E\u06CC\u0646 \u0645\u06CC\u200C\u0634\u0648\u062F` : `${pending} pending \u2014 this list will be pinned in this chat`,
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
            linesOut.push(`*${name}* \u2014 \u{1F6D2} ${b.pending_items.length} \xB7 \u2705 ${b.pending_tasks.length}`);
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
            if (chatData.auto_archive_old === true) {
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
        await tgApi("answerCallbackQuery", { callback_query_id: cb.id, text: callbackAnswerText || void 0 }, env);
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
          const fa2 = chatData.lang === "fa";
          const linesOut = [fa2 ? "\u{1F4CB} *\u0647\u0645\u0647 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627*" : "\u{1F4CB} *All my lists*"];
          const keyboard = [];
          for (const b of summary) {
            const name = b.title || (fa2 ? "\u0644\u06CC\u0633\u062A \u0645\u0646" : "My list");
            linesOut.push("");
            linesOut.push(`*${name}* \u2014 \u{1F6D2} ${b.pending_items.length} \xB7 \u2705 ${b.pending_tasks.length}`);
            for (const title of b.pending_items.slice(0, 10)) linesOut.push(`\u{1F534} ${title}`);
            for (const title of b.pending_tasks.slice(0, 10)) linesOut.push(`\u{1F4DD} ${title}`);
            const rawB = await loadBoardState(env, b.id);
            const invite = rawB && rawB.invite_token ? String(rawB.invite_token) : "";
            keyboard.push([
              { text: `\u{1F4C2} ${name}`, url: `https://t.me/${botUsername}/${appShortName}?startapp=${b.id}_${invite}` },
              { text: fa2 ? "\u{1F4CC} \u067E\u06CC\u0646 \u062F\u0631 \u0686\u062A" : "\u{1F4CC} Pin in a chat", switch_inline_query: `b:${b.id}` }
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
          const fa2 = chatData.lang === "fa";
          if (!title) {
            await tgApi("sendMessage", { chat_id: chatId, text: fa2 ? "\u0627\u0633\u0645 \u0644\u06CC\u0633\u062A \u0631\u0648 \u0628\u0646\u0648\u06CC\u0633: /newboard \u062E\u0631\u06CC\u062F" : "Write a name: /newboard Shopping" }, env);
            return new Response("OK");
          }
          if (sanitizeBoardRegistry(chatData.boards, senderId).length >= 20) {
            await tgApi("sendMessage", { chat_id: chatId, text: fa2 ? "\u0628\u0647 \u0633\u0642\u0641 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627 \u0631\u0633\u06CC\u062F\u06CC." : "Board limit reached." }, env);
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
            text: fa2 ? `\u2705 \u0644\u06CC\u0633\u062A \xAB${title}\xBB \u0633\u0627\u062E\u062A\u0647 \u0634\u062F. \u0628\u0627 \u062F\u06A9\u0645\u0647 \u067E\u06CC\u0646 \u062A\u0648 \u0686\u062A \u0645\u0648\u0631\u062F\u0646\u0638\u0631 \u067E\u06CC\u0646\u0634 \u06A9\u0646.` : `\u2705 List "${title}" created. Pin it in the chat you want.`,
            reply_markup: { inline_keyboard: [[
              { text: `\u{1F4C2} ${title}`, url: `https://t.me/${botUsername}/${appShortName}?startapp=${newBoardId}_${newBoard.invite_token}` },
              { text: fa2 ? "\u{1F4CC} \u067E\u06CC\u0646 \u062F\u0631 \u0686\u062A" : "\u{1F4CC} Pin in a chat", switch_inline_query: `b:${newBoardId}` }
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
            if (!cleanTask || chatData.tasks.length >= 500) {
              skippedCount++;
              return;
            }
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
        let replyText;
        if (addedCount > 0 && skippedCount === 0) {
          replyText = fa ? "\u2705 \u0628\u0647 \u0644\u06CC\u0633\u062A \u0627\u0636\u0627\u0641\u0647 \u0634\u062F!" : "\u2705 Added to your board!";
        } else if (addedCount > 0) {
          replyText = (fa ? `\u2705 ${addedCount} \u0645\u0648\u0631\u062F \u0627\u0636\u0627\u0641\u0647 \u0634\u062F\u061B ${skippedCount} \u0645\u0648\u0631\u062F \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062F.` : `\u2705 Added ${addedCount}; ${skippedCount} could not be added.`) + (needsCategoryWarning ? "\n" + t.catRequiredErr : "");
        } else if (needsCategoryWarning) {
          replyText = t.catRequiredErr;
        } else {
          replyText = fa ? "\u26A0\uFE0F \u0686\u06CC\u0632\u06CC \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062F (\u0645\u062A\u0646 \u062E\u0627\u0644\u06CC \u06CC\u0627 \u0644\u06CC\u0633\u062A \u067E\u0631 \u0627\u0633\u062A)." : "\u26A0\uFE0F Nothing was added (empty text or the list is full).";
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
//# sourceMappingURL=worker.js.map
