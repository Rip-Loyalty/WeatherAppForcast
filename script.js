const apiKey = "1c670ed85a1a6cb4915a6f7835003f10"; // Replace with OpenWeatherMap API key
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");
const forecastContainer = document.getElementById("forecast");
const modeToggle = document.getElementById("modeToggle");
const suggestions = document.getElementById("suggestions");

// Nigerian states
const nigerianStates = [
  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno",
  "Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe",
  "Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos",
  "Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto",
  "Taraba","Yobe","Zamfara"
];

// Show suggestions only on click
cityInput.addEventListener("click", () => {
  suggestions.classList.remove("hidden");
  filterSuggestions();
});

// Filter suggestions as user types
cityInput.addEventListener("input", filterSuggestions);

function filterSuggestions() {
  const value = cityInput.value.toLowerCase();
  suggestions.innerHTML = "";
  const filtered = nigerianStates.filter(state => state.toLowerCase().includes(value));
  if(filtered.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No matches found";
    li.style.cursor = "default";
    suggestions.appendChild(li);
  } else {
    filtered.forEach(state => {
      const li = document.createElement("li");
      li.textContent = state;
      li.addEventListener("click", () => {
        cityInput.value = state;
        suggestions.classList.add("hidden");
      });
      suggestions.appendChild(li);
    });
  }
}

// Hide suggestions if clicked outside
document.addEventListener("click", (e) => {
  if (!cityInput.contains(e.target) && !suggestions.contains(e.target)) {
    suggestions.classList.add("hidden");
  }
});

// Search functionality
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if(city) {
    getWeather(city);
    suggestions.classList.add("hidden");
  }
});

cityInput.addEventListener("keypress", (e) => {
  if(e.key === "Enter") {
    e.preventDefault();
    const city = cityInput.value.trim();
    if(city) {
      getWeather(city);
      suggestions.classList.add("hidden");
    }
  }
});

async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city},NG&appid=${apiKey}&units=metric`
    );
    if(!res.ok) throw new Error("State not found in Nigeria");
    const data = await res.json();
    updateCurrentWeather(data);
    await getForecast(city);
  } catch(err) {
    alert(err.message);
  }
}

function updateCurrentWeather(data) {
  document.getElementById("cityName").textContent = `${data.name}, Nigeria`;
  document.getElementById("temperature").textContent = `${Math.round(data.main.temp)}°C`;
  document.getElementById("description").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("wind").textContent = `${Math.round(data.wind.speed)} km/h`;
  document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  
  weatherCard.classList.remove("hidden");

  // Set theme based on weather
  const weatherMain = data.weather[0].main.toLowerCase();
  let theme = "sunny";
  if(weatherMain.includes("cloud")) theme = "cloudy";
  else if(weatherMain.includes("rain")) theme = "rainy";
  else if(weatherMain.includes("snow")) theme = "snowy";
  else if(weatherMain.includes("clear")) theme = "sunny";
  else if(weatherMain.includes("night")) theme = "night";

  document.body.className = theme;
}

async function getForecast(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city},NG&appid=${apiKey}&units=metric`
    );
    const data = await res.json();

    forecastContainer.innerHTML = "";
    const forecastDays = data.list.filter((_, index) => index % 8 === 0);

    forecastDays.forEach(day => {
      const date = new Date(day.dt_txt);
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const temp = Math.round(day.main.temp);
      const icon = day.weather[0].icon;

      const card = document.createElement("div");
      card.classList.add("forecast-day");
      card.innerHTML = `
        <p>${dayName}</p>
        <img src="https://openweathermap.org/img/wn/${icon}.png" alt="icon">
        <p>${temp}°C</p>
      `;
      forecastContainer.appendChild(card);
    });

    forecastContainer.classList.remove("hidden");
  } catch(err) {
    console.error(err);
  }
}

// Light/Dark Mode
modeToggle.addEventListener("change", () => {
  if(modeToggle.checked) {
    document.body.style.filter = "invert(1) hue-rotate(180deg)";
  } else {
    document.body.style.filter = "none";
  }
});
