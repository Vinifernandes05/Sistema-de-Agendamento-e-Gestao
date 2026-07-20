const supabase = require('../config/database');
const { buildSuccessPayload, buildErrorPayload } = require('../utils/respostaApi');

class DashboardController {
    async getStats(req, res) {
        try {
            const usuarioId = req.auth.id;

            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);
            const amanha = new Date(hoje);
            amanha.setDate(amanha.getDate() + 1);

            const [{ count: agendamentosHoje }, { count: totalClientes }, { count: espacosDisponiveis }, { count: lembretesPendentes }] = await Promise.all([
                supabase.from('agendamentos').select('*', { count: 'exact', head: true }).eq('usuario_id', usuarioId).gte('data_hora_inicio', hoje.toISOString()).lt('data_hora_inicio', amanha.toISOString()),
                supabase.from('clientes').select('*', { count: 'exact', head: true }),
                supabase.from('espacos').select('*', { count: 'exact', head: true }).eq('ativo', true),
                supabase.from('lembretes').select('id, agendamentos!inner(usuario_id)', { count: 'exact', head: true }).eq('enviado', false).eq('agendamentos.usuario_id', usuarioId)
            ]);

            res.status(200).json(buildSuccessPayload({
                stats: {
                    agendamentosHoje: agendamentosHoje || 0,
                    totalClientes: totalClientes || 0,
                    espacosDisponiveis: espacosDisponiveis || 0,
                    lembretesPendentes: lembretesPendentes || 0
                }
            }));
        } catch (error) {
            console.error('Erro ao buscar estatísticas do dashboard:', error);
            res.status(500).json(buildErrorPayload('Erro ao carregar o painel', { erro: error.message }));
        }
    }
}

module.exports = new DashboardController();
