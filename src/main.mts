// Запуск программы: читает строки из консоли и печатает ответы.
// Файл готов, менять его не нужно. Вся логика — в app.mts.
//
//   npx tsx src/main.mts            работа с настоящим OpenWeather (нужен ключ в файле .env)
//   npx tsx src/main.mts --offline  работа на образце: без интернета и без ключа
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { parseCities } from "./api.mts";
import { parseCommand, WeatherApp } from "./app.mts";
import { serializeCities } from "./forecast.mts";
import { CachedProvider, FixtureProvider, OpenWeatherProvider } from "./providers.mts";
import { SAMPLE } from "./sample.mts";
import type { City, WeatherProvider } from "./types.mts";

const SAVE_FILE = "cities.json";
const ENV_FILE = ".env";
const offline = process.argv.includes("--offline");

let provider: WeatherProvider;
let saved: City[] = [];

if (offline) {
  provider = new FixtureProvider(SAMPLE);
} else {
  // Ключ лежит в файле .env в виде строки OPENWEATHER_API_KEY=...
  // Файл .env перечислен в .gitignore: ключи не хранят в репозитории.
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  if (apiKey === undefined || apiKey === "") {
    console.log(
      [
        "Не найден API-ключ OpenWeather.",
        "1. Зарегистрируйтесь на https://openweathermap.org и скопируйте ключ из раздела «My API keys».",
        "2. Скопируйте файл .env.example в .env и впишите ключ: OPENWEATHER_API_KEY=ваш_ключ",
        "Новый ключ начинает работать не сразу — иногда до двух часов.",
        "Пока ключа нет, программу можно запускать на образце: npm run offline",
      ].join("\n"),
    );
    process.exit(1);
  }
  provider = new CachedProvider(new OpenWeatherProvider(apiKey));
  // В обычном режиме список городов хранится в файле между запусками.
  if (existsSync(SAVE_FILE)) {
    saved = parseCities(readFileSync(SAVE_FILE, "utf8"));
  }
}

const app = new WeatherApp(provider, saved);

console.log(`Погода в консоли${offline ? " (режим без сети)" : ""}. Список команд: help`);

const readline = createInterface({ input: process.stdin, output: process.stdout });
// Если ввод закончился (например, команды переданы через `|`), приглашение больше не печатаем.
let closed = false;
readline.on("close", () => {
  closed = true;
});
readline.setPrompt("> ");
readline.prompt();

for await (const line of readline) {
  const command = parseCommand(line);
  const answer = await app.execute(command);
  if (answer !== "") console.log(answer);
  if (command.type === "exit") break;
  if (!closed) readline.prompt();
}

readline.close();
if (!offline) {
  writeFileSync(SAVE_FILE, serializeCities(app.cities));
}
