import { ContractError } from './errors.js';

export function criarAuthService(http, armazenamento) {
  return {
    async entrar(email, senha) {
      const dto = await http('/api/login', { method: 'POST', body: { email, senha } });
      if (typeof dto?.token !== 'string' || dto.token === '') throw new ContractError('Login.token ausente');
      armazenamento.setItem('token', dto.token);
      return dto.usuario;
    },
    sair() {
      armazenamento.removeItem('token');
    },
    estaAutenticado() {
      return Boolean(armazenamento.getItem('token'));
    },
  };
}
