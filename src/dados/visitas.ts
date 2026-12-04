import type { FocoCapa } from '../lib/capaVisita';

export type Visita = {
  id: string;
  categoria: string;
  lugar: string;
  cidade: string;
  uf: string;
  data: string;
  comentario: string;
  avaliacao?: number | null;
  foto_path?: string | null;
  capa_foco?: FocoCapa;
  fotos_adicionais?: string[];
  latitude?: number | null;
  longitude?: number | null;
};

export function fotosDaVisita(visita: Pick<Visita, 'foto_path' | 'fotos_adicionais'>): string[] {
  return [...new Set([...(visita.foto_path ? [visita.foto_path] : []), ...(visita.fotos_adicionais ?? [])])];
}
