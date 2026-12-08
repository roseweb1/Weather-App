const API_KEY = '4f21d3f7126c9dd777bf25fff0f88dfa';

const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

const getWeather = async (city) => {
    const response = await fetch(
        `${BASE_URL}?q=${city}&appid=${API_KEY}`
    );

  const data = await response.json();

if (!response.ok) {
    throw new Error(data.message || 
        'Weather request failed');
}

    const {
    name,
    main: { temp, feels_like, temp_min, temp_max, humidity, pressure },
    weather: [{ description, icon }],
    clouds: {all: cloudiness },
    wind: { speed },
    sys: { sunrise, sunset },
    visibility
} = data;

    const celsius = (temp - 273.15).toFixed(1);
   const feelsLike = (feels_like - 273.15).toFixed(1);
const minTemp = (temp_min - 273.15).toFixed(1);
const maxTemp = (temp_max - 273.15).toFixed(1);

const sunriseTime = new Date(sunrise * 1000).toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Lagos'
});

const sunsetTime = new Date(sunset * 1000).toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Lagos'
});


  let iconUrl;

if (icon === "01d") {
   iconUrl = "☼";
} else if (icon === "01n") {
    iconUrl = "☾";
} else {
    iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
}
console.log("Weather icon code:", icon);

 return `<h2>${name}</h2>
${iconUrl.startsWith("http")
    ? `<img src="${iconUrl}" alt="${description}">`
    : `<span class="weather-emoji ${icon ===
         "01d" ? "sun-icon" : "moon-icon"}">${iconUrl}</span>`
}

<h1>${celsius}°C</h1>

<p class="weather-description">${description}</p>

<p>Wind Speed: ${speed} m/s</p>

<div class="weather-details">

<p>Feels Like: ${feelsLike}°C</p>

<p>Minimum: ${minTemp}°C</p>

<p>Maximum: ${maxTemp}°C</p>

<p>Humidity: ${humidity}%</p>

<p>Air Pressure: ${pressure} hPa</p>

<p>Visibility: ${(visibility / 
    1000).toFixed(1)} km</p>

   <p>Cloudiness: ${cloudiness}%</p>

<p>Sunrise: ${sunriseTime}</p>

<p>Sunset: ${sunsetTime}</p>

</div>`;

};
const getForecast = async (city) => {

const response = await fetch(
    `${FORECAST_URL}?q=${city}&appid=${API_KEY}`
);

const data = await response.json();

if (!response.ok) {
    throw new Error(data.message ||
        'Forecast request failed');
}
const forecastlist = data.list;

const dailyForecast = forecastlist.filter(item =>
    item.dt_txt.includes("12:00:00")
);
const forecastHTML = dailyForecast.map(item => {
const {
    dt_txt,
    main: { temp },
    weather: [{ description, icon }]
} = item;

const date = new Date(dt_txt).toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
});

const celsius = (temp - 273.15).toFixed(1);

let iconUrl;

if (icon === "01d") {
    iconUrl = "☼";
} else if (icon === "01n") {
    iconUrl = "☾";
} else {
    iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

return `
    <div class="forecast-card">
        <h3>${date}</h3>
       ${iconUrl.startsWith("http")
    ? `<img src="${iconUrl}" alt="${description}">`
    : `<span class="weather-emoji ${icon === 
        "01d" ? "sun-icon" : "moon-icon"}">${iconUrl}</span>`
}
        <p>${celsius}°C</p>
        <p>${description}</p>
    </div>
`;
}).join('');
return forecastHTML;
};


document.addEventListener('DOMContentLoaded', () => {

    const button = document.getElementById('search-btn');
    const input = document.getElementById('city-input');
    const results = document.getElementById('results');

    input.addEventListener(`keydown`,(event)=>
    {
        if( event.key ===`Enter`) {
            button.click();
        }
    });
    button.addEventListener('click', async () => {

        const city = input.value.trim();
        if (city === "") {
            results.textContent = "Please enter a city name!";
            results.className = "error"
            return;
        }

      

        results.textContent = 'Loading...';
        results.className = "";

       try {
    const summary = await getWeather(city);

    const forecast = await getForecast(city);

    results.innerHTML = `
        ${summary}
        <h2>5-Day Forecast</h2>
        <div class="forecast-container">
            ${forecast}
        </div>
    `;

    results.className = "";

} catch (err) {
    console.log(err.message);
    results.textContent = err.message;
    results.className = "error";
}

    });

});