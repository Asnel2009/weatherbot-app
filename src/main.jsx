
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --white: #fff;
  --glass: rgba(255, 255, 255, .16);
  --border: rgba(255, 255, 255, .28);
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: "DM Sans", sans-serif;
  color: var(--white);
  background: #102c45;
  overflow: hidden;
}

.feed {
  height: 100dvh;
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
}

.feed::-webkit-scrollbar {
  display: none;
}

.screen {
  min-height: 100dvh;
  height: 100dvh;
  position: relative;
  overflow-y: auto;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  padding: 25px 20px 115px;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}

.screen::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(5, 18, 35, .30),
    rgba(5, 18, 35, .56)
  );
  pointer-events: none;
}

.screen-content {
  position: relative;
  z-index: 1;
  width: min(100%, 650px);
  margin: 0 auto;
}

/* FIVE DIFFERENT ONLINE BACKGROUND PHOTOS */

.home {
  background-image: url("https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1600&q=90");
}

.explore {
  background-image: url("https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=1600&q=90");
}

.assistant {
  background-image: url("https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=90");
}

.alerts {
  background-image: url("https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1600&q=90");
}

.account {
  background-image: url("https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1600&q=90");
}

/* COMMON ELEMENTS */

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 35px;
}

.brand {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -.5px;
}

.live-label,
.small-tag {
  font-size: 10px;
  letter-spacing: 1px;
  font-weight: 800;
}

.live-label {
  color: #b9ffda;
}

.glass {
  background: var(--glass);
  border: 1px solid var(--border);
  border-radius: 24px;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 12px 35px rgba(0, 0, 0, .15);
}

.small-tag {
  padding: 9px 12px;
  border-radius: 30px;
  background: rgba(255, 255, 255, .17);
}

.eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
  opacity: .8;
  margin-bottom: 10px;
}

.section-heading {
  margin: 25px 0;
}

.section-heading h1,
.assistant-intro h1 {
  font-size: clamp(30px, 7vw, 43px);
  line-height: 1.08;
  margin-bottom: 12px;
}

.section-heading > p:last-child,
.assistant-intro > p:last-child {
  line-height: 1.6;
  color: rgba(255, 255, 255, .85);
}

/* HOME */

.weather-main {
  padding: 28px;
  text-align: center;
  position: relative;
  margin-top: 45px;
}

.temperature {
  font-size: clamp(75px, 20vw, 115px);
  line-height: 1;
  font-weight: 800;
  letter-spacing: -7px;
  margin: 12px 0;
}

.weather-main h1 {
  font-size: 23px;
}

.weather-main > p:last-of-type {
  margin-top: 8px;
  opacity: .8;
}

.weather-icon {
  font-size: 60px;
  margin-top: 12px;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 18px 0;
}

.detail-card {
  padding: 17px;
}

.detail-card span {
  font-size: 23px;
}

.detail-card p {
  font-size: 12px;
  opacity: .8;
  margin: 7px 0;
}

.detail-card strong {
  font-size: 19px;
}

/* BUTTONS */

.primary-button {
  border: 0;
  border-radius: 30px;
  background: white;
  color: #17364d;
  padding: 14px 22px;
  font-weight: 800;
  font-family: inherit;
  cursor: pointer;
}

.home .primary-button {
  width: 100%;
}

/* EXPLORE */

.chart-card,
.forecast-card,
.tip-card,
.settings-card {
  padding: 22px;
  margin: 15px 0;
}

.chart-card h2,
.forecast-card h2,
.settings-card h2 {
  font-size: 18px;
  margin-bottom: 7px;
}

.chart-card > p {
  opacity: .75;
  font-size: 13px;
  margin-bottom: 15px;
}

.chart-card canvas {
  width: 100% !important;
  max-height: 190px;
}

.forecast-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 0;
  border-bottom: 1px solid rgba(255,255,255,.18);
}

.forecast-row:last-child {
  border-bottom: 0;
}

.forecast-day {
  width: 85px;
  font-weight: 600;
}

.forecast-icon {
  font-size: 22px;
}

.forecast-temp {
  font-weight: 700;
}

.tip-card {
  display: flex;
  gap: 15px;
  align-items: center;
}

.tip-card > span {
  font-size: 32px;
}

.tip-card h3 {
  margin-bottom: 5px;
}

.tip-card p {
  font-size: 13px;
  line-height: 1.5;
  opacity: .85;
}

/* ASSISTANT */

.assistant-intro {
  text-align: center;
  margin: 30px 0;
}

.assistant-avatar {
  font-size: 60px;
  margin-bottom: 15px;
}

.chat-panel {
  padding: 16px;
}

.chat-messages {
  height: 230px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 5px;
}

.message {
  max-width: 88%;
  padding: 13px 15px;
  border-radius: 17px;
  font-size: 14px;
  line-height: 1.5;
}

.bot-message {
  align-self: flex-start;
  background: rgba(255,255,255,.2);
}

.user-message {
  align-self: flex-end;
  background: white;
  color: #17364d;
}

.chat-input-row {
  display: flex;
  gap: 8px;
  margin-top: 15px;
}

.chat-input-row input {
  flex: 1;
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 30px;
  background: rgba(255,255,255,.15);
  color: white;
  outline: none;
}

.chat-input-row input::placeholder {
  color: rgba(255,255,255,.75);
}

.chat-input-row button {
  border: none;
  border-radius: 50%;
  width: 47px;
  height: 47px;
  font-size: 19px;
  cursor: pointer;
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 15px;
}

.suggestion {
  border: 1px solid var(--border);
  background: rgba(255,255,255,.16);
  color: white;
  border-radius: 25px;
  padding: 10px 13px;
  font-size: 12px;
  cursor: pointer;
}

/* ALERTS */

.alert-main {
  padding: 24px;
  display: flex;
  gap: 18px;
  align-items: center;
  margin: 20px 0;
}

.alert-symbol {
  font-size: 40px;
}

.alert-main h2 {
  margin-bottom: 7px;
}

.alert-main p {
  font-size: 13px;
  line-height: 1.5;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 17px 0;
  border-bottom: 1px solid rgba(255,255,255,.17);
}

.setting-row:last-child {
  border-bottom: 0;
}

.setting-row span {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.setting-row small {
  font-size: 11px;
  opacity: .75;
}

.setting-row input {
  width: 20px;
  height: 20px;
  accent-color: #b5f4d6;
}

.footnote {
  font-size: 11px;
  opacity: .75;
  line-height: 1.5;
}

/* ACCOUNT */

.profile-card {
  text-align: center;
  padding: 30px 20px;
  margin: 25px 0;
}

.profile-avatar {
  width: 85px;
  height: 85px;
  border-radius: 50%;
  background: rgba(255,255,255,.2);
  display: grid;
  place-items: center;
  font-size: 40px;
  margin: 0 auto 20px;
}

.profile-card h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.profile-card > p:last-child {
  opacity: .8;
  font-size: 13px;
}

.field-label {
  display: block;
  margin: 15px 0 8px;
  font-size: 13px;
}

.profile-input {
  width: 100%;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: rgba(255,255,255,.13);
  color: white;
  outline: none;
  font-family: inherit;
  margin-bottom: 15px;
}

.profile-input option {
  color: #17364d;
}

.settings-card .primary-button {
  width: 100%;
}

.about-card {
  padding: 20px;
  margin-top: 15px;
}

.about-card h3 {
  margin-bottom: 10px;
}

.about-card p,
.about-card small {
  font-size: 13px;
  line-height: 1.6;
  opacity: .85;
}

/* BOTTOM NAVIGATION */

.bottom-nav {
  position: fixed;
  z-index: 20;
  bottom: 0;
  left: 0;
  width: 100%;
  min-height: 75px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 8px 5px max(8px, env(safe-area-inset-bottom));
  background: rgba(10, 25, 42, .83);
  border-top: 1px solid rgba(255,255,255,.2);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.nav-item {
  flex: 1;
  border: 0;
  background: transparent;
  color: rgba(255,255,255,.68);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  font-family: inherit;
}

.nav-item span {
  font-size: 22px;
}

.nav-item small {
  font-size: 10px;
  font-weight: 700;
}

.nav-item.active {
  color: white;
}

.nav-item.active span {
  transform: scale(1.15);
  text-shadow: 0 0 15px rgba(255,255,255,.8);
}

button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

@media (min-width: 700px) {
  .screen {
    padding-top: 35px;
  }

  .weather-details {
    grid-template-columns: repeat(4, 1fr);
  }

  .weather-main {
    margin-top: 60px;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
