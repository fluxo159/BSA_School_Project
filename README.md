# BSA Practice Lab

Платформа для практики заданий School 21 по направлению BSA.

## Быстрый старт

```bash
npm install
npm run dev
```

Открой `http://localhost:3000`.

## Переменные окружения

Скопируй `.env.example` в `.env` и добавь ключ:

```
OPENAI_API_KEY=ваш_ключ
EVAL_MODEL=gpt-4o-mini
STORAGE_DIR=storage
```

## Проверка заданий

- `.xlsx` и `.docx` проходят AI-оценку.
- Диаграммы (`.png`, `.pdf`, `.svg`, `.ods`) отмечаются как P2P проверка.
- Все загрузки и результаты сохраняются в `storage/`.
