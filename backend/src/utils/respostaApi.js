function buildSuccessPayload(data = {}) {
  return {
    sucesso: true,
    ...data
  };
}

function buildErrorPayload(mensagem, detalhes = {}) {
  return {
    sucesso: false,
    mensagem,
    ...detalhes
  };
}

module.exports = {
  buildSuccessPayload,
  buildErrorPayload
};
