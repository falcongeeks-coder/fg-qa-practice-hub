// ---------- Utilities ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function fmtINR(n) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return "₹ " + Math.round(n).toLocaleString("en-IN");
  }
}
function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

// ---------- Persistence (localStorage) ----------
// NOTE: this is a static client-side demo — accounts and bookings live
// only in this browser, not on a real server.
const LS_BOOKINGS = "fg_bookings_v1";
const LS_ACCOUNTS = "fg_accounts_v1";
const LS_SESSION = "fg_session_v1";

function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem(LS_BOOKINGS) || "[]");
  } catch {
    return [];
  }
}
function saveBookings() {
  try {
    localStorage.setItem(LS_BOOKINGS, JSON.stringify(state.bookings));
  } catch {
    // storage unavailable (private mode, quota, etc.) — fail silently
  }
}

function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(LS_ACCOUNTS) || "{}");
  } catch {
    return {};
  }
}
function saveAccounts(accounts) {
  try {
    localStorage.setItem(LS_ACCOUNTS, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

function getSession() {
  try {
    return localStorage.getItem(LS_SESSION) || "";
  } catch {
    return "";
  }
}
function setSession(email) {
  try {
    if (email) localStorage.setItem(LS_SESSION, email);
    else localStorage.removeItem(LS_SESSION);
  } catch {
    // ignore
  }
}

function genPNR() {
  // Avoid visually-ambiguous characters (0/O, 1/I).
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++)
    out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

// ---------- Booking state ----------
const state = {
  trip: "oneway",
  from: "",
  to: "",
  depart: "",
  ret: "",
  pax: 1,
  cabin: "economy",
  fare: "lite",
  price: 8950,
  selectedFlights: [], // Array of selected flights (for multi-leg or round trip)
  selectedSeats: {}, // Map flightId -> seat array
  passengers: [{ id: 1, name: "", age: "", type: "adult" }], // Default one passenger
  bookings: [], // Mock bookings storage
};

const baseRoutes = [
  // --- Existing ---
  { from: "BLR", to: "DXB", base: 8950, dur: "3h 55m", aircraft: "A330", flight: "AC 412", time: "19:10" },
  { from: "DEL", to: "SIN", base: 13420, dur: "5h 35m", aircraft: "B787", flight: "AC 208", time: "23:40" },
  { from: "BOM", to: "DOH", base: 10110, dur: "3h 25m", aircraft: "A320", flight: "AC 332", time: "06:25" },
  { from: "BLR", to: "SIN", base: 12490, dur: "4h 35m", aircraft: "A321", flight: "AC 118", time: "14:05" },
  { from: "BLR", to: "DEL", base: 6120, dur: "2h 45m", aircraft: "A320", flight: "AC 041", time: "09:30" },
  { from: "BOM", to: "DXB", base: 9720, dur: "3h 10m", aircraft: "B737", flight: "AC 317", time: "21:15" },
  { from: "MAA", to: "DOH", base: 10960, dur: "4h 10m", aircraft: "A321", flight: "AC 365", time: "02:10" },
  { from: "CCU", to: "DEL", base: 5640, dur: "2h 15m", aircraft: "A320", flight: "AC 056", time: "12:55" },

  // --- NEW: Domestic India ---
  { from: "MAA", to: "BLR", base: 3200, dur: "1h 05m", aircraft: "A320", flight: "AC 501", time: "07:30" },
  { from: "BLR", to: "MAA", base: 3300, dur: "1h 05m", aircraft: "A320", flight: "AC 502", time: "09:15" },

  { from: "DEL", to: "BOM", base: 6800, dur: "2h 10m", aircraft: "B737", flight: "AC 601", time: "06:00" },
  { from: "BOM", to: "DEL", base: 6900, dur: "2h 15m", aircraft: "B737", flight: "AC 602", time: "18:45" },

  { from: "MAA", to: "DEL", base: 7200, dur: "2h 50m", aircraft: "A321", flight: "AC 701", time: "11:20" },
  { from: "DEL", to: "MAA", base: 7100, dur: "2h 55m", aircraft: "A321", flight: "AC 702", time: "15:40" },

  { from: "CCU", to: "BLR", base: 6500, dur: "2h 30m", aircraft: "A320", flight: "AC 801", time: "10:10" },
  { from: "BLR", to: "CCU", base: 6600, dur: "2h 25m", aircraft: "A320", flight: "AC 802", time: "16:50" },

  { from: "BLR", to: "BOM", base: 5600, dur: "1h 45m", aircraft: "A320", flight: "AC 1101", time: "06:20" },
{ from: "BOM", to: "BLR", base: 5500, dur: "1h 50m", aircraft: "A320", flight: "AC 1102", time: "19:10" },

{ from: "BLR", to: "CCU", base: 6500, dur: "2h 30m", aircraft: "A321", flight: "AC 1103", time: "08:30" },
{ from: "CCU", to: "BLR", base: 6400, dur: "2h 25m", aircraft: "A321", flight: "AC 1104", time: "17:20" },

{ from: "MAA", to: "BOM", base: 5200, dur: "2h 00m", aircraft: "B737", flight: "AC 1105", time: "10:45" },
{ from: "BOM", to: "MAA", base: 5100, dur: "2h 05m", aircraft: "B737", flight: "AC 1106", time: "21:00" },

{ from: "MAA", to: "CCU", base: 4800, dur: "2h 10m", aircraft: "A320", flight: "AC 1107", time: "13:50" },
{ from: "CCU", to: "MAA", base: 4900, dur: "2h 05m", aircraft: "A320", flight: "AC 1108", time: "07:15" },

{ from: "CCU", to: "BOM", base: 6900, dur: "2h 45m", aircraft: "B737", flight: "AC 1109", time: "15:20" },
{ from: "BOM", to: "CCU", base: 7000, dur: "2h 40m", aircraft: "B737", flight: "AC 1110", time: "09:00" },

{ from: "DEL", to: "CCU", base: 5800, dur: "2h 10m", aircraft: "A320", flight: "AC 1111", time: "05:45" },
{ from: "CCU", to: "DEL", base: 5700, dur: "2h 15m", aircraft: "A320", flight: "AC 1112", time: "18:10" },

  // --- NEW: Middle East ---
  { from: "DEL", to: "DXB", base: 10200, dur: "3h 45m", aircraft: "B737", flight: "AC 901", time: "04:20" },
  { from: "DXB", to: "DEL", base: 10100, dur: "3h 40m", aircraft: "B737", flight: "AC 902", time: "13:10" },

  { from: "MAA", to: "DXB", base: 9800, dur: "4h 00m", aircraft: "A320", flight: "AC 903", time: "20:30" },
  { from: "DXB", to: "MAA", base: 9700, dur: "4h 05m", aircraft: "A320", flight: "AC 904", time: "08:00" },

  { from: "BLR", to: "DOH", base: 10400, dur: "4h 05m", aircraft: "A321", flight: "AC 905", time: "03:10" },
  { from: "DOH", to: "BLR", base: 10350, dur: "4h 00m", aircraft: "A321", flight: "AC 906", time: "19:45" },

  { from: "DXB", to: "BOM", base: 9800, dur: "3h 15m", aircraft: "B787", flight: "AC 1201", time: "02:30" },
{ from: "DXB", to: "CCU", base: 11800, dur: "4h 50m", aircraft: "A330", flight: "AC 1202", time: "10:40" },
{ from: "CCU", to: "DXB", base: 11900, dur: "4h 45m", aircraft: "A330", flight: "AC 1203", time: "22:20" },
{ from: "DXB", to: "SIN", base: 13800, dur: "7h 10m", aircraft: "B787", flight: "AC 1204", time: "09:00" },
{ from: "SIN", to: "DXB", base: 13900, dur: "7h 05m", aircraft: "B787", flight: "AC 1205", time: "20:15" },

  // --- NEW: Southeast Asia ---
  { from: "MAA", to: "SIN", base: 11800, dur: "4h 20m", aircraft: "B787", flight: "AC 1001", time: "23:55" },
  { from: "SIN", to: "MAA", base: 11700, dur: "4h 25m", aircraft: "B787", flight: "AC 1002", time: "06:15" },

  { from: "DEL", to: "BKK", base: 9500, dur: "4h 10m", aircraft: "A320", flight: "AC 1003", time: "01:30" },
  { from: "BKK", to: "DEL", base: 9400, dur: "4h 05m", aircraft: "A320", flight: "AC 1004", time: "12:20" },

  { from: "BLR", to: "BKK", base: 9200, dur: "3h 50m", aircraft: "A320", flight: "AC 1005", time: "05:45" },
  { from: "BKK", to: "BLR", base: 9100, dur: "3h 55m", aircraft: "A320", flight: "AC 1006", time: "17:30" },

  { from: "BKK", to: "BOM", base: 9100, dur: "4h 15m", aircraft: "A320", flight: "AC 1501", time: "06:50" },
{ from: "BOM", to: "BKK", base: 9200, dur: "4h 10m", aircraft: "A320", flight: "AC 1502", time: "18:30" },

{ from: "BKK", to: "MAA", base: 8700, dur: "3h 40m", aircraft: "A321", flight: "AC 1503", time: "11:25" },
{ from: "MAA", to: "BKK", base: 8800, dur: "3h 45m", aircraft: "A321", flight: "AC 1504", time: "23:05" },

{ from: "BKK", to: "CCU", base: 7600, dur: "2h 45m", aircraft: "A320", flight: "AC 1505", time: "15:40" },
{ from: "CCU", to: "BKK", base: 7700, dur: "2h 50m", aircraft: "A320", flight: "AC 1506", time: "05:20" },

{ from: "BKK", to: "SIN", base: 5200, dur: "2h 20m", aircraft: "A320", flight: "AC 1507", time: "20:10" },
{ from: "SIN", to: "BKK", base: 5100, dur: "2h 15m", aircraft: "A320", flight: "AC 1508", time: "09:45" },

  // --- EXTRA: Multiple options per same route (important for realism) ---
  { from: "BLR", to: "DEL", base: 6400, dur: "2h 50m", aircraft: "A321", flight: "AC 043", time: "13:10" },
  { from: "BLR", to: "DEL", base: 6700, dur: "2h 40m", aircraft: "B737", flight: "AC 045", time: "18:25" },

  { from: "BOM", to: "DXB", base: 9900, dur: "3h 05m", aircraft: "A320", flight: "AC 318", time: "10:40" },
  { from: "BOM", to: "DXB", base: 10100, dur: "3h 15m", aircraft: "B737", flight: "AC 319", time: "15:55" },
];

// Friendly airport names for airport codes. Used for display in the
// "From"/"To" suggestions and throughout the site — any code missing
// here will just show its raw code.
const airportNames = {
  BLR: "Bengaluru (Kempegowda International Airport)",
  BOM: "Mumbai (Chhatrapati Shivaji Maharaj International Airport)",
  DEL: "New Delhi (Indira Gandhi International Airport)",
  MAA: "Chennai (Chennai International Airport)",
  CCU: "Kolkata (Netaji Subhas Chandra Bose International Airport)",
  DXB: "Dubai (Dubai International Airport)",
  DOH: "Doha (Hamad International Airport)",
  SIN: "Singapore (Changi Airport)",
  BKK: "Bangkok (Suvarnabhumi Airport)",
};

// Build the "From"/"To" datalist options from baseRoutes instead of
// hardcoding them in the HTML. Any airport that appears in baseRoutes
// (as a "from" or "to") is picked up automatically.
function populateAirportsDatalist() {
  const datalist = $("#airports");
  if (!datalist) return;

  const codes = new Set();
  baseRoutes.forEach((r) => {
    if (r.from) codes.add(r.from);
    if (r.to) codes.add(r.to);
  });

  datalist.innerHTML = [...codes]
    .sort()
    .map((code) => {
      const city = airportNames[code];
      const label = city ? `${code} — ${city}` : code;
      return `<option value="${label}"></option>`;
    })
    .join("");
}

function parseCode(v) {
  if (!v) return "";
  // Accept "BLR — Bengaluru" or "BLR" or "BLR - Bengaluru"
  const m = v
    .trim()
    .toUpperCase()
    .match(/^[A-Z]{3}/);
  return m ? m[0] : "";
}

function estimatePrice() {
  // Route base
  const fromC = parseCode(state.from);
  const toC = parseCode(state.to);

  let base = 8950;
  const found =
    baseRoutes.find((r) => r.from === fromC && r.to === toC) ||
    baseRoutes.find((r) => r.from === toC && r.to === fromC);
  if (found) base = found.base;

  // Cabin multiplier
  const cabinMult =
    { economy: 1.0, premium: 1.35, business: 2.25 }[state.cabin] ?? 1.0;

  // Fare add-on
  const fareAdd = { lite: 0, flex: 1150, max: 2450 }[state.fare] ?? 0;

  // Pax
  const pax = clamp(Number(state.pax || 1), 1, 6);

  // Round trip
  const roundMult = state.trip === "round" ? 1.85 : 1.0;

  // Date proximity (tiny realism)
  const today = new Date();
  const dep = state.depart ? new Date(state.depart + "T00:00:00") : null;
  let dateBump = 1.0;
  if (dep && !Number.isNaN(dep.getTime())) {
    const days = Math.round((dep - today) / (1000 * 60 * 60 * 24));
    if (days <= 3) dateBump = 1.18;
    else if (days <= 10) dateBump = 1.08;
    else if (days >= 45) dateBump = 0.92;
  }

  const total = (base * cabinMult * roundMult + fareAdd) * pax * dateBump;

  state.price = Math.round(total / 10) * 10;
  return state.price;
}

function updatePriceUI() {
  const priceOut = $("#priceOut");
  const priceMeta = $("#priceMeta");
  const val = estimatePrice();
  priceOut.textContent = fmtINR(val);

  const tripText = state.trip === "round" ? "round trip" : "one-way";
  const cabinText =
    { economy: "Economy", premium: "Premium", business: "Business" }[
      state.cabin
    ] || "Economy";
  priceMeta.textContent = `${tripText} • ${cabinText} • incl. taxes • demo`;
}

function setTrip(trip) {
  state.trip = trip;
  $$(".tripBtn[data-trip]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.trip === trip)),
  );

  const returnField = $("#returnField");
  const retInput = $("#return");
  if (trip === "oneway") {
    retInput.value = "";
    state.ret = "";
    returnField.style.opacity = ".6";
    retInput.disabled = true;
  } else {
    returnField.style.opacity = "1";
    retInput.disabled = false;
  }
  updatePriceUI();
}

// ---------- Timetable ----------
function statusFor(route) {
  // deterministic-ish based on route codes
  const key = (route.from + route.to)
    .split("")
    .reduce((a, c) => a + c.charCodeAt(0), 0);
  const n = key % 10;
  if (n <= 5) return { cls: "on", label: "On time" };
  if (n <= 7) return { cls: "boarding", label: "Boarding" };
  return { cls: "delay", label: "Delayed" };
}

// ---------- Timetable pagination ----------
const TIMETABLE_PAGE_SIZE = 10;
const timetableState = {
  query: "",
  highlightFrom: "",
  highlightTo: "",
  page: 1,
};

function buildTimetableRow(r, highlightFrom, highlightTo) {
  const st = statusFor(r);
  // If user searched, bias the searched route to "Boarding" or "On time"
  let st2 = st;
  if (highlightFrom && highlightTo) {
    if (r.from === highlightFrom && r.to === highlightTo) {
      st2 = { cls: "boarding", label: "Boarding" };
    }
    if (r.from === highlightTo && r.to === highlightFrom) {
      st2 = { cls: "on", label: "On time" };
    }
  }

  const tr = document.createElement("tr");
  tr.dataset.search =
    `${r.flight} ${r.from} ${r.to} ${r.aircraft} ${r.time}`.toLowerCase();

  tr.innerHTML = `
        <td>
          <div class="flight">
            <span class="plane" aria-hidden="true">
              <svg class="icon" viewBox="0 0 24 24" fill="none">
                <path d="M2 16l20-4-20-4 5-2 4 3 5-1 2-3 2 1-1 4 1 4-2 1-2-3-5-1-4 3-5-2Z"
                  fill="white" fill-opacity=".92"/>
              </svg>
            </span>
            <div>
              <div style="font-weight:900; letter-spacing:.06em;">${r.flight}</div>
              <div style="font-size:12px; color: color-mix(in oklab, var(--ink) 62%, var(--paper) 38%); font-weight:750;">
                Duration ${r.dur}
              </div>
            </div>
          </div>
        </td>
        <td style="font-weight:900; letter-spacing:.14em;">${r.from} → ${r.to}</td>
        <td>${r.time}</td>
        <td style="color: color-mix(in oklab, var(--ink) 68%, var(--paper) 32%);">${r.aircraft}</td>
        <td>
          <span class="status ${st2.cls}">
            <span class="sDot" aria-hidden="true"></span>
            ${st2.label}
          </span>
        </td>
      `;
  return tr;
}

function getFilteredTimetableRoutes() {
  const query = (timetableState.query || "").trim().toLowerCase();
  if (!query) return baseRoutes;
  return baseRoutes.filter((r) =>
    `${r.flight} ${r.from} ${r.to} ${r.aircraft} ${r.time}`
      .toLowerCase()
      .includes(query),
  );
}

function renderTimetablePagination(totalCount, totalPages) {
  const el = $("#timetablePagination");
  if (!el) return;

  if (totalCount === 0) {
    el.innerHTML = `<span class="pageInfo">No flights match your search.</span>`;
    return;
  }

  const page = timetableState.page;
  const start = (page - 1) * TIMETABLE_PAGE_SIZE + 1;
  const end = Math.min(page * TIMETABLE_PAGE_SIZE, totalCount);

  el.innerHTML = `
    <span class="pageInfo">Showing ${start}–${end} of ${totalCount} flights</span>
    <div class="pageBtns">
      <button class="btn btn-ghost pageBtn" id="tablePrev" type="button" ${page <= 1 ? "disabled" : ""}>Prev</button>
      <span class="pageNum">Page ${page} of ${totalPages}</span>
      <button class="btn btn-ghost pageBtn" id="tableNext" type="button" ${page >= totalPages ? "disabled" : ""}>Next</button>
    </div>
  `;

  $("#tablePrev")?.addEventListener("click", () => {
    timetableState.page = clamp(timetableState.page - 1, 1, totalPages);
    renderTimetablePage();
  });
  $("#tableNext")?.addEventListener("click", () => {
    timetableState.page = clamp(timetableState.page + 1, 1, totalPages);
    renderTimetablePage();
  });
}

function renderTimetablePage() {
  const tbody = $("#timetableBody");
  tbody.innerHTML = "";

  const filtered = getFilteredTimetableRoutes();
  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / TIMETABLE_PAGE_SIZE),
  );
  timetableState.page = clamp(timetableState.page, 1, totalPages);

  const startIdx = (timetableState.page - 1) * TIMETABLE_PAGE_SIZE;
  const pageRows = filtered.slice(startIdx, startIdx + TIMETABLE_PAGE_SIZE);

  pageRows.forEach((r) =>
    tbody.appendChild(
      buildTimetableRow(
        r,
        timetableState.highlightFrom,
        timetableState.highlightTo,
      ),
    ),
  );

  renderTimetablePagination(filtered.length, totalPages);
}

function renderTimetable(highlightFrom = "", highlightTo = "") {
  timetableState.highlightFrom = highlightFrom;
  timetableState.highlightTo = highlightTo;
  timetableState.page = 1;
  renderTimetablePage();
}

function filterTimetable(q) {
  timetableState.query = q || "";
  timetableState.page = 1;
  renderTimetablePage();
}

// ---------- Modals ----------
const manageDialog = $("#manageDialog");
const milesDialog = $("#milesDialog");

function openDialog(d) {
  if (typeof d.showModal === "function") d.showModal();
  else d.setAttribute("open", "");
}
function closeDialog(d) {
  if (typeof d.close === "function") d.close();
  else d.removeAttribute("open");
}

function summaryItem(k, v) {
  const el = document.createElement("div");
  el.className = "sumBox";
  el.innerHTML = `<div class="k">${k}</div><div class="v">${v}</div>`;
  return el;
}

function buildSummary() {
  const fromC = parseCode(state.from) || "—";
  const toC = parseCode(state.to) || "—";
  const tripText = state.trip === "round" ? "Round trip" : "One-way";
  const paxText = `${state.pax} passenger${Number(state.pax) > 1 ? "s" : ""}`;
  const cabinText =
    { economy: "Economy", premium: "Premium Economy", business: "Business" }[
      state.cabin
    ] || "Economy";
  const fareText =
    { lite: "Lite", flex: "Flex", max: "Max" }[state.fare] || "Lite";

  const depart = state.depart ? new Date(state.depart + "T00:00:00") : null;
  const ret = state.ret ? new Date(state.ret + "T00:00:00") : null;
  const dateFmt = (d) =>
    d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString(undefined, {
          weekday: "short",
          day: "2-digit",
          month: "short",
        })
      : "—";

  const grid = $("#summaryGrid");
  grid.innerHTML = "";
  grid.appendChild(summaryItem("Route", `${fromC} → ${toC}`));
  grid.appendChild(summaryItem("Trip type", tripText));
  grid.appendChild(
    summaryItem(
      "Dates",
      state.trip === "round"
        ? `${dateFmt(depart)} → ${dateFmt(ret)}`
        : `${dateFmt(depart)}`,
    ),
  );
  grid.appendChild(summaryItem("Passengers", paxText));
  grid.appendChild(summaryItem("Cabin", cabinText));
  grid.appendChild(summaryItem("Fare", fareText));

  const price = estimatePrice();
  const priceBox = document.createElement("div");
  priceBox.className = "sumBox";
  priceBox.style.borderLeft = "6px solid var(--orange)";
  priceBox.innerHTML = `<div class="k">Estimated total</div><div class="v" style="font-family:'Fraunces',serif; font-size:22px; letter-spacing:-.02em;">${fmtINR(price)}</div>`;
  grid.appendChild(priceBox);

  const note = document.createElement("div");
  note.className = "sumBox";
  note.style.borderLeft = "6px solid var(--gold)";
  note.innerHTML = `<div class="k">Next step</div><div class="v">In a real site: choose flight → seats → pay.</div>`;
  grid.appendChild(note);
}

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 },
);

$$("[data-reveal]").forEach((el) => io.observe(el));

// ---------- Init ----------
// Default dates
const today = new Date();
const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const depDefault = new Date(today);
depDefault.setDate(depDefault.getDate() + 9);
const retDefault = new Date(today);
retDefault.setDate(retDefault.getDate() + 16);

$("#depart").value = toISO(depDefault);
$("#return").value = toISO(retDefault);

state.depart = $("#depart").value;
state.ret = $("#return").value;

populateAirportsDatalist();
setTrip("oneway");
updatePriceUI();
renderTimetable();
state.bookings = loadBookings();

// ---------- Events: booking ----------
$$(".tripBtn[data-trip]").forEach((btn) => {
  btn.addEventListener("click", () => setTrip(btn.dataset.trip));
});

$("#swapBtn").addEventListener("click", () => {
  const f = $("#from"),
    t = $("#to");
  const tmp = f.value;
  f.value = t.value;
  t.value = tmp;
  state.from = f.value;
  state.to = t.value;
  updatePriceUI();
});

const bindState = (id, key) => {
  const el = $("#" + id);
  const handler = () => {
    state[key] = el.value;
    updatePriceUI();
  };
  el.addEventListener("input", handler);
  el.addEventListener("change", handler);
};
bindState("from", "from");
bindState("to", "to");
bindState("depart", "depart");
bindState("return", "ret");
bindState("pax", "pax");
bindState("cabin", "cabin");
bindState("fare", "fare");

// --- Flight Search Results Rendering ---
const flightsList = $("#flightsList");
const searchResultsSection = $("#searchResults");

function renderFlightResults() {
  flightsList.innerHTML = "";
  const fromC = parseCode(state.from);
  const toC = parseCode(state.to);
  if (!fromC || !toC || fromC === toC) {
    searchResultsSection.style.display = "none";
    return;
  }
  searchResultsSection.style.display = "block";

  // Filter flights matching route (both directions)
  const matches = baseRoutes.filter(
    (f) =>
      (f.from === fromC && f.to === toC) || (f.from === toC && f.to === fromC),
  );

  if (matches.length === 0) {
    flightsList.innerHTML = "<p>No flights found for this route.</p>";
    return;
  }

  matches.forEach((flight) => {
    const card = document.createElement("div");
    card.className = "panel";
    card.style.padding = "14px";
    card.style.display = "flex";
    card.style.justifyContent = "space-between";
    card.style.alignItems = "center";

    const info = document.createElement("div");
    info.innerHTML = `
          <div style="font-weight: 700; font-size: 16px;">${flight.flight} — ${flight.from} → ${flight.to}</div>
          <div style="font-size: 14px; color: var(--graphite);">${flight.time} | Duration: ${flight.dur} | Aircraft: ${flight.aircraft}</div>
          <div style="font-weight: 700; font-size: 18px; margin-top: 6px;">${fmtINR(flight.base)}</div>
        `;

    const selectBtn = document.createElement("button");
    selectBtn.className = "btn btn-primary";
    selectBtn.textContent = "Select Flight";
    selectBtn.addEventListener("click", () => {
      selectFlight(flight);
    });

    card.appendChild(info);
    card.appendChild(selectBtn);
    flightsList.appendChild(card);
  });
}

// --- Keep passenger records in sync with the selected pax count ---
// The "Passengers" dropdown on the search form sets state.pax, but the
// actual passenger records (used for seat limits + the Passenger Details
// step) live in state.passengers. This syncs the two so the seat map
// allows exactly as many seats as passengers were searched for.
function syncPassengersToPax() {
  const count = clamp(Number(state.pax || 1), 1, 6);
  if (state.passengers.length < count) {
    while (state.passengers.length < count) {
      state.passengers.push({ id: genId(), name: "", age: "", type: "adult" });
    }
  } else if (state.passengers.length > count) {
    state.passengers.length = count;
  }
}

// --- Flight Selection ---
function selectFlight(flight) {
  // For demo, allow only one flight selection (can extend for multi-leg)
  state.selectedFlights = [flight];
  syncPassengersToPax();
  openSeatSelection(flight);
}

// --- Seat Selection ---
const seatDialog = $("#seatDialog");
const seatMapContainer = $("#seatMapContainer");
const confirmSeatsBtn = $("#confirmSeats");

const seatRows = 6;
const seatCols = 6;
const seatLetters = ["A", "B", "C", "D", "E", "F"];

function openSeatSelection(flight) {
  seatMapContainer.innerHTML = "";
  seatDialog.showModal();

  // Mock seat availability: randomly mark some seats as taken
  const takenSeats = new Set();
  for (let i = 0; i < 10; i++) {
    const r = Math.floor(Math.random() * seatRows);
    const c = Math.floor(Math.random() * seatCols);
    takenSeats.add(`${r}${c}`);
  }

  // Create seat grid
  const grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = `repeat(${seatCols}, 40px)`;
  grid.style.gap = "8px";

  // Track selected seats for this flight
  if (!state.selectedSeats[flight.flight])
    state.selectedSeats[flight.flight] = [];

  for (let r = 0; r < seatRows; r++) {
    for (let c = 0; c < seatCols; c++) {
      const seatId = `${r}${c}`;
      const seatLabel = `${r + 1}${seatLetters[c]}`;
      const seatBtn = document.createElement("button");
      seatBtn.type = "button";
      seatBtn.textContent = seatLabel;
      seatBtn.style.borderRadius = "8px";
      seatBtn.style.border = "1px solid var(--graphite)";
      seatBtn.style.background = "var(--paper)";
      seatBtn.style.cursor = "pointer";
      seatBtn.style.fontWeight = "700";

      if (takenSeats.has(seatId)) {
        seatBtn.disabled = true;
        seatBtn.style.background = "var(--graphite)";
        seatBtn.style.color = "white";
        seatBtn.title = "Taken";
      }

      if (state.selectedSeats[flight.flight].includes(seatLabel)) {
        seatBtn.style.background = "var(--cobalt)";
        seatBtn.style.color = "white";
      }

      seatBtn.addEventListener("click", () => {
        const seats = state.selectedSeats[flight.flight];
        if (seats.includes(seatLabel)) {
          // Deselect
          seats.splice(seats.indexOf(seatLabel), 1);
          seatBtn.style.background = "var(--paper)";
          seatBtn.style.color = "var(--ink)";
        } else {
          // Limit seats to number of passengers
          if (seats.length >= state.passengers.length) {
            alert(`You can select up to ${state.passengers.length} seats.`);
            return;
          }
          seats.push(seatLabel);
          seatBtn.style.background = "var(--cobalt)";
          seatBtn.style.color = "white";
        }
      });

      grid.appendChild(seatBtn);
    }
  }

  seatMapContainer.appendChild(grid);
}

confirmSeatsBtn.addEventListener("click", () => {
  // Validate seat count matches passengers
  const seats = state.selectedSeats[state.selectedFlights[0].flight] || [];
  if (seats.length !== state.passengers.length) {
    alert(
      `Please select ${state.passengers.length} seat(s) for your passengers.`,
    );
    return;
  }
  seatDialog.close();
  openPassengerDetails();
});

// --- Passenger Details ---
const passengerDialog = $("#passengerDialog");
const passengerList = $("#passengerList");
const addPassengerBtn = $("#addPassenger");
const confirmPassengersBtn = $("#confirmPassengers");

function renderPassengers() {
  passengerList.innerHTML = "";
  state.passengers.forEach((p, i) => {
    const div = document.createElement("div");
    div.style.display = "grid";
    div.style.gridTemplateColumns = "1fr 1fr 1fr auto";
    div.style.gap = "8px";
    div.style.alignItems = "center";
    div.style.marginBottom = "8px";

    div.innerHTML = `
          <input type="text" name="name" placeholder="Full Name" value="${p.name}" required aria-label="Passenger ${i + 1} name" />
          <input type="number" name="age" min="0" max="120" placeholder="Age" value="${p.age}" required aria-label="Passenger ${i + 1} age" />
          <select name="type" aria-label="Passenger ${i + 1} type">
            <option value="adult" ${p.type === "adult" ? "selected" : ""}>Adult</option>
            <option value="child" ${p.type === "child" ? "selected" : ""}>Child</option>
          </select>
          <button type="button" aria-label="Remove passenger ${i + 1}" style="background: var(--orange); color: white; border:none; border-radius: 8px; padding: 6px;">&times;</button>
        `;

    // Remove passenger
    div.querySelector("button").addEventListener("click", () => {
      if (state.passengers.length <= 1) {
        alert("At least one passenger is required.");
        return;
      }
      state.passengers.splice(i, 1);
      renderPassengers();
    });

    // Update passenger data on input change
    div.querySelector('input[name="name"]').addEventListener("input", (e) => {
      p.name = e.target.value;
    });
    div.querySelector('input[name="age"]').addEventListener("input", (e) => {
      p.age = e.target.value;
    });
    div.querySelector('select[name="type"]').addEventListener("change", (e) => {
      p.type = e.target.value;
    });

    passengerList.appendChild(div);
  });
}

addPassengerBtn.addEventListener("click", () => {
  if (state.passengers.length >= 6) {
    alert("Maximum 6 passengers allowed.");
    return;
  }
  state.passengers.push({ id: genId(), name: "", age: "", type: "adult" });
  renderPassengers();
});

confirmPassengersBtn.addEventListener("click", () => {
  // Validate passenger info
  for (const p of state.passengers) {
    if (!p.name.trim()) {
      alert("Please enter all passenger names.");
      return;
    }
    if (!p.age || isNaN(p.age) || p.age < 0) {
      alert("Please enter valid passenger ages.");
      return;
    }
  }
  passengerDialog.close();
  openCheckout();
});

function openPassengerDetails() {
  renderPassengers();
  passengerDialog.showModal();
}

// --- Checkout ---
const checkoutDialog = $("#checkoutDialog");
const checkoutForm = $("#checkoutForm");

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  // Simple validation handled by HTML5, but add custom checks if needed

  // Simulate payment processing delay
  const payBtn = document.querySelector('.modalFoot button[type="submit"]');
  payBtn.disabled = true;
  payBtn.textContent = "Processing...";

  setTimeout(() => {
    payBtn.disabled = false;
    payBtn.textContent = "Pay Now";
    alert("Payment successful! Your booking is confirmed.");

    // Save booking
    const booking = {
      id: genId(),
      pnr: genPNR(),
      status: "confirmed",
      account: currentAccount ? currentAccount.email : null,
      createdAt: new Date().toISOString(),
      flights: state.selectedFlights,
      seats: state.selectedSeats,
      passengers: state.passengers,
      totalPrice: estimatePrice(),
    };
    state.bookings.push(booking);
    saveBookings();

    checkoutDialog.close();
    resetBookingFlow();
  }, 1500);
});

function openCheckout() {
  checkoutDialog.showModal();
}

// --- Booking Manager ---
const bookingManagerDialog = $("#bookingManagerDialog");
const bookingList = $("#bookingList");
const closeBookingManagerBtn = $("#closeBookingManagerBtn");

function getFilteredBookings() {
  const q = ($("#bookingSearch")?.value || "").trim().toLowerCase();
  const showAll = $("#showAllBookings")?.checked;

  return state.bookings.filter((b) => {
    // Scope to the signed-in account unless "Show all" is checked.
    if (!showAll) {
      if (currentAccount) {
        if (b.account !== currentAccount.email) return false;
      } else if (b.account) {
        return false; // guests shouldn't see account-linked bookings
      }
    }
    if (!q) return true;
    const hay = `${b.pnr} ${b.account || "guest"}`.toLowerCase();
    return hay.includes(q);
  });
}

function printBooking(b) {
  const flightsDesc = b.flights
    .map((f) => `${f.flight} — ${f.from} → ${f.to} (${f.time}, ${f.dur})`)
    .join("<br/>");
  const seatsDesc =
    Object.entries(b.seats)
      .map(([flight, seats]) => `${flight}: ${seats.join(", ") || "—"}`)
      .join("<br/>") || "—";
  const paxDesc =
    b.passengers.map((p) => `${p.name} (${p.type}, age ${p.age})`).join("<br/>") ||
    "—";

  const w = window.open("", "_blank", "width=640,height=800");
  if (!w) {
    alert("Please allow pop-ups for this site to print your itinerary.");
    return;
  }
  w.document.write(`
    <html>
      <head>
        <title>Itinerary ${b.pnr}</title>
        <style>
          body{ font-family: system-ui, -apple-system, sans-serif; padding:32px; color:#091413; }
          h1{ font-size:20px; margin-bottom:18px; }
          .row{ margin:14px 0; font-size:14px; line-height:1.5; }
          .label{ display:block; font-weight:700; text-transform:uppercase; font-size:11px; letter-spacing:.08em; color:#777; margin-bottom:2px; }
        </style>
      </head>
      <body>
        <h1>Falcon Geeks Airlines — Itinerary</h1>
        <div class="row"><span class="label">PNR</span>${b.pnr}</div>
        <div class="row"><span class="label">Status</span>${b.status === "cancelled" ? "Cancelled" : "Confirmed"}</div>
        <div class="row"><span class="label">Flights</span>${flightsDesc}</div>
        <div class="row"><span class="label">Seats</span>${seatsDesc}</div>
        <div class="row"><span class="label">Passengers</span>${paxDesc}</div>
        <div class="row"><span class="label">Total paid</span>${fmtINR(b.totalPrice)}</div>
        <div class="row" style="margin-top:30px; font-size:12px; color:#999;">Static demo — not a real ticket.</div>
      </body>
    </html>
  `);
  w.document.close();
  w.focus();
  w.print();
}

function renderBookings() {
  bookingList.innerHTML = "";
  const list = getFilteredBookings();

  const countEl = $("#bookingCount");
  if (countEl) {
    countEl.textContent = `${list.length} booking${list.length === 1 ? "" : "s"} found`;
  }

  if (list.length === 0) {
    bookingList.innerHTML = `<p class="note">No bookings match. Try “Show all”, or double-check the PNR/email.</p>`;
    return;
  }

  list.forEach((b) => {
    const div = document.createElement("div");
    div.className = "panel";
    div.style.padding = "14px";

    const flightsDesc = b.flights
      .map((f) => `${f.flight} (${f.from}→${f.to})`)
      .join(", ");
    const seatsDesc = Object.entries(b.seats)
      .map(([flight, seats]) => `${flight}: ${seats.join(", ")}`)
      .join("; ");
    const paxDesc = b.passengers.map((p) => p.name).join(", ");
    const cancelled = b.status === "cancelled";

    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
        <div>
          <div style="font-weight:900; letter-spacing:.08em; font-size:15px;">PNR ${b.pnr}</div>
          <div style="font-size:12px; color: color-mix(in oklab, var(--ink) 62%, var(--paper) 38%); font-weight:700; margin-top:2px;">
            ${flightsDesc}
          </div>
        </div>
        <span class="status ${cancelled ? "cancelled" : "confirmed"}">
          <span class="sDot" aria-hidden="true"></span>
          ${cancelled ? "Cancelled" : "Confirmed"}
        </span>
      </div>

      <div class="bookingDetails" style="display:none; margin-top:12px; border-top:1px dashed color-mix(in oklab, var(--ink) 16%, transparent); padding-top:12px; gap:6px; font-size:13px;">
        <div><strong>Seats:</strong> ${seatsDesc || "—"}</div>
        <div><strong>Passengers:</strong> ${paxDesc || "—"}</div>
        <div><strong>Total paid:</strong> ${fmtINR(b.totalPrice)}</div>
        <div><strong>Booked:</strong> ${new Date(b.createdAt).toLocaleString()}</div>
        <div><strong>Booked by:</strong> ${b.account || "Guest checkout"}</div>
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;">
        <button class="btn btn-ghost" data-act="view" type="button">View details</button>
        <button class="btn btn-ghost" data-act="print" type="button">Print / Save</button>
        ${cancelled ? "" : '<button class="btn btn-ghost" data-act="cancel" type="button">Cancel booking</button>'}
      </div>
    `;

    const detailsEl = div.querySelector(".bookingDetails");
    const viewBtn = div.querySelector('[data-act="view"]');
    viewBtn.addEventListener("click", () => {
      const isOpen = detailsEl.style.display === "grid";
      detailsEl.style.display = isOpen ? "none" : "grid";
      viewBtn.textContent = isOpen ? "View details" : "Hide details";
    });

    div.querySelector('[data-act="print"]').addEventListener("click", () => {
      printBooking(b);
    });

    const cancelBtn = div.querySelector('[data-act="cancel"]');
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (confirm("Are you sure you want to cancel this booking?")) {
          b.status = "cancelled";
          saveBookings();
          renderBookings();
        }
      });
    }

    bookingList.appendChild(div);
  });
}

$("#openManage").addEventListener("click", () => {
  if ($("#bookingSearch")) $("#bookingSearch").value = "";
  if ($("#showAllBookings")) $("#showAllBookings").checked = false;
  renderBookings();
  bookingManagerDialog.showModal();
});

$("#bookingSearch")?.addEventListener("input", () => renderBookings());
$("#showAllBookings")?.addEventListener("change", () => renderBookings());

closeBookingManagerBtn.addEventListener("click", () =>
  bookingManagerDialog.close(),
);
$("#closeBookingManager").addEventListener("click", () =>
  bookingManagerDialog.close(),
);

// --- Reset Booking Flow ---
function resetBookingFlow() {
  state.selectedFlights = [];
  state.selectedSeats = {};
  state.passengers = [{ id: genId(), name: "", age: "", type: "adult" }];
  $("#from").value = "";
  $("#to").value = "";
  state.from = "";
  state.to = "";
  updatePriceUI();
  renderFlightResults();
  renderTimetable();
  searchResultsSection.style.display = "none";
}

// --- Update flight results on search form submit ---
$("#bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  // Validate inputs
  const fromC = parseCode($("#from").value);
  const toC = parseCode($("#to").value);
  if (!fromC || !toC || fromC === toC) {
    alert("Please enter distinct valid airport codes for From and To.");
    return;
  }
  state.from = $("#from").value;
  state.to = $("#to").value;
  updatePriceUI();
  renderFlightResults();
  renderTimetable(fromC, toC);
});

// --- Modal close buttons ---
$("#closeManage").addEventListener("click", () => closeDialog(manageDialog));
manageDialog.addEventListener("click", (e) => {
  const r = manageDialog.getBoundingClientRect();
  const inside =
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom;
  if (!inside) closeDialog(manageDialog);
});

$("#openMiles").addEventListener("click", () => openDialog(milesDialog));
$("#closeMiles").addEventListener("click", () => closeDialog(milesDialog));
$("#closeMiles2").addEventListener("click", () => closeDialog(milesDialog));
milesDialog.addEventListener("click", (e) => {
  const r = milesDialog.getBoundingClientRect();
  const inside =
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom;
  if (!inside) closeDialog(milesDialog);
});

// ---------- Account (mock, localStorage-backed) ----------
const accountDialog = $("#accountDialog");
let currentAccount = null; // { name, email } | null

function refreshAccountUI() {
  const label = $("#accountLabel");
  const loggedOutPanel = $("#accountLoggedOut");
  const loggedInPanel = $("#accountLoggedIn");
  const session = getSession();
  const accounts = loadAccounts();
  const acc = session ? accounts[session] : null;

  if (acc) {
    currentAccount = { name: acc.name, email: session };
    label.textContent = acc.name.split(" ")[0] || "Account";
    loggedOutPanel.style.display = "none";
    loggedInPanel.style.display = "grid";
    $("#acctName").textContent = acc.name;
    $("#acctEmail").textContent = session;
  } else {
    currentAccount = null;
    label.textContent = "Sign in";
    loggedOutPanel.style.display = "grid";
    loggedInPanel.style.display = "none";
  }
}

$("#openAccount").addEventListener("click", () => {
  refreshAccountUI();
  openDialog(accountDialog);
});
$("#closeAccount").addEventListener("click", () => closeDialog(accountDialog));
accountDialog.addEventListener("click", (e) => {
  const r = accountDialog.getBoundingClientRect();
  const inside =
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom;
  if (!inside) closeDialog(accountDialog);
});

$$("#accountDialog .seg .tripBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    $$("#accountDialog .seg .tripBtn").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btn)),
    );
    $("#loginForm").style.display = tab === "login" ? "grid" : "none";
    $("#registerForm").style.display = tab === "register" ? "grid" : "none";
    $("#loginError").textContent = "";
    $("#registerError").textContent = "";
  });
});

$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("#loginForm [name=email]").value.trim().toLowerCase();
  const password = $("#loginForm [name=password]").value;
  const accounts = loadAccounts();
  const acc = accounts[email];
  const err = $("#loginError");

  if (!acc || acc.password !== password) {
    err.textContent = "Incorrect email or password.";
    return;
  }
  err.textContent = "";
  setSession(email);
  refreshAccountUI();
  e.target.reset();
});

$("#registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#registerForm [name=name]").value.trim();
  const email = $("#registerForm [name=email]").value.trim().toLowerCase();
  const password = $("#registerForm [name=password]").value;
  const err = $("#registerError");

  if (!name || !email || password.length < 6) {
    err.textContent = "Fill in all fields (password needs 6+ characters).";
    return;
  }
  const accounts = loadAccounts();
  if (accounts[email]) {
    err.textContent = "An account with this email already exists.";
    return;
  }
  accounts[email] = { name, password };
  saveAccounts(accounts);
  err.textContent = "";
  setSession(email);
  refreshAccountUI();
  e.target.reset();
});

$("#acctLogout").addEventListener("click", () => {
  setSession("");
  refreshAccountUI();
});

$("#acctMyBookings").addEventListener("click", () => {
  closeDialog(accountDialog);
  if ($("#showAllBookings")) $("#showAllBookings").checked = false;
  if ($("#bookingSearch")) $("#bookingSearch").value = "";
  renderBookings();
  bookingManagerDialog.showModal();
});

refreshAccountUI();

$("#closeSeat").addEventListener("click", () => seatDialog.close());
seatDialog.addEventListener("click", (e) => {
  const r = seatDialog.getBoundingClientRect();
  const inside =
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom;
  if (!inside) seatDialog.close();
});

$("#closePassenger").addEventListener("click", () => passengerDialog.close());
passengerDialog.addEventListener("click", (e) => {
  const r = passengerDialog.getBoundingClientRect();
  const inside =
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom;
  if (!inside) passengerDialog.close();
});

$("#closeCheckout").addEventListener("click", () => checkoutDialog.close());
checkoutDialog.addEventListener("click", (e) => {
  const r = checkoutDialog.getBoundingClientRect();
  const inside =
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom;
  if (!inside) checkoutDialog.close();
});

// ---------- Events: timetable search ----------
$("#tableSearch").addEventListener("input", (e) =>
  filterTimetable(e.target.value),
);
$("#resetTable").addEventListener("click", () => {
  $("#tableSearch").value = "";
  filterTimetable("");
  renderTimetable(parseCode(state.from), parseCode(state.to));
});

// ---------- Mobile drawer ----------
const drawer = $("#mobileDrawer");
const openMenu = () => drawer.setAttribute("aria-hidden", "false");
const closeMenu = () => drawer.setAttribute("aria-hidden", "true");

$("#openMenu").addEventListener("click", openMenu);
$("#closeMenu").addEventListener("click", closeMenu);
$("#drawerBackdrop").addEventListener("click", closeMenu);
$$("#mobileDrawer a").forEach((a) => a.addEventListener("click", closeMenu));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMenu();
  }
});

// Utility to generate unique IDs
function genId() {
  return Math.random().toString(36).slice(2, 10);
}

// Destination tiles prefill
$$(".tile[data-route]").forEach((tile) => {
  const use = () => {
    const [a, b] = tile.dataset.route.split("|");
    $("#from").value = `${a} — (prefilled)`;
    $("#to").value = `${b} — (prefilled)`;
    state.from = $("#from").value;
    state.to = $("#to").value;
    updatePriceUI();
    // subtle scroll back to booking panel
    document
      .querySelector("#book")
      .scrollIntoView({ behavior: "smooth", block: "start" });
  };
  tile.addEventListener("click", use);
  tile.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      use();
    }
  });
});