// Общие помощники для тестов.
import type { City, CurrentWeather, DayForecast, RawCurrent, RawForecastEntry, WeatherProvider } from "../src/types.mts";

export const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Убирает разницу между «поля нет» и «поле равно undefined». */
export const plain = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export const MOSCOW: City = { name: "Москва", country: "RU", state: "Москва", latitude: 55.7504461, longitude: 37.6174943 };
export const KAZAN: City = { name: "Казань", country: "RU", state: "Татарстан", latitude: 55.7823547, longitude: 49.1242266 };
export const VLADIVOSTOK: City = { name: "Владивосток", country: "RU", state: "Приморский край", latitude: 43.1150678, longitude: 131.8855768 };
export const ATLANTIS: City = { name: "Атлантида", latitude: 0, longitude: 0 };

/** 2026-11-14 00:00:00 UTC в секундах. */
export const NOV_14 = 1794614400;
export const HOUR = 3600;

export const day = (date: string, min: number, max: number, precipitation = 0, description = "пасмурно"): DayForecast => ({
  date,
  min,
  max,
  precipitation,
  description,
});

export const current = (temperature: number, overrides: Partial<CurrentWeather> = {}): CurrentWeather => ({
  temperature,
  feelsLike: temperature - 2,
  humidity: 80,
  windSpeed: 4.2,
  windDegrees: 300,
  conditionId: 804,
  description: "пасмурно",
  precipitation: 0,
  ...overrides,
});

/** Запись прогноза: через `hours` часов после полуночи 14 ноября по UTC. */
export const entry = (hours: number, temp: number, description = "пасмурно", extra: Partial<RawForecastEntry> = {}): RawForecastEntry => ({
  dt: NOV_14 + hours * HOUR,
  main: { temp },
  weather: [{ id: 804, description }],
  ...extra,
});

export const RAW_CURRENT: RawCurrent = {
  weather: [{ id: 500, description: "небольшой дождь" }],
  main: { temp: 4.2, feels_like: 1.6, humidity: 87 },
  wind: { speed: 4.2, deg: 300 },
  rain: { "1h": 0.6 },
};

/** Ответ сервера с JSON. */
export const jsonResponse = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

/**
 * Подменяет глобальный fetch. Возвращает список запрошенных адресов
 * и функцию, которая возвращает настоящий fetch на место.
 */
export function stubFetch(handler: (url: URL) => Response | Promise<Response>) {
  const original = globalThis.fetch;
  const calls: URL[] = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    calls.push(url);
    return handler(url);
  }) as typeof fetch;
  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

/** Текущая температура в тестовом источнике: Москва +5, Казань +6, Владивосток +7, остальные +1. */
const baseTemperature = (city: City): number =>
  city.name === MOSCOW.name ? 5 : city.name === KAZAN.name ? 6 : city.name === VLADIVOSTOK.name ? 7 : 1;

/**
 * Источник для тестов: знает три города, считает обращения,
 * умеет задерживать ответ и ломаться по заказу.
 */
export class FakeProvider implements WeatherProvider {
  findCalls: string[] = [];
  currentCalls: City[] = [];
  forecastCalls: City[] = [];
  /** Названия городов (в нижнем регистре), данные для которых не загружаются. */
  failFor = new Set<string>();
  /** Если задано — findCity отклоняется этой ошибкой. */
  findError: unknown = undefined;
  delayMs = 0;

  constructor(
    private readonly notFound: (name: string) => unknown,
    private readonly cities: City[] = [MOSCOW, KAZAN, VLADIVOSTOK],
  ) {}

  async findCity(name: string): Promise<City> {
    this.findCalls.push(name);
    await delay(this.delayMs);
    if (this.findError !== undefined) throw this.findError;
    const city = this.cities.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());
    if (city === undefined) throw this.notFound(name);
    return city;
  }

  async getCurrent(city: City): Promise<CurrentWeather> {
    this.currentCalls.push(city);
    await delay(this.delayMs);
    if (this.failFor.has(city.name.toLowerCase())) throw new Error("сбой погоды");
    return current(baseTemperature(city));
  }

  /** Всегда 5 дней: 14–18 ноября; в первый день дождь 5 мм. */
  async getForecast(city: City): Promise<DayForecast[]> {
    this.forecastCalls.push(city);
    await delay(this.delayMs);
    if (this.failFor.has(city.name.toLowerCase())) throw new Error("сбой прогноза");
    const base = baseTemperature(city);
    return Array.from({ length: 5 }, (_, index) =>
      day(`2026-11-${14 + index}`, base - 4, base - index, index === 0 ? 5 : 0, index === 0 ? "дождь" : "пасмурно"),
    );
  }
}
