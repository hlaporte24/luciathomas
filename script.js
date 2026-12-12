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

async function updateWeatherImage(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=weather_code,is_day`;

  const res = await fetch(url);
  const data = await res.json();

  const { weather_code, is_day } = data.current;
  const condition = pickCondition(weather_code, is_day === 1);

  document.getElementById("weather-img").src = WEATHER_IMAGES[condition];
}

function init() {
  // fallback if the visitor declines location access
  const fallback = { lat: 38.627003, lon: -90.199402 }; // St. Louis, MO

  if (!navigator.geolocation) {
    updateWeatherImage(fallback.lat, fallback.lon);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => updateWeatherImage(pos.coords.latitude, pos.coords.longitude),
    () => updateWeatherImage(fallback.lat, fallback.lon)
  );
}

init();

function testWeather(code, isDay) {
  const condition = pickCondition(code, isDay);
  document.getElementById("weather-img").src = WEATHER_IMAGES[condition];
  console.log(condition);
}