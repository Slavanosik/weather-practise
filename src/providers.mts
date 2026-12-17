// Часть 4 (урок 4). Источники данных о погоде.
import { fetchCurrent, fetchForecast, searchCity, withTimeout } from "./api.mts";
import { CityNotFoundError } from "./errors.mts";
import { groupByDay, sameCity, toCurrentWeather } from "./forecast.mts";
import type { SampleEntry } from "./sample.mts";
import type { City, CurrentWeather, DayForecast, WeatherProvider } from "./types.mts";

/**
 * Настоящий источник: ходит в OpenWeather функциями из части 3.
 * Ключ получает в конструкторе и хранит приватно.
 * Каждый запрос ограничен по времени через withTimeout(…, this.timeoutMs).
 */
export class OpenWeatherProvider implements WeatherProvider {
  constructor(
    private readonly apiKey: string,
    private readonly timeoutMs: number = 8000,
  ) {}

  /** searchCity + таймаут; если город не найден — CityNotFoundError(name). */
  async findCity(name: string): Promise<City> {
    throw new Error("Не реализовано: OpenWeatherProvider.findCity");
  }

  /** fetchCurrent + таймаут. */
  getCurrent(city: City): Promise<CurrentWeather> {
    throw new Error("Не реализовано: OpenWeatherProvider.getCurrent");
  }

  /** fetchForecast + таймаут. */
  getForecast(city: City): Promise<DayForecast[]> {
    throw new Error("Не реализовано: OpenWeatherProvider.getForecast");
  }
}

/**
 * Источник без сети: отдаёт заранее заготовленные данные.
 * Нужен для режима --offline и для тестов.
 *
 *   new FixtureProvider(SAMPLE)
 *
 * Каждая запись образца — это { city, current, forecast }, где current и forecast
 * лежат в «сыром» виде, как их присылает сервис.
 */
export class FixtureProvider implements WeatherProvider {
  constructor(private readonly entries: readonly SampleEntry[]) {}

  /**
   * Ищет город по названию без учёта регистра и пробелов по краям.
   * Не нашёл — CityNotFoundError(name).
   */
  async findCity(name: string): Promise<City> {
    throw new Error("Не реализовано: FixtureProvider.findCity");
  }

  /**
   * Находит запись для города (sameCity) и превращает её current
   * в CurrentWeather функцией toCurrentWeather.
   * Если записи нет — new Error("Нет данных для этого города").
   */
  async getCurrent(city: City): Promise<CurrentWeather> {
    throw new Error("Не реализовано: FixtureProvider.getCurrent");
  }

  /** То же для прогноза: forecast → groupByDay. */
  async getForecast(city: City): Promise<DayForecast[]> {
    throw new Error("Не реализовано: FixtureProvider.getForecast");
  }

  // TODO: здесь удобно завести приватный метод поиска записи по городу
}

/**
 * Кэш поверх любого другого источника (композиция, а не наследование).
 * OpenWeather просит запрашивать погоду для одного места не чаще раза
 * в 10 минут, а у бесплатного ключа есть лимит запросов — кэш решает обе задачи.
 *
 * Требования:
 *   - повторный findCity с тем же названием (без учёта регистра и пробелов
 *     по краям) не обращается к `inner`;
 *   - повторные getCurrent и getForecast для тех же координат не обращаются
 *     к `inner` (у текущей погоды и у прогноза кэши раздельные);
 *   - два одновременных одинаковых запроса дают ОДНО обращение к `inner`:
 *     для этого храните в Map не готовые значения, а промисы;
 *   - ошибки не кэшируются: если промис отклонился, уберите его из Map,
 *     чтобы следующий вызов попробовал снова.
 *
 * Три метода устроены одинаково. Чтобы не писать одно и то же трижды,
 * вынесите общую часть в приватный метод.
 */
export class CachedProvider implements WeatherProvider {
  // TODO: приватные поля: три Map с промисами — для городов, текущей погоды и прогнозов

  constructor(private readonly inner: WeatherProvider) {}

  findCity(name: string): Promise<City> {
    throw new Error("Не реализовано: CachedProvider.findCity");
  }

  getCurrent(city: City): Promise<CurrentWeather> {
    throw new Error("Не реализовано: CachedProvider.getCurrent");
  }

  getForecast(city: City): Promise<DayForecast[]> {
    throw new Error("Не реализовано: CachedProvider.getForecast");
  }

  // TODO: приватные методы: ключ города по координатам и общая логика «достать из Map или загрузить»
}
