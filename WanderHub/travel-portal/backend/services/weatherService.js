// backend/services/weatherService.js
require('dotenv').config();
const axios = require('axios');

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || null;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Cache for weather data (simple in-memory cache)
const weatherCache = new Map();
const CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours in milliseconds

/**
 * Get current weather for a location
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<Object>} Weather data
 */
async function getCurrentWeather(lat, lng) {
  if (!OPENWEATHER_API_KEY) {
    console.warn('OpenWeather API key not configured');
    return getMockWeather();
  }

  const cacheKey = `current_${lat}_${lng}`;
  const cached = weatherCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon: lng,
        appid: OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    const weatherData = {
      temperature: Math.round(response.data.main.temp),
      feelsLike: Math.round(response.data.main.feels_like),
      condition: response.data.weather[0].main,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      humidity: response.data.main.humidity,
      windSpeed: response.data.wind.speed,
      pressure: response.data.main.pressure,
      visibility: response.data.visibility,
      sunrise: response.data.sys.sunrise,
      sunset: response.data.sys.sunset
    };

    weatherCache.set(cacheKey, { data: weatherData, timestamp: Date.now() });
    return weatherData;
  } catch (error) {
    console.error('OpenWeather API Error:', error.response?.data || error.message);
    return getMockWeather();
  }
}

/**
 * Get weather forecast for multiple days
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {number} days - Number of days (max 5 for free tier)
 * @returns {Promise<Array>} Array of daily forecasts
 */
async function getForecast(lat, lng, days = 5) {
  if (!OPENWEATHER_API_KEY) {
    console.warn('OpenWeather API key not configured');
    return getMockForecast(days);
  }

  const cacheKey = `forecast_${lat}_${lng}_${days}`;
  const cached = weatherCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        lat,
        lon: lng,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        cnt: days * 8 // 8 forecasts per day (3-hour intervals)
      }
    });

    // Group forecasts by day
    const dailyForecasts = [];
    const forecastsByDay = {};

    response.data.list.forEach(item => {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!forecastsByDay[date]) {
        forecastsByDay[date] = [];
      }
      forecastsByDay[date].push(item);
    });

    // Calculate daily averages
    Object.keys(forecastsByDay).slice(0, days).forEach(date => {
      const dayData = forecastsByDay[date];
      const temps = dayData.map(d => d.main.temp);
      const conditions = dayData.map(d => d.weather[0].main);

      // Most common condition
      const conditionCounts = {};
      conditions.forEach(c => conditionCounts[c] = (conditionCounts[c] || 0) + 1);
      const mostCommon = Object.keys(conditionCounts).reduce((a, b) =>
        conditionCounts[a] > conditionCounts[b] ? a : b
      );

      dailyForecasts.push({
        date,
        tempMin: Math.round(Math.min(...temps)),
        tempMax: Math.round(Math.max(...temps)),
        tempAvg: Math.round(temps.reduce((a, b) => a + b, 0) / temps.length),
        condition: mostCommon,
        description: dayData[0].weather[0].description,
        icon: dayData[0].weather[0].icon,
        humidity: Math.round(dayData.reduce((sum, d) => sum + d.main.humidity, 0) / dayData.length),
        windSpeed: dayData[0].wind.speed,
        precipitation: dayData[0].pop ? Math.round(dayData[0].pop * 100) : 0
      });
    });

    weatherCache.set(cacheKey, { data: dailyForecasts, timestamp: Date.now() });
    return dailyForecasts;
  } catch (error) {
    console.error('OpenWeather Forecast API Error:', error.response?.data || error.message);
    return getMockForecast(days);
  }
}

/**
 * Get packing suggestions based on weather
 * @param {Object} weather - Weather data
 * @returns {Array<string>} Packing suggestions
 */
function getPackingSuggestions(weather) {
  const suggestions = [];

  if (weather.temperature < 10) {
    suggestions.push('Warm jacket', 'Gloves', 'Scarf', 'Thermal wear');
  } else if (weather.temperature < 20) {
    suggestions.push('Light jacket', 'Long sleeves', 'Comfortable shoes');
  } else if (weather.temperature > 30) {
    suggestions.push('Light clothing', 'Sunscreen', 'Hat', 'Sunglasses', 'Water bottle');
  } else {
    suggestions.push('Comfortable clothing', 'Light jacket for evenings');
  }

  if (weather.condition === 'Rain' || weather.humidity > 80) {
    suggestions.push('Umbrella', 'Raincoat', 'Waterproof shoes');
  }

  if (weather.condition === 'Clear' || weather.condition === 'Clouds') {
    suggestions.push('Sunglasses', 'Sunscreen');
  }

  return suggestions;
}

/**
 * Mock weather data for when API is not available
 */
function getMockWeather() {
  return {
    temperature: 22,
    feelsLike: 21,
    condition: 'Clear',
    description: 'clear sky',
    icon: '01d',
    humidity: 65,
    windSpeed: 3.5,
    pressure: 1013,
    visibility: 10000,
    isMock: true
  };
}

/**
 * Mock forecast data
 */
function getMockForecast(days) {
  const forecasts = [];
  const conditions = ['Clear', 'Clouds', 'Rain', 'Clear', 'Clouds'];

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);

    forecasts.push({
      date: date.toISOString().split('T')[0],
      tempMin: 18 + Math.floor(Math.random() * 5),
      tempMax: 25 + Math.floor(Math.random() * 5),
      tempAvg: 22,
      condition: conditions[i % conditions.length],
      description: 'partly cloudy',
      icon: '02d',
      humidity: 60 + Math.floor(Math.random() * 20),
      windSpeed: 2 + Math.random() * 3,
      precipitation: Math.floor(Math.random() * 30),
      isMock: true
    });
  }

  return forecasts;
}

module.exports = {
  getCurrentWeather,
  getForecast,
  getPackingSuggestions
};
