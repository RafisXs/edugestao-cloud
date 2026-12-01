'use strict';

/** Converte "1" ou 1 em inteiro positivo; devolve null se não for válido. */
function lerInteiroPositivo(valor) {
  const numero = typeof valor === 'string' && /^\d+$/.test(valor) ? Number(valor) : valor;
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

module.exports = { lerInteiroPositivo };
