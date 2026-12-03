const API_KEY = "70aefad71ab2fc0908d149e530e1fc1b";

async function getWeather(){
    const city = document.getElementById("cityInput").value;

    if(city === ""){
        alert("Please enter a city name");
        return;
    }
    const API_URL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    try{
        const response = await fetch(API_URL);
        const data = await response.json();

        document.getElementById("errorMessage").classList.add("d-none");
        document.getElementById("weatherDetails").classList.remove("d-none");

        document.getElementById("cityName").innerText = `${data.name}, ${data.sys.country}`;

        document.getElementById("date").innerText = new Date().toDateString();

        document.getElementById("temperature").innerText = `${Math.round(data.main.temp)}°C`;document.getElementById("description").innerText =
            data.weather[0].description;

        document.getElementById("humidity").innerText =
            `${data.main.humidity}%`;

        document.getElementById("wind").innerText =
            `${data.wind.speed} m/s`;

        document.getElementById("feelsLike").innerText =
            `${Math.round(data.main.feels_like)}°C`;

        document.getElementById("pressure").innerText =
            `${data.main.pressure} hPa`;

        // Weather icon
        const icon = data.weather[0].icon;

        document.getElementById("weatherIcon").src =
            `https://openweathermap.org/img/wn/${icon}@2x.png`;

    }catch(err){
        document.getElementById("weatherDetails").classList.add("d-none")
        document.getElementById("errorMessage").classList.remove("d-none")
    }
}