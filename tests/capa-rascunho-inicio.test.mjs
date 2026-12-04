import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enquadrarCapa } from '../src/lib/capaVisita.ts';
import { chaveRascunhoNovaVisita, temRascunhoVisita } from '../src/lib/rascunhoVisita.ts';

test('o foco desloca a capa dentro dos limites do quadro em fotos altas e panorâmicas', () => {
  assert.deepEqual(enquadrarCapa(400, 200, 0.5, 100), { width: 400, height: 800, left: 0, top: -600 });
  assert.deepEqual(enquadrarCapa(400, 200, 0.5, 50), { width: 400, height: 800, left: 0, top: -300 });
  assert.deepEqual(enquadrarCapa(400, 200, 4, 0), { width: 800, height: 200, left: 0, top: 0 });
  assert.deepEqual(enquadrarCapa(400, 200, 4, 100), { width: 800, height: 200, left: -400, top: 0 });
});

test('o início distingue rascunhos por conta e ignora formulários vazios', () => {
  const vazio = { lugar: '', cidade: '', uf: '', categoria: '', data: '', comentario: '', latitude: null, longitude: null };
  assert.notEqual(chaveRascunhoNovaVisita('conta-1'), chaveRascunhoNovaVisita('conta-2'));
  assert.equal(temRascunhoVisita(vazio), false);
  assert.equal(temRascunhoVisita({ ...vazio, lugar: '  ' }), false);
  assert.equal(temRascunhoVisita({ ...vazio, lugar: 'Serra do Umbuzeiro' }), true);
  assert.equal(temRascunhoVisita({ ...vazio, latitude: -9.58, longitude: -38.2 }), true);
  assert.equal(temRascunhoVisita({ ...vazio, latitude: 91, longitude: -38.2 }), false);
});
