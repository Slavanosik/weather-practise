// Часть 3 (урок 3). Работа с сетью: fetch, промисы, проверка данных.
import { HttpError } from "./errors.mts";
import { groupByDay, toCurrentWeather } from "./forecast.mts";
import type {
  City,
  CurrentWeather,
  DayForecast,
  LoadResult,
  RawAmount,
  RawCondition,
  RawCurrent,
  RawForecast,
} from "./types.mts";

export const GEOCODING_URL = "https://api.openweathermap.org/geo/1.0/direct";
export const CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
export const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

// ───────────── Готовые помощники ─────────────

/** Значение — объект, у которого можно читать свойства. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Значение — массив описаний погоды: у каждого числовой id и строка description. */
export function isConditions(value: unknown): value is RawCondition[] {
  return (
    Array.isArray(value) &&
    value.every((item) => isRecord(item) && typeof item.id === "number" && typeof item.description === "string")
  );
}

/**
 * Значение годится на роль поля rain или snow: либо его нет (undefined),
 * либо это объект, где "1h" и "3h" — числа или отсутствуют.
 */
export function isOptionalAmount(value: unknown): value is RawAmount | undefined {
  if (value === undefined) return true;
  return (
    isRecord(value) &&
    (value["1h"] === undefined || typeof value["1h"] === "number") &&
    (value["3h"] === undefined || typeof value["3h"] === "number")
  );
}

// ───────────── Ваш код ─────────────

/**
 * Загружает JSON по адресу. Тип результата — `unknown`: мы не знаем,
 * что на самом деле пришло, пока не проверим.
 *
 * Если статус ответа не 2xx (`response.ok === false`), промис отклоняется.
 * В части 3 достаточно `new Error(...)`; в части 4 замените его на
 * `new HttpError(response.status, url.origin + url.pathname)`.
 *
 * Важно: в адресе запроса есть ваш API-ключ (параметр appid). Не кладите
 * полный адрес в текст ошибки и не печатайте его: сообщения об ошибках
 * попадают на экран, в логи и в чужие руки. Поэтому в HttpError идёт адрес
 * БЕЗ параметров: url.origin + url.pathname.
 */
export async function fetchJson(url: URL): Promise<unknown> {
  throw new Error("Не реализовано: fetchJson");
}

/**
 * Type guard: проверяет, что значение — город (для чтения файла cities.json).
 * Обязательные поля: name — строка, latitude и longitude — числа.
 * Необязательные country и state могут отсутствовать, но если они есть — это строки.
 */
export function isCity(value: unknown): value is City {
  throw new Error("Не реализовано: isCity");
}

/**
 * Type guard: проверяет, что значение — ответ с текущей погодой.
 *   weather       — массив описаний (isConditions);
 *   main          — объект, в нём temp, feels_like и humidity — числа;
 *   wind          — объект, в нём speed — число, а deg — число или отсутствует;
 *   rain и snow   — проходят isOptionalAmount.
 */
export function isRawCurrent(value: unknown): value is RawCurrent {
  throw new Error("Не реализовано: isRawCurrent");
}

/**
 * Type guard: проверяет, что значение — ответ с прогнозом.
 *   city  — объект, в нём timezone — число;
 *   list  — массив, и КАЖДАЯ запись в нём правильная:
 *             dt — число; main — объект с числом temp;
 *             weather — isConditions; rain и snow — isOptionalAmount.
 */
export function isRawForecast(value: unknown): value is RawForecast {
  throw new Error("Не реализовано: isRawForecast");
}

/**
 * Читает список городов из текста JSON (обратная операция к serializeCities).
 * Файл мог испортиться или быть отредактирован вручную, поэтому:
 *   - если текст не разбирается как JSON — вернуть [];
 *   - если в JSON не массив — вернуть [];
 *   - элементы, которые не проходят isCity, молча отбросить.
 */
export function parseCities(json: string): City[] {
  throw new Error("Не реализовано: parseCities");
}

/**
 * Ищет город по названию через геокодер OpenWeather.
 *
 * Запрос: GEOCODING_URL с параметрами q=<название>, limit=1, appid=<ключ>.
 * Собирайте адрес через `new URL(...)` и `url.searchParams.set(...)` —
 * так русские буквы закодируются правильно.
 *
 * Ответ — МАССИВ найденных мест:
 *   [ { "name": "Kazan", "local_names": { "ru": "Казань", "en": "Kazan", ... },
 *       "lat": 55.78, "lon": 49.12, "country": "RU", "state": "Tatarstan" } ]
 *
 * Внимание: если город не найден, сервер отвечает статусом 200 и ПУСТЫМ
 * массивом. В этом случае верните `undefined`.
 *
 * Из первого элемента соберите City:
 *   name      ← local_names.ru, а если русского названия нет — name
 *   country   ← country (может отсутствовать)
 *   state     ← state (может отсутствовать)
 *   latitude  ← lat
 *   longitude ← lon
 *
 * Ответ приходит как `unknown`. Если это не массив, или первый элемент не объект,
 * или в нём нет строки name и чисел lat, lon — тоже верните `undefined`.
 * country и state берите, только если это строки.
 */
export async function searchCity(name: string, apiKey: string): Promise<City | undefined> {
  throw new Error("Не реализовано: searchCity");
}

/**
 * Собирает адрес запроса погоды. Параметры одинаковы для текущей погоды и прогноза:
 *   lat, lon — координаты города (числа превратите в строки),
 *   appid    — ключ,
 *   units    — "metric" (иначе температура придёт в кельвинах),
 *   lang     — "ru" (описание погоды по-русски).
 *
 * weatherUrl(CURRENT_URL, city, "abc").href
 * // "https://api.openweathermap.org/data/2.5/weather?lat=55.75&lon=37.62&appid=abc&units=metric&lang=ru"
 */
export function weatherUrl(base: string, city: City, apiKey: string): URL {
  throw new Error("Не реализовано: weatherUrl");
}

/**
 * Загружает текущую погоду для города: адрес — weatherUrl(CURRENT_URL, …).
 * Проверьте ответ через isRawCurrent. Если формат не тот — отклоните промис
 * ошибкой `new Error("Неожиданный формат ответа")`.
 * Результат получите готовой функцией toCurrentWeather из части 2.
 */
export async function fetchCurrent(city: City, apiKey: string): Promise<CurrentWeather> {
  throw new Error("Не реализовано: fetchCurrent");
}

/**
 * Загружает прогноз по дням: адрес — weatherUrl(FORECAST_URL, …).
 * Проверьте ответ через isRawForecast (иначе — та же ошибка
 * "Неожиданный формат ответа") и превратите его в дни функцией groupByDay.
 */
export async function fetchForecast(city: City, apiKey: string): Promise<DayForecast[]> {
  throw new Error("Не реализовано: fetchForecast");
}

/**
 * Ограничивает время ожидания промиса.
 * Если `promise` завершился раньше, чем прошло `ms` миллисекунд, результат
 * (или ошибка) передаётся дальше как есть. Иначе возвращаемый промис
 * отклоняется ошибкой `new Error("Превышено время ожидания")`.
 *
 * Подсказка: Promise.race между исходным промисом и промисом с setTimeout.
 * Не забудьте убрать таймер (clearTimeout), когда гонка закончилась, —
 * иначе программа не завершится, пока он не сработает.
 */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  throw new Error("Не реализовано: withTimeout");
}

/**
 * Загружает данные для нескольких городов ПАРАЛЛЕЛЬНО.
 * Функцию загрузки передают параметром — так loadMany не зависит ни от того,
 * откуда берутся данные (сеть, кэш, образец), ни от того, ЧТО загружают:
 * `T` — это CurrentWeather для текущей погоды или DayForecast[] для прогноза.
 *
 * Никогда не отклоняется: ошибка по одному городу не должна терять
 * результаты остальных. Порядок результатов совпадает с порядком городов.
 *
 *   удача  → { status: "ok", city, value }
 *   ошибка → { status: "error", city, error }   // error — то, с чем отклонился промис
 *
 * Подсказка: Promise.allSettled.
 */
export async function loadMany<T>(
  cities: readonly City[],
  load: (city: City) => Promise<T>,
): Promise<LoadResult<T>[]> {
  throw new Error("Не реализовано: loadMany");
}
