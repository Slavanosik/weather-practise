// Часть 2. Данные о погоде: объекты и массивы.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  addCity,
  cityLabel,
  groupByDay,
  localDate,
  mostFrequent,
  rankByTemperature,
  removeCity,
  sameCity,
  serializeCities,
  summarize,
  toCurrentWeather,
  warmestDay,
} from "../src/forecast.mts";
import { MOSCOW_SAMPLE, SAMPLE } from "../src/sample.mts";
import type { CityWeather, RawForecast } from "../src/types.mts";
import { ATLANTIS, current, day, entry, HOUR, KAZAN, MOSCOW, NOV_14, RAW_CURRENT, VLADIVOSTOK } from "./helpers.mts";

describe("cityLabel", () => {
  test("название и код страны", () => {
    assert.equal(cityLabel(MOSCOW), "Москва, RU");
  });
  test("без страны — только название", () => {
    assert.equal(cityLabel(ATLANTIS), "Атлантида");
  });
});

describe("sameCity", () => {
  test("совпадают координаты — один город, даже если названия разные", () => {
    assert.equal(sameCity(MOSCOW, { ...MOSCOW }), true);
    assert.equal(sameCity(MOSCOW, { ...MOSCOW, name: "Moscow", country: undefined }), true);
  });
  test("разные координаты — разные города, даже если названия одинаковые", () => {
    assert.equal(sameCity(MOSCOW, KAZAN), false);
    assert.equal(sameCity(MOSCOW, { ...MOSCOW, latitude: 46.73 }), false);
    assert.equal(sameCity(MOSCOW, { ...MOSCOW, longitude: -117 }), false);
  });
});

describe("toCurrentWeather", () => {
  test("полный ответ", () => {
    assert.deepEqual(toCurrentWeather(RAW_CURRENT), {
      temperature: 4.2,
      feelsLike: 1.6,
      humidity: 87,
      windSpeed: 4.2,
      windDegrees: 300,
      conditionId: 500,
      description: "небольшой дождь",
      precipitation: 0.6,
    });
  });
  test("нет rain и snow — осадки 0", () => {
    const { rain, ...dry } = RAW_CURRENT;
    assert.equal(toCurrentWeather(dry).precipitation, 0);
  });
  test("дождь и снег складываются; объект без ключа \"1h\" считается за 0", () => {
    assert.equal(toCurrentWeather({ ...RAW_CURRENT, rain: { "1h": 0.5 }, snow: { "1h": 1.5 } }).precipitation, 2);
    assert.equal(toCurrentWeather({ ...RAW_CURRENT, rain: {}, snow: { "1h": 1.5 } }).precipitation, 1.5);
    assert.equal(toCurrentWeather({ ...RAW_CURRENT, rain: { "3h": 9 } }).precipitation, 0);
  });
  test("нет направления ветра — 0", () => {
    assert.equal(toCurrentWeather({ ...RAW_CURRENT, wind: { speed: 1 } }).windDegrees, 0);
  });
  test("северный ветер (deg: 0) и нулевая температура не теряются", () => {
    const result = toCurrentWeather({ ...RAW_CURRENT, main: { temp: 0, feels_like: 0, humidity: 0 }, wind: { speed: 0, deg: 0 } });
    assert.equal(result.temperature, 0);
    assert.equal(result.feelsLike, 0);
    assert.equal(result.humidity, 0);
    assert.equal(result.windDegrees, 0);
  });
  test("пустой массив weather", () => {
    const result = toCurrentWeather({ ...RAW_CURRENT, weather: [] });
    assert.equal(result.conditionId, 0);
    assert.equal(result.description, "нет данных");
  });
  test("несколько описаний — берётся первое", () => {
    const result = toCurrentWeather({ ...RAW_CURRENT, weather: [{ id: 701, description: "туман" }, { id: 500, description: "небольшой дождь" }] });
    assert.equal(result.conditionId, 701);
    assert.equal(result.description, "туман");
  });
});

describe("localDate", () => {
  test("без сдвига — дата по UTC", () => {
    assert.equal(localDate(NOV_14, 0), "2026-11-14");
    assert.equal(localDate(NOV_14 + 23 * HOUR, 0), "2026-11-14");
    assert.equal(localDate(NOV_14 + 24 * HOUR, 0), "2026-11-15");
  });
  test("положительный сдвиг: на востоке новый день наступает раньше", () => {
    assert.equal(localDate(NOV_14 + 20 * HOUR, 3 * HOUR), "2026-11-14");
    assert.equal(localDate(NOV_14 + 21 * HOUR, 3 * HOUR), "2026-11-15");
    assert.equal(localDate(NOV_14 + 15 * HOUR, 10 * HOUR), "2026-11-15");
  });
  test("отрицательный сдвиг: на западе ещё вчера", () => {
    assert.equal(localDate(NOV_14, -HOUR), "2026-11-13");
    assert.equal(localDate(NOV_14 + 4 * HOUR, -5 * HOUR), "2026-11-13");
    assert.equal(localDate(NOV_14 + 5 * HOUR, -5 * HOUR), "2026-11-14");
  });
  test("переход через месяц и год", () => {
    assert.equal(localDate(1798761600 - HOUR, 0), "2026-12-31");
    assert.equal(localDate(1798761600 - HOUR, 2 * HOUR), "2027-01-01");
  });
});

describe("mostFrequent", () => {
  test("самая частая строка", () => {
    assert.equal(mostFrequent(["дождь", "пасмурно", "дождь"]), "дождь");
    assert.equal(mostFrequent(["ясно", "дождь", "дождь", "ясно", "дождь"]), "дождь");
  });
  test("при равенстве — та, что встретилась раньше", () => {
    assert.equal(mostFrequent(["ясно", "дождь"]), "ясно");
    assert.equal(mostFrequent(["снег", "ясно", "ясно", "снег"]), "снег");
  });
  test("один элемент и пустой массив", () => {
    assert.equal(mostFrequent(["туман"]), "туман");
    assert.equal(mostFrequent([]), undefined);
  });
  test("исходный массив не меняется", () => {
    const items = Object.freeze(["б", "а", "б"]);
    assert.equal(mostFrequent(items), "б");
    assert.deepEqual(items, ["б", "а", "б"]);
  });
});

describe("groupByDay", () => {
  test("записи одного дня: минимум, максимум, сумма осадков, частое описание", () => {
    const raw: RawForecast = {
      city: { timezone: 0 },
      list: [
        entry(0, 1.5, "пасмурно"),
        entry(3, -2, "снег", { snow: { "3h": 0.4 } }),
        entry(6, 3, "дождь", { rain: { "3h": 1.2 } }),
        entry(9, 6.5, "дождь", { rain: { "3h": 0.7 }, snow: { "3h": 0.2 } }),
      ],
    };
    assert.deepEqual(groupByDay(raw), [
      { date: "2026-11-14", min: -2, max: 6.5, precipitation: 2.5, description: "дождь" },
    ]);
  });
  test("несколько дней — в порядке записей", () => {
    const raw: RawForecast = {
      city: { timezone: 0 },
      list: [entry(18, 4), entry(21, 2), entry(24, 1, "ясно"), entry(27, 0, "ясно"), entry(48, -3, "снег")],
    };
    assert.deepEqual(groupByDay(raw), [
      { date: "2026-11-14", min: 2, max: 4, precipitation: 0, description: "пасмурно" },
      { date: "2026-11-15", min: 0, max: 1, precipitation: 0, description: "ясно" },
      { date: "2026-11-16", min: -3, max: -3, precipitation: 0, description: "снег" },
    ]);
  });
  test("дни считаются по местному времени города", () => {
    const list = [entry(12, 5), entry(15, 4), entry(18, 3), entry(21, 2)];
    assert.deepEqual(groupByDay({ city: { timezone: 0 }, list }).map((item) => item.date), ["2026-11-14"]);
    // Сдвиг +10 часов: 15:00 UTC — это уже 01:00 следующего дня.
    assert.deepEqual(
      groupByDay({ city: { timezone: 10 * HOUR }, list }).map((item) => [item.date, item.min, item.max]),
      [["2026-11-14", 5, 5], ["2026-11-15", 2, 4]],
    );
    // Сдвиг −13 часов: 12:00 UTC — это 23:00 предыдущего дня.
    assert.deepEqual(
      groupByDay({ city: { timezone: -13 * HOUR }, list }).map((item) => [item.date, item.min, item.max]),
      [["2026-11-13", 5, 5], ["2026-11-14", 2, 4]],
    );
  });
  test("сумма осадков округляется до одного знака", () => {
    const raw: RawForecast = {
      city: { timezone: 0 },
      list: [entry(0, 1, "дождь", { rain: { "3h": 0.1 } }), entry(3, 1, "дождь", { rain: { "3h": 0.2 } })],
    };
    assert.equal(groupByDay(raw)[0]?.precipitation, 0.3);
  });
  test("объект осадков без ключа \"3h\" и запись без описания", () => {
    const raw: RawForecast = {
      city: { timezone: 0 },
      list: [entry(0, 1, "ясно", { rain: {}, snow: { "1h": 7 } }), { ...entry(3, 2), weather: [] }],
    };
    assert.deepEqual(groupByDay(raw), [{ date: "2026-11-14", min: 1, max: 2, precipitation: 0, description: "ясно" }]);
    assert.equal(groupByDay({ city: { timezone: 0 }, list: [{ ...entry(0, 1), weather: [] }] })[0]?.description, "нет данных");
  });
  test("пустой прогноз", () => {
    assert.deepEqual(groupByDay({ city: { timezone: 0 }, list: [] }), []);
  });
  test("исходные данные не меняются", () => {
    const raw: RawForecast = { city: { timezone: 0 }, list: [entry(3, 2), entry(0, 1)] };
    const copy = structuredClone(raw);
    groupByDay(raw);
    assert.deepEqual(raw, copy);
  });
  test("образец для Москвы: 40 записей складываются в 6 дней, крайние — неполные", () => {
    const days = groupByDay(MOSCOW_SAMPLE.forecast);
    assert.deepEqual(days.map((item) => item.date), ["2026-11-14", "2026-11-15", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"]);
    assert.deepEqual(days[0], { date: "2026-11-14", min: 1.3, max: 5.1, precipitation: 5, description: "пасмурно" });
    for (const item of days) assert.ok(item.min <= item.max, `${item.date}: min больше max`);
  });
  test("образец для Владивостока: сдвиг +10 часов тоже даёт 6 дней", () => {
    const vladivostok = SAMPLE.find((item) => item.city.name === "Владивосток");
    assert.ok(vladivostok);
    assert.equal(groupByDay(vladivostok.forecast).length, 6);
  });
});

describe("warmestDay", () => {
  test("день с наибольшим максимумом", () => {
    const days = [day("2026-11-14", 1, 5), day("2026-11-15", 2, 9), day("2026-11-16", 0, 7)];
    assert.equal(warmestDay(days), days[1]);
  });
  test("при равенстве — первый", () => {
    const days = [day("2026-11-14", 1, 5), day("2026-11-15", 2, 5)];
    assert.equal(warmestDay(days), days[0]);
  });
  test("работает с отрицательными температурами", () => {
    const days = [day("2026-11-14", -9, -5), day("2026-11-15", -8, -2)];
    assert.equal(warmestDay(days), days[1]);
  });
  test("пустой массив — undefined", () => {
    assert.equal(warmestDay([]), undefined);
  });
});

describe("summarize", () => {
  test("сводка за несколько дней", () => {
    const days = [day("2026-11-14", 1.3, 5.1, 5), day("2026-11-15", -0.5, 3.4, 0.4), day("2026-11-16", 0, 7, 1), day("2026-11-17", 2, 6, 0)];
    assert.deepEqual(summarize(days), {
      min: -0.5,
      max: 7,
      totalPrecipitation: 6.4,
      rainyDays: 2,
      warmestDate: "2026-11-16",
    });
  });
  test("сумма осадков округляется до одного знака", () => {
    assert.equal(summarize([day("2026-11-14", 1, 5, 0.1), day("2026-11-15", 1, 6, 0.2)])?.totalPrecipitation, 0.3);
  });
  test("дождливый день — от 1 мм включительно", () => {
    assert.equal(summarize([day("2026-11-14", 1, 5, 1), day("2026-11-15", 1, 5, 0.9)])?.rainyDays, 1);
  });
  test("один день", () => {
    assert.deepEqual(summarize([day("2026-11-14", -3, 2, 0)]), {
      min: -3,
      max: 2,
      totalPrecipitation: 0,
      rainyDays: 0,
      warmestDate: "2026-11-14",
    });
  });
  test("пустой массив — undefined", () => {
    assert.equal(summarize([]), undefined);
  });
});

describe("rankByTemperature", () => {
  const items: CityWeather[] = [
    { city: MOSCOW, current: current(5) },
    { city: VLADIVOSTOK, current: current(7) },
    { city: ATLANTIS, current: current(-12) },
    { city: KAZAN, current: current(6) },
  ];
  test("от тёплого к холодному", () => {
    assert.deepEqual(rankByTemperature(items).map((item) => item.city.name), ["Владивосток", "Казань", "Москва", "Атлантида"]);
  });
  test("исходный массив не меняется", () => {
    const copy = [...items];
    const frozen = Object.freeze([...items]);
    const result = rankByTemperature(frozen);
    assert.notEqual(result, frozen);
    assert.deepEqual(frozen, copy);
  });
  test("пустой список", () => {
    assert.deepEqual(rankByTemperature([]), []);
  });
});

describe("addCity", () => {
  test("добавляет город в конец нового массива", () => {
    const cities = Object.freeze([MOSCOW]);
    const result = addCity(cities, KAZAN);
    assert.deepEqual(result, [MOSCOW, KAZAN]);
    assert.deepEqual(cities, [MOSCOW]);
  });
  test("город с теми же координатами второй раз не добавляется", () => {
    const cities = [MOSCOW, KAZAN];
    const result = addCity(cities, { ...MOSCOW, name: "Moscow" });
    assert.deepEqual(result, [MOSCOW, KAZAN]);
    assert.notEqual(result, cities, "нужна копия, а не тот же массив");
  });
});

describe("removeCity", () => {
  test("удаляет по названию без учёта регистра и пробелов", () => {
    const cities = Object.freeze([MOSCOW, KAZAN, VLADIVOSTOK]);
    assert.deepEqual(removeCity(cities, " казань "), [MOSCOW, VLADIVOSTOK]);
    assert.deepEqual(removeCity(cities, "МОСКВА"), [KAZAN, VLADIVOSTOK]);
    assert.deepEqual(cities, [MOSCOW, KAZAN, VLADIVOSTOK]);
  });
  test("если города нет — копия без изменений", () => {
    const cities = [MOSCOW];
    const result = removeCity(cities, "Париж");
    assert.deepEqual(result, [MOSCOW]);
    assert.notEqual(result, cities);
  });
});

describe("serializeCities", () => {
  test("возвращает JSON, из которого получается тот же список", () => {
    const text = serializeCities([MOSCOW, ATLANTIS]);
    assert.equal(typeof text, "string");
    assert.deepEqual(JSON.parse(text), [MOSCOW, ATLANTIS]);
  });
  test("отступ в 2 пробела", () => {
    assert.equal(serializeCities([ATLANTIS]), JSON.stringify([ATLANTIS], null, 2));
  });
  test("пустой список", () => {
    assert.equal(serializeCities([]), "[]");
  });
});
