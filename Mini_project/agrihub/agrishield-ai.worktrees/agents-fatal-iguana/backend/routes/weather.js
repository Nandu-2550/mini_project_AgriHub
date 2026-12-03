const express = require("express");
const router = express.Router();
const axios = require("axios");

// @route   GET api/weather?district=Mandya
router.get("/", async (req, res) => {
  const district = req.query.district || "Mandya";

  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      console.error("[WeatherAPI Error] OpenWeather API key not configured.");
      return res.json({
        temp: 28,
        condition: "Clear",
        humidity: 65,
        district,
        message: "Fallback data active because OpenWeather API key is missing."
      });
    }

    // 1. Geocoding
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${district},Karnataka,India&limit=1&appid=${apiKey}`;
    const geoResponse = await axios.get(geoUrl, { timeout: 5000 });
    
    if (!geoResponse.data || geoResponse.data.length === 0) {
      throw new Error("Location not found");
    }

    const { lat, lon } = geoResponse.data[0];

    // 2. Current Weather
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const weatherRes = await axios.get(weatherUrl, { timeout: 5000 });
    
    // 3. Forecast (5-day / 3-hour, we'll pick daily max/min)
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const forecastRes = await axios.get(forecastUrl, { timeout: 5000 });

    // Process forecast to get daily min/max
    const dailyForecasts = {};
    forecastRes.data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          date,
          min: item.main.temp_min,
          max: item.main.temp_max,
          description: item.weather[0].description,
          icon: item.weather[0].icon
        };
      } else {
        dailyForecasts[date].min = Math.min(dailyForecasts[date].min, item.main.temp_min);
        dailyForecasts[date].max = Math.max(dailyForecasts[date].max, item.main.temp_max);
      }
    });

    const forecastArray = Object.values(dailyForecasts).slice(0, 5);

    const response = {
      location: district,
      current: {
        temp: weatherRes.data.main.temp,
        feelsLike: weatherRes.data.main.feels_like,
        humidity: weatherRes.data.main.humidity,
        windSpeed: weatherRes.data.wind.speed,
        description: weatherRes.data.weather[0].description,
        icon: weatherRes.data.weather[0].icon
      },
      forecast: forecastArray
    };

    res.json(response);
  } catch (err) {
    console.error("[WeatherAPI Error] Connection failed, sending fallback data.", err.message || err);
    return res.json({
      temp: 28,
      condition: "Clear",
      humidity: 65,
      district,
      message: "Fallback data active due to upstream weather API failure."
    });
  }
});

module.exports = router;
