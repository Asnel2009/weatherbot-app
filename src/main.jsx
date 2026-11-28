
const feed = document.querySelector(".feed");
const screens = document.querySelectorAll(".screen");
const navItems = document.querySelectorAll(".nav-item");

let weatherData = null;
let chart = null;
let temperatureUnit = "celsius";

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
  61: ["Light rain", "🌧️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "🌨️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm", "⛈️"],
  99: ["Strong thunderstorm", "⛈️"]
};

function convertTemperature(value) {
  if (value === null || value === undefined) return "--";
  return temperatureUnit === "fahrenheit"
    ? Math.round((value * 9 / 5) + 32)
    : Math.round(value);
}

function temperatureLabel(value) {
  return `${convertTemperature(value)}°${temperatureUnit === "celsius" ? "C" : "F"}`;
}

function weatherInfo(code) {
  return weatherDescriptions[code] || ["Variable weather", "🌤️"];
}

/* NAVIGATION */

navItems.forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);
    target.scrollIntoView({ behavior: "smooth" });
  });
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(item => {
        item.classList.toggle(
          "active",
          item.dataset.target === entry.target.id
        );
      });
    }
  });
}, {
  root: feed,
  threshold: 0.6
});

screens.forEach(screen => observer.observe(screen));

/* WEATHER */

async function loadWeather(latitude, longitude, locationName) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");

  url.search = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "5"
  });

  document.getElementById("location").textContent = locationName;
  document.getElementById("condition").textContent = "Loading...";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather service unavailable");
    }

    weatherData = await response.json();
    renderWeather();
  } catch (error) {
    document.getElementById("condition").textContent =
      "Weather unavailable";
    document.getElementById("description").textContent =
      "Please check your internet connection and try again.";
    document.getElementById("alertSummary").textContent =
      "Weather information could not be loaded.";
    console.error(error);
  }
}

function renderWeather() {
  if (!weatherData) return;

  const current = weatherData.current;
  const daily = weatherData.daily;
  const [condition, icon] = weatherInfo(current.weather_code);

  document.getElementById("temperature").textContent =
    temperatureLabel(current.temperature_2m);

  document.getElementById("condition").textContent = condition;
  document.getElementById("description").textContent =
    `Updated weather conditions for ${weatherData.timezone.replaceAll("_", " ")}`;

  document.getElementById("weatherIcon").textContent = icon;
  document.getElementById("humidity").textContent =
    `${current.relative_humidity_2m}%`;

  document.getElementById("wind").textContent =
    `${Math.round(current.wind_speed_10m)} km/h`;

  document.getElementById("feels").textContent =
    temperatureLabel(current.apparent_temperature);

  document.getElementById("uv").textContent =
    daily.uv_index_max?.[0] ?? "--";

  document.getElementById("alertSummary").textContent =
    `${condition}. Current temperature: ${temperatureLabel(current.temperature_2m)}. Rain probability today: ${daily.precipitation_probability_max?.[0] ?? "--"}%.`;

  const tip = current.precipitation > 0
    ? "Rain is currently being reported. Consider carrying an umbrella."
    : current.temperature_2m >= 30
      ? "It is warm today. Stay hydrated and take breaks in the shade."
      : "Check the forecast before heading out and enjoy your day.";

  document.getElementById("weatherTip").textContent = tip;

  renderForecast();
  renderChart();
}

function renderForecast() {
  const daily = weatherData.daily;
  const container = document.getElementById("forecastList");

  container.innerHTML = "";

  daily.time.forEach((date, index) => {
    const [condition, icon] = weatherInfo(daily.weather_code[index]);

    const row = document.createElement("div");
    row.className = "forecast-row";

    const day = new Date(date + "T12:00:00").toLocaleDateString(
      undefined,
      { weekday: "short" }
    );

    const label = document.createElement("span");
    label.className = "forecast-day";
    label.textContent = index === 0 ? "Today" : day;

    const weather = document.createElement("span");
    weather.className = "forecast-icon";
    weather.textContent = icon;
    weather.title = condition;

    const temperatures = document.createElement("strong");
    temperatures.className = "forecast-temp";
    temperatures.textContent =
      `${temperatureLabel(daily.temperature_2m_max[index])} / ${temperatureLabel(daily.temperature_2m_min[index])}`;

    row.append(label, weather, temperatures);
    container.appendChild(row);
  });
}

function renderChart() {
  const daily = weatherData.daily;
  const canvas = document.getElementById("weatherChart");

  const labels = daily.time.map(date =>
    new Date(date + "T12:00:00").toLocaleDateString(
      undefined,
      { weekday: "short" }
    )
  );

  if (chart) chart.destroy();

  chart = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Maximum temperature",
          data: daily.temperature_2m_max.map(convertTemperature),
          borderColor: "#ffe28a",
          backgroundColor: "rgba(255,226,138,.15)",
          fill: true,
          tension: .4
        },
        {
          label: "Minimum temperature",
          data: daily.temperature_2m_min.map(convertTemperature),
          borderColor: "#a9e7ff",
          backgroundColor: "rgba(169,231,255,.1)",
          fill: false,
          tension: .4
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: { color: "#ffffff" }
        }
      },
      scales: {
        x: {
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,.1)" }
        },
        y: {
          ticks: {
            color: "#ffffff",
            callback: value =>
              `${value}°${temperatureUnit === "celsius" ? "C" : "F"}`
          },
          grid: { color: "rgba(255,255,255,.1)" }
        }
      }
    }
  });
}

/* LOCATION */

function startWeather() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      position => {
        loadWeather(
          position.coords.latitude,
          position.coords.longitude,
          "Your current location"
        );
      },
      () => {
        loadWeather(3.848, 11.502, "Yaounde, Cameroon");
      },
      { timeout: 8000 }
    );
  } else {
    loadWeather(3.848, 11.502, "Yaounde, Cameroon");
  }
}

document.getElementById("refreshWeather").addEventListener("click", startWeather);

/* CHAT DEMO */

const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");

function addMessage(message, type) {
  const bubble = document.createElement("div");
  bubble.className = `message ${type}-message`;
  bubble.textContent = message;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function assistantReply(question) {
  const text = question.toLowerCase();

  if (!weatherData) {
    return "Please wait while I load the latest weather information.";
  }

  const current = weatherData.current;
  const condition = weatherInfo(current.weather_code)[0];

  if (text.includes("rain")) {
    const chance = weatherData.daily.precipitation_probability_max?.[0];
    return `The current condition is ${condition}. Today's maximum rain probability is ${chance ?? "not available"}%.`;
  }

  if (text.includes("wear") || text.includes("clothes")) {
    if (current.temperature_2m >= 28) {
      return "It is warm. Light, comfortable clothing may be suitable.";
    }
    if (current.temperature_2m <= 18) {
      return "It is cool. Consider taking a light jacket.";
    }
    return "The temperature is moderate. Comfortable everyday clothing should work.";
  }

  if (text.includes("temperature") || text.includes("hot") || text.includes("cold")) {
    return `The current temperature is ${temperatureLabel(current.temperature_2m)}, and it feels like ${temperatureLabel(current.apparent_temperature)}.`;
  }

  if (text.includes("weather") || text.includes("today")) {
    return `Today's weather is ${condition}, with a temperature of ${temperatureLabel(current.temperature_2m)} and wind speed of ${Math.round(current.wind_speed_10m)} km/h.`;
  }

  return "I can help with today's weather, temperature, rain chances, and clothing suggestions. What would you like to know?";
}

function sendChat() {
  const question = chatInput.value.trim();
  if (!question) return;

  addMessage(question, "user");
  chatInput.value = "";

  setTimeout(() => {
    addMessage(assistantReply(question), "bot");
  }, 400);
}

document.getElementById("sendMessage").addEventListener("click", sendChat);

chatInput.addEventListener("keydown", event => {
  if (event.key === "Enter") sendChat();
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    chatInput.value = button.dataset.question;
    sendChat();
  });
});

/* ACCOUNT */

const nameInput = document.getElementById("userName");
const profileHeading = document.getElementById("profileHeading");

document.getElementById("saveProfile").addEventListener("click", () => {
  const name = nameInput.value.trim();
  profileHeading.textContent = name || "Your profile";
});

document.getElementById("unitSelect").addEventListener("change", event => {
  temperatureUnit = event.target.value;
  renderWeather();
});

/* START */

startWeather();
