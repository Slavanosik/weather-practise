[← К описанию проекта](../README.md)

# Часть 4. Классы: ошибки, источники данных, оформление — 20 баллов

**Урок 4.** Файлы: `src/errors.mts`, `src/providers.mts`, `src/formatters.mts`.

**Ветка:** `task/part-4-classes`. Создайте её до начала работы:

```bash
git switch main
git switch -c task/part-4-classes
```

Как сохранить работу и перейти к следующей части — в [описании проекта](../README.md#ветки-по-ветке-на-каждую-часть).

## О чём эта часть

Функции из части 3 работают, но у программы на них четыре слабых места:

- **ошибки неразличимы.** «Город не найден», «ключ не активирован», «сервер упал» и «нет интернета» — всё это просто `Error`. Пользователю нечего сказать, кроме «что-то пошло не так»;
- **ключ приходится передавать в каждую функцию** — и помнить о нём в каждом месте программы;
- **программа намертво привязана к сети.** Без интернета и без ключа её не запустить и не проверить;
- **каждая команда заново ходит на сервер.** А OpenWeather просит запрашивать погоду для одного места не чаще раза в 10 минут, и у бесплатного ключа есть лимит запросов.

Классы решают все четыре. Идите в таком порядке.

## Шаг 1. Свои ошибки — `src/errors.mts`

| Что | Суть |
|---|---|
| `class HttpError` | наследник `Error` с полями `status` и `url` |
| `class CityNotFoundError` | наследник `Error` с полем `query` |
| `describeError` | `unknown` → текст для пользователя, сужение через `instanceof` |

Затем вернитесь в `src/api.mts` и в `fetchJson` замените `new Error(...)` на `new HttpError(response.status, url.origin + url.pathname)` — адрес без параметров, чтобы в ошибку не попал ключ.

## Шаг 2. Источники данных — `src/providers.mts`

В `src/types.mts` описан интерфейс `WeatherProvider` — «тот, кто умеет найти город, сказать погоду сейчас и дать прогноз». Вы пишете три класса, которые его реализуют (`implements`):

| Класс | Откуда берёт данные |
|---|---|
| `OpenWeatherProvider` | из сети, функциями части 3, с таймаутом; ключ хранит в приватном поле |
| `FixtureProvider` | из образца `sample.mts`, без сети и без ключа |
| `CachedProvider` | из **другого** источника, но запоминает ответы |

`OpenWeatherProvider` получает ключ один раз, в конструкторе. Остальная программа о ключе больше не знает.

`CachedProvider` не наследуется ни от кого: он получает любой `WeatherProvider` в конструкторе и оборачивает его. Это композиция. Самое тонкое место — хранить в `Map` не готовые значения, а **промисы**: тогда два одновременных одинаковых запроса получат один и тот же промис, и на сервер уйдёт один запрос. Три метода кэша устроены одинаково — вынесите общее в приватный метод.

## Шаг 3. Оформление — `src/formatters.mts`

| Что | Суть |
|---|---|
| `formatCurrent` | строка о погоде сейчас — обычная функция |
| `abstract class ForecastFormatter` | общий каркас `format`: заголовок + строка на каждый день |
| `CompactFormatter` | краткая строка дня |
| `DetailedFormatter` | подробная строка дня и итоговая сводка (`override` + `super`) |
| `weatherArt` | выбрать картинку погоды по коду |
| `besideArt` | поставить текст справа от картинки |
| `formatCard` | карточка погоды: картинка и сведения о городе |

Каркас прогноза общий, а отличается только строка дня — её и объявляем абстрактным методом `formatDay`. Здесь наконец встречаются функции частей 1 и 2: `formatTemperature`, `formatWind`, `conditionIcon`, `formatPrecipitation`, `cityLabel`, `summarize`.

Картинки уже нарисованы в файле `src/art.mts` — менять его не нужно. Вот что должна возвращать `formatCard` в ясную погоду:

```
    \   /      Казань, RU
     .-.       +4 °C (ощущается +2 °C)
  ― (   ) ―    ясно
     `-’       ветер 4 м/с, СЗ
    /   \      влажность 87 %
```

## Как проверить себя

Сеть и ключ для этой проверки не нужны: `npx tsx src/playground.mts`.

```ts
import { describeError, HttpError } from "./errors.mts";
import { CompactFormatter, DetailedFormatter, formatCard, formatCurrent } from "./formatters.mts";
import { CachedProvider, FixtureProvider } from "./providers.mts";
import { SAMPLE } from "./sample.mts";

const offline = new FixtureProvider(SAMPLE);
const city = await offline.findCity("москва");
console.log(formatCurrent(await offline.getCurrent(city)));
// ☁ +4 °C (ощущается +2 °C), пасмурно, ветер 4 м/с, СЗ, влажность 87 %
console.log(formatCard(city, await offline.getCurrent(city)));
// карточка с картинкой

const days = (await offline.getForecast(city)).slice(0, 2);
console.log(new CompactFormatter().format({ city, days }));
// Москва, RU
// 11-14  +1 °C … +5 °C  пасмурно
// 11-15  +1 °C … +3 °C  переменная облачность
console.log(new DetailedFormatter("fahrenheit").format({ city, days }));
// Москва, RU
// 2026-11-14: пасмурно, +34 °F … +41 °F, осадки: 5 мм
// 2026-11-15: переменная облачность, +34 °F … +38 °F, осадки: без осадков
// Итого: от +34 °F до +41 °F, осадки: 5 мм, дождливых дней: 1, теплее всего 11-14

await offline.findCity("Париж").catch((error) => console.log(describeError(error)));
// Город «Париж» не найден
console.log(describeError(new HttpError(401, "https://api.openweathermap.org/data/2.5/weather")));
// API-ключ неверный или ещё не активирован (401)

const cached = new CachedProvider(offline);
console.log((await cached.getCurrent(city)) === (await cached.getCurrent(city)));
// true — второй раз вернулся тот же самый объект, к источнику не обращались
```

Когда заработает, оберните кэшем настоящий источник — `new CachedProvider(new OpenWeatherProvider(apiKey))` — и замерьте через `performance.now()`, сколько занимает первый `findCity("Казань")` и сколько второй.

## Со звёздочкой

Напишите ещё один наследник `ForecastFormatter` — `ChartFormatter`: для каждого дня он рисует полосу от минимума до максимума температуры на общей для всех дней шкале. Шкала зависит от всех дней сразу, поэтому одного `formatDay` мало — подумайте, где посчитать общие минимум и максимум и как передать их в строку дня. Пример:

```
Казань, RU
11-14      ████████        +1 °C … +5 °C
11-15  ████████            -1 °C … +3 °C
11-16        ██████████    +2 °C … +7 °C
```

### Цвет в терминале

Раскрасьте картинку погоды: например, солнце — жёлтым, а дождь — синим. В Node.js для этого есть функция `styleText`. Попробуйте в `src/playground.mts`:

```ts
import { styleText } from "node:util";
import { ART_WIDTH, WEATHER_ART } from "./art.mts";
import { besideArt } from "./formatters.mts";

const sun = WEATHER_ART.clear.map((line) => styleText("yellow", line.padEnd(ART_WIDTH)));
console.log(besideArt(sun, ["Казань, RU", "ясно"]));
```

Цвет — это невидимые служебные символы вокруг текста. Поэтому строку сначала дополняют пробелами (`padEnd`) и только потом красят: иначе служебные символы посчитаются в длине и текст справа съедет. Проверьте это сами, поменяв порядок.

Не добавляйте цвет внутрь `weatherArt`, `besideArt` и `formatCard`: тесты сравнивают их результат дословно. Сделайте отдельную функцию, которая по коду погоды возвращает раскрашенную картинку.
