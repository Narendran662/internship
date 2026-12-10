(() => {
  "use strict";

  // Currencies catalog with ISO code, full name, symbol, flag, and fallback rate per 1 USD
  const CURRENCIES = [
    { code: "USD", name: "US Dollar", symbol: "$", flag: "🇺🇸", usdRate: 1 },
    { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺", usdRate: 0.92 },
    { code: "GBP", name: "British Pound", symbol: "£", flag: "🇬🇧", usdRate: 0.79 },
    { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "🇮🇳", usdRate: 84.5 },
    { code: "JPY", name: "Japanese Yen", symbol: "¥", flag: "🇯🇵", usdRate: 151.2 },
    { code: "AUD", name: "Australian Dollar", symbol: "A$", flag: "🇦🇺", usdRate: 1.54 },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$", flag: "🇨🇦", usdRate: 1.4 },
    { code: "CHF", name: "Swiss Franc", symbol: "CHF", flag: "🇨🇭", usdRate: 0.88 },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥", flag: "🇨🇳", usdRate: 7.24 },
    { code: "SGD", name: "Singapore Dollar", symbol: "S$", flag: "🇸🇬", usdRate: 1.34 },
    { code: "AED", name: "UAE Dirham", symbol: "د.إ", flag: "🇦🇪", usdRate: 3.6725 },
    { code: "SAR", name: "Saudi Riyal", symbol: "﷼", flag: "🇸🇦", usdRate: 3.75 },
    { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", flag: "🇳🇿", usdRate: 1.69 },
    { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", flag: "🇭🇰", usdRate: 7.78 },
    { code: "KRW", name: "South Korean Won", symbol: "₩", flag: "🇰🇷", usdRate: 1395 },
    { code: "SEK", name: "Swedish Krona", symbol: "kr", flag: "🇸🇪", usdRate: 10.9 },
    { code: "NOK", name: "Norwegian Krone", symbol: "kr", flag: "🇳🇴", usdRate: 11.05 },
    { code: "DKK", name: "Danish Krone", symbol: "kr", flag: "🇩🇰", usdRate: 6.86 },
    { code: "PLN", name: "Polish Zloty", symbol: "zł", flag: "🇵🇱", usdRate: 4.02 },
    { code: "CZK", name: "Czech Koruna", symbol: "Kč", flag: "🇨🇿", usdRate: 23.4 },
    { code: "HUF", name: "Hungarian Forint", symbol: "Ft", flag: "🇭🇺", usdRate: 382 },
    { code: "TRY", name: "Turkish Lira", symbol: "₺", flag: "🇹🇷", usdRate: 34.6 },
    { code: "ZAR", name: "South African Rand", symbol: "R", flag: "🇿🇦", usdRate: 18.1 },
    { code: "BRL", name: "Brazilian Real", symbol: "R$", flag: "🇧🇷", usdRate: 5.8 },
    { code: "MXN", name: "Mexican Peso", symbol: "$", flag: "🇲🇽", usdRate: 20.3 },
    { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", flag: "🇮🇩", usdRate: 15850 },
    { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", flag: "🇲🇾", usdRate: 4.45 },
    { code: "THB", name: "Thai Baht", symbol: "฿", flag: "🇹🇭", usdRate: 34.4 },
    { code: "PHP", name: "Philippine Peso", symbol: "₱", flag: "🇵🇭", usdRate: 58.6 },
    { code: "VND", name: "Vietnamese Dong", symbol: "₫", flag: "🇻🇳", usdRate: 25400 },
    { code: "PKR", name: "Pakistani Rupee", symbol: "₨", flag: "🇵🇰", usdRate: 278 },
    { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", flag: "🇧🇩", usdRate: 119.5 },
    { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs", flag: "🇱🇰", usdRate: 292 },
    { code: "EGP", name: "Egyptian Pound", symbol: "E£", flag: "🇪🇬", usdRate: 49.5 },
    { code: "NGN", name: "Nigerian Naira", symbol: "₦", flag: "🇳🇬", usdRate: 1650 },
    { code: "ILS", name: "Israeli Shekel", symbol: "₪", flag: "🇮🇱", usdRate: 3.72 }
  ];

  const CURRENCY_MAP = Object.fromEntries(CURRENCIES.map((c) => [c.code, c]));
  const COMPARE_CODES = ["EUR", "GBP", "INR", "JPY", "AUD", "CAD", "CHF", "SGD", "AED"];
  const CHEAT_AMOUNTS = [1, 5, 10, 50, 100, 500, 1000, 5000];
  const STORAGE_KEYS = {
    history: "fluxrate_history_v1",
    theme: "fluxrate_theme_v1",
    prefs: "fluxrate_prefs_v1"
  };

  const state = {
    amount: 1000,
    from: "USD",
    to: "EUR",
    chartDays: 30,
    ratesCache: {}, // baseCode -> { rates, source, updatedAt }
    history: [],
    swappedOnce: false
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  const els = {
    amountInput: $("amount-input"),
    fromSymbol: $("from-symbol"),
    swapBtn: $("swap-btn"),
    resultFromLine: $("result-from-line"),
    resultToLine: $("result-to-line"),
    unitRateLine: $("unit-rate-line"),
    inverseRateLine: $("inverse-rate-line"),
    updatedTimeLine: $("updated-time-line"),
    statusDot: $("status-dot"),
    statusText: $("status-text"),
    refreshBtn: $("refresh-rates-btn"),
    themeBtn: $("theme-toggle-btn"),
    sunIcon: $("theme-icon-sun"),
    moonIcon: $("theme-icon-moon"),
    copyBtn: $("copy-result-btn"),
    copyLabel: $("copy-label"),
    saveHistoryBtn: $("save-history-btn"),
    clearHistoryBtn: $("clear-history-btn"),
    historyList: $("history-list"),
    compareList: $("compare-list"),
    compareSubtitle: $("compare-subtitle"),
    cheatFromCol: $("cheat-from-col"),
    cheatToCol: $("cheat-to-col"),
    cheatTableBody: $("cheat-table-body"),
    chartTitle: $("chart-title"),
    chartSubtitle: $("chart-subtitle"),
    statHigh: $("stat-high"),
    statLow: $("stat-low"),
    statAvg: $("stat-avg"),
    statChange: $("stat-change"),
    rateChart: $("rate-chart"),
    chartTooltip: $("chart-tooltip"),
    chartEmpty: $("chart-empty"),
    chartContainer: $("chart-container")
  };

  function getCurrency(code) {
    return CURRENCY_MAP[code] || { code, name: code, symbol: code, flag: "🏳️", usdRate: 1 };
  }

  function formatMoney(value, code, maxFractionDigits = 2) {
    if (!Number.isFinite(value)) return "—";
    const zeroDecimal = code === "JPY" || code === "KRW" || code === "VND";
    const decimals = zeroDecimal ? 0 : maxFractionDigits;
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: code,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(value);
    } catch {
      return `${value.toFixed(decimals)} ${code}`;
    }
  }

  function formatPlainNumber(value, maxDecimals = 4) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxDecimals
    }).format(value);
  }

  function formatRate(rate) {
    if (!Number.isFinite(rate)) return "—";
    if (rate >= 100) return rate.toFixed(2);
    if (rate >= 1) return rate.toFixed(4);
    return rate.toFixed(6);
  }

  function buildFallbackRates(baseCode) {
    const baseUsd = getCurrency(baseCode).usdRate;
    const rates = {};
    for (const c of CURRENCIES) {
      rates[c.code] = c.usdRate / baseUsd;
    }
    return {
      rates,
      source: "fallback",
      updatedAt: "Offline reference rates"
    };
  }

  async function fetchJsonWithTimeout(url, timeoutMs = 6000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadRatesForBase(baseCode, forceRefresh = false) {
    if (!forceRefresh && state.ratesCache[baseCode]) {
      return state.ratesCache[baseCode];
    }

    // Try open.er-api.com first (supports 160+ currencies without API key)
    try {
      const data = await fetchJsonWithTimeout(`https://open.er-api.com/v6/latest/${encodeURIComponent(baseCode)}`);
      if (data && data.result === "success" && data.rates) {
        const entry = {
          rates: data.rates,
          source: "live",
          updatedAt: data.time_last_update_utc
            ? `Updated ${new Date(data.time_last_update_utc).toLocaleString()}`
            : `Updated ${new Date().toLocaleTimeString()}`
        };
        state.ratesCache[baseCode] = entry;
        return entry;
      }
    } catch {
      // Fall through to secondary live endpoint
    }

    // Secondary live endpoint: Frankfurter (ECB)
    try {
      const data = await fetchJsonWithTimeout(`https://api.frankfurter.app/latest?from=${encodeURIComponent(baseCode)}`);
      if (data && data.rates) {
        const rates = { ...data.rates, [baseCode]: 1 };
        const entry = {
          rates,
          source: "live",
          updatedAt: `ECB rate (${data.date})`
        };
        state.ratesCache[baseCode] = entry;
        return entry;
      }
    } catch {
      // Fall through to local fallback rates
    }

    const fallback = buildFallbackRates(baseCode);
    state.ratesCache[baseCode] = fallback;
    return fallback;
  }

  function getExchangeRate(baseEntry, fromCode, toCode) {
    if (fromCode === toCode) return 1;
    const direct = baseEntry?.rates?.[toCode];
    if (Number.isFinite(direct)) return direct;
    // Cross via built-in USD rates if an API omits a specific code
    return getCurrency(toCode).usdRate / getCurrency(fromCode).usdRate;
  }

  // Dropdown management
  function createDropdownController(side) {
    const dropdown = $(`${side}-dropdown`);
    const trigger = $(`${side}-trigger`);
    const menu = $(`${side}-menu`);
    const searchInput = $(`${side}-search`);
    const list = $(`${side}-list`);
    const flagEl = $(`${side}-flag`);
    const codeEl = $(`${side}-code`);
    const nameEl = $(`${side}-name`);

    function renderList(filterText = "") {
      const q = filterText.trim().toLowerCase();
      const filtered = CURRENCIES.filter(
        (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
      );

      list.innerHTML = "";
      if (filtered.length === 0) {
        const empty = document.createElement("li");
        empty.className = "dropdown-item";
        empty.textContent = "No matching currency";
        list.appendChild(empty);
        return;
      }

      for (const c of filtered) {
        const li = document.createElement("li");
        li.className = `dropdown-item${c.code === state[side] ? " selected" : ""}`;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", String(c.code === state[side]));
        li.innerHTML = `
          <span class="dropdown-item-left">
            <span class="flag">${c.flag}</span>
            <span class="code">${c.code}</span>
            <span class="dropdown-item-name">${c.name}</span>
          </span>
          <span class="dropdown-item-name">${c.symbol}</span>
        `;
        li.addEventListener("click", () => {
          selectCurrency(side, c.code);
          closeMenu();
        });
        list.appendChild(li);
      }
    }

    function openMenu() {
      closeAllMenus(side);
      menu.classList.remove("hidden");
      trigger.setAttribute("aria-expanded", "true");
      searchInput.value = "";
      renderList("");
      setTimeout(() => searchInput.focus(), 10);
    }

    function closeMenu() {
      menu.classList.add("hidden");
      trigger.setAttribute("aria-expanded", "false");
    }

    function syncTrigger() {
      const c = getCurrency(state[side]);
      flagEl.textContent = c.flag;
      codeEl.textContent = c.code;
      nameEl.textContent = c.name;
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (menu.classList.contains("hidden")) {
        openMenu();
      } else {
        closeMenu();
      }
    });

    searchInput.addEventListener("input", () => renderList(searchInput.value));
    searchInput.addEventListener("click", (e) => e.stopPropagation());
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenu();
        trigger.focus();
      } else if (e.key === "Enter") {
        const first = list.querySelector(".dropdown-item");
        if (first && !first.textContent.includes("No matching")) {
          first.click();
        }
      }
    });

    return { dropdown, closeMenu, syncTrigger };
  }

  const dropdowns = {
    from: createDropdownController("from"),
    to: createDropdownController("to")
  };

  function closeAllMenus(exceptSide = null) {
    for (const [side, ctrl] of Object.entries(dropdowns)) {
      if (side !== exceptSide) ctrl.closeMenu();
    }
  }

  document.addEventListener("click", () => closeAllMenus());

  async function selectCurrency(side, code) {
    if (state[side] === code) return;
    state[side] = code;
    savePrefs();
    syncUI();
    await updateAll();
  }

  function syncUI() {
    dropdowns.from.syncTrigger();
    dropdowns.to.syncTrigger();
    els.fromSymbol.textContent = getCurrency(state.from).symbol;
    syncAmountChips();
  }

  function syncAmountChips() {
    document.querySelectorAll(".chip").forEach((btn) => {
      const val = Number(btn.dataset.amount);
      btn.classList.toggle("active", val === state.amount);
    });
  }

  function parseAmount(raw) {
    const cleaned = String(raw).replace(/,/g, "").trim();
    if (!cleaned) return 0;
    const num = Number(cleaned);
    return Number.isFinite(num) && num >= 0 ? num : NaN;
  }

  function updateStatusBadge(entry) {
    els.statusDot.classList.remove("live", "fallback");
    if (entry.source === "live") {
      els.statusDot.classList.add("live");
      els.statusText.textContent = "Live Rates";
    } else {
      els.statusDot.classList.add("fallback");
      els.statusText.textContent = "Offline Fallback";
    }
    els.updatedTimeLine.textContent = entry.updatedAt;
  }

  function renderConversion(baseEntry) {
    const fromCurr = getCurrency(state.from);
    const toCurr = getCurrency(state.to);
    const rate = getExchangeRate(baseEntry, state.from, state.to);
    const inverse = rate > 0 ? 1 / rate : 0;

    if (!Number.isFinite(state.amount)) {
      els.resultFromLine.textContent = "Enter a valid amount";
      els.resultToLine.textContent = "—";
      return;
    }

    const converted = state.amount * rate;
    els.resultFromLine.textContent = `${formatPlainNumber(state.amount, 2)} ${fromCurr.name} =`;
    els.resultToLine.textContent = formatMoney(converted, state.to, 2);
    els.resultToLine.dataset.rawValue = converted.toFixed(4);

    els.unitRateLine.textContent = `1 ${state.from} = ${formatRate(rate)} ${state.to}`;
    els.inverseRateLine.textContent = `1 ${state.to} = ${formatRate(inverse)} ${state.from}`;
    updateStatusBadge(baseEntry);
  }

  function renderCompareBoard(baseEntry) {
    const amount = Number.isFinite(state.amount) ? state.amount : 1;
    els.compareSubtitle.textContent = `${formatPlainNumber(amount, 2)} ${state.from} across major currencies`;

    const targets = COMPARE_CODES.filter((c) => c !== state.from).slice(0, 8);
    els.compareList.innerHTML = "";

    for (const code of targets) {
      const curr = getCurrency(code);
      const rate = getExchangeRate(baseEntry, state.from, code);
      const total = amount * rate;

      const row = document.createElement("div");
      row.className = `compare-row${code === state.to ? " active" : ""}`;
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
      row.innerHTML = `
        <div class="compare-left">
          <span class="flag">${curr.flag}</span>
          <div>
            <span class="compare-code">${curr.code}</span>
            <span class="compare-name">${curr.name}</span>
          </div>
        </div>
        <div class="compare-right">
          <span class="compare-amount">${formatMoney(total, code, 2)}</span>
          <span class="compare-unit">1 ${state.from} = ${formatRate(rate)}</span>
        </div>
      `;
      const choose = () => selectCurrency("to", code);
      row.addEventListener("click", choose);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          choose();
        }
      });
      els.compareList.appendChild(row);
    }
  }

  function renderCheatSheet(baseEntry) {
    const rate = getExchangeRate(baseEntry, state.from, state.to);
    els.cheatFromCol.textContent = state.from;
    els.cheatToCol.textContent = state.to;
    els.cheatTableBody.innerHTML = "";

    for (const amt of CHEAT_AMOUNTS) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${formatMoney(amt, state.from, 0)}</td>
        <td>${formatMoney(amt * rate, state.to, 2)}</td>
      `;
      els.cheatTableBody.appendChild(tr);
    }
  }

  // Historical Chart
  function formatIsoDate(date) {
    return date.toISOString().slice(0, 10);
  }

  async function loadAndRenderChart() {
    els.chartTitle.textContent = `${state.from} to ${state.to} Trend`;
    els.chartSubtitle.textContent = `${state.chartDays}-day mid-market history (ECB)`;

    if (state.from === state.to) {
      const today = new Date();
      const start = new Date(today.getTime() - state.chartDays * 86400000);
      renderSvgChart([
        { date: formatIsoDate(start), value: 1 },
        { date: formatIsoDate(today), value: 1 }
      ]);
      return;
    }

    const end = new Date();
    const start = new Date(end.getTime() - state.chartDays * 86400000);
    const url = `https://api.frankfurter.app/${formatIsoDate(start)}..${formatIsoDate(end)}?from=${encodeURIComponent(state.from)}&to=${encodeURIComponent(state.to)}`;

    try {
      const data = await fetchJsonWithTimeout(url, 6000);
      const entries = Object.entries(data?.rates || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, obj]) => ({ date, value: obj[state.to] }))
        .filter((pt) => Number.isFinite(pt.value));

      if (entries.length < 2) {
        showEmptyChart();
        return;
      }
      renderSvgChart(entries);
    } catch {
      showEmptyChart();
    }
  }

  function showEmptyChart() {
    els.rateChart.innerHTML = "";
    els.chartEmpty.classList.remove("hidden");
    els.chartTooltip.classList.add("hidden");
    els.statHigh.textContent = "—";
    els.statLow.textContent = "—";
    els.statAvg.textContent = "—";
    els.statChange.textContent = "—";
    els.statChange.classList.remove("up", "down");
  }

  function renderSvgChart(points) {
    els.chartEmpty.classList.add("hidden");
    const values = points.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    const first = values[0];
    const last = values[values.length - 1];
    const pctChange = first > 0 ? ((last - first) / first) * 100 : 0;

    els.statHigh.textContent = formatRate(max);
    els.statLow.textContent = formatRate(min);
    els.statAvg.textContent = formatRate(avg);

    const sign = pctChange > 0 ? "+" : "";
    els.statChange.textContent = `${sign}${pctChange.toFixed(2)}%`;
    els.statChange.classList.toggle("up", pctChange > 0);
    els.statChange.classList.toggle("down", pctChange < 0);

    const width = 600;
    const height = 220;
    const padX = 12;
    const padTop = 18;
    const padBottom = 26;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const span = max - min || max * 0.01 || 1;
    const coords = points.map((pt, idx) => {
      const x = padX + (idx / (points.length - 1)) * plotW;
      const y = padTop + (1 - (pt.value - min) / span) * plotH;
      return { x, y, ...pt };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(2)},${c.y.toFixed(2)}`)
      .join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(2)},${(height - padBottom).toFixed(2)} L${coords[0].x.toFixed(2)},${(height - padBottom).toFixed(2)} Z`;

    const strokeColor = pctChange >= 0 ? "#2563eb" : "#dc2626";
    const gradId = "chartAreaGrad";

    els.rateChart.innerHTML = `
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.24" />
          <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${padTop}" x2="${width - padX}" y2="${padTop}" stroke="var(--border)" stroke-dasharray="3 4" />
      <line x1="${padX}" y1="${padTop + plotH / 2}" x2="${width - padX}" y2="${padTop + plotH / 2}" stroke="var(--border)" stroke-dasharray="3 4" />
      <line x1="${padX}" y1="${height - padBottom}" x2="${width - padX}" y2="${height - padBottom}" stroke="var(--border)" />
      <path d="${areaPath}" fill="url(#${gradId})" />
      <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      <text x="${padX}" y="${height - 6}" fill="var(--text-muted)" font-size="11">${points[0].date}</text>
      <text x="${width - padX}" y="${height - 6}" text-anchor="end" fill="var(--text-muted)" font-size="11">${points[points.length - 1].date}</text>
      <circle id="chart-hover-dot" cx="-20" cy="-20" r="4.5" fill="${strokeColor}" stroke="var(--surface)" stroke-width="2" class="hidden" />
      <rect id="chart-hit-area" x="${padX}" y="${padTop}" width="${plotW}" height="${plotH}" fill="transparent" />
    `;

    const hitArea = $("chart-hit-area");
    const hoverDot = $("chart-hover-dot");

    hitArea.addEventListener("mousemove", (e) => {
      const rect = els.rateChart.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * width;
      const t = Math.max(0, Math.min(1, (relX - padX) / plotW));
      const idx = Math.round(t * (coords.length - 1));
      const pt = coords[idx];

      hoverDot.setAttribute("cx", pt.x.toFixed(2));
      hoverDot.setAttribute("cy", pt.y.toFixed(2));
      hoverDot.classList.remove("hidden");

      els.chartTooltip.textContent = `${pt.date} • 1 ${state.from} = ${formatRate(pt.value)} ${state.to}`;
      els.chartTooltip.style.left = `${(pt.x / width) * 100}%`;
      els.chartTooltip.style.top = `${(pt.y / height) * 100}%`;
      els.chartTooltip.classList.remove("hidden");
    });

    hitArea.addEventListener("mouseleave", () => {
      hoverDot.classList.add("hidden");
      els.chartTooltip.classList.add("hidden");
    });
  }

  // History persistence
  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.history);
      state.history = raw ? JSON.parse(raw) : [];
    } catch {
      state.history = [];
    }
    renderHistory();
  }

  function saveHistoryEntry() {
    if (!Number.isFinite(state.amount) || state.amount <= 0) return;
    const baseEntry = state.ratesCache[state.from] || buildFallbackRates(state.from);
    const rate = getExchangeRate(baseEntry, state.from, state.to);
    const converted = state.amount * rate;

    const entry = {
      id: Date.now(),
      amount: state.amount,
      from: state.from,
      to: state.to,
      converted,
      rate,
      savedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    state.history = [entry, ...state.history].slice(0, 8);
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
    } catch {
      // Ignore storage quota issues
    }
    fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry)
    }).catch(() => {});
    renderHistory();
  }

  function renderHistory() {
    els.historyList.innerHTML = "";
    if (!state.history.length) {
      els.historyList.innerHTML = `<p class="empty-state">No saved conversions yet. Convert an amount and click "Save to Recent".</p>`;
      return;
    }

    for (const item of state.history) {
      const row = document.createElement("div");
      row.className = "history-item";
      row.innerHTML = `
        <span class="history-pair">${formatMoney(item.amount, item.from, 2)} → ${formatMoney(item.converted, item.to, 2)}</span>
        <span class="history-time">${item.savedAt}</span>
      `;
      row.addEventListener("click", async () => {
        state.amount = item.amount;
        state.from = item.from;
        state.to = item.to;
        els.amountInput.value = String(item.amount);
        savePrefs();
        syncUI();
        await updateAll();
      });
      els.historyList.appendChild(row);
    }
  }

  // Preferences & Theme
  function savePrefs() {
    const prefsPayload = { from: state.from, to: state.to, amount: state.amount };
    try {
      localStorage.setItem(
        STORAGE_KEYS.prefs,
        JSON.stringify(prefsPayload)
      );
    } catch {
      // Ignore storage errors
    }
    fetch("/api/prefs", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefsPayload)
    }).catch(() => {});
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.prefs);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (prefs.from && CURRENCY_MAP[prefs.from]) state.from = prefs.from;
      if (prefs.to && CURRENCY_MAP[prefs.to]) state.to = prefs.to;
      if (Number.isFinite(prefs.amount) && prefs.amount >= 0) {
        state.amount = prefs.amount;
        els.amountInput.value = String(prefs.amount);
      }
    } catch {
      // Ignore invalid prefs
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    els.sunIcon.classList.toggle("hidden", isDark);
    els.moonIcon.classList.toggle("hidden", !isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme);
    } catch {
      // Ignore
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  async function updateAll(forceRefresh = false) {
    const baseEntry = await loadRatesForBase(state.from, forceRefresh);
    renderConversion(baseEntry);
    renderCompareBoard(baseEntry);
    renderCheatSheet(baseEntry);
    loadAndRenderChart();
  }

  function renderInstantFromCache() {
    const cached = state.ratesCache[state.from] || buildFallbackRates(state.from);
    renderConversion(cached);
    renderCompareBoard(cached);
    renderCheatSheet(cached);
  }

  // Wire up events
  function bindEvents() {
    els.amountInput.addEventListener("input", () => {
      state.amount = parseAmount(els.amountInput.value);
      syncAmountChips();
      savePrefs();
      renderInstantFromCache();
    });

    document.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.dataset.amount);
        state.amount = val;
        els.amountInput.value = String(val);
        syncAmountChips();
        savePrefs();
        renderInstantFromCache();
      });
    });

    els.swapBtn.addEventListener("click", async () => {
      state.swappedOnce = !state.swappedOnce;
      els.swapBtn.classList.toggle("rotated", state.swappedOnce);
      const prevFrom = state.from;
      state.from = state.to;
      state.to = prevFrom;
      savePrefs();
      syncUI();
      await updateAll();
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.chartDays = Number(btn.dataset.days);
        loadAndRenderChart();
      });
    });

    els.refreshBtn.addEventListener("click", async () => {
      els.refreshBtn.classList.add("spinning");
      await updateAll(true);
      setTimeout(() => els.refreshBtn.classList.remove("spinning"), 400);
    });

    els.themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    els.copyBtn.addEventListener("click", async () => {
      const text = els.resultToLine.textContent;
      if (!text || text === "—") return;
      try {
        await navigator.clipboard.writeText(text);
        els.copyLabel.textContent = "Copied!";
        setTimeout(() => {
          els.copyLabel.textContent = "Copy";
        }, 1500);
      } catch {
        els.copyLabel.textContent = "Unavailable";
        setTimeout(() => {
          els.copyLabel.textContent = "Copy";
        }, 1500);
      }
    });

    els.saveHistoryBtn.addEventListener("click", saveHistoryEntry);

    els.clearHistoryBtn.addEventListener("click", () => {
      state.history = [];
      try {
        localStorage.removeItem(STORAGE_KEYS.history);
      } catch {
        // Ignore
      }
      renderHistory();
    });
  }

  // Initialize app
  initTheme();
  loadPrefs();
  loadHistory();
  syncUI();
  bindEvents();
  updateAll();
})();
