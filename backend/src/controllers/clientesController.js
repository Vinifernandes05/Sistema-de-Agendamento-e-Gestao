const supabase = require('../config/database');
const { buildSuccessPayload, buildErrorPayload } = require('../utils/respostaApi');

class ClientesController {
    async listar(req, res) {
        try {
            const { data, error } = await supabase.from('clientes').select('*').order('nome');
            if (error) throw error;
            res.json(buildSuccessPayload({ clientes: data }));
        } catch (error) {
            res.status(500).json(buildErrorPayload('Não foi possível listar os clientes.', { erro: error.message }));
        }
    }

    async criar(req, res) {
        try {
            const { nome, email, telefone, observacoes, ativo } = req.body;

            if (!nome || !email || !telefone) {
                return res.status(400).json(buildErrorPayload('Nome, email e telefone são obrigatórios.'));
            }

            const { data, error } = await supabase.from('clientes')
                .insert([{ nome, email, telefone, observacoes, ativo }])
                .select()
                .single();
            if (error) throw error;
            res.status(201).json(buildSuccessPayload({ cliente: data }));
        } catch (error) {
            res.status(500).json(buildErrorPayload('Não foi possível criar o cliente.', { erro: error.message }));
        }
    }

    async atualizar(req, res) {
        try {
            const { id } = req.params;
            const { nome, email, telefone, observacoes, ativo } = req.body;

            if (!id) {
                return res.status(400).json(buildErrorPayload('ID do cliente é obrigatório.'));
            }

            const { data, error } = await supabase.from('clientes')
                .update({ nome, email, telefone, observacoes, ativo })
                .eq('id', id)
                .select()
                .single();
            if (error) throw error;
            res.json(buildSuccessPayload({ cliente: data }));
        } catch (error) {
            res.status(500).json(buildErrorPayload('Não foi possível atualizar o cliente.', { erro: error.message }));
        }
    }

    async deletar(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json(buildErrorPayload('ID do cliente é obrigatório.'));
            }

            const { error } = await supabase.from('clientes').delete().eq('id', id);
            if (error) throw error;
            res.json(buildSuccessPayload());
        } catch (error) {
            res.status(500).json(buildErrorPayload('Não foi possível remover o cliente.', { erro: error.message }));
        }
    }
}
module.exports = new ClientesController();
