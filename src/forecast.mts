// Часть 2 (урок 2). Данные о погоде: объекты и массивы.
import type {
  City,
  CityWeather,
  CurrentWeather,
  DayForecast,
  RawCurrent,
  RawForecast,
} from "./types.mts";

/**
 * Подпись города: «Название, КОД». Если страна неизвестна — только название.
 *
 * cityLabel({ name: "Москва", country: "RU", latitude: 55.75, longitude: 37.62 }) // "Москва, RU"
 * cityLabel({ name: "Атлантида", latitude: 0, longitude: 0 })                     // "Атлантида"
 */
export function cityLabel(city: City): string {
  throw new Error("Не реализовано: cityLabel");
}

/**
 * Один и тот же ли это город: совпадают и широта, и долгота.
 * Название не сравниваем — «Москва» и «Moscow» с одними координатами это один город.
 */
export function sameCity(a: City, b: City): boolean {
  throw new Error("Не реализовано: sameCity");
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
  throw new Error("Не реализовано: toCurrentWeather");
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
  throw new Error("Не реализовано: localDate");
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
  throw new Error("Не реализовано: mostFrequent");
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
  throw new Error("Не реализовано: groupByDay");
}

/**
 * День с самой высокой максимальной температурой.
 * Если таких несколько — первый из них. Для пустого массива — `undefined`.
 */
export function warmestDay(days: readonly DayForecast[]): DayForecast | undefined {
  throw new Error("Не реализовано: warmestDay");
}

/** Сводка за несколько дней. */
export interface WeekSummary {
  // TODO: опишите поля: min, max, totalPrecipitation, rainyDays — числа; warmestDate — строка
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
  throw new Error("Не реализовано: summarize");
}

/**
 * Рейтинг городов: от самого тёплого к самому холодному по текущей температуре.
 * Исходный массив менять нельзя: `sort` мутирует, поэтому сортируйте копию.
 */
export function rankByTemperature(items: readonly CityWeather[]): CityWeather[] {
  throw new Error("Не реализовано: rankByTemperature");
}

/**
 * Добавляет город в список и возвращает НОВЫЙ массив.
 * Если такой город уже есть (sameCity) — возвращает копию списка без изменений.
 * Исходный массив менять нельзя.
 */
export function addCity(cities: readonly City[], city: City): City[] {
  throw new Error("Не реализовано: addCity");
}

/**
 * Удаляет город по названию (без учёта регистра и пробелов по краям)
 * и возвращает НОВЫЙ массив. Если такого города нет — копию без изменений.
 *
 * removeCity(cities, " москва ") // список без Москвы
 */
export function removeCity(cities: readonly City[], name: string): City[] {
  throw new Error("Не реализовано: removeCity");
}

/**
 * Список городов в виде текста JSON с отступом в 2 пробела —
 * в таком виде программа сохраняет его в файл cities.json.
 */
export function serializeCities(cities: readonly City[]): string {
  throw new Error("Не реализовано: serializeCities");
}
