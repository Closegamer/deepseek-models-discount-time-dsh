<p align="center">
  <b>DeepSeek Models Discount Time для DeepSeek Harness</b><br>
  Плагин DeepSeek Harness, который показывает, когда токены DeepSeek API стоят полную цену, а когда половину.
</p>

<p align="center">
  <a href="README.md">English</a> | <b>Русский</b>
</p>

# DeepSeek Models Discount Time для DeepSeek Harness

Это плагин DeepSeek Harness, а не отдельный skill. Он устанавливается как bundle dsh и сам регистрирует секцию системного промпта и динамический контекст. Вызывать skill или вручную запускать команду для строки статуса не нужно.

DeepSeek берёт полную цену с понедельника по пятницу, 09:00-12:00 и 14:00-18:00 по пекинскому времени (UTC+8), кроме государственных праздников Китая. Всё остальное время действует скидка 50 процентов. Плагин добавляет текущее окно в каждую сессию, поэтому ассистент начинает каждый ответ одной строкой:

```text
🟢 Discount ON (off-peak pricing, half token price). Next edge 09:00 Fri Beijing, 04:00 Fri local.
```

или

```text
🔴 Discount OFF (peak pricing, full token price, 2x off-peak). Next edge 12:00 Fri Beijing, 07:00 Fri local.
```

Строка меняется только при смене ценового окна, поэтому во время разговора она остаётся стабильной.

## Что делает плагин

- Добавляет текущее пекинское ценовое окно в каждую сессию.
- Даёт ассистенту инструкцию ставить строку статуса первой в каждом ответе.
- Предупреждает о полной цене в часы пик перед долгой или дорогой задачей.
- Позволяет получить точное окно через локальный скрипт.
- Работает без сети. После установки сетевые запросы не выполняются.

## Ценовые окна

1. Пик: понедельник-пятница, 09:00-12:00 и 14:00-18:00 по Пекину.
2. Вне пика: всё остальное время, вся суббота, воскресенье и государственные праздники Китая.
3. Те же окна пика в UTC: 01:00-04:00 и 06:00-10:00, понедельник-пятница.

Источник цен: https://api-docs.deepseek.com/quick_start/pricing

## Требования

- DeepSeek Harness со стандартным профилем desktop или web. Плагин использует `ctx.systemPrompt`, который входит в базовый профиль.
- Сеть нужна только для первой установки из GitHub.

## Установка

### Через страницу Plugins (рекомендуется)

1. Откройте DeepSeek Harness.
2. Откройте **Plugins** в боковой панели.
3. Нажмите **Add plugin** или **Install**.
4. Вставьте адрес репозитория:

```text
https://github.com/Closegamer/deepseek-models-discount-time-dsh
```

5. Нажмите **Install**. Менеджер плагинов добавит пакет в профиль и включит bundle.
6. Начните новый чат. Первый ответ должен начинаться с `🟢 Discount ON` или `🔴 Discount OFF`.

Если в приложении включена горячая перезагрузка, плагин загрузится сразу. Если нет, перезапустите DeepSeek Harness.

### Из локальной папки

Используйте ту же страницу Plugins и вставьте абсолютный путь к клонированной папке вместо адреса GitHub. Это удобно, если вы меняете код:

```powershell
git clone https://github.com/Closegamer/deepseek-models-discount-time-dsh C:\a_REPOS\deepseek-models-discount-time-dsh
```

Затем установите `C:\a_REPOS\deepseek-models-discount-time-dsh` через **Plugins**.

### Ручная установка в профиль (для продвинутых)

Если вы управляете профилем вручную:

1. Добавьте пакет в профиль:

```powershell
dsh plugin --profile desktop add github:Closegamer/deepseek-models-discount-time-dsh
```

2. Добавьте имя пакета в `dsh.profile.bundles` в `package.json` профиля, например в `%USERPROFILE%\.dsh\profiles\desktop\package.json`:

```json
{
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "deepseek-models-discount-time-dsh"
      ]
    }
  }
}
```

3. Перезапустите DeepSeek Harness.

## Проверка

Начните новый чат и спросите:

```text
Сейчас хорошее время для долгой задачи?
```

Ответ должен начинаться с `🟢 Discount ON` или `🔴 Discount OFF` и содержать время следующей смены окна.

Скрипт можно запустить напрямую:

```powershell
node "C:\path\to\deepseek-models-discount-time-dsh\peak.mjs"
```

Код выхода `2` означает пик, `0` означает время вне пика.

## Обновление

Откройте **Plugins**, найдите **DeepSeek Models Discount Time** и установите последнюю версию по тому же адресу репозитория. Для локальной папки выполните `git pull` и перезапустите приложение.

## Удаление

Откройте **Plugins**, откройте плагин и нажмите **Remove**. При ручной установке уберите имя пакета из `dsh.profile.bundles` и выполните:

```powershell
dsh plugin --profile desktop remove deepseek-models-discount-time-dsh
```

## Как это устроено

| Файл | Назначение |
|---|---|
| `package.json` | Объявляет пакет и патч `dsh.bundle`. |
| `cordis.patch.yml` | Добавляет строку плагина `deepseek-peak` в профиль. |
| `index.mjs` | Регистрирует секцию промпта и динамический ценовой контекст в `ctx.systemPrompt`. |
| `peak.mjs` | Ценовые окна, таблица праздников Китая, следующая смена окна и вывод для командной строки. |
| `index.test.mjs` | Тесты регистрации плагина и строки статуса. |
| `peak.test.mjs` | Тесты окон пика, выходных, праздников и следующей смены окна. |

Запуск тестов:

```powershell
node --test .\index.test.mjs .\peak.test.mjs
```

## Таблица праздников

В часы пик не входят государственные праздники Китая. Таблица в `peak.mjs` покрывает 2026 и 2027 годы. Каждый ноябрь добавляйте даты следующего года из Госсовета КНР. Без этого обновления праздники следующих лет будут считаться обычными рабочими днями.

## Лицензия

MIT.

---

writtenBy('Closegamer', 2026)
