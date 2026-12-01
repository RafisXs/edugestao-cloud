'use strict';

/**
 * Verificação estática simples e sem dependências: roda "node --check" em todos os
 * arquivos JavaScript do projeto (detecta erros de sintaxe antes dos testes).
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const RAIZES = ['src', 'public', 'tests', 'cypress', 'scripts', 'cypress.config.js'];
const IGNORAR = new Set(['node_modules', 'performance']);

function* listar(alvo) {
  if (!fs.existsSync(alvo)) return;
  if (fs.statSync(alvo).isFile()) {
    if (/\.(c|m)?js$/.test(alvo)) yield alvo;
    return;
  }
  for (const nome of fs.readdirSync(alvo)) {
    if (!IGNORAR.has(nome)) yield* listar(path.join(alvo, nome));
  }
}

let falhas = 0;
let total = 0;
for (const raiz of RAIZES) {
  for (const arquivo of listar(raiz)) {
    total += 1;
    try {
      execFileSync(process.execPath, ['--check', arquivo], { stdio: 'pipe' });
    } catch (erro) {
      falhas += 1;
      console.error(`Erro de sintaxe em ${arquivo}\n${erro.stderr}`);
    }
  }
}
console.log(`${total} arquivos verificados, ${falhas} com erro.`);
process.exit(falhas > 0 ? 1 : 0);
