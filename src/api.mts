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
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${url.origin}${url.pathname}`);
  }
  const data: unknown = await response.json();
  return data;
}

/**
 * Type guard: проверяет, что значение — город (для чтения файла cities.json).
 * Обязательные поля: name — строка, latitude и longitude — числа.
 * Необязательные country и state могут отсутствовать, но если они есть — это строки.
 */
export function isCity(value: unknown): value is City {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.latitude === "number" &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.longitude) &&
    (value.country === undefined || typeof value.country === "string") &&
    (value.state === undefined || typeof value.state === "string")
  );
}

/**
 * Type guard: проверяет, что значение — ответ с текущей погодой.
 *   weather       — массив описаний (isConditions);
 *   main          — объект, в нём temp, feels_like и humidity — числа;
 *   wind          — объект, в нём speed — число, а deg — число или отсутствует;
 *   rain и snow   — проходят isOptionalAmount.
 */
export function isRawCurrent(value: unknown): value is RawCurrent {
  return (
    isRecord(value) &&
    isConditions(value.weather) &&
    isRecord(value.main) &&
    typeof value.main.temp === "number" &&
    typeof value.main.feels_like === "number" &&
    typeof value.main.humidity === "number" &&
    isRecord(value.wind) &&
    typeof value.wind.speed === "number" &&
    (value.wind.deg === undefined || typeof value.wind.deg === "number") &&
    isOptionalAmount(value.rain) &&
    isOptionalAmount(value.snow)
  );
}

/**
 * Type guard: проверяет, что значение — ответ с прогнозом.
 *   city  — объект, в нём timezone — число;
 *   list  — массив, и КАЖДАЯ запись в нём правильная:
 *             dt — число; main — объект с числом temp;
 *             weather — isConditions; rain и snow — isOptionalAmount.
 */
export function isRawForecast(value: unknown): value is RawForecast {
  return (
    isRecord(value) &&
    isRecord(value.city) &&
    typeof value.city.timezone === "number" &&
    Array.isArray(value.list) &&
    value.list.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry.dt === "number" &&
        isRecord(entry.main) &&
        typeof entry.main.temp === "number" &&
        isConditions(entry.weather) &&
        isOptionalAmount(entry.rain) &&
        isOptionalAmount(entry.snow),
    )
  );
}

/**
 * Читает список городов из текста JSON (обратная операция к serializeCities).
 * Файл мог испортиться или быть отредактирован вручную, поэтому:
 *   - если текст не разбирается как JSON — вернуть [];
 *   - если в JSON не массив — вернуть [];
 *   - элементы, которые не проходят isCity, молча отбросить.
 */
export function parseCities(json: string): City[] {
  try {
    const parsed: unknown = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter(isCity) : [];
  } catch {
    return [];
  }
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
  const url = new URL(GEOCODING_URL);
  url.searchParams.set("q", name);
  url.searchParams.set("limit", "1");
  url.searchParams.set("appid", apiKey);

  const data = await fetchJson(url);
  if (!Array.isArray(data) || data.length === 0) return undefined;

  const first: unknown = data[0];
  if (
    !isRecord(first) ||
    typeof first.name !== "string" ||
    typeof first.lat !== "number" ||
    typeof first.lon !== "number"
  ) {
    return undefined;
  }

  const ruName =
    isRecord(first.local_names) && typeof first.local_names.ru === "string" && first.local_names.ru !== ""
      ? first.local_names.ru
      : undefined;

  const city: City = {
    name: ruName ?? first.name,
    latitude: first.lat,
    longitude: first.lon,
  };
  if (typeof first.country === "string") city.country = first.country;
  if (typeof first.state === "string") city.state = first.state;
  return city;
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
  const url = new URL(base);
  url.searchParams.set("lat", String(city.latitude));
  url.searchParams.set("lon", String(city.longitude));
  url.searchParams.set("appid", apiKey);
  url.searchParams.set("units", "metric");
  url.searchParams.set("lang", "ru");
  return url;
}

/**
 * Загружает текущую погоду для города: адрес — weatherUrl(CURRENT_URL, …).
 * Проверьте ответ через isRawCurrent. Если формат не тот — отклоните промис
 * ошибкой `new Error("Неожиданный формат ответа")`.
 * Результат получите готовой функцией toCurrentWeather из части 2.
 */
export async function fetchCurrent(city: City, apiKey: string): Promise<CurrentWeather> {
  const data = await fetchJson(weatherUrl(CURRENT_URL, city, apiKey));
  if (!isRawCurrent(data)) {
    throw new Error("Неожиданный формат ответа");
  }
  return toCurrentWeather(data);
}

/**
 * Загружает прогноз по дням: адрес — weatherUrl(FORECAST_URL, …).
 * Проверьте ответ через isRawForecast (иначе — та же ошибка
 * "Неожиданный формат ответа") и превратите его в дни функцией groupByDay.
 */
export async function fetchForecast(city: City, apiKey: string): Promise<DayForecast[]> {
  const data = await fetchJson(weatherUrl(FORECAST_URL, city, apiKey));
  if (!isRawForecast(data)) {
    throw new Error("Неожиданный формат ответа");
  }
  return groupByDay(data);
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
export async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Превышено время ожидания")), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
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
  const settled = await Promise.allSettled(cities.map(async (city) => load(city)));
  return cities.map((city, index): LoadResult<T> => {
    const result = settled[index];
    if (result?.status === "fulfilled") {
      return { status: "ok", city, value: result.value };
    }
    return {
      status: "error",
      city,
      error: result?.status === "rejected" ? result.reason : new Error("Неизвестная ошибка"),
    };
  });
}
