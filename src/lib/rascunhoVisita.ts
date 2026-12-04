export function chaveRascunhoNovaVisita(usuarioId: string) {
  return `passaporte:rascunho:${usuarioId}:nova`;
}

export function temRascunhoVisita(dados: unknown): boolean {
  if (!dados || typeof dados !== 'object') return false;
  const campos = dados as Record<string, unknown>;
  const texto = ['lugar', 'cidade', 'uf', 'categoria', 'data', 'comentario'].map(campo => campos[campo]);
  if (!texto.every(valor => typeof valor === 'string')) return false;

  const { latitude, longitude } = campos;
  const coordenadasGuardadas = [latitude, longitude];
  if (!coordenadasGuardadas.every(valor => valor === null || (typeof valor === 'number' && Number.isFinite(valor)))) return false;
  const temLocal = typeof latitude === 'number' && Math.abs(latitude) <= 90
    && typeof longitude === 'number' && Math.abs(longitude) <= 180;
  return temLocal || texto.some(valor => (valor as string).trim().length > 0);
}
