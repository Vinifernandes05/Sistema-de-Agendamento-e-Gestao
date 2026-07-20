// middleware para verificar role/permissões do usuário

function verificarRole(rolesPermitidas) {
  return (req, res, next) => {
    const roleId = Number(req?.auth?.role_id || req?.user?.role_id || 0);
    const roleMap = {
      1: 'cliente',
      2: 'profissional',
      3: 'admin'
    };

    const usuarioTipo = roleMap[roleId] || 'desconhecido';

    if (!rolesPermitidas.includes(usuarioTipo)) {
      return res.status(403).json({
        sucesso: false,
        mensagem: 'Você não tem permissão para acessar este recurso'
      });
    }

    next();
  };
}

// middleware para verificar se é admin
function apenasAdmin(req, res, next) {
  return verificarRole(['admin'])(req, res, next);
}

// middleware para verificar se é admin ou profissional
function apenasAdminOuProfissional(req, res, next) {
  return verificarRole(['admin', 'profissional'])(req, res, next);
}

module.exports = {
  verificarRole,
  apenasAdmin,
  apenasAdminOuProfissional
};
