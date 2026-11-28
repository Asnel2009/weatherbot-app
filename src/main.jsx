
const $ = (id) => document.getElementById(id);

let currentCity = "Yaounde";
let currentUnit = "celsius";
let currentWeather = null;

const weatherDescriptions = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Foggy", "🌫️"],
  48: ["Foggy", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"]
};

function weatherInfo(code) {
  return weatherDescriptions[code] || ["Changing conditions", "🌤️"];
}

function displayTemperature(value) {
  if (value === undefined || value === null) return "--";

  const temp = currentUnit === "fahrenheit"
    ? (value * 9 / 5) + 32
    : value;

  return `${Math.round(temp)}°${currentUnit === "fahrenheit" ? "F" : "C"}`;
}

function displayTime(value) {
  if (!value) return "--";

  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

async function loadWeather(city) {
  const cityName = city.trim();
  if (!cityName) return;

  $("cityName").textContent = "Searching...";

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) throw new Error("Could not search for that city.");

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Try another city name.");
    }

    const place = geoData.results[0];
    currentCity = place.name;

    const locationText = [place.name, place.country]
      .filter(Boolean)
      .join(", ");

    const forecastResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=5`
    );

    if (!forecastResponse.ok) {
      throw new Error("Weather data is unavailable.");
    }

    const data = await forecastResponse.json();
    currentWeather = data;

    $("cityName").textContent = locationText;
    renderWeather(data);

  } catch (error) {
    $("cityName").textContent = "Weather unavailable";
    alert(error.message);
  }
}

function renderWeather(data) {
  const current = data.current;
  const daily = data.daily;
  const [description, icon] = weatherInfo(current.weather_code);

  $("temperature").textContent =
    displayTemperature(current.temperature_2m);

  $("weatherIcon").textContent = icon;
  $("weatherDescription").textContent = description;

  $("feelsLike").textContent =
    displayTemperature(current.apparent_temperature);

  $("humidity").textContent = `${current.relative_humidity_2m}%`;
  $("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;

  $("sunrise").textContent = displayTime(daily.sunrise[0]);
  $("sunset").textContent = displayTime(daily.sunset[0]);

  const rain = daily.precipitation_probability_max?.[0] ?? 0;
  $("rainChance").textContent = `${rain}%`;

  $("tempRange").textContent =
    `${displayTemperature(daily.temperature_2m_min[0])} / ${displayTemperature(daily.temperature_2m_max[0])}`;

  $("detailHumidity").textContent = `${current.relative_humidity_2m}%`;
  $("detailWind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  $("detailFeels").textContent = displayTemperature(current.apparent_temperature);
  $("detailRain").textContent = `${rain}%`;
  $("detailSunrise").textContent = displayTime(daily.sunrise[0]);
  $("detailSunset").textContent = displayTime(daily.sunset[0]);

  renderForecast(data);
  renderHourly(data);
}

function renderForecast(data) {
  const daily = data.daily;

  const mini = $("miniForecast");
  const full = $("fullForecast");

  mini.innerHTML = "";
  full.innerHTML = "";

  daily.time.forEach((date, index) => {
    const day = new Date(date + "T12:00:00").toLocaleDateString("en", {
      weekday: "short"
    });

    const [description, icon] = weatherInfo(daily.weather_code[index]);

    const max = displayTemperature(daily.temperature_2m_max[index]);
    const min = displayTemperature(daily.temperature_2m_min[index]);

    const miniItem = document.createElement("div");
    miniItem.innerHTML = `
      <b>${day}</b>
      <span>${icon}</span>
      <strong>${max}/${min}</strong>
    `;
    mini.appendChild(miniItem);

    const fullItem = document.createElement("div");
    fullItem.className = "forecast-row";
    fullItem.innerHTML = `
      <span>${day} · ${date}</span>
      <span>${icon} ${description}</span>
      <strong>${max} / ${min}</strong>
    `;
    full.appendChild(fullItem);
  });
}

function renderHourly(data) {
  const container = $("hourlyForecast");
  container.innerHTML = "";

  const times = data.hourly.time;
  const temps = data.hourly.temperature_2m;
  const codes = data.hourly.weather_code;

  const now = new Date();
  let startIndex = times.findIndex(time => new Date(time) >= now);

  if (startIndex < 0) startIndex = 0;

  for (let i = startIndex; i < Math.min(startIndex + 12, times.length); i++) {
    const time = new Date(times[i]).toLocaleTimeString([], {
      hour: "numeric"
    });

    const [description, icon] = weatherInfo(codes[i]);

    const item = document.createElement("div");
    item.className = "hour-item";

    item.innerHTML = `
      <small>${time}</small>
      <span>${icon}</span>
      <strong>${displayTemperature(temps[i])}</strong>
      <small>${description}</small>
    `;

    container.appendChild(item);
  }
}

/* NAVIGATION */

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageName);
  });

  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.open);
  });
});

/* CITY SEARCH */

$("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  loadWeather($("citySearch").value);
});

/* SAVED CITIES */

document.querySelectorAll(".city-choice").forEach(button => {
  button.addEventListener("click", () => {
    $("citySearch").value = button.textContent.trim();
    loadWeather(button.textContent.trim());
    showPage("home");
  });
});

/* TEMPERATURE UNIT */

$("unitSelect").addEventListener("change", event => {
  currentUnit = event.target.value;

  if (currentWeather) {
    renderWeather(currentWeather);
  }
});

/* THEME */

function toggleTheme() {
  document.body.classList.toggle("light");
}

$("themeButton").addEventListener("click", toggleTheme);
$("settingsTheme").addEventListener("click", toggleTheme);

/* CHAT */

function addMessage(message, sender) {
  const container = $("chatMessages");
  const bubble = document.createElement("div");

  bubble.className = `message ${sender}-message`;
  bubble.textContent = message;

  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function getWeatherReply(message) {
  const question = message.toLowerCase();

  if (question.includes("rain")) {
    const rain = currentWeather?.daily?.precipitation_probability_max?.[0];

    return rain === undefined
      ? "Search for a city first so I can check its forecast."
      : `The forecast shows a maximum rain probability of ${rain}% today. Check the latest forecast before going out.`;
  }

  if (question.includes("wear") || question.includes("clothes")) {
    return "Check today's temperature and conditions. Light, comfortable clothes may be suitable on warm days. Take a raincoat or umbrella if rain is expected.";
  }

  if (question.includes("humidity")) {
    const humidity = currentWeather?.current?.relative_humidity_2m;

    return humidity === undefined
      ? "Humidity tells you how much water vapour is in the air."
      : `The current humidity in ${currentCity} is ${humidity}%. Humidity tells you how much water vapour is in the air.`;
  }

  if (question.includes("temperature") || question.includes("hot") || question.includes("cold")) {
    const temp = currentWeather?.current?.temperature_2m;

    return temp === undefined
      ? "Search for a city to see its current temperature."
      : `The current temperature in ${currentCity} is ${displayTemperature(temp)}.`;
  }

  if (question.includes("hello") || question.includes("hi")) {
    return "Hello! Welcome to WeatherWise. What would you like to know about the weather?";
  }

  return "I can help with basic weather questions. Try asking about temperature, rain, humidity or what to wear.";
}

$("chatForm").addEventListener("submit", event => {
  event.preventDefault();

  const input = $("chatInput");
  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  setTimeout(() => {
    addMessage(getWeatherReply(message), "bot");
  }, 350);
});

/* ASSISTANT QUESTIONS */

document.querySelectorAll("[data-question]").forEach(button => {
  button.addEventListener("click", () => {
    const question = button.dataset.question;

    showPage("chat");
    addMessage(question, "user");

    setTimeout(() => {
      addMessage(getWeatherReply(question), "bot");
    }, 350);
  });
});

/* OPEN CHAT */

document.querySelector(".open-chat").addEventListener("click", () => {
  showPage("chat");
});

/* START APP */

loadWeather("Yaounde");
