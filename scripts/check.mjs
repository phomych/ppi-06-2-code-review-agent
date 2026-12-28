// Перевіряє твердження з hallucinations.md: пакетів немає в npm, функції немає в Node.js
import fs from 'node:fs/promises';

for (const name of ['express-zod-shield', 'fastify-tenant-guard', 'prisma-audit-trail-kit', 'express']) {
  const { status } = await fetch(`https://registry.npmjs.org/${name}`);
  console.log(`npm ${name}: ${status === 404 ? 'немає такого пакета' : status === 200 ? 'існує' : `HTTP ${status}`}`);
}

console.log(`Node.js ${process.version}, typeof fs.promises.readJson: ${typeof fs.readJson}`);
try {
  await fs.readJson('config.json');
} catch (error) {
  console.log(`Приклад від ШІ: ${error.name}: ${error.message}`);
}
