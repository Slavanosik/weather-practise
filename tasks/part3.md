[← К описанию проекта](../README.md)

# Часть 3. Запросы к серверу — 20 баллов

**Урок 3.** Файл: `src/api.mts`. Песочница для экспериментов: `src/playground.mts`. Для настоящих запросов нужен [API-ключ](../README.md#api-ключ).

**Ветка:** `task/part-3-api`. Создайте её до начала работы:

```bash
git switch main
git switch -c task/part-3-api
```

Как сохранить работу и перейти к следующей части — в [описании проекта](../README.md#ветки-по-ветке-на-каждую-часть).

## О чём эта часть

Чтобы показать погоду в Казани, нужны два запроса, и второй зависит от первого:

1. **Геокодер** превращает название в координаты:
   `https://api.openweathermap.org/geo/1.0/direct?q=Казань&limit=1&appid=ВАШ_КЛЮЧ`
2. **Погода** по координатам — сейчас или прогноз:
   `https://api.openweathermap.org/data/2.5/weather?lat=55.78&lon=49.12&appid=ВАШ_КЛЮЧ&units=metric&lang=ru`
   `https://api.openweathermap.org/data/2.5/forecast?lat=55.78&lon=49.12&appid=ВАШ_КЛЮЧ&units=metric&lang=ru`

Подставьте свой ключ и откройте адреса в браузере — так проще всего понять, с чем вы работаете. Потом уберите параметр `units` и посмотрите на температуру. Описание всех полей — в [документации текущей погоды](https://openweathermap.org/api/current?collection=current_forecast).

Главная мысль части: **ответу сервера нельзя верить на слово**. `response.json()` вернёт что угодно, и TypeScript об этом ничего не знает. Поэтому данные приходят как `unknown`, а в программу попадают только после проверки.

У сервиса есть особенности, на которых легко споткнуться:

- если город не найден, геокодер отвечает статусом **200** и пустым массивом `[]`. Проверки `response.ok` здесь недостаточно;
- если ключ неверный или ещё не активирован, сервис отвечает статусом **401** и телом `{"cod": 401, "message": "Invalid API key. ..."}`. А `fetch` при этом промис **не** отклоняет;
- геокодер называет координаты `lat` и `lon`, а в нашей программе это `latitude` и `longitude` — ответ нужно не просто проверить, а переложить в свой тип;
- **ключ лежит прямо в адресе запроса.** Всё, куда попадает адрес — сообщение об ошибке, `console.log`, скриншот — раскрывает ключ. Поэтому в ошибку кладём адрес без параметров.

## Что написать

| Функция | Что делает | На что обратить внимание |
|---|---|---|
| `fetchJson` | загрузить JSON, отклониться при статусе не 2xx | `response.ok`, тип `Promise<unknown>`, ключ не должен попасть в ошибку |
| `isCity` | type guard для города из файла | необязательные поля |
| `isRawCurrent` | type guard для текущей погоды | вложенные объекты, готовые помощники |
| `isRawForecast` | type guard для прогноза | `Array.isArray`, `every` |
| `parseCities` | прочитать список городов из JSON | `try/catch`, `unknown`, `filter(isCity)` |
| `searchCity` | найти город по названию | пустой массив; `local_names.ru`; `new URL` и `searchParams` |
| `weatherUrl` | собрать адрес запроса погоды | `units=metric`, `lang=ru` |
| `fetchCurrent` | погода сейчас | проверить формат, переиспользовать `toCurrentWeather` |
| `fetchForecast` | прогноз по дням | проверить формат, переиспользовать `groupByDay` |
| `withTimeout` | ограничить время ожидания | `Promise.race`, `clearTimeout` |
| `loadMany` | данные для нескольких городов параллельно | `Promise.allSettled`, результат никогда не отклоняется |

Помощники `isRecord`, `isConditions` и `isOptionalAmount` уже написаны — прочитайте их, они пригодятся в type guard.

## Как проверить себя

Тесты этой части закрыты, поэтому проверяйте руками. Замените содержимое `src/playground.mts` на свои вызовы и запускайте так, чтобы Node прочитал ключ из файла `.env`:

```bash
npx tsx --env-file=.env src/playground.mts
```

```ts
import { fetchCurrent, fetchForecast, loadMany, searchCity, withTimeout } from "./api.mts";

const apiKey = process.env.OPENWEATHER_API_KEY ?? "";

const city = await searchCity("Казань", apiKey);
console.log(city);
// { name: "Казань", country: "RU", state: "...", latitude: 55.78..., longitude: 49.12... }
console.log(await searchCity("Qwertyzzz", apiKey));    // undefined

if (city !== undefined) {
  console.log(await fetchCurrent(city, apiKey));       // объект CurrentWeather, температура в °C
  console.log(await fetchForecast(city, apiKey));      // массив из 5–6 дней

  const results = await loadMany([city, city], (item) => fetchCurrent(item, "неверный-ключ"));
  console.log(results.map((result) => result.status));  // [ "error", "error" ]
  console.log(results[0]);                              // в ошибке не должно быть видно ключа
}

await withTimeout(new Promise(() => {}), 500).catch((error) => console.log(String(error)));
// Error: Превышено время ожидания
```

После последней строки программа должна завершиться сразу, а не «висеть». Если висит — где-то остался неубранный таймер.

Нет ключа или он ещё не активирован? Функции всё равно можно писать: тесты преподавателя сеть не используют, а type guard легко проверить на образце — `isRawCurrent(SAMPLE[0].current)` из `src/sample.mts`.

## Эксперименты

В исходном `src/playground.mts` лежат два эксперимента (сеть им не нужна). Для каждого **сначала запишите прогноз**, потом запустите.

1. В каком порядке появятся пять строк и почему?
2. Во сколько раз параллельный запуск трёх запросов быстрее последовательного?
