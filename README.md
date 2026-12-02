# Live Weather Dashboard

A responsive weather website built with HTML, CSS and vanilla JavaScript.

## Features
- Search weather by city name.
- Fetches live/current weather conditions asynchronously using `fetch()` and `async/await`.
- Displays temperature, feels-like temperature, humidity, wind speed and cloud cover.
- Displays a five-day forecast with weather icons and high/low temperatures.
- Validates empty and invalid search input.
- Displays loading, not-found and API error states.
- Dynamically creates forecast cards in the DOM.
- Responsive layout for desktop and mobile.

## Run the project
1. Download and extract `live-weather-dashboard.zip`.
2. Open the extracted folder in Visual Studio Code.
3. Open `index.html` using the **Live Server** extension (recommended), or open it directly in a modern browser.
4. Search for a city, for example `Chennai`, `London`, or `Tokyo`.

An internet connection is required because the app fetches live data from Open-Meteo. No API key is required.

## APIs used
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

## Project structure
```text
live-weather-dashboard/
├── index.html
├── style.css
├── script.js
└── README.md
```
