// Общие типы проекта. Файл готов, менять его не нужно.

/** Единицы температуры. */
export type TemperatureUnit = "celsius" | "fahrenheit";

/** Пара «широта, долгота» — кортеж из двух чисел. */
export type Coordinates = readonly [latitude: number, longitude: number];

/** Сторона света, откуда дует ветер. */
export type Compass = "С" | "СВ" | "В" | "ЮВ" | "Ю" | "ЮЗ" | "З" | "СЗ";

/** Город. Два города считаем одним и тем же, если у них совпадают координаты. */
export interface City {
  name: string;
  /** Двухбуквенный код страны: "RU", "JP". */
  country?: string;
  /** Регион, если сервис его знает: "Татарстан". */
  state?: string;
  latitude: number;
  longitude: number;
}

// ───────────── «Сырые» ответы OpenWeather ─────────────
// Описаны только те поля, которыми пользуется программа; в настоящем ответе их больше.

/** Элемент массива `weather`: что сейчас на улице. */
export interface RawCondition {
  /** Код погоды: 2xx гроза, 3xx морось, 5xx дождь, 6xx снег, 7xx туман и дымка, 800 ясно, 801–804 облака. */
  id: number;
  /** Описание словами; с параметром lang=ru — по-русски. */
  description: string;
}

/**
 * Количество осадков в миллиметрах. Ключ зависит от запроса:
 * "1h" — в текущей погоде, "3h" — в прогнозе.
 */
export interface RawAmount {
  "1h"?: number;
  "3h"?: number;
}

/** Ответ на запрос текущей погоды (/data/2.5/weather). */
export interface RawCurrent {
  weather: RawCondition[];
  main: { temp: number; feels_like: number; humidity: number };
  wind: { speed: number; deg?: number };
  /** Поля нет, если дождя не было. */
  rain?: RawAmount;
  /** Поля нет, если снега не было. */
  snow?: RawAmount;
}

/** Одна запись прогноза: погода на трёхчасовой отрезок. */
export interface RawForecastEntry {
  /** Начало отрезка: секунды с 1 января 1970 года по UTC. */
  dt: number;
  main: { temp: number };
  weather: RawCondition[];
  rain?: RawAmount;
  snow?: RawAmount;
}

/** Ответ на запрос прогноза на 5 дней с шагом 3 часа (/data/2.5/forecast). */
export interface RawForecast {
  list: RawForecastEntry[];
  /** timezone — сдвиг местного времени города от UTC в секундах. */
  city: { timezone: number };
}

// ───────────── Данные в удобном для программы виде ─────────────

/** Погода прямо сейчас. Температура — в градусах Цельсия, ветер — в м/с. */
export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  /** Влажность в процентах. */
  humidity: number;
  windSpeed: number;
  /** Направление ветра в градусах: 0 — северный, 90 — восточный. */
  windDegrees: number;
  /** Код погоды (см. RawCondition.id); 0, если сервис его не прислал. */
  conditionId: number;
  description: string;
  /** Осадки за последний час в миллиметрах: дождь и снег вместе. */
  precipitation: number;
}

/** Прогноз на один день. */
export interface DayForecast {
  /** Местная дата города в формате ГГГГ-ММ-ДД. */
  readonly date: string;
  min: number;
  max: number;
  /** Осадки за день в миллиметрах. */
  precipitation: number;
  description: string;
}

/** Город вместе с прогнозом по дням. */
export interface CityForecast {
  city: City;
  days: DayForecast[];
}

/** Город вместе с текущей погодой. */
export interface CityWeather {
  city: City;
  current: CurrentWeather;
}

/**
 * Результат загрузки данных для одного города: удача или ошибка.
 * `T` — что именно загружали: текущую погоду или прогноз.
 */
export type LoadResult<T> =
  | { status: "ok"; city: City; value: T }
  | { status: "error"; city: City; error: unknown };

/** Источник данных о погоде. Реализации — в providers.mts (часть 4). */
export interface WeatherProvider {
  /** Находит город по названию. Если города нет — отклоняется с CityNotFoundError. */
  findCity(name: string): Promise<City>;
  /** Погода сейчас. */
  getCurrent(city: City): Promise<CurrentWeather>;
  /** Прогноз по дням, начиная с сегодняшнего (5–6 дней). */
  getForecast(city: City): Promise<DayForecast[]>;
}

/** Команда пользователя после разбора строки (часть 5). */
export type Command =
  | { type: "add"; name: string }
  | { type: "remove"; name: string }
  | { type: "city"; name: string }
  | { type: "at"; coordinates: Coordinates }
  | { type: "forecast"; days: number }
  | { type: "units"; unit: TemperatureUnit }
  | { type: "list" }
  | { type: "show" }
  | { type: "top" }
  | { type: "help" }
  | { type: "exit" }
  | { type: "empty" }
  | { type: "invalid"; message: string }
  | { type: "unknown"; input: string };
