import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
 const [city,setCity]=useState('Yaoundé'), [weather,setWeather]=useState(null), [status,setStatus]=useState(''), [tab,setTab]=useState('Weather');
 async function search(e) {
  e.preventDefault(); setStatus('Loading...'); setWeather(null);
  try {
   const g=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(city)+'&count=1&language=en&format=json').then(r=>r.json());
   if(!g.results?.length) throw new Error('City not found. Try another name.');
   const p=g.results[0];
   const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`).then(r=>r.json());
   setWeather({name:p.name+(p.country?', '+p.country:''),current:w.current,high:w.daily.temperature_2m_max[0],low:w.daily.temperature_2m_min[0]}); setStatus('');
  } catch(err){setStatus(err.message||'Weather could not be loaded.');}
 }
 return <div className="shell"><header><div className="logo">🌍 WeatherBot <span>GLOBAL</span></div><p>Weather updates for a connected world</p></header>
 <main><section className="hero"><small>YOUR WORLD, AT A GLANCE</small><h1>Explore the weather<br/><em>around the world.</em></h1><p>Search for a city to see its latest weather conditions.</p>
 <form onSubmit={search}><input value={city} onChange={e=>setCity(e.target.value)} placeholder="Enter a city" aria-label="City"/><button>Check weather</button></form>
 {status&&<p className="status">{status}</p>}
 {weather&&<article><small>CURRENT WEATHER</small><h2>{weather.name}</h2><div className="temp">{Math.round(weather.current.temperature_2m)}°C</div><p>Feels like {Math.round(weather.current.apparent_temperature)}°C · Wind {weather.current.wind_speed_10m} km/h</p><div className="stats"><div><b>{weather.current.relative_humidity_2m}%</b><small>Humidity</small></div><div><b>{Math.round(weather.high)}°</b><small>High</small></div><div><b>{Math.round(weather.low)}°</b><small>Low</small></div></div></article>}</section>
 <nav>{['Weather','Explore','Community','Profile'].map(x=><button className={tab===x?'active':''} onClick={()=>setTab(x)} key={x}>{x}</button>)}</nav>
 <section className="panel"><h2>{tab}</h2>{tab==='Weather'?<p>Search for a city above to view its current weather.</p>:tab==='Explore'?<p>Discover weather in cities around the world. A live map can be added in a future version.</p>:tab==='Community'?<p>Community is a preview. Accounts, private chat, voice messages and notifications are not connected yet.</p>:<p>Profile is a preview. Secure accounts and avatar selection can be added next.</p>}</section></main>
 <footer>Weather data by Open-Meteo · WeatherBot Global</footer></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
