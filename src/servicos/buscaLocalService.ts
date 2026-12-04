import { buscarReferenciaLocal, interpretarLugares, type LugarEncontrado } from '../lib/mapa';

const cache = new Map<string, { quando: number; lugares: LugarEncontrado[] }>();

async function consultarPhoton(url: string, tentarNovamente: boolean): Promise<LugarEncontrado[]> {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 7500);
  try {
    const resposta = await fetch(url, { signal: controle.signal }).catch(erro => {
      if (!tentarNovamente) throw erro;
      return null;
    });
    if (tentarNovamente && (!resposta || resposta.status >= 500)) {
      return consultarPhoton(url, false);
    }
    if (!resposta?.ok) throw new Error('Busca indisponível. Tente novamente em instantes.');
    const dados: unknown = await resposta.json();
    if (!dados || typeof dados !== 'object' || !('features' in dados) || !Array.isArray(dados.features)) throw new Error('Resposta inválida da busca.');
    return interpretarLugares(dados);
  } finally { clearTimeout(timer); }
}

export async function buscarLugares(termo: string): Promise<LugarEncontrado[]> {
  const busca = termo.trim().slice(0, 160);
  if (busca.length < 3) throw new Error('Digite pelo menos 3 caracteres para buscar.');
  const referencias = buscarReferenciaLocal(busca);
  if (referencias.length) return referencias;
  const chave = busca.toLocaleLowerCase('pt-BR');
  const salvo = cache.get(chave);
  if (salvo && Date.now() - salvo.quando < 10 * 60 * 1000) return salvo.lugares;
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(busca)}&limit=5`;
  const lugares = await consultarPhoton(url, true);
  if (cache.size >= 30) cache.delete(cache.keys().next().value!);
  cache.set(chave, { quando: Date.now(), lugares });
  return lugares;
}
