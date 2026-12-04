import type { Visita } from '../dados/visitas';

const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export function formatarDataVisita(data: string, extensa = false) {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data);
  if (!partes) return data;
  const [, dia, mes, ano] = partes;
  const indice = Number(mes) - 1;
  if (!meses[indice]) return data;
  return extensa ? `${Number(dia)} de ${meses[indice]} de ${ano}` : `${dia} ${meses[indice].slice(0, 3)} ${ano}`;
}

export function formatarEntradaData(texto: string) {
  const digitos = texto.replace(/\D/g, "").slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

export const compararDatasVisitas = (a: string, b: string) =>
  a.split("/").reverse().join("-").localeCompare(b.split("/").reverse().join("-"));

export function mesDaVisita(data: string) {
  const partes = /^\d{2}\/(0[1-9]|1[0-2])\/(\d{4})$/.exec(data);
  if (!partes) return { key: 'sem-data', titulo: 'Sem data' };
  const [, mes, ano] = partes;
  const nome = meses[Number(mes) - 1];
  return { key: `${ano}-${mes}`, titulo: `${nome[0].toUpperCase()}${nome.slice(1)} de ${ano}` };
}

export function agruparVisitasPorMes(visitas: readonly Visita[], ordem: 'asc' | 'desc' = 'desc') {
  const grupos = new Map<string, { key: string; titulo: string; data: Visita[] }>();
  const ordenadas = [...visitas].sort((a, b) => ordem === 'asc'
    ? compararDatasVisitas(a.data, b.data) : compararDatasVisitas(b.data, a.data));

  for (const visita of ordenadas) {
    const mes = mesDaVisita(visita.data);
    const grupo = grupos.get(mes.key) ?? { ...mes, data: [] };
    grupo.data.push(visita);
    grupos.set(mes.key, grupo);
  }
  const semData = grupos.get('sem-data');
  grupos.delete('sem-data');
  return semData ? [...grupos.values(), semData] : [...grupos.values()];
}
