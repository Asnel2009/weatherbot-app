import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [city, setCity] = React.useState('Yaoundé');
  const [weather, setWeather] = React.useState(null);
  const [error, setError] = React.useState('');
  const [tab, setTab] = React.useState('Weather');
  async function search(e) {
    e.preventDefault(); setError(''); setWeather(null);
    try {
      const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`).then(r=>r.json());
      if (!geo.results?.length) throw new Error('City not found. Try another spelling.');
      const p = geo.results[0];
      const data = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`).then(r=>r.json());
      setWeather({place:`${p.name}${p.country ? ', '+p.country : ''}`, ...data});
    } catch(err) { setError(err.message || 'Could not load weather. Please try again.'); }
  }
  return <main>
    <header><div className="brand">🌍 WeatherBot <span>GLOBAL</span></div><p>Weather, worldwide. Community, everywhere.</p></header>
    <section className="hero">
      <div className="eyebrow">YOUR WORLD, AT A GLANCE</div><h1>Explore the weather<br/><em>around the world.</em></h1>
      <p>Search a city to see current conditions and the forecast.</p>
      <form onSubmit={search}><input value={city} onChange={e=>setCity(e.target.value)} placeholder="Enter a city" aria-label="City"/><button>Check weather</button></form>
      {error && <p className="error">{error}</p>}
      {weather && <div className="weather">
        <h2>{weather.place}</h2><div className="temp">{Math.round(weather.current.temperature_2m)}°C</div>
        <p>Feels like {Math.round(weather.current.apparent_temperature)}°C · Wind {weather.current.wind_speed_10m} km/h</p>
        <div className="stats"><div><b>{weather.current.relative_humidity_2m}%</b><small>Humidity</small></div><div><b>{Math.round(weather.daily.temperature_2m_max[0])}°</b><small>High</small></div><div><b>{Math.round(weather.daily.temperature_2m_min[0])}°</b><small>Low</small></div></div>
      </div>}
    </section>
    <nav>{['Weather','Explore','Community','Profile'].map(t=><button className={tab===t?'active':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</nav>
    <section className="panel"><h2>{tab}</h2>{tab==='Weather' ? <p>Search for a city above to get its latest weather.</p> : tab==='Explore' ? <p>Discover weather in cities across the globe. More map features can be added next.</p> : tab==='Community' ? <p>Community posting and messaging are not connected in this starter version.</p> : <p>Profile and account creation can be added with a secure authentication service.</p>}</section>
    <footer>Weather data by Open-Meteo · WeatherBot Global</footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
