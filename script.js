const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const message = document.getElementById("message");
const weatherContent = document.getElementById("weather-content");
const forecastList = document.getElementById("forecast-list");

const weatherTypes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Freezing drizzle", "🌧️"],
  61: ["Light rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "❄️"], 75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "🌨️"], 80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"],
  82: ["Heavy rain showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
  ес: ["Thunderstorm", "⛈️"], 95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Thunderstorm with hail", "⛈️"]
};

function weatherInfo(code) {
  return weatherTypes[code] || ["Weather conditions", "🌡️"];
}
function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}
function formatDay(dateString, options = { weekday: "short" }) {
  return new Intl.DateTimeFormat("en", options).format(new Date(`${dateString}T12:00:00`));
}
function safeNumber(value, suffix = "") {
  return Number.isFinite(value) ? `${Math.round(value)}${suffix}` : `—${suffix}`;
}

async function getCoordinates(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("City search service is unavailable. Please try again.");
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling and try another city.");
  }
  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude, longitude, current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto", forecast_days: "5"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather service is unavailable. Please try again later.");
  return response.json();
}

function renderCurrent(place, data) {
  const current = data.current;
  const [description, icon] = weatherInfo(current.weather_code);
  document.getElementById("city-name").textContent = [place.name, place.admin1, place.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
  document.getElementById("current-date").textContent = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  document.getElementById("weather-description").textContent = description;
  document.getElementById("current-icon").textContent = icon;
  document.getElementById("current-temperature").textContent = safeNumber(current.temperature_2m);
  document.getElementById("feels-like").textContent = safeNumber(current.apparent_temperature, "°C");
  document.getElementById("humidity").textContent = safeNumber(current.relative_humidity_2m, "%");
  document.getElementById("wind-speed").textContent = safeNumber(current.wind_speed_10m, " km/h");
  document.getElementById("cloud-cover").textContent = safeNumber(current.cloud_cover, "%");
}

function renderForecast(daily) {
  forecastList.replaceChildren();
  daily.time.forEach((date, index) => {
    const [description, icon] = weatherInfo(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-day";

    const day = document.createElement("div");
    day.className = "day";
    day.textContent = index === 0 ? "Today" : formatDay(date);

    const weatherIcon = document.createElement("span");
    weatherIcon.className = "icon";
    weatherIcon.textContent = icon;
    weatherIcon.setAttribute("aria-label", description);

    const desc = document.createElement("div");
    desc.className = "desc";
    desc.textContent = description;

    const temps = document.createElement("div");
    temps.className = "temps";
    temps.textContent = `${safeNumber(daily.temperature_2m_max[index], "°")}`;
    const low = document.createElement("span");
    low.className = "low";
    low.textContent = `${safeNumber(daily.temperature_2m_min[index], "°")}`;
    temps.append(low);

    card.append(day, weatherIcon, desc, temps);
    forecastList.append(card);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    weatherContent.hidden = true;
    setMessage("Please enter a city name before searching.", true);
    cityInput.focus();
    return;
  }
  if (!/^[\p{L}\p{M}\s.'-]+$/u.test(city)) {
    weatherContent.hidden = true;
    setMessage("Please enter a valid city name using letters only.", true);
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  weatherContent.hidden = true;
  setMessage(`Getting the latest weather for ${city}...`);

  try {
    const place = await getCoordinates(city);
    const weather = await getWeather(place.latitude, place.longitude);
    renderCurrent(place, weather);
    renderForecast(weather.daily);
    weatherContent.hidden = false;
    setMessage(`Showing weather for ${place.name}. Updated just now.`);
  } catch (error) {
    setMessage(error.message || "Something went wrong. Please try again.", true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
});
