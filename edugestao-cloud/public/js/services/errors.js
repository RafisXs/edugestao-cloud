export class HttpError extends Error {
  constructor(status, corpo = null) {
    super(`HTTP ${status}`);
    this.name = 'HttpError';
    this.status = status;
    this.corpo = corpo;
  }
}

export class NetworkError extends Error {
  constructor(causa) {
    super('Falha de rede');
    this.name = 'NetworkError';
    this.causa = causa;
  }
}

export class ContractError extends Error {
  constructor(detalhe) {
    super(`Contrato violado: ${detalhe}`);
    this.name = 'ContractError';
    this.detalhe = detalhe;
  }
}
