// ---------- weather character ----------
// Uses two free APIs, no keys needed:
//   Open-Meteo (weather)        https://open-meteo.com
//   BigDataCloud (city name)    https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api

const IMG = "https://pub-83371b9fc7a2471baad780efd2d1d36e.r2.dev/images/apicharacters/";

const WEATHER_IMAGES = {
  sunday:     IMG + "sunday.png",
  sunnight:   IMG + "sunnight.png",
  cloudday:   IMG + "cloudday.png",
  cloudnight: IMG + "cloudnight.png",
  rainday:    IMG + "rainday.png",
  rainnight:  IMG + "rainnight.png",
  snowday:    IMG + "snowday.png",
  snownight:  IMG + "snownight.png"
};

// WMO weather code -> words
const WEATHER_TEXT = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 48: "Foggy",
  51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  56: "Freezing drizzle", 57: "Freezing drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Rain showers", 81: "Rain showers", 82: "Heavy rain showers",
  85: "Snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with hail"
};

// what the character says for each image
const QUIPS = {
  sunday:     "Perfect day to draw outside.",
  sunnight:   "Clear skies. Good night for stargazing.",
  cloudday:   "Cozy gray skies. A studio day.",
  cloudnight: "Cloudy night. Time to stay in and sketch.",
  rainday:    "Rainy. Umbrella time.",
  rainnight:  "Rainy night. Tea and a sketchbook.",
  snowday:    "Snow day! Scarves out.",
  snownight:  "Snowy night. Stay warm."
};

const FALLBACK = { lat: 38.627003, lon: -90.199402, city: "St. Louis" };

const els = {
  btn:   document.getElementById("weather-btn"),
  img:   document.getElementById("weather-img"),
  popup: document.getElementById("weather-popup"),
  city:  document.getElementById("weather-city"),
  temp:  document.getElementById("weather-temp"),
  desc:  document.getElementById("weather-desc"),
  quip:  document.getElementById("weather-quip")
};

// Turn Open-Meteo's WMO weather code + is_day into one of the keys above
function pickCondition(code, isDay) {
  const snow = [71, 73, 75, 77, 85, 86];
  const rain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

  if (snow.includes(code)) return isDay ? "snowday" : "snownight";
  if (rain.includes(code)) return isDay ? "rainday" : "rainnight";

  const clear = code === 0 || code === 1;   // clear / mainly clear
  if (isDay) return clear ? "sunday" : "cloudday";
  return clear ? "sunnight" : "cloudnight";
}

// ---- temperature, with a click-to-switch F / C ----
let tempF = null;
let useF = true;

function renderTemp() {
  if (tempF === null || !els.temp) return;
  els.temp.textContent = useF
    ? `${Math.round(tempF)}°F`
    : `${Math.round((tempF - 32) * 5 / 9)}°C`;
}

// ---- put the weather on the page ----
function applyWeather({ code, isDay, temp, place }) {
  const condition = pickCondition(code, isDay);
  const description = WEATHER_TEXT[code] || "Unknown conditions";

  els.img.src = WEATHER_IMAGES[condition];
  els.img.alt = `${description} in ${place || "your area"}`;

  if (els.popup) {
    els.city.textContent = place || "Your area";
    tempF = temp;
    renderTemp();
    els.desc.textContent = description;
    els.quip.textContent = QUIPS[condition];
  }
  return condition;
}

async function getCity(lat, lon) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client` +
      `?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    const d = await res.json();
    return d.city || d.locality || d.principalSubdivision || "";
  } catch (err) {
    return "";
  }
}

async function loadWeather(lat, lon, knownCity) {
  if (!els.img) return;
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=weather_code,is_day,temperature_2m` +
      `&temperature_unit=fahrenheit`;

    const [res, place] = await Promise.all([
      fetch(url),
      knownCity ? knownCity : getCity(lat, lon)
    ]);
    if (!res.ok) throw new Error("weather request failed");

    const c = (await res.json()).current;
    applyWeather({
      code: c.weather_code,
      isDay: c.is_day === 1,
      temp: c.temperature_2m,
      place
    });
  } catch (err) {
    if (els.desc) els.desc.textContent = "Couldn't reach the weather service right now.";
  }
}

function initWeather() {
  if (!els.img) return;

  if (!navigator.geolocation) {
    loadWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.city);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => loadWeather(pos.coords.latitude, pos.coords.longitude),
    () => loadWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.city),
    { timeout: 8000 }
  );
}

// ---- popup open / close ----
function setPopup(open) {
  if (!els.popup) return;
  els.popup.hidden = !open;
  els.btn.setAttribute("aria-expanded", String(open));
}

if (els.btn && els.popup) {
  els.btn.addEventListener("click", () => setPopup(els.popup.hidden));

  // click the temperature to switch between F and C
  els.temp.addEventListener("click", () => {
    useF = !useF;
    renderTemp();
  });

  // click anywhere else, or press Esc, to close
  document.addEventListener("click", e => {
    if (!e.target.closest(".weather-widget")) setPopup(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") setPopup(false);
  });
}

initWeather();

// for testing in the browser console, e.g. testWeather(71, false)
function testWeather(code, isDay) {
  const condition = applyWeather({ code, isDay, temp: 72, place: "Test City" });
  console.log(condition);
}