// Configuración pública de Supabase (la clave "publishable" puede ir acá; la "secret"/"service_role" NUNCA).
// Si url o anonKey quedan vacíos, los juegos funcionan como siempre (modo anónimo, sin cuentas).
window.TGP_CONFIG = {
  url: 'https://llumzwnbcxlmxnabgcor.supabase.co',
  anonKey: 'sb_publishable_URMAReIs-mIYWcW335o99g_zEMDhuu7',
  // ID de cliente OAuth de Google (público, termina en .apps.googleusercontent.com) para dar me gusta y suscribirse
  // desde RADIO TGP sin salir del sitio. Vacío: esos botones abren YouTube. El "client secret" NUNCA va acá.
  youtubeClientId: '522646034533-ghku9e59mb54p43g2e3hjrpeudn6rna7.apps.googleusercontent.com'
};
