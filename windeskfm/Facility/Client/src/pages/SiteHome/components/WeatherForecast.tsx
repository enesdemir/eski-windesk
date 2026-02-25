import { useEffect, useState } from "react";
import { Card } from "primereact/card";
import { useTranslation } from "react-i18next";

interface WeatherForecastProps {
  city?: string;
}

interface WeatherData {
  temp: number;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

export const WeatherForecast = ({ city }: WeatherForecastProps) => {
  const { t } = useTranslation(["common"]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!city) return;

    const fetchWeather = async () => {
      setLoading(true);
      setError(null);

      try {
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=tr&format=json`,
        );

        if (!geoResponse.ok) {
          throw new Error("Şehir bulunamadı");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error("Şehir bulunamadı");
        }

        const { latitude, longitude } = geoData.results[0];

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`,
        );

        if (!weatherResponse.ok) {
          throw new Error("Hava durumu bilgisi alınamadı");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        const weatherInfo = getWeatherInfo(current.weather_code);

        setWeather({
          temp: Math.round(current.temperature_2m),
          description: weatherInfo.description,
          humidity: current.relative_humidity_2m,
          windSpeed: current.wind_speed_10m,
          icon: weatherInfo.icon,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Bir hata oluştu");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  // Weather code'dan açıklama ve emoji/ikon döndür
  const getWeatherInfo = (code: number) => {
    const weatherCodes: Record<number, { description: string; icon: string }> = {
      0: { description: "Açık hava", icon: "☀️" },
      1: { description: "Çoğunlukla açık", icon: "🌤️" },
      2: { description: "Parçalı bulutlu", icon: "⛅" },
      3: { description: "Bulutlu", icon: "☁️" },
      45: { description: "Sisli", icon: "🌫️" },
      48: { description: "Dondurucu sis", icon: "🌫️" },
      51: { description: "Hafif çisenti", icon: "🌦️" },
      53: { description: "Çisenti", icon: "🌦️" },
      55: { description: "Yoğun çisenti", icon: "🌧️" },
      61: { description: "Hafif yağmur", icon: "🌧️" },
      63: { description: "Yağmur", icon: "🌧️" },
      65: { description: "Şiddetli yağmur", icon: "⛈️" },
      71: { description: "Hafif kar", icon: "🌨️" },
      73: { description: "Kar", icon: "🌨️" },
      75: { description: "Yoğun kar", icon: "❄️" },
      77: { description: "Kar taneleri", icon: "🌨️" },
      80: { description: "Sağanak yağmur", icon: "🌧️" },
      81: { description: "Şiddetli sağanak", icon: "⛈️" },
      82: { description: "Çok şiddetli sağanak", icon: "⛈️" },
      85: { description: "Kar sağanağı", icon: "🌨️" },
      86: { description: "Şiddetli kar sağanağı", icon: "❄️" },
      95: { description: "Gök gürültülü fırtına", icon: "⛈️" },
      96: { description: "Dolu ile fırtına", icon: "⛈️" },
      99: { description: "Şiddetli dolu fırtınası", icon: "⛈️" },
    };

    return weatherCodes[code] || { description: "Bilinmeyen", icon: "🌡️" };
  };

  if (!city) {
    return null;
  }

  if (loading) {
    return (
      <div className="w-full">
        <div className="flex justify-content-center align-items-center p-4">
          <i className="pi pi-spin pi-spinner text-4xl"></i>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full">
        <div className="text-center text-red-500">
          <i className="pi pi-exclamation-triangle text-3xl mb-2"></i>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  return (
      <div className="flex flex-column align-items-center gap-3 w-full">
        <h3 className="m-0 text-xl font-semibold">{city}</h3>

        <div className="flex align-items-center gap-3">
          <div className="text-6xl">{weather.icon}</div>
          <div className="text-center">
            <div className="text-5xl font-bold">{weather.temp}°C</div>
            <div className="text-lg text-600">{weather.description}</div>
          </div>
        </div>

        <div className="flex gap-4 w-full justify-content-around mt-2">
          <div className="text-center">
            <i className="pi pi-cloud text-2xl text-blue-500 mb-2"></i>
            <div className="text-sm text-600">{t("Humidity")}</div>
            <div className="font-semibold">{weather.humidity}%</div>
          </div>

          <div className="text-center">
            <i className="pi pi-arrow-right text-2xl text-cyan-500 mb-2"></i>
            <div className="text-sm text-600">{t("Wind Speed")}</div>
            <div className="font-semibold">{weather.windSpeed} km/h</div>
          </div>
        </div>
      </div>
  );
};
