import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparCidades, chaveCidade, localizacaoVisita } from '../src/lib/cidades.ts';
import { agruparVisitasPorMes, compararDatasVisitas, mesDaVisita } from '../src/lib/formatacaoData.ts';
import { apresentarLembranca } from '../src/lib/lembranca.ts';

test('Rio do Sal na Bahia conta como localidade de Paulo Afonso sem alterar a visita', () => {
  assert.equal(chaveCidade('Povoado Rio de Sal', 'BA'), chaveCidade('Paulo Afonso', 'BA'));
  assert.equal(chaveCidade('Rio do Sal', 'BA'), chaveCidade('Paulo Afonso', 'BA'));
  assert.notEqual(chaveCidade('Rio do Sal', 'SE'), chaveCidade('Paulo Afonso', 'SE'));
  assert.deepEqual(localizacaoVisita('Povoado Rio de Sal', 'BA'), { cidade: 'Paulo Afonso', localidade: 'Povoado Rio de Sal' });
});

test('cartão agrupa visitas da cidade e escolhe uma fotografia existente sem mutar registros', () => {
  const base = { categoria: 'Outro', uf: 'BA', data: '03/10/2026', comentario: '' };
  const visitas = [
    { ...base, id: '1', lugar: 'Centro', cidade: 'Paulo Afonso', foto_path: null },
    { ...base, id: '2', lugar: 'Mirante', cidade: 'Povoado Rio de Sal', foto_path: 'conta/mirante.jpg' },
  ];
  const original = JSON.stringify(visitas);
  const grupos = agruparCidades(visitas);
  assert.equal(grupos.length, 1);
  assert.equal(grupos[0].quantidade, 2);
  assert.equal(grupos[0].visita.id, '2');
  assert.deepEqual(grupos[0].localidades, ['Povoado Rio de Sal']);
  assert.equal(JSON.stringify(visitas), original);
});

test('data mais recente da cidade é preservada quando a foto vem de uma visita anterior', () => {
  const base = { categoria: 'Trilha', cidade: 'Paulo Afonso', uf: 'BA', comentario: '' };
  const visitas = [
    { ...base, id: '1', lugar: 'Cachoeira', data: '17/10/2026', foto_path: 'conta/cachoeira.jpg' },
    { ...base, id: '2', lugar: 'Mirante', data: '22/11/2026' },
    { ...base, id: '3', lugar: 'Serra', data: '15/11/2026', foto_path: 'conta/serra.jpg' },
  ];
  const [cidade] = agruparCidades([...visitas].sort((a, b) => compararDatasVisitas(b.data, a.data)));
  assert.equal(cidade.primeiraData, '22/11/2026');
  assert.equal(cidade.visita.foto_path, 'conta/serra.jpg');
  assert.equal(cidade.quantidade, 3);
});

test('observação de data aproximada fica separada da lembrança e preserva o texto pessoal', () => {
  const aviso = 'Data aproximada usada no cadastro, pois a data exata da visita não foi lembrada.';
  assert.deepEqual(apresentarLembranca(aviso), { dataAproximada: true, lembranca: '' });
  assert.deepEqual(apresentarLembranca(`Adorei a paisagem. ${aviso}`), { dataAproximada: true, lembranca: 'Adorei a paisagem.' });
  assert.deepEqual(apresentarLembranca('Voltar numa data aproximada ao verão.'), { dataAproximada: false, lembranca: 'Voltar numa data aproximada ao verão.' });
});

test('minhas visitas agrupa mês e ano e aplica a ordem aos grupos e aos dias', () => {
  const visitas = [
    { id: '1', data: '05/11/2026' },
    { id: '2', data: '01/12/2025' },
    { id: '3', data: '15/11/2026' },
    { id: '4', data: '' },
  ];
  const idsPorGrupo = (ordem) => agruparVisitasPorMes(visitas, ordem).map(({ key, data }) => [key, data.map(({ id }) => id)]);
  assert.deepEqual(idsPorGrupo('desc'), [['2026-11', ['3', '1']], ['2025-12', ['2']], ['sem-data', ['4']]]);
  assert.deepEqual(idsPorGrupo('asc'), [['2025-12', ['2']], ['2026-11', ['1', '3']], ['sem-data', ['4']]]);
  assert.deepEqual(mesDaVisita('15/11/2026'), { key: '2026-11', titulo: 'Novembro de 2026' });
  assert.deepEqual(visitas.map(({ id }) => id), ['1', '2', '3', '4']);
});
