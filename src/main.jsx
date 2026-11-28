
const DEFAULT_CITY = "Yaounde";
let currentCity = DEFAULT_CITY;
let currentUnit = "c";
let latestWeather = null;

const $ = (id) => document.getElementById(id);

const weatherCodes = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Foggy", "🌫️"],
  48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Dense drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "❄️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with hail", "⛈️"],
  99: ["Thunderstorm with hail", "⛈️"]
};

function temp(value) {
  return `${Math.round(
    currentUnit === "c" ? value : value * 9 / 5 + 32
  )}°${currentUnit.toUpperCase()}`;
}

function timeOnly(value) {
  return value ? value.slice(11, 16) : "--:--";
}

function friendlyDay(date, index) {
  if (index === 0) return "Today";
  return new Date(date + "T12:00:00")
    .toLocaleDateString(undefined, { weekday: "short" });
}

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function weatherInfo(code) {
  return weatherCodes[code] || ["Weather conditions", "🌤️"];
}

async function loadWeather(city) {
  setText("weatherDescription", "Finding your city...");

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) {
      throw new Error("Could not search for that city.");
    }

    const geo = await geoResponse.json();

    if (!geo.results || !geo.results.length) {
      throw new Error("City not found. Try another spelling.");
    }

    const place = geo.results[0];
    currentCity = place.name;

    const locationLabel = [
      place.name,
      place.admin1,
      place.country
    ].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather data is temporarily unavailable.");
    }

    latestWeather = await response.json();
    renderWeather(latestWeather, locationLabel);

  } catch (error) {
    setText("weatherDescription", error.message);
    setText("cityName", "Weather unavailable");
    setText(
      "weatherTip",
      "Check your internet connection and try searching again."
    );
  }
}

function renderWeather(data, locationLabel) {
  const c = data.current;
  const d = data.daily;
  const h = data.hourly;

  const [description, emoji] = weatherInfo(c.weather_code);

  setText("cityName", locationLabel);

  setText(
    "todayDate",
    new Date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric"
    })
  );

  setText("currentTemp", temp(c.temperature_2m));
  setText("weatherEmoji", emoji);
  setText("weatherDescription", description);
  setText("feelsLike", temp(c.apparent_temperature));

  setText("humidity", `${c.relative_humidity_2m}%`);
  setText("wind", `${Math.round(c.wind_speed_10m)} km/h`);
  setText("pressure", `${Math.round(c.surface_pressure)} hPa`);
  setText("uv", d.uv_index_max[0] ?? "--");

  setText("sunrise", timeOnly(d.sunrise[0]));
  setText("sunset", timeOnly(d.sunset[0]));

  setText(
    "rainChance",
    `${d.precipitation_probability_max[0] ?? 0}%`
  );

  setText(
    "tempRange",
    `${temp(d.temperature_2m_min[0])} / ${temp(d.temperature_2m_max[0])}`
  );

  const tip =
    c.precipitation > 0 ||
    d.precipitation_probability_max[0] > 45
      ? "Rain may be possible. Consider carrying an umbrella."
      : c.temperature_2m >= 30
      ? "It may feel hot. Drink water and take breaks."
      : "Conditions may be comfortable for your plans. Check again before heading out.";

  setText("weatherTip", tip);

  $("forecastList").innerHTML = d.time.map((date, i) => {
    const [desc, icon] = weatherInfo(d.weather_code[i]);

    return `
      <article class="forecast-card">
        <span class="day">${friendlyDay(date, i)}</span>
        <span class="icon">${icon}</span>
        <strong class="temps">
          ${temp(d.temperature_2m_max[i])} /
          ${temp(d.temperature_2m_min[i])}
        </strong>
        <small>${desc}</small>
      </article>
    `;
  }).join("");

  const nowIndex = h.time.findIndex(t => t >= c.time);
  const start = nowIndex < 0 ? 0 : nowIndex;

  $("hourlyList").innerHTML = h.time
    .slice(start, start + 12)
    .map((t, i) => {
      const ix = start + i;
      const [desc, icon] = weatherInfo(h.weather_code[ix]);

      return `
        <div class="hour-card">
          <small>${i === 0 ? "Now" : timeOnly(t)}</small>
          <span>${icon}</span>
          <strong>${temp(h.temperature_2m[ix])}</strong>
          <small>${h.precipitation_probability[ix] ?? 0}% rain</small>
        </div>
      `;
    }).join("");
}

// CITY SEARCH
function searchCity() {
  const city = $("citySearch").value.trim();
  if (city) loadWeather(city);
}

$("searchBtn").addEventListener("click", searchCity);

$("citySearch").addEventListener("keydown", e => {
  if (e.key === "Enter") searchCity();
});

// TEMPERATURE UNIT
$("unitSelect").addEventListener("change", e => {
  currentUnit = e.target.value;

  if (latestWeather) {
    const label = $("cityName").textContent;
    renderWeather(latestWeather, label);
  }
});

// DARK MODE
function toggleTheme() {
  document.body.classList.toggle("dark");
}

$("themeBtn").addEventListener("click", toggleTheme);
$("themeBtn2").addEventListener("click", toggleTheme);

// NAVIGATION
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    if (link.closest(".nav-links")) {
      link.classList.add("active");
    }
  });
});

// CHAT
function sendChat(message) {
  const text = message.trim();
  if (!text) return;

  const box = $("chatMessages");

  const user = document.createElement("div");
  user.className = "message user-message";
  user.textContent = text;
  box.appendChild(user);

  const reply = document.createElement("div");
  reply.className = "message bot-message";

  const lower = text.toLowerCase();

  if (lower.includes("wear")) {
    reply.textContent =
      "Choose comfortable clothes for the current temperature. If rain is likely, consider bringing an umbrella.";

  } else if (
    lower.includes("outside") ||
    lower.includes("go out")
  ) {
    reply.textContent =
      "Check the rain chance and wind before leaving. The forecast above can help you plan.";

  } else if (lower.includes("humidity")) {
    reply.textContent =
      "Humidity tells you how much water vapour is in the air. High humidity can make warm weather feel more uncomfortable.";

  } else {
    reply.textContent =
      "I can help with general weather tips. Try asking what to wear, whether to go outside, or what humidity means.";
  }

  box.appendChild(reply);
  box.scrollTop = box.scrollHeight;
}

$("chatForm").addEventListener("submit", e => {
  e.preventDefault();

  sendChat($("chatInput").value);
  $("chatInput").value = "";
});

// CHAT SUGGESTIONS
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    sendChat(button.textContent);
  });
});

// LOAD DEFAULT CITY
loadWeather(DEFAULT_CITY);
