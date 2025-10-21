// Tab handling
const currentTab = document.getElementById("tab-current");
const forecastTab = document.getElementById("tab-forecast");
const panelCurrent = document.getElementById("panel-current");
const panelForecast = document.getElementById("panel-forecast");

function selectTab(which) {
  const isCurrent = which === "current";
  currentTab.setAttribute("aria-selected", isCurrent ? "true" : "false");
  forecastTab.setAttribute("aria-selected", !isCurrent ? "true" : "false");
  panelCurrent.hidden = !isCurrent;
  panelForecast.hidden = isCurrent;
}
currentTab.addEventListener("click", () => selectTab("current"));
forecastTab.addEventListener("click", () => selectTab("forecast"));

// Elements
const latEl = document.getElementById("lat");
const lonEl = document.getElementById("lon");
const currentBtn = document.getElementById("btn-current");
const currentCard = document.getElementById("current-card");

const daysEl = document.getElementById("days");
const forecastBtn = document.getElementById("btn-forecast");
const forecastList = document.getElementById("forecast-list");

// API helpers
const OMD = "https://api.open-meteo.com/v1/forecast";

/** Current weather (endpoint 1) */
async function fetchCurrent(lat, lon) {
  const url = `${OMD}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Open-Meteo current fetch failed");
  return res.json();
}

/** Daily forecast (endpoint 2) */
async function fetchForecast(lat, lon, days = 5) {
  const url = `${OMD}?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=${days}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Open-Meteo forecast fetch failed");
  return res.json();
}

// Actions
currentBtn.addEventListener("click", async () => {
  const lat = parseFloat(latEl.value);
  const lon = parseFloat(lonEl.value);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    currentCard.textContent = "Enter a valid latitude/longitude.";
    return;
  }
  currentCard.textContent = "Loading current conditions…";
  try {
    const data = await fetchCurrent(lat, lon);
    const c = data.current;
    currentCard.innerHTML = `
      <div><strong>Temp:</strong> ${c.temperature_2m} °C</div>
      <div><strong>Humidity:</strong> ${c.relative_humidity_2m} %</div>
      <div><strong>Wind:</strong> ${c.wind_speed_10m} m/s</div>
    `;
  } catch (e) {
    console.error(e);
    currentCard.textContent = "Could not load current conditions.";
  }
});

forecastBtn.addEventListener("click", async () => {
  const lat = parseFloat(latEl.value);
  const lon = parseFloat(lonEl.value);
  const days = Math.max(1, Math.min(7, parseInt(daysEl.value, 10) || 5));
  forecastList.innerHTML = "<li class='card'>Loading forecast…</li>";
  try {
    const data = await fetchForecast(lat, lon, days);
    const d = data.daily;
    forecastList.innerHTML = "";
    for (let i = 0; i < d.time.length; i++) {
      const li = document.createElement("li");
      li.className = "card";
      li.innerHTML = `
        <div><strong>${d.time[i]}</strong></div>
        <div>Max: ${d.temperature_2m_max[i]} °C</div>
        <div>Min: ${d.temperature_2m_min[i]} °C</div>
        <div>Precip: ${d.precipitation_sum[i]} mm</div>
      `;
      forecastList.appendChild(li);
    }
  } catch (e) {
    console.error(e);
    forecastList.innerHTML = "<li class='card'>Could not load forecast.</li>";
  }
});
