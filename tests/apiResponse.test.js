const test = require('node:test');
const assert = require('node:assert/strict');
const { buildSuccessPayload, buildErrorPayload } = require('../backend/src/utils/respostaApi');

test('constrói payload de sucesso com estrutura consistente', () => {
  assert.deepStrictEqual(buildSuccessPayload({ clientes: [] }), {
    sucesso: true,
    clientes: []
  });
});

test('constrói payload de erro com mensagem e detalhes extras', () => {
  assert.deepStrictEqual(buildErrorPayload('Falha no processamento', { codigo: 'PROCESSING_ERROR' }), {
    sucesso: false,
    mensagem: 'Falha no processamento',
    codigo: 'PROCESSING_ERROR'
  });
});
