export type Coordenadas = { latitude: number; longitude: number };
export type MarcadorMapa = Coordenadas & { id: string; titulo: string };
export type LugarEncontrado = Coordenadas & { id: string; nome: string; endereco: string };

const serraDoUmbuzeiro: LugarEncontrado[] = [
  // Coordenadas publicadas no registro de escalada da base da Serra do Umbuzeiro.
  // https://www.escaladas.com.br/local/id/1394/Serra%20do%20Umbuzeiro
  { id: 'serra-umbuzeiro-base', nome: 'Serra do Umbuzeiro', endereco: 'Base da serra · Povoado Riacho · Paulo Afonso, BA', latitude: -9.581031, longitude: -38.204784 },
  // https://www.openstreetmap.org/node/13191609953
  { id: 'serra-umbuzeiro-pico', nome: 'Serra do Umbuzeiro', endereco: 'Pico · Povoado Riacho · Paulo Afonso, BA', latitude: -9.5799941, longitude: -38.2048059 },
];

const embarqueXingo: LugarEncontrado = {
  // https://www.openstreetmap.org/node/4257999097
  id: 'xingo-embarque-karrancas',
  nome: 'Cânions de Xingó — Embarque Karrancas',
  endereco: 'Ponto de embarque · Canindé de São Francisco · SE',
  latitude: -9.6169804,
  longitude: -37.8132573,
};

export function buscarReferenciaLocal(termo: string): LugarEncontrado[] {
  const busca = termo.trim().replace(/\s+/g, ' ');
  if (/^serra do umbuzeiro(?:[,\s–-]+paulo afonso(?:[,\s–-]+ba(?:hia)?)?)?$/i.test(busca)) return serraDoUmbuzeiro;

  const semAcentos = busca.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  if (/^can(?:ion|ions|yon|yons) d[eo] xingo(?:[,\s–-]+canin?de d[eo] sao francisco)?(?:[,\s–-]+(?:se|sergipe))?$/.test(semAcentos)) {
    return [embarqueXingo];
  }
  return [];
}

export function interpretarLugares(dados: unknown): LugarEncontrado[] {
  if (!dados || typeof dados !== 'object' || !('features' in dados) || !Array.isArray(dados.features)) return [];
  const resultados: LugarEncontrado[] = [];
  for (const item of dados.features) {
    const par = item?.geometry?.coordinates;
    if (item?.geometry?.type !== 'Point' || !Array.isArray(par)) continue;
    const ponto = { latitude: par[1], longitude: par[0] };
    if (!coordenadasValidas(ponto)) continue;
    const propriedades = item.properties ?? {};
    const texto = (valor: unknown) => typeof valor === 'string' ? valor : '';
    const nome = texto(propriedades.name) || texto(propriedades.street) || texto(propriedades.city);
    if (!nome) continue;
    const tipo = propriedades.osm_key === 'natural' && propriedades.osm_value === 'peak' ? 'Pico'
      : propriedades.osm_key === 'historic' && propriedades.osm_value === 'monument' ? 'Monumento' : '';
    const endereco = [...new Set([tipo, texto(propriedades.street), texto(propriedades.housenumber), texto(propriedades.city), texto(propriedades.state), texto(propriedades.country)].filter(Boolean))].join(' · ');
    const id = `${ponto.latitude},${ponto.longitude},${nome}`;
    if (!resultados.some(local => local.id === id)) resultados.push({ ...ponto, id, nome, endereco });
    if (resultados.length === 5) break;
  }
  return resultados;
}

export function coordenadasValidas(valor: unknown): valor is Coordenadas {
  if (!valor || typeof valor !== 'object') return false;
  const { latitude, longitude } = valor as Coordenadas;
  return Number.isFinite(latitude) && Number.isFinite(longitude) && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
}

export function interpretarCoordenadas(texto: string): Coordenadas | null {
  const par = /^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/.exec(texto.trim());
  if (!par) return null;
  const ponto = { latitude: Number(par[1]), longitude: Number(par[2]) };
  return coordenadasValidas(ponto) ? ponto : null;
}

export function urlBuscaGoogleMaps(texto: string): string | null {
  const busca = texto.trim();
  return busca ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(busca)}` : null;
}

export function urlRota(valor: unknown): string | null {
  if (!coordenadasValidas(valor)) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${valor.latitude},${valor.longitude}`)}`;
}

export function htmlMapa(marcadores: MarcadorMapa[], editavel: boolean) {
  const dados = JSON.stringify(marcadores.filter(coordenadasValidas)).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><style>html,body,#map{height:100%;margin:0}body{font-family:sans-serif;background:#E7EEF1}.leaflet-popup-content button{background:#123B4A;color:white;border:0;padding:12px;border-radius:8px}</style></head><body><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
const pontos=${dados};
function enviar(dados){const texto=JSON.stringify(dados);if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(texto);else window.parent.postMessage(texto,'*');}
window.addEventListener('error',()=>enviar({tipo:'erro'}));
const map=L.map('map').setView([-14,-52],4);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
let escolha;
pontos.forEach(p=>{const marker=L.marker([p.latitude,p.longitude]).addTo(map);const conteudo=document.createElement('div');const titulo=document.createElement('p');titulo.textContent=p.titulo;conteudo.appendChild(titulo);if(!${editavel}){const botao=document.createElement('button');botao.textContent='Ver visita';botao.onclick=()=>enviar({tipo:'visita',id:p.id});conteudo.appendChild(botao);}marker.bindPopup(conteudo);if(${editavel})escolha=marker;});
if(pontos.length)map.fitBounds(pontos.map(p=>[p.latitude,p.longitude]),{padding:[35,35],maxZoom:15});
if(${editavel})map.on('click',e=>{if(escolha)map.removeLayer(escolha);escolha=L.marker(e.latlng).addTo(map);enviar({tipo:'coordenadas',latitude:e.latlng.lat,longitude:e.latlng.lng});});
</script></body></html>`;
}
