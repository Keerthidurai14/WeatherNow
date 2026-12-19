// ==========================================
// 1. ELEMENTS
// ==========================================

const $ = id => document.getElementById(id);

const cityInput = $("cityInput");
const searchBtn = $("searchBtn");
const searchError = $("searchError");

const cityName = $("cityName");
const temperature = $("temperature");
const weatherCondition = $("weatherCondition");
const weatherIcon = $("weatherIcon");
const feelsLike = $("feelsLike");

const humidity = $("humidity");
const windSpeed = $("windSpeed");
const visibility = $("visibility");
const pressure = $("pressure");

const aqi = $("aqi");
const aqiStatus = $("aqiStatus");
const uvIndex = $("uvIndex");
const uvStatus = $("uvStatus");

const sunrise = $("sunrise");
const sunset = $("sunset");

const hourlyForecast = $("hourlyForecast");
const dailyForecast = $("dailyForecast");
const weatherTips = $("weatherTips");
const rainbowMessage = $("rainbowMessage");
const rainbowAlert = $("rainbowAlert");
const greetingArt = $("greetingArt");


// ==========================================
// 2. LOCATION RESULTS CONTAINER
// ==========================================

// This is created automatically.
// No HTML changes are needed.

const resultsContainer = document.createElement("div");
resultsContainer.id = "locationResults";
resultsContainer.style.marginTop = "12px";

$("search-section")?.appendChild(resultsContainer);

// The existing HTML does not have an ID on search-section.
// So insert the results after the search section.

if (!resultsContainer.parentElement) {
    document.querySelector(".search-section")
        .appendChild(resultsContainer);
}


// ==========================================
// 3. GREETING
// ==========================================

function updateGreeting() {
    const hour = new Date().getHours();

    let greeting;
    let message;

    if (hour >= 5 && hour < 12) {
        greeting = "Good morning!";
        message = "Rise and shine, sunshine! ☀️ Let's see if the sky woke up on the right side of the bed.";
    } else if (hour >= 12 && hour < 17) {
        greeting = "Good afternoon!";
        message = "Lunch is over, so let's see what the sky is cooking! 🌤️";
    } else if (hour >= 17 && hour < 21) {
        greeting = "Good evening!";
        message = "The sun is clocking out. 🌆 Let's see what the sky has planned.";
    } else {
        greeting = "Good night!";
        message = "Still up? 🦉 The weather doesn't sleep either. Here's your late-night update.";
    }

    $("greeting").textContent = greeting;
    $("greetingMessage").textContent = message;
}

updateGreeting();

// Greeting picture: sun by day, moon at night, rain clouds when it rains
const RAINY_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

function setGreetingArt(mode) {
    greetingArt.className = "greeting-art art-" + mode;
}

function timeOfDayMode() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? "day" : "night";
}

setGreetingArt(timeOfDayMode());


// ==========================================
// 4. DARK MODE
// ==========================================

const themeToggle = $("themeToggle");

function applyTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);
    themeToggle.textContent = isDark ? "☀️" : "🌙";

    const label = isDark ? "Switch to light mode" : "Switch to dark mode";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;

    localStorage.setItem("weatherTheme", theme);
}

themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-mode");
    applyTheme(isDark ? "light" : "dark");

    // replay the little spin animation
    themeToggle.classList.remove("spin");
    void themeToggle.offsetWidth;
    themeToggle.classList.add("spin");
});

if (localStorage.getItem("weatherTheme") === "dark") {
    applyTheme("dark");
}


// ==========================================
// 5. MOBILE MENU
// ==========================================

const menuBtn = $("menuBtn");
const navLinks = document.querySelector(".nav-links");

menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("show");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("show");
    });
});


// ==========================================
// 6. WEATHER CONDITION INFORMATION
// ==========================================

function getWeatherInfo(code, isDay = 1) {

    const weatherCodes = {
        0: ["Clear sky", isDay ? "☀️" : "🌙"],
        1: ["Mainly clear", isDay ? "🌤️" : "🌙"],
        2: ["Partly cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime fog", "🌫️"],
        51: ["Light drizzle", "🌦️"],
        53: ["Moderate drizzle", "🌦️"],
        55: ["Dense drizzle", "🌧️"],
        61: ["Slight rain", "🌦️"],
        63: ["Moderate rain", "🌧️"],
        65: ["Heavy rain", "🌧️"],
        71: ["Slight snowfall", "🌨️"],
        73: ["Moderate snowfall", "🌨️"],
        75: ["Heavy snowfall", "❄️"],
        80: ["Rain showers", "🌦️"],
        81: ["Moderate showers", "🌧️"],
        82: ["Heavy showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with hail", "⛈️"],
        99: ["Severe thunderstorm", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown conditions", "🌤️"];
}


// ==========================================
// 7. FETCH HELPER
// ==========================================

async function fetchData(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve data. Please try again.");
    }

    return response.json();
}


// ==========================================
// 8. WORLDWIDE PLACE SEARCH
// ==========================================

async function searchWeather() {

    const place = cityInput.value.trim();

    if (!place) {
        searchError.textContent = "Please enter a place name.";
        cityInput.focus();
        return;
    }

    searchError.textContent = "";
    resultsContainer.innerHTML = "";

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=10&language=en&format=json`;

        const geoData = await fetchData(geoURL);

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(
                "Place not found. Check the spelling or try a nearby city."
            );
        }

        // Show all matching locations
        showLocationResults(geoData.results);

    } catch (error) {

        searchError.textContent = error.message;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}


// ==========================================
// 9. DISPLAY MATCHING LOCATIONS
// ==========================================

function showLocationResults(locations) {

    resultsContainer.innerHTML = "";

    const heading = document.createElement("p");
    heading.textContent = "Select your location:";
    heading.style.marginBottom = "10px";
    heading.style.fontWeight = "600";
    heading.style.color = "var(--text)";

    resultsContainer.appendChild(heading);

    locations.forEach(place => {

        const button = document.createElement("button");

        const details = [
            place.name,
            place.admin1,
            place.country
        ].filter(Boolean);

        button.textContent = "📍 " + [...new Set(details)].join(", ");

        button.className = "location-option";

        button.addEventListener("click", () => {
            resultsContainer.innerHTML = "";
            loadWeather(place);
        });

        resultsContainer.appendChild(button);
    });
}


// ==========================================
// 10. LOAD WEATHER FOR SELECTED LOCATION
// ==========================================

async function loadWeather(place) {

    searchError.textContent = "Loading weather data...";
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        const latitude = place.latitude;
        const longitude = place.longitude;

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,visibility&hourly=temperature_2m,precipitation_probability,weather_code,uv_index,cloud_cover,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&forecast_days=5&timezone=auto`;

        const airURL =
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi`;

        const [weatherData, airData] = await Promise.all([
            fetchData(weatherURL),
            fetchData(airURL)
        ]);

        displayCurrentWeather(weatherData, place);
        displayAirQuality(airData);
        displayHourlyForecast(weatherData);
        displayDailyForecast(weatherData);
        displayWeatherTips(weatherData);
        displayRainbowAlert(weatherData);

        if (RAINY_CODES.includes(weatherData.current.weather_code)) {
            setGreetingArt("rain");
        } else {
            setGreetingArt(weatherData.current.is_day ? "day" : "night");
        }

        searchError.textContent = "";

        // Save last searched place
        localStorage.setItem("lastWeatherCity", place.name);

        // Refresh saved places section
        renderFavourites();

    } catch (error) {

        searchError.textContent =
            error.message || "Unable to load weather data.";

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}


// ==========================================
// 11. CURRENT WEATHER
// ==========================================

function displayCurrentWeather(data, place) {

    const current = data.current;

    const info = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    const locationParts = [
        place.name,
        place.admin1,
        place.country
    ].filter(Boolean);

    cityName.textContent = [...new Set(locationParts)].join(", ");

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°`;

    weatherCondition.textContent = info[0];
    weatherIcon.textContent = info[1];

    feelsLike.textContent =
        `Feels like ${Math.round(current.apparent_temperature)}°`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    visibility.textContent =
        `${(current.visibility / 1000).toFixed(1)} km`;

    pressure.textContent =
        `${Math.round(current.surface_pressure)} hPa`;

    $("weatherDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });
}


// ==========================================
// 12. AIR QUALITY
// ==========================================

function displayAirQuality(data) {

    const value = data.current.us_aqi;

    aqi.textContent = value ?? "N/A";

    if (value === undefined || value === null) {
        aqiStatus.textContent = "Unavailable";
    } else if (value <= 50) {
        aqiStatus.textContent = "Good";
    } else if (value <= 100) {
        aqiStatus.textContent = "Moderate";
    } else if (value <= 150) {
        aqiStatus.textContent = "Unhealthy for sensitive groups";
    } else if (value <= 200) {
        aqiStatus.textContent = "Unhealthy";
    } else if (value <= 300) {
        aqiStatus.textContent = "Very unhealthy";
    } else {
        aqiStatus.textContent = "Hazardous";
    }
}


// ==========================================
// 13. HOURLY FORECAST
// ==========================================

function displayHourlyForecast(data) {

    const hourly = data.hourly;
    const currentTime = data.current.time;

    let startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) startIndex = 0;

    hourlyForecast.innerHTML = "";

    for (
        let i = startIndex;
        i < startIndex + 24 && i < hourly.time.length;
        i++
    ) {

        const time = new Date(hourly.time[i]);

        const timeLabel = time.toLocaleTimeString("en-IN", {
            hour: "numeric",
            hour12: true
        });

        const info = getWeatherInfo(
            hourly.weather_code[i],
            hourly.is_day[i]
        );

        const card = document.createElement("div");
        card.className = "hourly-card";

        const timeText = document.createElement("p");
        timeText.textContent = timeLabel;

        const icon = document.createElement("span");
        icon.textContent = info[1];

        const temp = document.createElement("strong");
        temp.textContent =
            `${Math.round(hourly.temperature_2m[i])}°`;

        const rain = document.createElement("p");
        rain.textContent =
            `💧 ${hourly.precipitation_probability[i] ?? 0}%`;

        card.append(timeText, icon, temp, rain);
        hourlyForecast.appendChild(card);
    }
}


// ==========================================
// 14. FIVE-DAY FORECAST
// ==========================================

function displayDailyForecast(data) {

    const daily = data.daily;

    dailyForecast.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i] + "T12:00:00");

        const dayName = date.toLocaleDateString("en-IN", {
            weekday: "long"
        });

        const info = getWeatherInfo(daily.weather_code[i]);

        const card = document.createElement("div");
        card.className = "daily-card";

        const day = document.createElement("strong");
        day.textContent = i === 0 ? "Today" : dayName;

        const icon = document.createElement("span");
        icon.textContent = info[1];

        const condition = document.createElement("span");
        condition.textContent = info[0];

        const temp = document.createElement("strong");
        temp.textContent =
            `${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°`;

        card.append(day, icon, condition, temp);
        dailyForecast.appendChild(card);
    }

    sunrise.textContent = formatTime(daily.sunrise[0]);
    sunset.textContent = formatTime(daily.sunset[0]);
}


// ==========================================
// 15. TIME FORMATTER
// ==========================================

function formatTime(value) {

    if (!value) return "--:--";

    return new Date(value).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}


// ==========================================
// 16. WEATHER TIPS AND UV INDEX
// ==========================================

function displayWeatherTips(data) {

    const current = data.current;
    const daily = data.daily;
    const hourly = data.hourly;

    const temp = current.temperature_2m;
    const uv = daily.uv_index_max[0];

    uvIndex.textContent = uv ?? "N/A";

    if (uv === undefined || uv === null) {
        uvStatus.textContent = "Unavailable";
    } else if (uv < 3) {
        uvStatus.textContent = "Low";
    } else if (uv < 6) {
        uvStatus.textContent = "Moderate";
    } else if (uv < 8) {
        uvStatus.textContent = "High";
    } else if (uv < 11) {
        uvStatus.textContent = "Very high";
    } else {
        uvStatus.textContent = "Extreme";
    }

    // Look at the NEXT 12 hours from now.
    // (The hourly list starts at midnight, so slice(0, 12) would
    // wrongly check the first 12 hours of the day instead.)
    let rainStart = hourly.time.findIndex(
        time => time >= current.time
    );

    if (rainStart === -1) rainStart = 0;

    const nextRain = hourly.precipitation_probability
        .slice(rainStart, rainStart + 12)
        .some(chance => chance >= 40);

    const tips = [];

    if (nextRain) {
        tips.push([
            "☔",
            "Pack the umbrella",
            "The clouds are planning something. Don't let them catch you off guard!"
        ]);
    }

    if (temp >= 32) {
        tips.push([
            "🥵",
            "Hydration station",
            "It's toasty out there! Drink water like it's your job."
        ]);
    }

    if (uv >= 6) {
        tips.push([
            "🧴",
            "Sunscreen time",
            "The sun is showing off today. Sunscreen is your best friend!"
        ]);
    }

    if (temp <= 18) {
        tips.push([
            "🧥",
            "Jacket time",
            "Brrr! Grab a jacket, you'll thank yourself later."
        ]);
    }

    if (current.weather_code <= 1 && temp < 32) {
        tips.push([
            "😎",
            "Sunglasses weather",
            "Main-character energy unlocked!"
        ]);
    }

    if (tips.length === 0) {
        tips.push([
            "🌈",
            "All clear",
            "Nothing to worry about. Go be awesome!"
        ]);
    }

    weatherTips.innerHTML = "";

    tips.forEach(tip => {

        const card = document.createElement("div");
        card.className = "tip-card";

        const icon = document.createElement("span");
        icon.textContent = tip[0];

        const title = document.createElement("strong");
        title.textContent = tip[1];

        const message = document.createElement("p");
        message.textContent = tip[2];

        card.append(icon, title, message);
        weatherTips.appendChild(card);
    });
}


// ==========================================
// 17. RAINBOW WATCH
// ==========================================

function displayRainbowAlert(data) {

    const hourly = data.hourly;
    const currentTime = data.current.time;

    let startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) startIndex = 0;

    let possibleRainbow = false;

    for (
        let i = startIndex;
        i < startIndex + 12 && i < hourly.time.length;
        i++
    ) {

        const rain =
            hourly.precipitation_probability[i] ?? 0;

        const clouds =
            hourly.cloud_cover[i] ?? 100;

        const daytime =
            hourly.is_day[i] === 1;

        if (
            rain >= 20 &&
            rain <= 70 &&
            clouds <= 70 &&
            daytime
        ) {
            possibleRainbow = true;
            break;
        }
    }

    rainbowAlert.classList.toggle("active", possibleRainbow);
    rainbowAlert.classList.toggle("inactive", !possibleRainbow);

    rainbowMessage.textContent = possibleRainbow
        ? "Rainbow possible! 🌈 Rain and sunshine might team up. Keep your eyes on the sky!"
        : "No rainbow vibes yet 🌤️ The sky is keeping its colors in the closet. Check back later!";
}


// ==========================================
// 18. SEARCH EVENTS
// ==========================================

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchWeather();
    }
});


// ==========================================
// 19. FAVOURITES
// ==========================================

const favouritesContainer = $("favouritesContainer");

let favourites = JSON.parse(
    localStorage.getItem("weatherFavourites") || "[]"
);

function saveFavourites() {

    localStorage.setItem(
        "weatherFavourites",
        JSON.stringify(favourites)
    );

    renderFavourites();
}

function renderFavourites() {

    favouritesContainer.innerHTML = "";

    if (favourites.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No saved places yet.";
        favouritesContainer.appendChild(message);
    }

    favourites.forEach(city => {

        const card = document.createElement("div");
        card.className = "favourite-card";

        const name = document.createElement("span");
        name.textContent = `📍 ${city}`;

        const view = document.createElement("button");
        view.textContent = "View";

        view.addEventListener("click", () => {
            cityInput.value = city;
            searchWeather();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        const remove = document.createElement("button");
        remove.textContent = "♡ Remove";

        remove.addEventListener("click", () => {
            favourites = favourites.filter(item => item !== city);
            saveFavourites();
        });

        card.append(name, view, remove);
        favouritesContainer.appendChild(card);
    });

    const currentCity = cityName.textContent.split(",")[0];

    if (
        currentCity &&
        currentCity !== "Search for a city" &&
        !favourites.includes(currentCity)
    ) {

        const addButton = document.createElement("button");
        addButton.className = "place-card";
        addButton.textContent = `+ Save ${currentCity}`;

        addButton.addEventListener("click", () => {
            favourites.push(currentCity);
            saveFavourites();
        });

        favouritesContainer.appendChild(addButton);
    }
}

renderFavourites();


// ==========================================
// 20. EXPLORE PLACES
// ==========================================

const exploreContainer = $("exploreContainer");

const exploreCities = [
    "Chennai",
    "Bangalore",
    "Mumbai",
    "Delhi",
    "Coimbatore"
];

exploreContainer.innerHTML = "";

exploreCities.forEach(city => {

    const button = document.createElement("button");
    button.className = "place-card";
    button.textContent = `📍 ${city}`;

    button.addEventListener("click", () => {
        cityInput.value = city;
        searchWeather();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    exploreContainer.appendChild(button);
});


// ==========================================
// 21. RESTORE LAST SEARCH
// ==========================================

const lastCity = localStorage.getItem("lastWeatherCity");

if (lastCity) {
    cityInput.value = lastCity;
}