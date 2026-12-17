// Часть 1 (урок 1). Единицы измерения и разбор ввода.
import type { Compass, Coordinates, TemperatureUnit } from "./types.mts";

/**
 * Помощник для `switch`: если сюда дошло значение, значит какой-то вариант
 * объединения забыли обработать — и компилятор покажет это ещё до запуска.
 */
export function assertNever(value: never): never {
  throw new Error(`Необработанное значение: ${String(value)}`);
}

/**
 * Переводит температуру из градусов Цельсия в нужные единицы.
 * Формула для Фаренгейта: F = C × 9 / 5 + 32.
 * Используйте `switch` по `unit` и `assertNever` в ветке `default`.
 *
 * convertTemperature(100, "fahrenheit") // 212
 * convertTemperature(21.5, "celsius")   // 21.5
 */
export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  throw new Error("Не реализовано: convertTemperature");
}

/**
 * Готовит температуру к показу: переводит в `unit`, округляет до целого,
 * положительным значениям добавляет «+».
 *
 * formatTemperature(5.1)               // "+5 °C"
 * formatTemperature(-2.3)              // "-2 °C"
 * formatTemperature(-0.4)              // "0 °C"  (не "-0 °C"!)
 * formatTemperature(0, "fahrenheit")   // "+32 °F"
 * formatTemperature(NaN)               // "нет данных"
 */
export function formatTemperature(celsius: number, unit: TemperatureUnit = "celsius"): string {
  throw new Error("Не реализовано: formatTemperature");
}

/**
 * Количество осадков для показа. Отличайте «осадков нет» от «данных нет».
 *
 * formatPrecipitation(5)         // "5 мм"
 * formatPrecipitation(0.3)       // "0.3 мм"
 * formatPrecipitation(0)         // "без осадков"
 * formatPrecipitation(null)      // "нет данных"
 * formatPrecipitation(undefined) // "нет данных"
 */
export function formatPrecipitation(mm: number | null | undefined): string {
  throw new Error("Не реализовано: formatPrecipitation");
}

/**
 * Сторона света, откуда дует ветер, по направлению в градусах.
 * Круг делится на 8 секторов по 45°, середина северного — 0°:
 *
 *   338…22 → "С",   23…67 → "СВ",   68…112 → "В",   113…157 → "ЮВ",
 *   158…202 → "Ю",  203…247 → "ЮЗ", 248…292 → "З",  293…337 → "СЗ"
 *
 * Градусы могут выходить за 0…359: 360 — это снова север, −90 — запад.
 *
 * windDirection(0)    // "С"
 * windDirection(100)  // "В"
 * windDirection(300)  // "СЗ"
 * windDirection(350)  // "С"
 * windDirection(-90)  // "З"
 *
 * Подсказка: остаток от деления `%` для отрицательных чисел отрицательный,
 * поэтому приведите угол к 0…359 так: ((degrees % 360) + 360) % 360.
 * Номер сектора — Math.round(угол / 45) % 8.
 */
export function windDirection(degrees: number): Compass {
  throw new Error("Не реализовано: windDirection");
}

/**
 * Ветер для показа: скорость, округлённая до целого, и сторона света.
 * Если после округления скорость равна нулю — "штиль".
 *
 * formatWind(4.2, 300) // "4 м/с, СЗ"
 * formatWind(6.8, 190) // "7 м/с, Ю"
 * formatWind(0.3, 90)  // "штиль"
 */
export function formatWind(speed: number, degrees: number): string {
  throw new Error("Не реализовано: formatWind");
}

/**
 * Значок погоды по коду OpenWeather. Группу задаёт первая цифра кода
 * (Math.floor(id / 100)), и только в восьмой сотне есть исключение.
 *
 *   200…299 (гроза)          → "⚡"
 *   300…399 (морось)         → "💧"
 *   500…599 (дождь)          → "☔"
 *   600…699 (снег)           → "❄"
 *   700…799 (туман, дымка)   → "🌫"
 *   800 (ясно)               → "☀"
 *   801…899 (облака)         → "☁"
 *   всё прочее               → "?"
 */
export function conditionIcon(id: number): string {
  throw new Error("Не реализовано: conditionIcon");
}

/**
 * Разбирает одну координату, введённую пользователем.
 * Допускаются пробелы по краям и запятая вместо точки.
 * Широта должна быть в диапазоне −90…90, долгота — −180…180.
 * Если строка не подходит, возвращает `undefined`.
 *
 * parseCoordinate("55.75", "latitude")   // 55.75
 * parseCoordinate(" 37,62 ", "longitude") // 37.62
 * parseCoordinate("", "latitude")        // undefined  (а не 0!)
 * parseCoordinate("abc", "latitude")     // undefined
 * parseCoordinate("91", "latitude")      // undefined
 * parseCoordinate("91", "longitude")     // 91
 */
export function parseCoordinate(input: string, kind: "latitude" | "longitude"): number | undefined {
  throw new Error("Не реализовано: parseCoordinate");
}

/**
 * Собирает кортеж координат из двух строк. Если хотя бы одна
 * не разобралась — возвращает `undefined`.
 *
 * parseCoordinates("55.75", "37.62") // [55.75, 37.62]
 * parseCoordinates("0", "0")         // [0, 0]  (ноль — законная координата)
 * parseCoordinates("55.75", "abc")   // undefined
 */
export function parseCoordinates(latitude: string, longitude: string): Coordinates | undefined {
  throw new Error("Не реализовано: parseCoordinates");
}
