// // src/config/weather.ts

// const WEATHER_API_KEY = 'ecf783a481f4996cfe579b2e2fa85651'; // ← reemplaza con la tuya
// const CIUDAD = 'Medellin,CO';

// export interface ClimaData {
//   descripcion: string;
//   temperatura: number;
//   icono: string;
//   emoji: string;
// }

// const iconoAEmoji: Record<string, string> = {
//   '01d': '☀️', '01n': '🌙',
//   '02d': '⛅', '02n': '☁️',
//   '03d': '☁️', '03n': '☁️',
//   '04d': '☁️', '04n': '☁️',
//   '09d': '🌧️', '09n': '🌧️',
//   '10d': '🌦️', '10n': '🌧️',
//   '11d': '⛈️', '11n': '⛈️',
//   '13d': '❄️', '13n': '❄️',
//   '50d': '🌫️', '50n': '🌫️',
// };

// export const obtenerClima = async (): Promise<ClimaData | null> => {
//   try {
//     const res = await fetch(
//       `https://api.openweathermap.org/data/2.5/weather?q=${CIUDAD}&appid=${WEATHER_API_KEY}&units=metric&lang=es`
//     );
//     const data = await res.json();
//     const icono = data.weather[0].icon;
//     return {
//       descripcion: data.weather[0].description,
//       temperatura: Math.round(data.main.temp),
//       icono,
//       emoji: iconoAEmoji[icono] ?? '🌡️',
//     };
//   } catch {
//     return null; // Si falla, la app sigue funcionando normal
//   }
// };

// src/config/weather.ts

export interface ClimaData {
  descripcion: string;
  temperatura: number;
  icono: string;
  emoji: string;
}

// Coordenadas de Medellín, Colombia
const LAT = '6.2442';
const LON = '-75.5812';

const codigoAEmoji = (codigo: number): { emoji: string; descripcion: string } => {
  if (codigo === 0)                    return { emoji: '☀️',  descripcion: 'Despejado' };
  if (codigo <= 2)                     return { emoji: '⛅',  descripcion: 'Parcialmente nublado' };
  if (codigo === 3)                    return { emoji: '☁️',  descripcion: 'Nublado' };
  if (codigo <= 49)                    return { emoji: '🌫️', descripcion: 'Neblina' };
  if (codigo <= 59)                    return { emoji: '🌦️', descripcion: 'Llovizna' };
  if (codigo <= 67)                    return { emoji: '🌧️', descripcion: 'Lluvia' };
  if (codigo <= 77)                    return { emoji: '❄️',  descripcion: 'Nieve' };
  if (codigo <= 82)                    return { emoji: '🌧️', descripcion: 'Chubascos' };
  if (codigo <= 99)                    return { emoji: '⛈️',  descripcion: 'Tormenta' };
  return { emoji: '🌡️', descripcion: 'Variable' };
};

export const obtenerClima = async (): Promise<ClimaData | null> => {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&timezone=America%2FBogota`
    );
    const data = await res.json();
    const temp = Math.round(data.current.temperature_2m);
    const codigo = data.current.weather_code;
    const { emoji, descripcion } = codigoAEmoji(codigo);
    return {
      descripcion,
      temperatura: temp,
      icono: String(codigo),
      emoji,
    };
  } catch {
    return null;
  }
};