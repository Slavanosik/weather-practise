// Образец данных в формате ответов OpenWeather. Нужен, чтобы работать без интернета и без ключа.
// Значения составлены вручную по структуре из документации сервиса: это не настоящие наблюдения.
// Оставлены только те поля, которыми пользуется программа. Файл готов, менять его не нужно.
import type { City, RawCurrent, RawForecast } from "./types.mts";

/** Город и «сырые» ответы сервиса для него. */
export interface SampleEntry {
  city: City;
  current: RawCurrent;
  forecast: RawForecast;
}

const MOSCOW: SampleEntry = {
  city: { name: "Москва", country: "RU", state: "Москва", latitude: 55.7504461, longitude: 37.6174943 },
  current: {
    weather: [{ id: 804, description: "пасмурно" }],
    main: { temp: 4.2, feels_like: 1.6, humidity: 87 },
    wind: { speed: 4.2, deg: 300 },
  },
  forecast: {
    city: { timezone: 10800 },
    // Записи идут каждые 3 часа, начиная с 2026-11-14 00:00 по UTC.
    list: [
      { dt: 1794614400, main: { temp: 1.3 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794625200, main: { temp: 1.9 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 1.7 } },
      { dt: 1794636000, main: { temp: 3.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794646800, main: { temp: 4.5 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 1.7 } },
      { dt: 1794657600, main: { temp: 5.1 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794668400, main: { temp: 4.5 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 1.6 } },
      { dt: 1794679200, main: { temp: 3.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794690000, main: { temp: 1.9 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794700800, main: { temp: 1.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794711600, main: { temp: 1.4 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794722400, main: { temp: 2.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794733200, main: { temp: 3.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794744000, main: { temp: 3.4 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794754800, main: { temp: 3.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794765600, main: { temp: 2.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794776400, main: { temp: 1.4 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794787200, main: { temp: -0.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794798000, main: { temp: 0.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794808800, main: { temp: 1.8 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794819600, main: { temp: 3.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794830400, main: { temp: 3.8 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794841200, main: { temp: 3.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794852000, main: { temp: 1.9 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794862800, main: { temp: 0.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794873600, main: { temp: -0.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794884400, main: { temp: -0.3 }, weather: [{ id: 600, description: "небольшой снег" }], snow: { "3h": 0.3 } },
      { dt: 1794895200, main: { temp: 0.2 }, weather: [{ id: 600, description: "небольшой снег" }], snow: { "3h": 0.3 } },
      { dt: 1794906000, main: { temp: 0.6 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794916800, main: { temp: 0.8 }, weather: [{ id: 500, description: "небольшой дождь" }], rain: { "3h": 0.4 } },
      { dt: 1794927600, main: { temp: 0.6 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794938400, main: { temp: 0.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794949200, main: { temp: -0.3 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794960000, main: { temp: -0.2 }, weather: [{ id: 600, description: "небольшой снег" }], snow: { "3h": 0.9 } },
      { dt: 1794970800, main: { temp: 0.5 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794981600, main: { temp: 2.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794992400, main: { temp: 3.9 }, weather: [{ id: 500, description: "небольшой дождь" }], rain: { "3h": 0.9 } },
      { dt: 1795003200, main: { temp: 4.6 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1795014000, main: { temp: 3.9 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1795024800, main: { temp: 2.2 }, weather: [{ id: 500, description: "небольшой дождь" }], rain: { "3h": 0.8 } },
      { dt: 1795035600, main: { temp: 0.5 }, weather: [{ id: 804, description: "пасмурно" }] },
    ],
  },
};

const KAZAN: SampleEntry = {
  city: { name: "Казань", country: "RU", state: "Татарстан", latitude: 55.7823547, longitude: 49.1242266 },
  current: {
    weather: [{ id: 500, description: "небольшой дождь" }],
    main: { temp: 2.8, feels_like: -1.4, humidity: 93 },
    wind: { speed: 6.8, deg: 190 },
    rain: { "1h": 0.6 },
  },
  forecast: {
    city: { timezone: 10800 },
    // Записи идут каждые 3 часа, начиная с 2026-11-14 00:00 по UTC.
    list: [
      { dt: 1794614400, main: { temp: 0.9 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 4.1 } },
      { dt: 1794625200, main: { temp: 1.7 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 4.1 } },
      { dt: 1794636000, main: { temp: 3.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794646800, main: { temp: 5.3 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794657600, main: { temp: 6.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794668400, main: { temp: 5.3 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794679200, main: { temp: 3.5 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 4.1 } },
      { dt: 1794690000, main: { temp: 1.7 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794700800, main: { temp: 0.6 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794711600, main: { temp: 1.3 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794722400, main: { temp: 3.1 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794733200, main: { temp: 4.9 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794744000, main: { temp: 5.6 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794754800, main: { temp: 4.9 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794765600, main: { temp: 3.1 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794776400, main: { temp: 1.3 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794787200, main: { temp: -0.8 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794798000, main: { temp: -0.5 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794808800, main: { temp: 0.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794819600, main: { temp: 0.9 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794830400, main: { temp: 1.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794841200, main: { temp: 0.9 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794852000, main: { temp: 0.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794862800, main: { temp: -0.5 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794873600, main: { temp: -2.3 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794884400, main: { temp: -2.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794895200, main: { temp: -1.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794906000, main: { temp: -1.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794916800, main: { temp: -0.8 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794927600, main: { temp: -1.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794938400, main: { temp: -1.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794949200, main: { temp: -2.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794960000, main: { temp: -1.7 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794970800, main: { temp: -1.5 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794981600, main: { temp: -1.1 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794992400, main: { temp: -0.8 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1795003200, main: { temp: -0.6 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1795014000, main: { temp: -0.8 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1795024800, main: { temp: -1.1 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1795035600, main: { temp: -1.5 }, weather: [{ id: 804, description: "пасмурно" }] },
    ],
  },
};

const VLADIVOSTOK: SampleEntry = {
  city: { name: "Владивосток", country: "RU", state: "Приморский край", latitude: 43.1150678, longitude: 131.8855768 },
  current: {
    weather: [{ id: 804, description: "пасмурно" }],
    main: { temp: 6.9, feels_like: 5.3, humidity: 61 },
    wind: { speed: 2.1, deg: 20 },
  },
  forecast: {
    city: { timezone: 36000 },
    // Записи идут каждые 3 часа, начиная с 2026-11-14 00:00 по UTC.
    list: [
      { dt: 1794614400, main: { temp: 0.9 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794625200, main: { temp: 1.8 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794636000, main: { temp: 4.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794646800, main: { temp: 6.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794657600, main: { temp: 7.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794668400, main: { temp: 6.1 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794679200, main: { temp: 4.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794690000, main: { temp: 1.8 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794700800, main: { temp: -0.6 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794711600, main: { temp: -0.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794722400, main: { temp: 0.6 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794733200, main: { temp: 1.4 }, weather: [{ id: 500, description: "небольшой дождь" }], rain: { "3h": 0.3 } },
      { dt: 1794744000, main: { temp: 1.8 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794754800, main: { temp: 1.4 }, weather: [{ id: 500, description: "небольшой дождь" }], rain: { "3h": 0.3 } },
      { dt: 1794765600, main: { temp: 0.6 }, weather: [{ id: 500, description: "небольшой дождь" }], rain: { "3h": 0.4 } },
      { dt: 1794776400, main: { temp: -0.2 }, weather: [{ id: 804, description: "пасмурно" }] },
      { dt: 1794787200, main: { temp: -3.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794798000, main: { temp: -2.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794808800, main: { temp: -1.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794819600, main: { temp: -0.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794830400, main: { temp: 0.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794841200, main: { temp: -0.0 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794852000, main: { temp: -1.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794862800, main: { temp: -2.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794873600, main: { temp: -5.0 }, weather: [{ id: 600, description: "небольшой снег" }], snow: { "3h": 0.1 } },
      { dt: 1794884400, main: { temp: -3.9 }, weather: [{ id: 600, description: "небольшой снег" }], snow: { "3h": 0.1 } },
      { dt: 1794895200, main: { temp: -1.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794906000, main: { temp: 1.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794916800, main: { temp: 2.6 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794927600, main: { temp: 1.5 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794938400, main: { temp: -1.2 }, weather: [{ id: 600, description: "небольшой снег" }], snow: { "3h": 0.1 } },
      { dt: 1794949200, main: { temp: -3.9 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794960000, main: { temp: -3.2 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794970800, main: { temp: -2.4 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1794981600, main: { temp: -0.3 }, weather: [{ id: 601, description: "снег" }], snow: { "3h": 11.9 } },
      { dt: 1794992400, main: { temp: 1.8 }, weather: [{ id: 501, description: "дождь" }], rain: { "3h": 11.9 } },
      { dt: 1795003200, main: { temp: 2.6 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1795014000, main: { temp: 1.8 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1795024800, main: { temp: -0.3 }, weather: [{ id: 802, description: "переменная облачность" }] },
      { dt: 1795035600, main: { temp: -2.4 }, weather: [{ id: 601, description: "снег" }], snow: { "3h": 11.9 } },
    ],
  },
};

/** Все города образца. */
export const SAMPLE: SampleEntry[] = [MOSCOW, KAZAN, VLADIVOSTOK];

/** Образец для Москвы — на нём удобно проверять функции части 2. */
export const MOSCOW_SAMPLE: SampleEntry = MOSCOW;
