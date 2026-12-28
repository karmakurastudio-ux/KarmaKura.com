import { Language, LocalizedText } from '../types';
import { t } from './i18n';

export type WeatherMood = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';

export interface DailyForecastItem {
  dateKey: string;
  mood: WeatherMood;
  highC: number;
  lowC: number;
  rainChance: number;
}

export interface LocalWeatherData {
  city: string;
  tempC: number;
  feelsLikeC: number;
  highC: number;
  lowC: number;
  rainChance: number;
  humidity?: number;
  windKmh?: number;
  dailyDays?: DailyForecastItem[];
  fetchedAt?: number;
  mood: WeatherMood;
  isNight: boolean;
  isExactGps: boolean;
  conditionLabel: LocalizedText;
  comfortTip: LocalizedText;
}

const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
let cachedWeather: LocalWeatherData | null = null;
type WeatherListener = (weather: LocalWeatherData | null) => void;
const weatherListeners = new Set<WeatherListener>();

function notifyWeatherListeners(data: LocalWeatherData | null) {
  weatherListeners.forEach((fn) => fn(data));
}

export function subscribeLocalWeather(listener: WeatherListener): () => void {
  weatherListeners.add(listener);
  if (cachedWeather) listener(cachedWeather);
  return () => {
    weatherListeners.delete(listener);
  };
}

interface CityCoord {
  city: string;
  lat: number;
  lon: number;
}

const TIMEZONE_COORDS: Record<string, CityCoord> = {
  'Asia/Bangkok': { city: 'Bangkok', lat: 13.7563, lon: 100.5018 },
  'Asia/Tokyo': { city: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  'Asia/Seoul': { city: 'Seoul', lat: 37.5665, lon: 126.978 },
  'Asia/Taipei': { city: 'Taipei', lat: 25.033, lon: 121.5654 },
  'Asia/Hong_Kong': { city: 'Hong Kong', lat: 22.3193, lon: 114.1694 },
  'Asia/Singapore': { city: 'Singapore', lat: 1.3521, lon: 103.8198 },
  'Asia/Ho_Chi_Minh': { city: 'Ho Chi Minh City', lat: 10.8231, lon: 106.6297 },
  'Asia/Saigon': { city: 'Ho Chi Minh City', lat: 10.8231, lon: 106.6297 },
  'Asia/Manila': { city: 'Manila', lat: 14.5995, lon: 120.9842 },
  'Asia/Jakarta': { city: 'Jakarta', lat: -6.2088, lon: 106.8456 },
  'Asia/Kuala_Lumpur': { city: 'Kuala Lumpur', lat: 3.139, lon: 101.6869 },
  'Asia/Kolkata': { city: 'Mumbai', lat: 19.076, lon: 72.8777 },
  'Asia/Calcutta': { city: 'New Delhi', lat: 28.6139, lon: 77.209 },
  'Asia/Dubai': { city: 'Dubai', lat: 25.2048, lon: 55.2708 },
  'Asia/Jerusalem': { city: 'Tel Aviv', lat: 32.0853, lon: 34.7818 },
  'Asia/Shanghai': { city: 'Shanghai', lat: 31.2304, lon: 121.4737 },
  'Europe/London': { city: 'London', lat: 51.5072, lon: -0.1276 },
  'Europe/Paris': { city: 'Paris', lat: 48.8566, lon: 2.3522 },
  'Europe/Madrid': { city: 'Madrid', lat: 40.4168, lon: -3.7038 },
  'Europe/Berlin': { city: 'Berlin', lat: 52.52, lon: 13.405 },
  'Europe/Rome': { city: 'Rome', lat: 41.9028, lon: 12.4964 },
  'America/Los_Angeles': { city: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
  'America/New_York': { city: 'New York', lat: 40.7128, lon: -74.006 },
  'America/Chicago': { city: 'Chicago', lat: 41.8781, lon: -87.6298 },
  'America/Denver': { city: 'Denver', lat: 39.7392, lon: -104.9903 },
  'America/Mexico_City': { city: 'Mexico City', lat: 19.4326, lon: -99.1332 },
  'America/Bogota': { city: 'Bogota', lat: 4.711, lon: -74.0721 },
  'America/Sao_Paulo': { city: 'Sao Paulo', lat: -23.5505, lon: -46.6333 },
  'America/Argentina/Buenos_Aires': { city: 'Buenos Aires', lat: -34.6037, lon: -58.3816 },
  'America/Toronto': { city: 'Toronto', lat: 43.6532, lon: -79.3832 },
  'America/Vancouver': { city: 'Vancouver', lat: 49.2827, lon: -123.1207 },
  'Australia/Sydney': { city: 'Sydney', lat: -33.8688, lon: 151.2093 },
  'Pacific/Auckland': { city: 'Auckland', lat: -36.8509, lon: 174.7645 },
};

function guessCoordsFromTimezone(): CityCoord {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (TIMEZONE_COORDS[tz]) return TIMEZONE_COORDS[tz];
    if (tz.startsWith('Asia/')) return TIMEZONE_COORDS['Asia/Bangkok'];
    if (tz.startsWith('Europe/')) return TIMEZONE_COORDS['Europe/London'];
    if (tz.startsWith('America/')) return TIMEZONE_COORDS['America/Los_Angeles'];
    if (tz.startsWith('Australia/')) return TIMEZONE_COORDS['Australia/Sydney'];
  } catch {
    // ignore
  }
  return TIMEZONE_COORDS['Asia/Bangkok'];
}

function mapWmoCode(code: number): WeatherMood {
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'partly';
}

const CONDITION_COPY: Record<WeatherMood, LocalizedText> = {
  clear: {
    th: 'ท้องฟ้าแจ่มใส',
    ja: '澄んだ晴れ',
    ko: '맑은 하늘',
    zh: '晴朗明媚',
    vi: 'Trời quang nắng đẹp',
    hi: 'साफ़ और उज्ज्वल आकाश',
    es: 'Cielo despejado',
    en: 'Clear sky',
  },
  partly: {
    th: 'เมฆบางๆ สบายตา',
    ja: 'やさしい薄雲',
    ko: '구름 조금',
    zh: '多雲時晴',
    vi: 'Nắng nhẹ mây thoáng',
    hi: 'हल्के बादल और धूप',
    es: 'Parcialmente soleado',
    en: 'Soft clouds',
  },
  cloudy: {
    th: 'เมฆนุ่มคลุมฟ้า',
    ja: 'おだやかな曇り',
    ko: '포근한 흐림',
    zh: '溫柔陰天',
    vi: 'Trời dịu nhiều mây',
    hi: 'शांत बादल छाए हैं',
    es: 'Nublado sereno',
    en: 'Soft overcast',
  },
  fog: {
    th: 'หมอกบางๆ',
    ja: '静かな霧',
    ko: '은은한 안개',
    zh: '輕霧朦朧',
    vi: 'Sương nhẹ dịu mát',
    hi: 'हल्की धुंध',
    es: 'Bruma suave',
    en: 'Gentle mist',
  },
  rain: {
    th: 'ฝนโปรยเย็นใจ',
    ja: 'しとしと雨',
    ko: '촉촉한 비',
    zh: '微雨滋潤',
    vi: 'Mưa dịu mát',
    hi: 'हल्की सुहावनी बारिश',
    es: 'Lluvia suave',
    en: 'Gentle rain',
  },
  snow: {
    th: 'หิมะโปรย',
    ja: '静かな雪',
    ko: '포근한 눈',
    zh: '飄雪紛飛',
    vi: 'Tuyết rơi nhẹ',
    hi: 'हल्की बर्फ़बारी',
    es: 'Nieve suave',
    en: 'Light snow',
  },
  storm: {
    th: 'ฝนฟ้าคะนอง',
    ja: 'にわか雷雨',
    ko: '소나기와 천둥',
    zh: '陣雨雷聲',
    vi: 'Mưa dông',
    hi: 'गरज के साथ वर्षा',
    es: 'Tormenta pasajera',
    en: 'Passing storm',
  },
};

const COMFORT_TIPS: Record<WeatherMood, LocalizedText> = {
  clear: {
    th: 'แสงแดดวันนี้ใจดี เหมาะกับการออกไปเดินรับพลังบวกสัก 10 นาที',
    ja: '心地よい陽気です。深呼吸しながら少し空を見上げてみてください。',
    ko: '기분 좋은 햇살이에요. 잠깐 하늘을 보며 숨을 고르기 딱 좋은 날입니다.',
    zh: '今天陽光溫柔，很適合出門散步十分鐘，讓好心情自然展開。',
    vi: 'Trời hôm nay thật đẹp—hãy dành vài phút hít thở nắng dịu để tiếp thêm năng lượng.',
    hi: 'आज मौसम खुला और सुखद है—थोड़ी देर खुली हवा में टहलना मन को ताज़ा करेगा।',
    es: 'Un cielo luminoso te acompaña hoy—regálate unos minutos de aire fresco.',
    en: 'Bright skies surround you today—step outside for a calm breath of fresh air.',
  },
  partly: {
    th: 'อากาศกำลังสบาย เหมาะกับการค่อยๆ ทำเรื่องที่รักโดยไม่เร่งรีบ',
    ja: '穏やかな空模様。焦らず、自分のペースで過ごすと運気が整います。',
    ko: '부드러운 날씨처럼 오늘 하루도 조급해하지 않고 편안히 흘러가길 바라요.',
    zh: '微風與薄雲相伴，適合不急不徐地完成一件讓自己開心的事。',
    vi: 'Tiết trời êm dịu rất hợp để bạn làm điều mình thích thật thong thả.',
    hi: 'मौसम संतुलित और शांत है—आज बिना जल्दबाज़ी के अपने मन की गति से आगे बढ़ें।',
    es: 'Clima suave y equilibrado: perfecto para avanzar sin prisas y con calma.',
    en: 'Gentle skies today—move at your own graceful pace without rushing.',
  },
  cloudy: {
    th: 'ฟ้าสีนุ่มช่วยพักสายตา ชงเครื่องดื่มอุ่นๆ แล้วดูแลหัวใจตัวเองนะ',
    ja: 'やさしい曇り空の日は、温かい飲み物でほっと一息つくのがおすすめです。',
    ko: '차분한 하늘 아래 따뜻한 차 한 잔과 함께 마음을 포근히 감싸 보세요.',
    zh: '柔和的雲層很適合靜心，泡一杯溫熱的花茶，好好照顧自己。',
    vi: 'Bầu trời dịu mắt—hãy tự thưởng một tách trà ấm và chút yên bình cho riêng mình.',
    hi: 'शांत बादलों के बीच एक गरम चाय या कॉफ़ी के साथ खुद को थोड़ा विश्राम दें।',
    es: 'Cielo acogedor: ideal para una bebida tibia y un momento de paz interior.',
    en: 'Cozy soft skies—pour something warm and treat your heart gently today.',
  },
  fog: {
    th: 'หมอกบางๆ ชวนให้ค่อยๆ ก้าว ความชัดเจนจะค่อยๆ เผยออกมาเอง',
    ja: '霧の日はゆっくり歩む合図。視界は少しずつ必ず晴れていきます。',
    ko: '안개 낀 날은 천천히 걸어가라는 신호예요. 길은 곧 환하게 열립니다.',
    zh: '薄霧提醒我們放慢腳步，真正重要的答案會在靜下來時浮現。',
    vi: 'Sương nhẹ nhắc bạn bước chậm lại—mọi điều rõ ràng sẽ sớm hiện ra.',
    hi: 'हल्की धुंध हमें धीमे और सचेत कदम रखने का संकेत देती है—स्पष्टता जल्द लौटेगी।',
    es: 'La bruma invita a ir despacio; la claridad siempre regresa suavemente.',
    en: 'Soft mist invites unhurried steps—clarity unfolds naturally at its own pace.',
  },
  rain: {
    th: 'สายฝนช่วยชะล้างเรื่องหนักใจ พกร่มคู่ใจแล้วปล่อยให้ใจได้พักนะ',
    ja: '雨音は心を浄化してくれます。傘を忘れずに、自分を労わる一日を。',
    ko: '비가 무거운 마음을 씻어 주는 날이에요. 우산 챙기시고 따뜻하게 보내세요.',
    zh: '雨聲能溫柔洗去疲憊，記得帶把傘，也給心靈撐起一把溫暖的保護傘。',
    vi: 'Cơn mưa rửa trôi mệt mỏi—nhớ mang theo ô và giữ ấm cho bản thân nhé.',
    hi: 'बारिश मन की थकान धो देती है—छाता साथ रखें और सुकून से दिन बिताएँ।',
    es: 'La lluvia limpia lo pesado; lleva paraguas y regálate calma en casa.',
    en: 'Rain gently washes away old heaviness—bring an umbrella and stay cozy.',
  },
  snow: {
    th: 'อากาศหนาวเย็น อย่าลืมห่มผ้าอุ่นๆ และดูแลร่างกายให้อบอุ่นเสมอนะ',
    ja: '冷え込む一日です。首元を暖かくして、ほっとする時間を大切に。',
    ko: '포근한 옷차림으로 몸을 따뜻하게 챙기세요. 고요한 행운이 내려앉는 날입니다.',
    zh: '天氣微寒，記得多加件柔軟的外套，讓身心都保持暖暖的。',
    vi: 'Trời se lạnh—nhớ giữ ấm thật kỹ và tự thưởng chút ngọt ngào hôm nay.',
    hi: 'ठंड का मौसम है—गर्म कपड़ों में आराम से रहें और मन को शांत रखें।',
    es: 'Día frío y sereno: abrígate bien y disfruta la calidez de tu refugio.',
    en: 'Crisp wintry air—wrap yourself in something warm and savor quiet comfort.',
  },
  storm: {
    th: 'พายุผ่านมาแล้วก็ผ่านไป อยู่ให้ปลอดภัยในที่อุ่นๆ แล้วฟ้าจะใสกว่าเดิม',
    ja: '雨風のあとは必ず空が澄み渡ります。今は安全な場所でゆっくり過ごして。',
    ko: '잠시 지나가는 비바람이에요. 안전한 실내에서 마음을 편히 쉬어가세요.',
    zh: '陣雨過後天空總會更清澈，先待在安心舒適的地方好好休息吧。',
    vi: 'Cơn dông rồi sẽ nhanh tan—hãy ở nơi ấm áp và an toàn nhé.',
    hi: 'तूफ़ान क्षणिक है—सुरक्षित और शांत स्थान पर रहें, आकाश जल्द निखरेगा।',
    es: 'Las tormentas siempre pasan: quédate en un lugar cálido y seguro.',
    en: 'Every passing storm clears the air—stay somewhere cozy and safe for now.',
  },
};

async function fetchOpenMeteo(
  lat: number,
  lon: number,
  cityLabel: string,
  isExactGps: boolean
): Promise<LocalWeatherData | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(
      3
    )}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const current = data?.current;
    const daily = data?.daily;
    if (!current || typeof current.temperature_2m !== 'number') return null;

    const times: string[] = Array.isArray(daily?.time) ? daily.time : [];
    const dailyDays: DailyForecastItem[] = times.slice(0, 7).map((dateKey, idx) => ({
      dateKey,
      mood: mapWmoCode(Number(daily?.weather_code?.[idx] ?? current.weather_code ?? 1)),
      highC: Math.round(daily?.temperature_2m_max?.[idx] ?? current.temperature_2m + 2),
      lowC: Math.round(daily?.temperature_2m_min?.[idx] ?? current.temperature_2m - 3),
      rainChance: Math.round(daily?.precipitation_probability_max?.[idx] ?? 0),
    }));

    const mood = mapWmoCode(Number(current.weather_code ?? 1));
    const result: LocalWeatherData = {
      city: cityLabel,
      tempC: Math.round(current.temperature_2m),
      feelsLikeC: Math.round(current.apparent_temperature ?? current.temperature_2m),
      highC: Math.round(daily?.temperature_2m_max?.[0] ?? current.temperature_2m + 2),
      lowC: Math.round(daily?.temperature_2m_min?.[0] ?? current.temperature_2m - 3),
      rainChance: Math.round(daily?.precipitation_probability_max?.[0] ?? 0),
      humidity:
        typeof current.relative_humidity_2m === 'number'
          ? Math.round(current.relative_humidity_2m)
          : undefined,
      windKmh:
        typeof current.wind_speed_10m === 'number'
          ? Math.round(current.wind_speed_10m)
          : undefined,
      dailyDays,
      fetchedAt: Date.now(),
      mood,
      isNight: current.is_day === 0,
      isExactGps,
      conditionLabel: CONDITION_COPY[mood],
      comfortTip: COMFORT_TIPS[mood],
    };
    cachedWeather = result;
    notifyWeatherListeners(result);
    return result;
  } catch {
    return null;
  }
}

export function getCachedLocalWeather(): LocalWeatherData | null {
  return cachedWeather;
}

export async function fetchInitialLocalWeather(
  forceRefresh = false
): Promise<LocalWeatherData | null> {
  if (
    !forceRefresh &&
    cachedWeather &&
    cachedWeather.fetchedAt &&
    Date.now() - cachedWeather.fetchedAt < WEATHER_CACHE_TTL_MS
  ) {
    return cachedWeather;
  }
  const guess = guessCoordsFromTimezone();
  return fetchOpenMeteo(guess.lat, guess.lon, guess.city, false);
}

export async function fetchExactGpsWeather(lang: Language): Promise<LocalWeatherData | null> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return fetchInitialLocalWeather();
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nearLabel = t(lang, {
          th: 'ใกล้คุณ',
          ja: '現在地',
          ko: '내 주변',
          zh: '你的附近',
          vi: 'Gần bạn',
          hi: 'आपके पास',
          es: 'Cerca de ti',
          en: 'Near you',
        });
        const data = await fetchOpenMeteo(
          pos.coords.latitude,
          pos.coords.longitude,
          nearLabel,
          true
        );
        resolve(data);
      },
      async () => {
        const fallback = await fetchInitialLocalWeather();
        resolve(fallback);
      },
      { timeout: 6000, maximumAge: 600000 }
    );
  });
}
