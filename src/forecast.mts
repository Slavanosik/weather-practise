// Часть 2 (урок 2). Данные о погоде: объекты и массивы.
import type {
  City,
  CityWeather,
  CurrentWeather,
  DayForecast,
  RawCurrent,
  RawForecast,
  RawForecastEntry,
} from "./types.mts";

/**
 * Подпись города: «Название, КОД». Если страна неизвестна — только название.
 *
 * cityLabel({ name: "Москва", country: "RU", latitude: 55.75, longitude: 37.62 }) // "Москва, RU"
 * cityLabel({ name: "Атлантида", latitude: 0, longitude: 0 })                     // "Атлантида"
 */
export function cityLabel(city: City): string {
  return city.country !== undefined && city.country !== "" ? `${city.name}, ${city.country}` : city.name;
}

/**
 * Один и тот же ли это город: совпадают и широта, и долгота.
 * Название не сравниваем — «Москва» и «Moscow» с одними координатами это один город.
 */
export function sameCity(a: City, b: City): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

/**
 * Превращает «сырой» ответ сервиса в удобный объект CurrentWeather.
 *
 *   temperature   ← main.temp
 *   feelsLike     ← main.feels_like
 *   humidity      ← main.humidity
 *   windSpeed     ← wind.speed
 *   windDegrees   ← wind.deg, а если его нет — 0
 *   conditionId   ← weather[0].id, а если массив weather пуст — 0
 *   description   ← weather[0].description, а если массив пуст — "нет данных"
 *   precipitation ← rain["1h"] + snow["1h"]; каждого из полей rain и snow
 *                   и ключа "1h" в них может не быть — тогда считаем 0
 *
 * Здесь пригодятся `?.` и `??`. Свойство с именем "1h" читается так: raw.rain?.["1h"].
 */
export function toCurrentWeather(raw: RawCurrent): CurrentWeather {
  const first = raw.weather[0];
  return {
    temperature: raw.main.temp,
    feelsLike: raw.main.feels_like,
    humidity: raw.main.humidity,
    windSpeed: raw.wind.speed,
    windDegrees: raw.wind.deg ?? 0,
    conditionId: first?.id ?? 0,
    description: first?.description ?? "нет данных",
    precipitation: (raw.rain?.["1h"] ?? 0) + (raw.snow?.["1h"] ?? 0),
  };
}

/**
 * Местная дата города в формате ГГГГ-ММ-ДД.
 *
 * @param unixSeconds     момент времени: секунды с 1 января 1970 года по UTC
 * @param timezoneSeconds сдвиг местного времени города от UTC в секундах
 *
 * localDate(1794614400, 0)      // "2026-11-14"  (полночь по UTC)
 * localDate(1794614400, -3600)  // "2026-11-13"  (на час западнее ещё вчера)
 * localDate(1794690000, 10800)  // "2026-11-15"  (21:00 UTC — в Москве уже полночь)
 *
 * Подсказка: new Date(миллисекунды).toISOString() даёт строку вида
 * "2026-11-14T00:00:00.000Z". Прибавьте сдвиг к секундам, умножьте на 1000
 * и возьмите от строки первые 10 символов.
 */
export function localDate(unixSeconds: number, timezoneSeconds: number): string {
  return new Date((unixSeconds + timezoneSeconds) * 1000).toISOString().slice(0, 10);
}

/**
 * Самая частая строка в массиве. При равенстве — та, что встретилась раньше.
 * Для пустого массива — undefined.
 *
 * mostFrequent(["дождь", "пасмурно", "дождь"])  // "дождь"
 * mostFrequent(["ясно", "дождь"])               // "ясно"
 * mostFrequent([])                              // undefined
 *
 * Подсказка: сначала посчитайте, сколько раз встречается каждая строка
 * (reduce в объект Record<string, number>), затем найдите максимум.
 */
export function mostFrequent(items: readonly string[]): string | undefined {
  if (items.length === 0) return undefined;
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  let bestItem: string | undefined;
  let bestCount = 0;
  for (const [item, count] of counts) {
    if (count > bestCount) {
      bestCount = count;
      bestItem = item;
    }
  }
  return bestItem;
}

/**
 * Главная функция части: превращает прогноз с шагом 3 часа в прогноз по дням.
 *
 * Сервис присылает до 40 записей — по 8 на сутки. Сгруппируйте их по МЕСТНОЙ
 * дате города (localDate(entry.dt, raw.city.timezone)) и для каждой даты посчитайте:
 *
 *   min           — самая низкая main.temp за день;
 *   max           — самая высокая main.temp за день;
 *   precipitation — сумма rain["3h"] и snow["3h"] по всем записям дня
 *                   (полей может не быть — тогда 0), округлённая до 0.1:
 *                   Math.round(sum * 10) / 10;
 *   description   — самое частое weather[0].description за день (mostFrequent);
 *                   если описаний нет вовсе — "нет данных".
 *
 * Дни идут в том же порядке, что и записи (от ранних к поздним).
 * Первый и последний день обычно неполные — в них меньше 8 записей; это нормально.
 * Для пустого list — пустой массив.
 */
export function groupByDay(raw: RawForecast): DayForecast[] {
  const groups = new Map<string, RawForecastEntry[]>();
  for (const entry of raw.list) {
    const date = localDate(entry.dt, raw.city.timezone);
    const bucket = groups.get(date);
    if (bucket !== undefined) {
      bucket.push(entry);
    } else {
      groups.set(date, [entry]);
    }
  }

  const days: DayForecast[] = [];
  for (const [date, entries] of groups) {
    const temps = entries.map((entry) => entry.main.temp);
    const sumPrecip = entries.reduce(
      (sum, entry) => sum + (entry.rain?.["3h"] ?? 0) + (entry.snow?.["3h"] ?? 0),
      0,
    );
    const descriptions: string[] = [];
    for (const entry of entries) {
      const desc = entry.weather[0]?.description;
      if (desc !== undefined) descriptions.push(desc);
    }
    days.push({
      date,
      min: Math.min(...temps),
      max: Math.max(...temps),
      precipitation: Math.round(sumPrecip * 10) / 10,
      description: mostFrequent(descriptions) ?? "нет данных",
    });
  }
  return days;
}

/**
 * День с самой высокой максимальной температурой.
 * Если таких несколько — первый из них. Для пустого массива — `undefined`.
 */
export function warmestDay(days: readonly DayForecast[]): DayForecast | undefined {
  if (days.length === 0) return undefined;
  return days.reduce((best, item) => (item.max > best.max ? item : best));
}

/** Сводка за несколько дней. */
export interface WeekSummary {
  min: number;
  max: number;
  totalPrecipitation: number;
  rainyDays: number;
  warmestDate: string;
}

/**
 * Сводка за период. Для пустого массива — `undefined`.
 *   min                — самая низкая из минимальных температур;
 *   max                — самая высокая из максимальных;
 *   totalPrecipitation — сумма осадков, округлённая до 0.1;
 *   rainyDays          — количество дней, где осадков 1 мм или больше;
 *   warmestDate        — дата самого тёплого дня (есть готовая функция).
 */
export function summarize(days: readonly DayForecast[]): WeekSummary | undefined {
  const warmest = warmestDay(days);
  if (warmest === undefined) return undefined;
  const min = Math.min(...days.map((day) => day.min));
  const max = Math.max(...days.map((day) => day.max));
  const totalPrecipitation = Math.round(days.reduce((sum, day) => sum + day.precipitation, 0) * 10) / 10;
  const rainyDays = days.filter((day) => day.precipitation >= 1).length;
  return {
    min,
    max,
    totalPrecipitation,
    rainyDays,
    warmestDate: warmest.date,
  };
}

/**
 * Рейтинг городов: от самого тёплого к самому холодному по текущей температуре.
 * Исходный массив менять нельзя: `sort` мутирует, поэтому сортируйте копию.
 */
export function rankByTemperature(items: readonly CityWeather[]): CityWeather[] {
  return [...items].sort((a, b) => b.current.temperature - a.current.temperature);
}

/**
 * Добавляет город в список и возвращает НОВЫЙ массив.
 * Если такой город уже есть (sameCity) — возвращает копию списка без изменений.
 * Исходный массив менять нельзя.
 */
export function addCity(cities: readonly City[], city: City): City[] {
  return cities.some((item) => sameCity(item, city)) ? [...cities] : [...cities, city];
}

/**
 * Удаляет город по названию (без учёта регистра и пробелов по краям)
 * и возвращает НОВЫЙ массив. Если такого города нет — копию без изменений.
 *
 * removeCity(cities, " москва ") // список без Москвы
 */
export function removeCity(cities: readonly City[], name: string): City[] {
  const target = name.trim().toLowerCase();
  return cities.filter((item) => item.name.trim().toLowerCase() !== target);
}

/**
 * Список городов в виде текста JSON с отступом в 2 пробела —
 * в таком виде программа сохраняет его в файл cities.json.
 */
export function serializeCities(cities: readonly City[]): string {
  return JSON.stringify(cities, null, 2);
}
