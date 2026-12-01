// Teste de carga (k6) - Situação 3. NÃO roda no CI; execute contra o STAGING:
//   k6 run -e BASE_URL=https://staging.exemplo.edu tests/performance/carga.k6.js
// Requisito testado: p95 <= 5 s e erros < 1% com 400 usuários simultâneos.
import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 400,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<5000'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  const resposta = http.post(
    `${BASE_URL}/api/login`,
    JSON.stringify({ email: 'professor.teste@escola.edu', senha: 'senha-de-teste' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  return { token: resposta.json('token') };
}

export default function (dados) {
  const resposta = http.get(`${BASE_URL}/api/turmas/1/boletins`, {
    headers: { Authorization: `Bearer ${dados.token}` },
  });
  check(resposta, { 'status 200': (r) => r.status === 200 });
}
