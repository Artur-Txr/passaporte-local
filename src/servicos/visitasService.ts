import type { Visita } from '../dados/visitas';
import type { FocoCapa } from '../lib/capaVisita';
import { supabase } from '../lib/supabase';

export type DadosVisita = Omit<Visita, 'id'>;

type VisitaBanco = {
  id: string;
  usuario_id: string;
  lugar: string;
  cidade: string;
  uf: string;
  categoria: string;
  data_visita: string;
  comentario: string;
  avaliacao: number | null;
  foto_path: string | null;
  capa_foco: FocoCapa;
  fotos_adicionais: string[];
  latitude: number | null;
  longitude: number | null;
};

const CAMPOS =
  'id, usuario_id, lugar, cidade, uf, categoria, data_visita, comentario, avaliacao, foto_path, capa_foco, fotos_adicionais, latitude, longitude';

function dataParaBanco(data: string) {
  const [dia, mes, ano] = data.split('/');
  return `${ano}-${mes}-${dia}`;
}

function dataParaTela(data: string) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function conferirAvaliacao(avaliacao?: number | null) {
  if (avaliacao === undefined || avaliacao === null) {
    return;
  }

  if (
    !Number.isInteger(avaliacao) ||
    avaliacao < 1 ||
    avaliacao > 5
  ) {
    throw new Error('A avaliação deve ser um número inteiro de 1 a 5.');
  }
}

function conferirFoto(
  usuarioId: string,
  caminho?: string | null,
) {
  if (caminho === undefined || caminho === null) {
    return;
  }

  const partes = caminho.split('/');

  if (
    !usuarioId ||
    partes.length !== 2 ||
    partes[0] !== usuarioId ||
    !partes[1] ||
    partes[1] === '.' ||
    partes[1] === '..'
  ) {
    throw new Error('O caminho da foto não pertence a esta conta.');
  }
}

function converterVisita(registro: VisitaBanco): Visita {
  return {
    id: registro.id,
    lugar: registro.lugar,
    cidade: registro.cidade,
    uf: registro.uf,
    categoria: registro.categoria,
    data: dataParaTela(registro.data_visita),
    comentario: registro.comentario,
    avaliacao: registro.avaliacao,
    foto_path: registro.foto_path,
    capa_foco: registro.capa_foco ?? 50,
    fotos_adicionais: registro.fotos_adicionais,
    latitude: registro.latitude,
    longitude: registro.longitude,
  };
}

export async function listarVisitas(
  usuarioId: string,
): Promise<Visita[]> {
  const { data, error } = await supabase
    .from('visitas')
    .select(CAMPOS)
    .eq('usuario_id', usuarioId)
    .order('criado_em', { ascending: false })
    .order('id', { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as VisitaBanco[]).map(converterVisita);
}

export async function cadastrarVisita(
  usuarioId: string,
  dados: DadosVisita,
): Promise<Visita> {
  conferirAvaliacao(dados.avaliacao);
  conferirFoto(usuarioId, dados.foto_path);
  dados.fotos_adicionais?.forEach((caminho) => conferirFoto(usuarioId, caminho));

  const { data, error } = await supabase
    .from('visitas')
    .insert({
      usuario_id: usuarioId,
      lugar: dados.lugar.trim(),
      cidade: dados.cidade.trim(),
      uf: dados.uf,
      categoria: dados.categoria,
      data_visita: dataParaBanco(dados.data),
      comentario: dados.comentario.trim(),
      avaliacao: dados.avaliacao ?? null,
      foto_path: dados.foto_path ?? null,
      capa_foco: dados.capa_foco ?? 50,
      fotos_adicionais: dados.fotos_adicionais ?? [],
      latitude: dados.latitude ?? null,
      longitude: dados.longitude ?? null,
    })
    .select(CAMPOS)
    .single();

  if (error) {
    throw error;
  }

  return converterVisita(data as VisitaBanco);
}

export async function atualizarVisita(
  usuarioId: string,
  visitaId: string,
  dados: DadosVisita,
): Promise<Visita> {
  conferirAvaliacao(dados.avaliacao);
  conferirFoto(usuarioId, dados.foto_path);
  dados.fotos_adicionais?.forEach((caminho) => conferirFoto(usuarioId, caminho));

  const { data, error } = await supabase
    .from('visitas')
    .update({
      lugar: dados.lugar.trim(),
      cidade: dados.cidade.trim(),
      uf: dados.uf,
      categoria: dados.categoria,
      data_visita: dataParaBanco(dados.data),
      comentario: dados.comentario.trim(),
      ...(dados.avaliacao !== undefined
        ? { avaliacao: dados.avaliacao }
        : {}),
      ...(dados.foto_path !== undefined
        ? { foto_path: dados.foto_path }
        : {}),
      ...(dados.capa_foco !== undefined ? { capa_foco: dados.capa_foco } : {}),
      ...(dados.fotos_adicionais !== undefined ? { fotos_adicionais: dados.fotos_adicionais } : {}),
      ...(dados.latitude !== undefined ? { latitude: dados.latitude, longitude: dados.longitude } : {}),
    })
    .eq('id', visitaId)
    .eq('usuario_id', usuarioId)
    .select(CAMPOS)
    .single();

  if (error) {
    throw error;
  }

  return converterVisita(data as VisitaBanco);
}

export async function removerVisita(
  usuarioId: string,
  visitaId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('visitas')
    .delete()
    .eq('id', visitaId)
    .eq('usuario_id', usuarioId)
    .select('id')
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('A visita não foi encontrada para exclusão.');
  }
}
