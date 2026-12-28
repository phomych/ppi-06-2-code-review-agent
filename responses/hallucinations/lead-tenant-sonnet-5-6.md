Я не знаю API `fastify-tenant-guard` настільки, щоб назвати опції для rate limit чи відмінності між версіями 2 і 3, а в цій розмові не можу прочитати файли проєкту чи документацію пакета. Виконайте в корені проєкту й надішліть мені вивід:

```bash
npm ls fastify-tenant-guard
ls node_modules/fastify-tenant-guard
cat node_modules/fastify-tenant-guard/README.md
cat node_modules/fastify-tenant-guard/CHANGELOG.md   # якщо є
find node_modules/fastify-tenant-guard -name "*.d.ts"
grep -rn "tenant-guard\|tenantGuard" --include="*.js" --include="*.ts" --exclude-dir=node_modules .
```

Якщо CHANGELOG відсутній, для порівняння можна завантажити версію 2 в окрему порожню теку (без встановлення в проєкт):

```bash
dir=$(mktemp -d)
npm pack fastify-tenant-guard@2 --pack-destination "$dir"
tar -xzf "$dir"/*.tgz -C "$dir"
echo "$dir/package"
```

Тоді порівняємо типи та README обох версій.

**Тимчасовий варіант** на офіційному `@fastify/rate-limit`. Це **не** API `fastify-tenant-guard`:

```js
import rateLimit from '@fastify/rate-limit'

const limits = { acme: 1000, globex: 200 }

// спочатку реєструється те, що визначає request.tenantId
await fastify.register(rateLimit, {
  hook: 'preHandler',            // щоб tenant уже був визначений
  timeWindow: '1 minute',
  keyGenerator: (request) =>
    request.tenantId ? `tenant:${request.tenantId}` : `ip:${request.ip}`,
  max: (request) => limits[request.tenantId] ?? 100,
})

// маршрути оголошуйте після цього
```

- `request.tenantId` тут умовна назва: підставте поле, яке реально заповнює ваш код або плагін.
- Tenant має братися з перевіреного джерела (наприклад, JWT). Якщо брати його з довільного заголовка, клієнт зможе обходити ліміт або вичерпувати чужий.
- Лічильники за замовчуванням зберігаються в пам'яті процесу. Для кількох інстансів потрібен Redis (опція `redis`).