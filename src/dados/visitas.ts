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
  fotos_adicionais?: string[];
  latitude?: number | null;
  longitude?: number | null;
};

export function fotosDaVisita(visita: Visita): string[] {
  return [...new Set([...(visita.foto_path ? [visita.foto_path] : []), ...(visita.fotos_adicionais ?? [])])];
}
