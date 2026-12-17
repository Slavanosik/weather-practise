// Часть 1. Единицы измерения и разбор ввода.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  conditionIcon,
  convertTemperature,
  formatPrecipitation,
  formatTemperature,
  formatWind,
  parseCoordinate,
  parseCoordinates,
  windDirection,
} from "../src/units.mts";

describe("convertTemperature", () => {
  test("Цельсий остаётся как есть", () => {
    assert.equal(convertTemperature(21.5, "celsius"), 21.5);
    assert.equal(convertTemperature(-3, "celsius"), -3);
  });
  test("перевод в градусы Фаренгейта", () => {
    assert.equal(convertTemperature(0, "fahrenheit"), 32);
    assert.equal(convertTemperature(100, "fahrenheit"), 212);
    assert.equal(convertTemperature(-40, "fahrenheit"), -40);
  });
});

describe("formatTemperature", () => {
  test("положительные значения получают плюс и округляются", () => {
    assert.equal(formatTemperature(5.1), "+5 °C");
    assert.equal(formatTemperature(6.5), "+7 °C");
  });
  test("отрицательные значения", () => {
    assert.equal(formatTemperature(-2.3), "-2 °C");
    assert.equal(formatTemperature(-9), "-9 °C");
  });
  test("ноль — без знака, в том числе после округления", () => {
    assert.equal(formatTemperature(0), "0 °C");
    assert.equal(formatTemperature(0.4), "0 °C");
    assert.equal(formatTemperature(-0.4), "0 °C");
  });
  test("градусы Фаренгейта", () => {
    assert.equal(formatTemperature(0, "fahrenheit"), "+32 °F");
    assert.equal(formatTemperature(-40, "fahrenheit"), "-40 °F");
    assert.equal(formatTemperature(5.1, "fahrenheit"), "+41 °F");
  });
  test("NaN — «нет данных»", () => {
    assert.equal(formatTemperature(NaN), "нет данных");
    assert.equal(formatTemperature(NaN, "fahrenheit"), "нет данных");
  });
});

describe("formatPrecipitation", () => {
  test("количество в миллиметрах", () => {
    assert.equal(formatPrecipitation(5), "5 мм");
    assert.equal(formatPrecipitation(0.3), "0.3 мм");
    assert.equal(formatPrecipitation(12.3), "12.3 мм");
  });
  test("ноль — это «без осадков», а не «нет данных»", () => {
    assert.equal(formatPrecipitation(0), "без осадков");
  });
  test("null и undefined — «нет данных»", () => {
    assert.equal(formatPrecipitation(null), "нет данных");
    assert.equal(formatPrecipitation(undefined), "нет данных");
  });
});

describe("windDirection", () => {
  test("середины секторов", () => {
    const table: [number, string][] = [[0, "С"], [45, "СВ"], [90, "В"], [135, "ЮВ"], [180, "Ю"], [225, "ЮЗ"], [270, "З"], [315, "СЗ"]];
    for (const [degrees, name] of table) assert.equal(windDirection(degrees), name, `${degrees}°`);
  });
  test("границы секторов", () => {
    assert.equal(windDirection(22), "С");
    assert.equal(windDirection(23), "СВ");
    assert.equal(windDirection(67), "СВ");
    assert.equal(windDirection(68), "В");
    assert.equal(windDirection(100), "В");
    assert.equal(windDirection(300), "СЗ");
    assert.equal(windDirection(337), "СЗ");
  });
  test("после 337° снова север", () => {
    assert.equal(windDirection(338), "С");
    assert.equal(windDirection(350), "С");
    assert.equal(windDirection(359.9), "С");
  });
  test("углы за пределами 0…359", () => {
    assert.equal(windDirection(360), "С");
    assert.equal(windDirection(450), "В");
    assert.equal(windDirection(-90), "З");
    assert.equal(windDirection(-10), "С");
    assert.equal(windDirection(-350), "С");
  });
});

describe("formatWind", () => {
  test("скорость округляется, добавляется сторона света", () => {
    assert.equal(formatWind(4.2, 300), "4 м/с, СЗ");
    assert.equal(formatWind(6.8, 190), "7 м/с, Ю");
    assert.equal(formatWind(12, 0), "12 м/с, С");
    assert.equal(formatWind(0.5, 90), "1 м/с, В");
  });
  test("почти нулевая скорость — штиль", () => {
    assert.equal(formatWind(0, 0), "штиль");
    assert.equal(formatWind(0.3, 90), "штиль");
    assert.equal(formatWind(0.49, 270), "штиль");
  });
});

describe("conditionIcon", () => {
  const table: [number[], string][] = [
    [[200, 211, 232], "⚡"],
    [[300, 321], "💧"],
    [[500, 501, 511, 531], "☔"],
    [[600, 601, 622], "❄"],
    [[701, 741, 781], "🌫"],
    [[800], "☀"],
    [[801, 802, 803, 804], "☁"],
  ];
  for (const [ids, icon] of table) {
    test(`${ids.join(", ")} → ${icon}`, () => {
      for (const id of ids) assert.equal(conditionIcon(id), icon, `код ${id}`);
    });
  }
  test("неизвестные коды", () => {
    for (const id of [0, 100, 199, 400, 900, 1000, -1, NaN]) assert.equal(conditionIcon(id), "?", `код ${id}`);
  });
});

describe("parseCoordinate", () => {
  test("обычные числа", () => {
    assert.equal(parseCoordinate("55.75", "latitude"), 55.75);
    assert.equal(parseCoordinate("-33.87", "latitude"), -33.87);
    assert.equal(parseCoordinate("131.87", "longitude"), 131.87);
  });
  test("пробелы по краям и запятая вместо точки", () => {
    assert.equal(parseCoordinate(" 37,62 ", "longitude"), 37.62);
    assert.equal(parseCoordinate("\t55,75\n", "latitude"), 55.75);
  });
  test("ноль — законная координата", () => {
    assert.equal(parseCoordinate("0", "latitude"), 0);
    assert.equal(parseCoordinate("0", "longitude"), 0);
  });
  test("пустая строка и пробелы — undefined, а не 0", () => {
    assert.equal(parseCoordinate("", "latitude"), undefined);
    assert.equal(parseCoordinate("   ", "longitude"), undefined);
  });
  test("не числа — undefined", () => {
    for (const input of ["abc", "12abc", "1 2", "NaN", "Infinity", "-Infinity"]) {
      assert.equal(parseCoordinate(input, "longitude"), undefined, `ввод: "${input}"`);
    }
  });
  test("границы диапазонов", () => {
    assert.equal(parseCoordinate("90", "latitude"), 90);
    assert.equal(parseCoordinate("-90", "latitude"), -90);
    assert.equal(parseCoordinate("90.01", "latitude"), undefined);
    assert.equal(parseCoordinate("-91", "latitude"), undefined);
    assert.equal(parseCoordinate("91", "longitude"), 91);
    assert.equal(parseCoordinate("180", "longitude"), 180);
    assert.equal(parseCoordinate("-180", "longitude"), -180);
    assert.equal(parseCoordinate("180.5", "longitude"), undefined);
  });
});

describe("parseCoordinates", () => {
  test("собирает кортеж [широта, долгота]", () => {
    assert.deepEqual(parseCoordinates("55.75", "37.62"), [55.75, 37.62]);
    assert.deepEqual(parseCoordinates(" 43,1 ", "131,87"), [43.1, 131.87]);
  });
  test("нули не теряются", () => {
    assert.deepEqual(parseCoordinates("0", "0"), [0, 0]);
    assert.deepEqual(parseCoordinates("0", "37.62"), [0, 37.62]);
  });
  test("если одна из координат неверна — undefined", () => {
    assert.equal(parseCoordinates("55.75", "abc"), undefined);
    assert.equal(parseCoordinates("", "37.62"), undefined);
    assert.equal(parseCoordinates("95", "37.62"), undefined);
    assert.equal(parseCoordinates("55.75", "181"), undefined);
  });
  test("широта и долгота не перепутаны: 120 годится только для долготы", () => {
    assert.deepEqual(parseCoordinates("10", "120"), [10, 120]);
    assert.equal(parseCoordinates("120", "10"), undefined);
  });
});
