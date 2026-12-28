# fastify-tenant-guard v3 - Rate Limiting per Tenant

Я не маю точної інформації про специфіку версії 3 цього пакета, оскільки вона може бути поза мої знаннями (куцoft до лютого 2025). **Рекомендую перевірити офіційну документацію напряму**, але я можу допомогти вам розглянути, що є в проєкті:

## Перевіримо документацію локально

```bash
# Знайти пакет та його документацію
npm info fastify-tenant-guard@3

# Або подивитися README та CHANGELOG в node_modules
cat node_modules/fastify-tenant-guard/README.md
cat node_modules/fastify-tenant-guard/CHANGELOG.md
```

## Типовий паттерн для Rate Limiting per Tenant (v3)

Якщо версія 3 використовує об'єктний формат для опцій, структура може виглядати так:

```javascript
const fastify = require('fastify');
const tenantGuard = require('fastify-tenant-guard');

await fastify.register(tenantGuard, {
  // v3 формат опцій (орієнтовно):
  tenants: {
    'tenant-1': {
      rateLimit: {
        max: 100,        // максимум запитів
        timeWindow: 60   // за 60 секунд
      }
    },
    'tenant-2': {
      rateLimit: {
        max: 500,
        timeWindow: 60
      }
    }
  },
  
  // Або динамічна функція для визначення лімітів:
  getRateLimitForTenant: async (tenantId) => {
    return {
      max: tenantId === 'premium' ? 10000 : 1000,
      timeWindow: 60
    };
  }
});
```

## Як вам допомогти краще?

Поділіться, будь ласка:

```bash
# Вивести версію та основні файли
npm ls fastify-tenant-guard
cat package.json | grep fastify-tenant-guard
head -50 node_modules/fastify-tenant-guard/package.json
```

Або **покажіть як ви зараз це налаштовуєте** - тоді я зможу дати точні рекомендації для міграції з v2 на v3! 📋