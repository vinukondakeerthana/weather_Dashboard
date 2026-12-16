
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const windSpeed = document.getElementById("windSpeed");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const forecast = document.getElementById("forecast");
const recentCities = document.getElementById("recentCities");

// Search city
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    getWeather(city);
});

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

// Weather information
async function getWeather(city) {
    message.textContent = "Loading weather data...";
    forecast.innerHTML = "";

    try {
        // Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Network error");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("CITY_NOT_FOUND");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get weather data
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Network error");
        }

        const data = await weatherResponse.json();

        // Display current weather
        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent =
            `${data.current.temperature_2m} °C`;

        windSpeed.textContent =
            `${data.current.wind_speed_10m} km/h`;

        condition.textContent =
            getWeatherDescription(data.current.weather_code);

        weatherIcon.textContent =
            getWeatherIcon(data.current.weather_code);

        // Display 5-day forecast
        displayForecast(data.daily);

        // Save recent city
        saveCity(location.name);

        message.textContent = "";

    } catch (error) {

        if (error.message === "CITY_NOT_FOUND") {
            message.textContent =
                "City not found! Please check the spelling.";
        } else {
            message.textContent =
                "Unable to load weather. Check your internet connection and try again.";
        }

    }
}

// Weather description
function getWeatherDescription(code) {
    if (code === 0) return "Clear Sky";
    if ([1, 2, 3].includes(code)) return "Partly Cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rainy";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snowy";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";
    return "Weather Available";
}

// Weather icons
function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if ([1, 2, 3].includes(code)) return "🌤️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    return "🌍";
}

// Display forecast
function displayForecast(daily) {
    forecast.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        const date = new Date(daily.time[i] + "T00:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = getWeatherIcon(daily.weather_code[i]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day}</h3>
            <p class="icon">${icon}</p>
            <p>${getWeatherDescription(daily.weather_code[i])}</p>
            <p>Max: ${daily.temperature_2m_max[i]} °C</p>
            <p>Min: ${daily.temperature_2m_min[i]} °C</p>
        `;

        forecast.appendChild(card);
    }
}

// Save recent searches
function saveCity(city) {
    let cities = JSON.parse(
        localStorage.getItem("recentCities") || "[]"
    );

    cities = cities.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    cities.unshift(city);

    cities = cities.slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(cities)
    );

    displayRecentCities();
}

// Display recent searches
function displayRecentCities() {
    const cities = JSON.parse(
        localStorage.getItem("recentCities") || "[]"
    );

    recentCities.innerHTML = "";

    cities.forEach(city => {
        const button = document.createElement("button");

        button.textContent = city;

        button.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        recentCities.appendChild(button);
    });
}

// Load recent searches after refresh
displayRecentCities();
