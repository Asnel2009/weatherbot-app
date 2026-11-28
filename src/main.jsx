
const $ = (id) => document.getElementById(id);
const IMAGE_SECTIONS = {
  home: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1600&q=90",
  explore: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=1600&q=90",
  assistant: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=90",
  alerts: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1600&q=90",
  account: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1600&q=90"
};
const screens = [...document.querySelectorAll(".screen")];
const navItems = [...document.querySelectorAll(".nav-item")];
let weather = null, chart = null, unit = "c";
const codeMap = {0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Foggy","🌫️"],48:["Rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌧️"],61:["Light rain","🌧️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],82:["Heavy showers","⛈️"],95:["Thunderstorm","⛈️"]};

function showScreen(id, updateHash=true) {
  const target = $(id);
  if (!target) return;
  target.scrollIntoView({behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth"});
  navItems.forEach(a => a.classList.toggle("selected", a.dataset.target === id));
  if (updateHash) history.replaceState(null, "", `#${id}`);
}
navItems.forEach(a => a.addEventListener("click", e => {e.preventDefault();showScreen(a.dataset.target);}));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && entry.intersectionRatio > .55) {
      navItems.forEach(a => a.classList.toggle("selected", a.dataset.target === entry.target.id));
      history.replaceState(null, "", `#${entry.target.id}`);
    }
  });
}, {root:$("feed"),threshold:[.55,.75]});
screens.forEach(s => observer.observe(s));
if (location.hash && $(location.hash.slice(1))) setTimeout(()=>showScreen(location.hash.slice(1),false),80);

function displayTemp(value) { return `${Math.round(unit === "f" ? value*9/5+32 : value)}°`; }
function weatherDescription(code) { return codeMap[code] || ["Variable conditions","🌤️"]; }
function renderWeather(data, place) {
  weather = data;
  const current = data.current, daily = data.daily;
  const [condition, icon] = weatherDescription(current.weather_code);
  $("home-temp").textContent = displayTemp(current.temperature_2m);
  $("home-condition").textContent = condition;
  $("home-icon").textContent = icon;
  $("home-place").textContent = `📍 ${place}`;
  $("feels").textContent = displayTemp(current.apparent_temperature);
  $("humidity").textContent = `${current.relative_humidity_2m}%`;
  $("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  $("rain").textContent = `${Math.round(daily.precipitation_probability_max?.[0] ?? 0)}%`;
  $("saved-place").textContent = place;
  const max = daily.temperature_2m_max || [], min = daily.temperature_2m_min || [];
  $("forecast-list").innerHTML = daily.time.slice(0,5).map((day,i)=>{
    const d = new Date(`${day}T12:00:00`);
    const label = i===0 ? "Today" : d.toLocaleDateString(undefined,{weekday:"short"});
    const [desc,emoji] = weatherDescription(daily.weather_code[i]);
    return `<div class="forecast-row"><span class="day">${label}</span><span class="forecast-icon" title="${desc}">${emoji}</span><span class="range">${displayTemp(max[i])} / ${displayTemp(min[i])}</span></div>`;
  }).join("");
  const rainy = (daily.precipitation_probability_max?.[0] || 0) >= 45;
  $("weather-tip").textContent = rainy ? "Rain may be around today. Consider carrying an umbrella if you are heading out." : "Conditions look relatively settled. Check the forecast again before longer trips.";
  $("alert-title").textContent = rainy ? "Rain may be possible" : `${condition} today`;
  $("alert-copy").textContent = rainy ? `The forecast shows up to ${Math.round(daily.precipitation_probability_max[0])}% precipitation probability today.` : "No high rain probability is showing in today's forecast. Conditions can still change.";
  drawChart(daily);
}
function drawChart(daily) {
  if (!window.Chart) return;
  const labels = daily.time.slice(0,5).map((d,i)=>i===0?"Today":new Date(`${d}T12:00:00`).toLocaleDateString(undefined,{weekday:"short"}));
  const ctx = $("weatherChart").getContext("2d");
  if (chart) chart.destroy();
  chart = new Chart(ctx,{type:"line",data:{labels,datasets:[{label:"High",data:daily.temperature_2m_max.slice(0,5),borderColor:"#ffe0a1",backgroundColor:"rgba(255,224,161,.14)",fill:true,tension:.38,pointRadius:3},{label:"Low",data:daily.temperature_2m_min.slice(0,5),borderColor:"#a9e1e8",backgroundColor:"transparent",tension:.38,pointRadius:3}]},options:{maintainAspectRatio:false,plugins:{legend:{labels:{color:"#fff",boxWidth:10,font:{size:10}}}},scales:{x:{ticks:{color:"rgba(255,255,255,.8)",font:{size:9}},grid:{display:false}},y:{ticks:{color:"rgba(255,255,255,.8)",font:{size:9},callback:v=>displayTemp(v)},grid:{color:"rgba(255,255,255,.12)"}}}}});
}
async function loadWeather(lat=3.848,lon=11.502) {
  $("home-condition").textContent="Updating forecast…";
  try {
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=5&timezone=auto`;
    const response=await fetch(url);
    if(!response.ok) throw new Error("Weather service unavailable");
    const data=await response.json();
    const place = lat===3.848 && lon===11.502 ? "Yaoundé, Cameroon" : "Your current location";
    renderWeather(data,place);
  } catch(err) {
    $("home-condition").textContent="Weather unavailable";
    $("home-place").textContent="Please check your internet connection and refresh.";
    $("forecast-list").innerHTML='<p class="muted">Forecast could not be loaded right now.</p>';
    $("alert-title").textContent="Unable to update";
    $("alert-copy").textContent="Please try refreshing when your connection is available.";
  }
}
function addMessage(text,who) {
  const el=document.createElement("div");el.className=`message ${who}`;el.textContent=text;
  $("chat-messages").appendChild(el);$("chat-messages").scrollTop=$("chat-messages").scrollHeight;
}
function assistantReply(question) {
  const q=question.toLowerCase();
  if(!weather) return "I’m still waiting for the latest forecast. Please try again in a moment.";
  const chance=Math.round(weather.daily.precipitation_probability_max[0]||0);
  const [desc]=weatherDescription(weather.current.weather_code);
  if(q.includes("umbrella")||q.includes("rain")) return chance>=40 ? `Rain is possible today, with a forecast probability of about ${chance}%. Carrying an umbrella could be a sensible choice.` : `The forecast shows about ${chance}% precipitation probability today. Rain looks less likely, but forecasts can change.`;
  if(q.includes("wear")||q.includes("clothes")) return `It is currently ${displayTemp(weather.current.temperature_2m)} with ${desc.toLowerCase()} conditions. Choose comfortable clothes for the temperature and check again before leaving.`;
  if(q.includes("temperature")||q.includes("hot")||q.includes("cold")) return `The current temperature is ${displayTemp(weather.current.temperature_2m)}, and it feels like ${displayTemp(weather.current.apparent_temperature)}.`;
  return `Today's weather is ${desc.toLowerCase()}, around ${displayTemp(weather.current.temperature_2m)}. The rain probability is about ${chance}%. Ask me about rain, temperature or what to wear.`;
}
function sendChat(text) {
  const value=text.trim();if(!value)return;
  addMessage(value,"user");$("chat-input").value="";
  setTimeout(()=>addMessage(assistantReply(value),"bot"),220);
}
$("chat-form").addEventListener("submit",e=>{e.preventDefault();sendChat($("chat-input").value);});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>sendChat(b.dataset.prompt)));
$("refresh-weather").addEventListener("click",()=>loadWeather());
$("units-select").addEventListener("change",e=>{unit=e.target.value;if(weather)renderWeather(weather,$("home-place").textContent.replace("📍 ",""));});
$("name-input").addEventListener("input",e=>{$("profile-name").textContent=e.target.value.trim()||"Sky Explorer";});
$("save-profile").addEventListener("click",()=>{const name=$("name-input").value.trim()||"Sky Explorer";$("profile-name").textContent=name;$("save-profile").textContent="Saved ✓";setTimeout(()=>$("save-profile").textContent="Save preferences",1600);});
$("motion-toggle").addEventListener("change",e=>document.body.classList.toggle("reduce-motion",e.target.checked));
$("rain-toggle").addEventListener("change",e=>{if(!e.target.checked)$("alert-copy").textContent="Rain reminders are switched off in your preferences.";});
$("brief-toggle").addEventListener("change",e=>{if(!e.target.checked)$("alert-title").textContent="Daily brief paused";});
if(navigator.geolocation) navigator.geolocation.getCurrentPosition(pos=>loadWeather(pos.coords.latitude,pos.coords.longitude),()=>loadWeather(),{timeout:5000});
else loadWeather();
