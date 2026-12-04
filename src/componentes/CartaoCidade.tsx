import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import type { CidadeVisitada } from '../lib/cidades';
import { formatarDataVisita } from '../lib/formatacaoData';
import { paleta } from '../lib/paleta';
import { visual } from './Design';
import FotoCapa from './FotoCapa';
import Icone from './Icone';
import Text from './Texto';
import useFotoPrivada from './useFotoPrivada';

const tamanhoFoto = 80;

export default function CartaoCidade({ cidade }: { cidade: CidadeVisitada }) {
  const { chave, nome, visita, primeiraData, quantidade, localidades } = cidade;
  const { url, erro, carregando, tentarNovamente, falhar } = useFotoPrivada(visita.foto_path ?? null);
  const quantidadeTexto = `${quantidade} ${quantidade === 1 ? 'visita registrada' : 'visitas registradas'}`;
  const data = primeiraData ? `Última visita em ${formatarDataVisita(primeiraData)}` : '';

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Ver visitas em ${nome}`}
      accessibilityHint={[quantidadeTexto, data].filter(Boolean).join(', ')}
      onPress={() => router.push({ pathname: '/cidade', params: { chave } })}
      style={({ pressed }) => [estilos.cartao, pressed && estilos.pressionado]}>
      <View style={estilos.linha}>
        {url && !erro ? <View style={estilos.foto}>
          <FotoCapa uri={url} foco={visita.capa_foco} altura={tamanhoFoto} onError={falhar} />
        </View> : erro ? <Pressable accessibilityRole="button" accessibilityLabel="Tentar carregar foto da cidade"
          disabled={carregando} onPress={(evento) => { evento.stopPropagation(); tentarNovamente(); }} style={estilos.foto}>
          <Icone nome="atualizar" tamanho={24} />
          <Text style={estilos.tentar}>Tentar de novo</Text>
        </Pressable> : <View style={estilos.foto}><Icone nome="cidade" tamanho={26} /></View>}
        <View style={estilos.dados}>
          <Text style={estilos.nome}>{nome}</Text>
          <Text style={visual.meta}>{quantidadeTexto}</Text>
          {!!data && <View style={estilos.data}>
            <Icone nome="calendario" tamanho={14} cor={paleta.suave} />
            <Text style={[visual.meta, estilos.textoData]}>{data}</Text>
          </View>}
        </View>
        <Icone nome="proximo" tamanho={20} cor={paleta.suave} />
      </View>
      {!!localidades.length && <Text style={visual.meta}>Inclui {localidades.join(', ')}</Text>}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cartao: { width: '100%', borderRadius: 16, borderWidth: 1, borderColor: paleta.borda, backgroundColor: '#FFF', padding: 10, gap: 8 },
  linha: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  foto: { width: tamanhoFoto, height: tamanhoFoto, borderRadius: 10, overflow: 'hidden',
    backgroundColor: paleta.claro, justifyContent: 'center' },
  dados: { flex: 1, minWidth: 0, gap: 4 },
  nome: { color: paleta.petroleo, fontSize: 16, fontWeight: '800' },
  data: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  textoData: { flexShrink: 1 },
  tentar: { color: paleta.petroleo, fontSize: 10, textAlign: 'center' },
  pressionado: { opacity: 0.8 },
});
