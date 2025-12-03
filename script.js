const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const themeToggle = document.getElementById("themeToggle");

const cityInput = document.getElementById("cityInput");
const currentCity = document.getElementById("currentCity");
const currentTemp = document.getElementById("currentTemp");
const currentDesc = document.getElementById("currentDesc");

let tempChart, humidityChart;

// Buscar coordenadas de uma cidade
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&language=pt&count=1`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data.results) return null;

    return data.results[0];
}

// Buscar clima usando latitude e longitude
async function getWeather(lat, lon) {
    const url = `
        https://api.open-meteo.com/v1/forecast?
        latitude=${lat}&longitude=${lon}
        &current_weather=true
        &hourly=temperature_2m,relativehumidity_2m
        &daily=temperature_2m_max,temperature_2m_min
        &timezone=auto
    `.replace(/\s+/g, '');

    const res = await fetch(url);
    return res.json();
}


// Atualizar dashboard
async function updateWeather(cityName) {
    const coords = await getCoordinates(cityName);
    if (!coords) {
        alert("Cidade não encontrada!");
        return;
    }

    const weather = await getWeather(coords.latitude, coords.longitude);

    // Clima atual
    currentCity.textContent = `${coords.name}, ${coords.country}`;
    currentTemp.textContent = `${weather.current_weather.temperature}°C`;
    currentDesc.textContent = `Vento: ${weather.current_weather.windspeed} km/h`;

    // Previsão 5 dias
    const forecastContainer = document.getElementById("forecastContainer");
    forecastContainer.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        const item = document.createElement("div");
        item.classList.add("forecast-item");
        item.innerHTML = `
            <strong>${weather.daily.time[i]}</strong>
            <p>Max: ${weather.daily.temperature_2m_max[i]}°C</p>
            <p>Min: ${weather.daily.temperature_2m_min[i]}°C</p>
        `;
        forecastContainer.appendChild(item);
    }

    // Gráficos
    renderCharts(weather.hourly.time, weather.hourly.temperature_2m, weather.hourly.relativehumidity_2m);
}


// Gráficos de temperatura e umidade
function renderCharts(labels, temps, humidity) {
    if (tempChart) tempChart.destroy();
    if (humidityChart) humidityChart.destroy();

    tempChart = new Chart(document.getElementById("tempChart"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Temperatura (°C)",
                data: temps
            }]
        }
    });

    humidityChart = new Chart(document.getElementById("humidityChart"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Umidade (%)",
                data: humidity
            }]
        }
    });
}


// Eventos
searchBtn.onclick = () => updateWeather(cityInput.value);

geoBtn.onclick = () => {
    navigator.geolocation.getCurrentPosition(async pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const weather = await getWeather(lat, lon);

        currentCity.textContent = "Sua localização";
        currentTemp.textContent = `${weather.current_weather.temperature}°C`;
        currentDesc.textContent = `Vento: ${weather.current_weather.windspeed} km/h`;

        renderCharts(weather.hourly.time, weather.hourly.temperature_2m, weather.hourly.relativehumidity_2m);
    });
};

// Tema
themeToggle.onclick = () => {
    document.body.classList.toggle("dark");

    // Trocar ícone
    if (document.body.classList.contains("dark")) {
        themeToggle.textContent = "☀️"; // sol no tema dark
    } else {
        themeToggle.textContent = "🌙"; // lua no tema claro
    }
};

