// Песочница для экспериментов части 3. Сеть и ключ здесь не нужны.
// Запуск: npx tsx src/playground.mts
// Файл не проверяется тестами — меняйте его как угодно.

/** Имитация запроса к серверу: отвечает через `ms` миллисекунд. */
const slowRequest = (name: string, ms: number) =>
  new Promise<string>((resolve) => setTimeout(() => resolve(`погода: ${name}`), ms));

// Эксперимент 1. Сначала запишите, в каком порядке появятся строки, потом запустите.
console.log("1: старт");
setTimeout(() => console.log("2: таймер на 0 мс"), 0);
const first = slowRequest("Казань", 100).then((answer) => console.log("3: ответ сервера —", answer));
Promise.resolve().then(() => console.log("4: микрозадача"));
console.log("5: конец синхронного кода");

// Ждём окончания первого эксперимента, чтобы строки не перемешались.
await first;

// Эксперимент 2. Три запроса по 300 мс по очереди и параллельно: сравните время.
const names = ["Москва", "Казань", "Владивосток"];

let started = performance.now();
for (const name of names) {
  await slowRequest(name, 300);
}
console.log(`по очереди: ${Math.round(performance.now() - started)} мс`);

started = performance.now();
await Promise.all(names.map((name) => slowRequest(name, 300)));
console.log(`параллельно: ${Math.round(performance.now() - started)} мс`);
