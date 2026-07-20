const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'placeholder-key';
const isSupabaseConfigured = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_KEY);

const createFallbackAuth = (reason) => ({
  signInWithPassword: async () => ({ data: null, error: reason }),
  signOut: async () => null,
  getUser: async () => ({ data: { user: null }, error: reason }),
  resetPasswordForEmail: async () => ({ data: null, error: reason }),
  updateUser: async () => ({ data: null, error: reason }),
  resend: async () => ({ data: null, error: reason }),
  admin: {
    generateLink: async () => ({ data: null, error: reason }),
    deleteUser: async () => ({ data: null, error: reason })
  }
});

const createFallbackQuery = (reason) => new Proxy({}, {
  get(_target, prop) {
    const methods = ['select', 'eq', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike', 'order', 'limit', 'range', 'in', 'match', 'or', 'update', 'insert', 'delete'];
    if (methods.includes(prop)) return () => createFallbackQuery(reason);
    if (prop === 'single' || prop === 'maybeSingle') return async () => ({ data: null, error: reason });
    if (prop === 'then') return undefined;
    return createFallbackQuery(reason);
  }
});

const createFallbackClient = (reason) => new Proxy({}, {
  get(_target, prop) {
    if (prop === 'from') return () => createFallbackQuery(reason);
    if (prop === 'auth') return createFallbackAuth(reason);
    if (prop === 'rpc') return async () => { throw reason; };
    return async (..._args) => { throw reason; };
  }
});

let supabase;
let lastError = null;

try {
  supabase = createClient(supabaseUrl, supabaseKey);
  if (!isSupabaseConfigured) {
    console.warn('AVISO: SUPABASE_URL/SUPABASE_KEY não configurados. O backend foi iniciado com um cliente placeholder.');
  } else {
    console.log('Conexão com Supabase configurada com sucesso.');
  }
} catch (error) {
  lastError = error;
  console.warn('AVISO: Falha ao inicializar o cliente Supabase:', error.message);
  supabase = createFallbackClient(error);
}

module.exports = supabase;
module.exports.isConfigured = () => isSupabaseConfigured;
module.exports.getClient = () => supabase;
module.exports.getLastError = () => lastError;

