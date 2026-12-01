/** Nunca devolve "NaN%": dado ausente vira texto explícito. */
export function formatarPercentual(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return 'Dado indisponível';
  return `${valor.toFixed(1).replace('.', ',')}%`;
}

export function formatarNota(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return '-';
  return String(Number(valor.toFixed(2))).replace('.', ',');
}

/**
 * Converte o texto digitado em valor para a API.
 * Vazio -> null; "7,5" -> 7.5; texto inválido é repassado para o back-end rejeitar.
 */
export function lerNotaDigitada(texto) {
  const limpo = String(texto ?? '').trim();
  if (limpo === '') return null;
  const numero = Number(limpo.replace(',', '.'));
  return Number.isNaN(numero) ? limpo : numero;
}
