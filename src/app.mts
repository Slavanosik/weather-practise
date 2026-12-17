// Часть 5. Консольное приложение: разбор команд и их выполнение.
import { loadMany } from "./api.mts";
import { describeError } from "./errors.mts";
import { addCity, cityLabel, rankByTemperature, removeCity, sameCity } from "./forecast.mts";
import { CompactFormatter, DetailedFormatter, formatCard, formatCurrent } from "./formatters.mts";
import type { City, CityWeather, Command, TemperatureUnit, WeatherProvider } from "./types.mts";
import { assertNever, formatTemperature, parseCoordinates } from "./units.mts";

/** Сколько дней показывает `forecast` без аргумента. */
export const DEFAULT_DAYS = 3;
/** Бесплатный прогноз OpenWeather — на 5 дней. */
export const MAX_DAYS = 5;

export const EMPTY_LIST_TEXT = "Список пуст. Добавьте город: add Москва";

export const HELP_TEXT = [
  "Команды:",
  "  add <город>       добавить город в список",
  "  remove <город>    убрать город из списка",
  "  list              показать список городов",
  "  show              погода сейчас во всех городах списка",
  "  top               рейтинг городов списка: где сейчас теплее",
  "  forecast [дней]   краткий прогноз по всем городам (1–5 дней, по умолчанию 3)",
  "  city <город>      погода сейчас и подробный прогноз для любого города",
  "  at <шир> <долг>   то же по координатам",
  "  units c|f         градусы Цельсия или Фаренгейта",
  "  help              эта справка",
  "  exit              выход",
].join("\n");

/**
 * Разбирает строку, введённую пользователем, в команду.
 * Чистая функция: ничего не печатает и никуда не ходит.
 *
 * Правила:
 *   - пробелы по краям и повторные пробелы между словами не важны;
 *   - первое слово — имя команды, регистр не важен ("ADD" то же, что "add");
 *   - всё остальное — аргумент; у городов он может состоять из нескольких
 *     слов: "add Нижний Новгород" → name: "Нижний Новгород".
 *
 *   ""                 → { type: "empty" }
 *   "add Москва"       → { type: "add", name: "Москва" }
 *   "remove Москва"    → { type: "remove", name: "Москва" }
 *   "city Казань"      → { type: "city", name: "Казань" }
 *   "add" (и remove, city без аргумента) → { type: "invalid", message: "..." }
 *   "forecast"         → { type: "forecast", days: DEFAULT_DAYS }
 *   "forecast 5"       → { type: "forecast", days: 5 }
 *   "forecast 0", "forecast 6", "forecast 2.5", "forecast abc" → { type: "invalid", message: "..." }
 *   "units c" / "units celsius"     → { type: "units", unit: "celsius" }
 *   "units f" / "units fahrenheit"  → { type: "units", unit: "fahrenheit" }
 *   "units", "units k"              → { type: "invalid", message: "..." }
 *   "at 55.75 37.62"   → { type: "at", coordinates: [55.75, 37.62] }  (parseCoordinates из части 1)
 *   "at 95 10", "at 55.75", "at a b" → { type: "invalid", message: "..." }
 *   "list", "show", "top", "help", "exit" → { type: "list" } и т. д.
 *   всё остальное      → { type: "unknown", input: <строка без пробелов по краям> }
 *
 * Текст message придумайте сами: он должен подсказывать, как написать команду правильно.
 *
 * Подсказка: line.trim().split(" ").filter((part) => part !== "").
 */
export function parseCommand(line: string): Command {
  const trimmed = line.trim();
  if (trimmed === "") return { type: "empty" };

  const parts = trimmed.split(/\s+/);
  const cmd = (parts[0] ?? "").toLowerCase();
  const args = parts.slice(1);

  switch (cmd) {
    case "add":
    case "remove":
    case "city": {
      if (args.length === 0) {
        return { type: "invalid", message: `Укажите название города: ${cmd} Москва` };
      }
      return { type: cmd, name: args.join(" ") };
    }
    case "forecast": {
      if (args.length === 0) return { type: "forecast", days: DEFAULT_DAYS };
      if (args.length !== 1) {
        return { type: "invalid", message: `Укажите число дней от 1 до ${MAX_DAYS}: forecast 3` };
      }
      const days = Number(args[0]);
      if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) {
        return { type: "invalid", message: `Число дней должно быть целым от 1 до ${MAX_DAYS}` };
      }
      return { type: "forecast", days };
    }
    case "units": {
      if (args.length !== 1) {
        return { type: "invalid", message: "Укажите единицы: units c или units f" };
      }
      const unitArg = (args[0] ?? "").toLowerCase();
      if (unitArg === "c" || unitArg === "celsius") return { type: "units", unit: "celsius" };
      if (unitArg === "f" || unitArg === "fahrenheit") return { type: "units", unit: "fahrenheit" };
      return { type: "invalid", message: "Неизвестные единицы. Используйте: units c или units f" };
    }
    case "at": {
      if (args.length !== 2) {
        return { type: "invalid", message: "Укажите широту и долготу: at 55.75 37.62" };
      }
      const coordinates = parseCoordinates(args[0] ?? "", args[1] ?? "");
      if (coordinates === undefined) {
        return { type: "invalid", message: "Некорректные координаты. Пример: at 55.75 37.62" };
      }
      return { type: "at", coordinates };
    }
    case "list":
    case "show":
    case "top":
    case "help":
    case "exit":
      return { type: cmd };
    default:
      return { type: "unknown", input: trimmed };
  }
}

/**
 * Состояние программы и выполнение команд.
 * Класс ничего не печатает: `execute` ВОЗВРАЩАЕТ текст ответа, а печатает
 * его main.mts. Благодаря этому приложение можно проверить тестами.
 */
export class WeatherApp {
  private cityList: City[];
  private currentUnit: TemperatureUnit = "celsius";

  /**
   * @param provider источник данных — приложению неважно, сеть это или образец
   * @param cities   города, сохранённые с прошлого запуска
   */
  constructor(
    private readonly provider: WeatherProvider,
    cities: readonly City[] = [],
  ) {
    this.cityList = [...cities];
  }

  /** Копия списка городов: изменить внутренний массив снаружи нельзя. */
  get cities(): City[] {
    return [...this.cityList];
  }

  /** Текущие единицы температуры. */
  get unit(): TemperatureUnit {
    return this.currentUnit;
  }

  async execute(command: Command): Promise<string> {
    try {
      switch (command.type) {
        case "add":
          return await this.runAdd(command.name);
        case "remove":
          return this.runRemove(command.name);
        case "list":
          return this.runList();
        case "show":
          return await this.runShow();
        case "top":
          return await this.runTop();
        case "forecast":
          return await this.runForecast(command.days);
        case "city":
          return await this.runCity(command.name);
        case "at":
          return await this.runAt(command.coordinates[0], command.coordinates[1]);
        case "units":
          return this.runUnits(command.unit);
        case "help":
          return HELP_TEXT;
        case "exit":
          return "До встречи!";
        case "empty":
          return "";
        case "invalid":
          return command.message;
        case "unknown":
          return `Неизвестная команда: ${command.input}. Список команд: help`;
        default:
          return assertNever(command);
      }
    } catch (error: unknown) {
      return describeError(error);
    }
  }

  private async runAdd(name: string): Promise<string> {
    const city = await this.provider.findCity(name);
    if (this.cityList.some((item) => sameCity(item, city))) {
      return `Уже в списке: ${cityLabel(city)}`;
    }
    this.cityList = addCity(this.cityList, city);
    return `Добавлен: ${cityLabel(city)}`;
  }

  private runRemove(name: string): string {
    const target = name.trim().toLowerCase();
    const found = this.cityList.find((item) => item.name.trim().toLowerCase() === target);
    if (found === undefined) {
      return `Нет в списке: ${name}`;
    }
    this.cityList = removeCity(this.cityList, name);
    return `Удалён: ${found.name}`;
  }

  private runList(): string {
    if (this.cityList.length === 0) return EMPTY_LIST_TEXT;
    return this.cityList.map((city, index) => `${index + 1}. ${cityLabel(city)}`).join("\n");
  }

  private async runShow(): Promise<string> {
    if (this.cityList.length === 0) return EMPTY_LIST_TEXT;
    const results = await loadMany(this.cityList, (city) => this.provider.getCurrent(city));
    return results
      .map((result) =>
        result.status === "ok"
          ? `${cityLabel(result.city)}: ${formatCurrent(result.value, this.currentUnit)}`
          : `${cityLabel(result.city)}: ${describeError(result.error)}`,
      )
      .join("\n");
  }

  private async runTop(): Promise<string> {
    if (this.cityList.length === 0) return EMPTY_LIST_TEXT;
    const results = await loadMany(this.cityList, (city) => this.provider.getCurrent(city));
    const okItems: CityWeather[] = [];
    const errors: string[] = [];
    for (const result of results) {
      if (result.status === "ok") {
        okItems.push({ city: result.city, current: result.value });
      } else {
        errors.push(`${result.city.name}: ${describeError(result.error)}`);
      }
    }
    const ranked = rankByTemperature(okItems).map(
      (item, index) =>
        `${index + 1}. ${item.city.name}  ${formatTemperature(item.current.temperature, this.currentUnit)}`,
    );
    return [...ranked, ...errors].join("\n");
  }

  private async runForecast(days: number): Promise<string> {
    if (this.cityList.length === 0) return EMPTY_LIST_TEXT;
    const results = await loadMany(this.cityList, (city) => this.provider.getForecast(city));
    const formatter = new CompactFormatter(this.currentUnit);
    return results
      .map((result) =>
        result.status === "ok"
          ? formatter.format({ city: result.city, days: result.value.slice(0, days) })
          : `${cityLabel(result.city)}: ${describeError(result.error)}`,
      )
      .join("\n\n");
  }

  private async runCity(name: string): Promise<string> {
    const city = await this.provider.findCity(name);
    return this.formatCityDetails(city);
  }

  private async runAt(latitude: number, longitude: number): Promise<string> {
    const city: City = { name: `${latitude}, ${longitude}`, latitude, longitude };
    return this.formatCityDetails(city);
  }

  private async formatCityDetails(city: City): Promise<string> {
    const [current, days] = await Promise.all([
      this.provider.getCurrent(city),
      this.provider.getForecast(city),
    ]);
    const card = formatCard(city, current, this.currentUnit);
    const forecast = new DetailedFormatter(this.currentUnit).format({ city, days });
    return `${card}\n\n${forecast}`;
  }

  private runUnits(unit: TemperatureUnit): string {
    this.currentUnit = unit;
    return unit === "celsius" ? "Единицы: °C" : "Единицы: °F";
  }
}
