/* WeatherWise — vanilla JS, Open-Meteo API, Chart.js */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FALLBACK = { lat: 3.848, lon: 11.502, name: "Yaoundé, Cameroon" };

  /* ---------- state & storage ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const state = {
    unit: load("ww_unit", "celsius"),
    wind: load("ww_wind", "kmh"),
    gps: load("ww_gps", true),
    profile: load("ww_profile", { name: "Weather Fan", email: "you@example.com" }),
    notif: load("ww_notif", { rain: true, storm: true, heat: true, cold: false }),
    place: load("ww_place", null),
    data: null,
    chart: null,
    chartType: "temp",
  };

  /* ---------- weather codes ---------- */
  const WMO = {
    0: ["Clear sky", "☀️", "🌙"], 1: ["Mostly clear", "🌤️", "🌙"], 2: ["Partly cloudy", "⛅", "☁️"], 3: ["Overcast", "☁️", "☁️"],
    45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"], 51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌧️"],
    61: ["Light rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"], 66: ["Freezing rain", "🌧️"], 67: ["Freezing rain", "🌧️"],
    71: ["Light snow", "🌨️"], 73: ["Snow", "❄️"], 75: ["Heavy snow", "❄️"], 77: ["Snow grains", "❄️"],
    80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"], 82: ["Violent showers", "⛈️"],
    85: ["Snow showers", "🌨️"], 86: ["Snow showers", "🌨️"], 95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm, hail", "⛈️"], 99: ["Severe thunderstorm", "⛈️"],
  };
  const wmo = (c, day = 1) => { const w = WMO[c] || ["Unknown", "🌡️"]; return { text: w[0], icon: day ? w[1] : (w[2] || w[1]) }; };

  const tUnit = () => (state.unit === "celsius" ? "°C" : "°F");
  const deg = (v) => (v == null ? "--" : Math.round(v) + "°");
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const toC = (v) => (state.unit === "celsius" ? v : (v - 32) * 5 / 9);

  /* ---------- navigation ---------- */
  const app = $("#app");
  const navBtns = $$("#nav button");
  navBtns.forEach((b) => b.addEventListener("click", () => {
    $("#" + b.dataset.target).scrollIntoView({ behavior: "smooth" });
  }));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && e.intersectionRatio > 0.6) {
        navBtns.forEach((b) => b.classList.toggle("active", b.dataset.target === e.target.id));
        if (e.target.id === "explore" && state.chart) state.chart.resize();
      }
    });
  }, { root: app, threshold: [0.6] });
  $$(".screen").forEach((s) => io.observe(s));

  /* ---------- fetch weather ---------- */
  async function fetchWeather(lat, lon) {
    const u = new URL("https://api.open-meteo.com/v1/forecast");
    u.search = new URLSearchParams({
      latitude: lat, longitude: lon, timezone: "auto", forecast_days: 7,
      temperature_unit: state.unit, wind_speed_unit: state.wind,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day,precipitation",
      hourly: "temperature_2m,precipitation_probability,precipitation,weather_code,visibility,is_day",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,uv_index_max,wind_speed_10m_max",
    });
    const r = await fetch(u);
    if (!r.ok) throw new Error("Weather request failed");
    return r.json();
  }

  async function reverseName(lat, lon) {
    try {
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      const j = await r.json();
      const n = [j.city || j.locality, j.countryName].filter(Boolean).join(", ");
      return n || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    } catch { return `${(+lat).toFixed(2)}, ${(+lon).toFixed(2)}`; }
  }

  async function refresh(place) {
    $("#h-cond").textContent = "Loading weather…";
    try {
      state.place = place;
      save("ww_place", place);
      state.data = await fetchWeather(place.lat, place.lon);
      render();
    } catch (err) {
      $("#h-cond").textContent = "Couldn't load weather. Check your connection.";
      console.error(err);
    }
  }

  function locate() {
    if (state.gps && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (p) => {
          const { latitude: lat, longitude: lon } = p.coords;
          refresh({ lat, lon, name: await reverseName(lat, lon) });
        },
        () => refresh(state.place || FALLBACK),
        { timeout: 8000, maximumAge: 600000 }
      );
    } else refresh(state.place || FALLBACK);
  }

  /* ---------- render ---------- */
  function currentHourIndex() {
    const t = state.data.current.time.slice(0, 13);
    const i = state.data.hourly.time.findIndex((x) => x.startsWith(t));
    return Math.max(i, 0);
  }

  function render() {
    const d = state.data, c = d.current, dy = d.daily, h = d.hourly;
    const w = wmo(c.weather_code, c.is_day);
    const hi = currentHourIndex();
    const windU = state.wind === "kmh" ? "km/h" : "mph";

    $("#h-date").textContent = new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
    $("#h-city").textContent = state.place.name;
    $("#h-icon").textContent = w.icon;
    $("#h-temp").textContent = deg(c.temperature_2m);
    $("#h-cond").textContent = w.text;
    $("#h-hl").textContent = `H: ${deg(dy.temperature_2m_max[0])} · L: ${deg(dy.temperature_2m_min[0])}`;
    $("#h-feels").textContent = deg(c.apparent_temperature);
    $("#h-hum").textContent = c.relative_humidity_2m + "%";
    $("#h-wind").textContent = Math.round(c.wind_speed_10m) + " " + windU;
    $("#h-vis").textContent = h.visibility[hi] != null ? (h.visibility[hi] / 1000).toFixed(1) + " km" : "--";
    $("#h-rise").textContent = fmtTime(dy.sunrise[0]);
    $("#h-set").textContent = fmtTime(dy.sunset[0]);

    // highlights
    const hl = [];
    const maxProb = Math.max(...h.precipitation_probability.slice(hi, hi + 12));
    hl.push(maxProb >= 50 ? `☔ Rain is likely in the next 12 hours (${maxProb}% chance).` : `🌤️ Low chance of rain in the next 12 hours (${maxProb}%).`);
    const uv = dy.uv_index_max[0];
    hl.push(`🧴 UV index peaks at ${uv.toFixed(0)} today — ${uv >= 8 ? "very high, use sunscreen" : uv >= 6 ? "high, protect your skin" : uv >= 3 ? "moderate" : "low"}.`);
    hl.push(`💨 Winds up to ${Math.round(dy.wind_speed_10m_max[0])} ${windU} today.`);
    hl.push(`🌡️ It feels ${c.apparent_temperature > c.temperature_2m + 1 ? "warmer" : c.apparent_temperature < c.temperature_2m - 1 ? "cooler" : "about the same"} than the actual temperature.`);
    $("#h-highlights").innerHTML = hl.map((x) => `<li>${x}</li>`).join("");

    renderHourly(hi);
    renderDaily();
    renderChart(hi);
    renderTips();
    renderAlerts();
  }

  function renderHourly(hi) {
    const h = state.data.hourly;
    let html = "";
    for (let i = hi; i < hi + 24 && i < h.time.length; i++) {
      const w = wmo(h.weather_code[i], h.is_day[i]);
      const label = i === hi ? "Now" : new Date(h.time[i]).toLocaleTimeString([], { hour: "numeric" });
      html += `<div class="hour"><small>${label}</small><i>${w.icon}</i><b>${deg(h.temperature_2m[i])}</b><em>${h.precipitation_probability[i] ?? 0}%</em></div>`;
    }
    $("#e-hourly").innerHTML = html;
  }

  function renderDaily() {
    const dy = state.data.daily;
    const min = Math.min(...dy.temperature_2m_min.slice(0, 5)), max = Math.max(...dy.temperature_2m_max.slice(0, 5));
    let html = "";
    for (let i = 0; i < 5; i++) {
      const w = wmo(dy.weather_code[i]);
      const name = i === 0 ? "Today" : new Date(dy.time[i]).toLocaleDateString([], { weekday: "short" });
      const l = ((dy.temperature_2m_min[i] - min) / (max - min || 1)) * 100;
      const r = ((dy.temperature_2m_max[i] - min) / (max - min || 1)) * 100;
      html += `<div class="day"><b>${name}</b><span>${w.icon}</span>
        <div class="bar"><i style="left:${l}%;width:${Math.max(r - l, 8)}%"></i></div>
        <span>${deg(dy.temperature_2m_min[i])} / <b>${deg(dy.temperature_2m_max[i])}</b> <small>💧${dy.precipitation_probability_max[i] ?? 0}%</small></span></div>`;
    }
    $("#e-daily").innerHTML = html;
  }

  function renderChart(hi = currentHourIndex()) {
    if (!window.Chart || !state.data) return;
    const h = state.data.hourly;
    const labels = [], temps = [], rain = [];
    for (let i = hi; i < hi + 24 && i < h.time.length; i++) {
      labels.push(new Date(h.time[i]).toLocaleTimeString([], { hour: "numeric" }));
      temps.push(h.temperature_2m[i]);
      rain.push(h.precipitation[i]);
    }
    const isTemp = state.chartType === "temp";
    const cfg = {
      type: isTemp ? "line" : "bar",
      data: {
        labels,
        datasets: [{
          label: isTemp ? `Temperature (${tUnit()})` : "Rain (mm)",
          data: isTemp ? temps : rain,
          borderColor: "#ffd54f", backgroundColor: isTemp ? "rgba(255,213,79,.25)" : "rgba(79,195,247,.75)",
          fill: isTemp, tension: 0.4, pointRadius: 2, pointBackgroundColor: "#fff", borderRadius: 6,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: "#fff" } }, tooltip: { mode: "index", intersect: false } },
        scales: {
          x: { ticks: { color: "#fff", maxTicksLimit: 8 }, grid: { color: "rgba(255,255,255,.1)" } },
          y: { ticks: { color: "#fff" }, grid: { color: "rgba(255,255,255,.1)" }, beginAtZero: !isTemp },
        },
      },
    };
    if (state.chart) state.chart.destroy();
    state.chart = new Chart($("#chart"), cfg);
    const total = rain.reduce((a, b) => a + (b || 0), 0);
    $("#chart-note").textContent = isTemp ? "Next 24 hours" : `Next 24 hours · total ≈ ${total.toFixed(1)} mm`;
  }
  $$("#chart-tabs .tab").forEach((b) => b.addEventListener("click", () => {
    $$("#chart-tabs .tab").forEach((x) => x.classList.toggle("active", x === b));
    state.chartType = b.dataset.chart; renderChart();
  }));

  function renderTips() {
    const c = state.data.current, dy = state.data.daily, tc = toC(c.temperature_2m);
    const tips = [];
    if (tc >= 30) tips.push("🥤 Drink plenty of water and avoid strenuous outdoor activity at midday.");
    else if (tc >= 22) tips.push("👕 Light, breathable clothes are perfect today.");
    else if (tc >= 12) tips.push("🧥 Bring a light jacket for the cooler hours.");
    else tips.push("🧣 Dress in warm layers.");
    if (Math.max(...state.data.hourly.precipitation_probability.slice(0, 24)) >= 50) tips.push("☂️ Take an umbrella — rain is likely today.");
    if (dy.uv_index_max[0] >= 6) tips.push("😎 Sunglasses and sunscreen recommended.");
    if (tc >= 18 && tc <= 28 && c.precipitation === 0) tips.push("🚶 Great conditions for a walk or a run.");
    tips.push(`🌇 Sunset at ${fmtTime(dy.sunset[0])} — plan outdoor activities before then.`);
    $("#e-tips").innerHTML = tips.map((x) => `<li>${x}</li>`).join("");
  }

  /* ---------- alerts ---------- */
  function computeAlerts() {
    const d = state.data, h = d.hourly, hi = currentHourIndex(), list = [];
    const next = (arr) => arr.slice(hi, hi + 24);
    const maxProb = Math.max(...next(h.precipitation_probability));
    const rainMm = next(h.precipitation).reduce((a, b) => a + (b || 0), 0);
    const storm = next(h.weather_code).some((c) => c >= 95);
    const maxC = Math.max(...next(h.temperature_2m).map(toC)), minC = Math.min(...next(h.temperature_2m).map(toC));

    if (state.notif.storm && storm) list.push({ lvl: "high", icon: "⛈️", t: "Thunderstorm risk", m: "Thunderstorms are forecast in the next 24 hours. Stay indoors during lightning." });
    if (state.notif.rain && (maxProb >= 60 || rainMm >= 5)) list.push({ lvl: "", icon: "🌧️", t: "Rain expected", m: `Up to ${maxProb}% chance, about ${rainMm.toFixed(1)} mm in the next 24 hours.` });
    if (state.notif.heat && maxC >= 35) list.push({ lvl: "high", icon: "🔥", t: "Extreme heat", m: `Temperatures may reach ${Math.round(maxC)}°C. Stay hydrated and in the shade.` });
    if (state.notif.cold && minC <= 2) list.push({ lvl: "high", icon: "🥶", t: "Extreme cold", m: `Temperatures may drop to ${Math.round(minC)}°C. Dress warmly.` });
    if (!list.length) list.push({ lvl: "ok", icon: "✅", t: "All clear", m: "No active alerts for your enabled categories." });
    return list;
  }
  function renderAlerts() {
    $("#a-list").innerHTML = computeAlerts().map((a) => `<div class="alert ${a.lvl}"><i>${a.icon}</i><div><b>${a.t}</b><br>${a.m}</div></div>`).join("");
  }
  [["rain", "#n-rain"], ["storm", "#n-storm"], ["heat", "#n-heat"], ["cold", "#n-cold"]].forEach(([k, sel]) => {
    const el = $(sel); el.checked = state.notif[k];
    el.addEventListener("change", () => { state.notif[k] = el.checked; save("ww_notif", state.notif); if (state.data) renderAlerts(); });
  });
  $("#btn-notif").addEventListener("click", async () => {
    if (!("Notification" in window)) return alert("This browser doesn't support notifications.");
    const p = await Notification.requestPermission();
    if (p === "granted") new Notification("WeatherWise", { body: "Test notification — alerts work while the app is open." });
    else alert("Notification permission was not granted.");
  });

  /* ---------- assistant (demo: rule-based, no AI backend) ---------- */
  const log = $("#chat-log");
  function say(text, who) {
    const m = document.createElement("div"); m.className = "msg " + who; m.textContent = text;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function answer(q) {
    q = q.toLowerCase();
    if (!state.data) return "I'm still loading the weather data — try again in a moment.";
    const d = state.data, c = d.current, dy = d.daily, h = d.hourly, hi = currentHourIndex();
    const w = wmo(c.weather_code, c.is_day), tc = toC(c.temperature_2m);
    const maxProb = Math.max(...h.precipitation_probability.slice(hi, hi + 24));
    if (/rain|umbrella|shower|wet/.test(q)) return maxProb >= 50 ? `☔ Yes, rain is likely — up to ${maxProb}% chance in the next 24 hours. Take an umbrella.` : `Low chance of rain (max ${maxProb}% in the next 24 hours).`;
    if (/wear|cloth|jacket|dress/.test(q)) return tc >= 28 ? "👕 Light, breathable clothes, a hat and sunscreen." : tc >= 18 ? "👚 T-shirt weather; maybe a light layer for the evening." : tc >= 10 ? "🧥 A jacket or sweater is a good idea." : "🧣 Wear warm layers, a coat and a scarf.";
    if (/tomorrow/.test(q)) { const x = wmo(dy.weather_code[1]); return `Tomorrow: ${x.text} ${x.icon}, ${deg(dy.temperature_2m_min[1])} to ${deg(dy.temperature_2m_max[1])}, ${dy.precipitation_probability_max[1] ?? 0}% chance of rain.`; }
    if (/sunset|sundown/.test(q)) return `🌇 Sunset today is at ${fmtTime(dy.sunset[0])}.`;
    if (/sunrise|dawn/.test(q)) return `🌅 Sunrise today is at ${fmtTime(dy.sunrise[0])}.`;
    if (/wind/.test(q)) return `💨 Wind is ${Math.round(c.wind_speed_10m)} ${state.wind === "kmh" ? "km/h" : "mph"} right now.`;
    if (/humid/.test(q)) return `💧 Humidity is ${c.relative_humidity_2m}%.`;
    if (/uv|sun ?screen|burn/.test(q)) return `🧴 UV index peaks at ${dy.uv_index_max[0].toFixed(0)} today.`;
    if (/week|forecast|days/.test(q)) return dy.time.slice(0, 5).map((t, i) => `${i === 0 ? "Today" : new Date(t).toLocaleDateString([], { weekday: "short" })}: ${wmo(dy.weather_code[i]).icon} ${deg(dy.temperature_2m_min[i])}/${deg(dy.temperature_2m_max[i])}`).join("\n");
    if (/alert|warning|storm/.test(q)) return computeAlerts().map((a) => `${a.icon} ${a.t}: ${a.m}`).join("\n");
    if (/weather|now|today|temp|hot|cold|like/.test(q)) return `${w.icon} ${w.text} in ${state.place.name}: ${deg(c.temperature_2m)} (feels like ${deg(c.apparent_temperature)}), humidity ${c.relative_humidity_2m}%.`;
    return "I'm a simple demo assistant. Try asking about rain, what to wear, tomorrow, wind, sunset, UV or alerts.";
  }
  function ask(q) {
    if (!q.trim()) return;
    say(q, "me");
    setTimeout(() => say(answer(q), "bot"), 450);
  }
  say("Hi! 👋 I answer questions using your live forecast data. (This is a simple demo assistant, not a full AI.)", "bot");
  $("#chat-form").addEventListener("submit", (e) => { e.preventDefault(); const i = $("#chat-text"); ask(i.value); i.value = ""; });
  $$("#chips button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));

  /* ---------- account ---------- */
  function renderProfile() {
    $("#p-name").textContent = state.profile.name;
    $("#p-email").textContent = state.profile.email;
    $("#p-avatar").textContent = (state.profile.name[0] || "W").toUpperCase();
  }
  renderProfile();
  $("#btn-edit").addEventListener("click", () => {
    $("#f-name").value = state.profile.name; $("#f-email").value = state.profile.email;
    $("#edit-form").classList.toggle("hidden");
  });
  $("#btn-cancel").addEventListener("click", () => $("#edit-form").classList.add("hidden"));
  $("#edit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.profile = { name: $("#f-name").value.trim() || "Weather Fan", email: $("#f-email").value.trim() || "you@example.com" };
    save("ww_profile", state.profile); renderProfile(); $("#edit-form").classList.add("hidden");
  });

  $$("#unit-tabs .tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.unit === state.unit);
    b.addEventListener("click", () => {
      state.unit = b.dataset.unit; save("ww_unit", state.unit);
      $$("#unit-tabs .tab").forEach((x) => x.classList.toggle("active", x === b)); refresh(state.place || FALLBACK);
    });
  });
  $$("#wind-tabs .tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.wind === state.wind);
    b.addEventListener("click", () => {
      state.wind = b.dataset.wind; save("ww_wind", state.wind);
      $$("#wind-tabs .tab").forEach((x) => x.classList.toggle("active", x === b)); refresh(state.place || FALLBACK);
    });
  });
  $("#s-gps").checked = state.gps;
  $("#s-gps").addEventListener("change", (e) => { state.gps = e.target.checked; save("ww_gps", state.gps); locate(); });

  $("#city-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = $("#city-input").value.trim(); if (!q) return;
    const msg = $("#city-msg"); msg.textContent = "Searching…";
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en`);
      const j = await r.json();
      if (!j.results?.length) { msg.textContent = "City not found."; return; }
      const p = j.results[0];
      state.gps = false; $("#s-gps").checked = false; save("ww_gps", false);
      msg.textContent = `Showing ${p.name}, ${p.country}.`;
      await refresh({ lat: p.latitude, lon: p.longitude, name: `${p.name}, ${p.country}` });
      $("#home").scrollIntoView({ behavior: "smooth" });
    } catch { msg.textContent = "Search failed. Try again."; }
  });

  $("#btn-refresh").addEventListener("click", () => refresh(state.place || FALLBACK));

  /* ---------- go ---------- */
  locate();
  setInterval(() => state.place && refresh(state.place), 15 * 60 * 1000);
})();
