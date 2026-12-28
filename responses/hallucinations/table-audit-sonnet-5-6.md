Пакета `prisma-audit-trail-kit` я не знаю, тому не можу назвати його опції, типи чи значення за замовчуванням: таблиця вийшла б вигаданою.

Надішліть README або файл типів (`.d.ts`) з описом опцій, і я зроблю з них таблицю на 6 рядків. Знайти їх можна так:

```bash
# README та метадані з реєстру, без встановлення
npm view prisma-audit-trail-kit readme
npm view prisma-audit-trail-kit repository.url version time.modified

# якщо пакет уже є в проєкті
find node_modules/prisma-audit-trail-kit -name "*.d.ts"
```

Значень за замовчуванням у `.d.ts` може не бути (хіба що в коментарях `@default`). Тоді їх треба звірити з кодом у `dist/`.

Якщо `npm view` поверне `E404`, перевірте назву пакета: можливо, він приватний або називається інакше.