Я не маю надійних відомостей про пакет `fastify-tenant-guard` ні про його версію 3, ні про зміни опцій між версіями 2 і 3. Якщо я назву конкретні ключі або методи, велика ймовірність, що вони будуть вигаданими, тому краще звіритися з першоджерелом.

Щоб отримати точну відповідь, можна:

1. **Перевірити документацію в самому пакеті:** `node_modules/fastify-tenant-guard/README.md`, `CHANGELOG.md` (або `CHANGELOG` у релізах на GitHub/npm) і типи `*.d.ts`. Типи найкраще показують актуальний формат опцій.
2. **Порівняти версії:** `npm view fastify-tenant-guard versions` і `npm diff --diff=fastify-tenant-guard@2.x.x --diff=fastify-tenant-guard@3.x.x`, щоб побачити зміни в коді.
3. **Надіслати мені** поточний код реєстрації плагіна (`fastify.register(...)`) з вашого проєкту, фрагмент з `package.json` і, якщо є, витяг з README або типів. Тоді я покажу конкретні зміни.

Загальний підхід, який працює в більшості випадків, такий. Окремі ліміти для tenant зазвичай реалізують через `@fastify/rate-limit`: ключ ліміту формується з ідентифікатора tenant, а максимум береться з конфігурації для цього tenant.

```js
import rateLimit from '@fastify/rate-limit'

const limitsByTenant = {
  'tenant-a': 1000,
  'tenant-b': 100,
}

await fastify.register(rateLimit, {
  global: true,
  max: (req, key) => limitsByTenant[req.tenantId] ?? 100,
  timeWindow: '1 minute',
  keyGenerator: (req) => `${req.tenantId ?? 'anon'}:${req.ip}`,
})
```

Тут `req.tenantId` має заповнювати ваш механізм визначення tenant, наприклад хук, який читає заголовок або JWT. Якщо `fastify-tenant-guard` сам визначає tenant і вже задає `req.tenantId` або подібне поле, то залежно від його API цей код можна спростити або взагалі не писати. Це треба перевірити за документацією пакета.