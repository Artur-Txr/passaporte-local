import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import type { FocoCapa } from '../lib/capaVisita';
import { paleta } from '../lib/paleta';
import { visual } from './Design';
import FotoCapa from './FotoCapa';
import GaleriaFotos from './GaleriaFotos';
import Icone from './Icone';
import Text from './Texto';
import useFotoPrivada from './useFotoPrivada';

export default function GaleriaPublicacao({ fotos, lugar, altura, foco }: {
  fotos: string[];
  lugar: string;
  altura: number;
  foco?: FocoCapa;
}) {
  const [largura, setLargura] = useState(0);
  const [indice, selecionar] = useState(0);
  const [fotoAberta, abrirFoto] = useState<string | null>(null);
  const lista = useRef<FlatList<string>>(null);
  const varias = fotos.length > 1;

  function navegar(posicao: number) {
    lista.current?.scrollToOffset({ animated: true, offset: posicao * largura });
  }

  return (
    <View style={[estilos.quadro, { height: altura }]} onLayout={({ nativeEvent }) => setLargura(nativeEvent.layout.width)}>
      {largura > 0 && (
        <FlatList
          ref={lista}
          key={largura}
          data={fotos}
          horizontal
          pagingEnabled
          scrollEnabled={varias}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(caminho) => caminho}
          initialNumToRender={1}
          windowSize={3}
          initialScrollIndex={indice}
          getItemLayout={(_, posicao) => ({ length: largura, offset: largura * posicao, index: posicao })}
          onScroll={({ nativeEvent }) => {
            const posicao = Math.round(nativeEvent.contentOffset.x / largura);
            selecionar(Math.max(0, Math.min(fotos.length - 1, posicao)));
          }}
          scrollEventThrottle={32}
          renderItem={({ item, index }) => (
            <View style={{ width: largura, height: altura }} accessibilityElementsHidden={index !== indice}
              importantForAccessibility={index === indice ? 'auto' : 'no-hide-descendants'}>
              <FotoPublicacao caminho={item} altura={altura} foco={index === 0 ? foco : undefined}
                rotulo={`Ampliar foto ${index + 1} de ${fotos.length} de ${lugar}`} abrir={() => abrirFoto(item)} />
            </View>
          )}
        />
      )}
      {varias && largura > 0 && <>
        <View pointerEvents="none" style={estilos.contador}>
          <Text accessibilityLiveRegion="polite" style={estilos.contadorTexto}>{indice + 1} de {fotos.length}</Text>
        </View>
        <View pointerEvents="box-none" style={estilos.navegacao}>
          {indice > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Foto anterior"
            style={estilos.seta} onPress={() => navegar(indice - 1)}>
            <Icone nome="voltar" tamanho={19} cor="#FFF" />
          </Pressable>}
          {indice < fotos.length - 1 && <Pressable accessibilityRole="button" accessibilityLabel="Próxima foto"
            style={[estilos.seta, estilos.proxima]} onPress={() => navegar(indice + 1)}>
            <Icone nome="proximo" tamanho={19} cor="#FFF" />
          </Pressable>}
        </View>
      </>}
      {fotoAberta && <GaleriaFotos fotos={fotos} inicial={fotoAberta} fechar={() => abrirFoto(null)} />}
    </View>
  );
}

function FotoPublicacao({ caminho, altura, foco, rotulo, abrir }: {
  caminho: string;
  altura: number;
  foco?: FocoCapa;
  rotulo: string;
  abrir: () => void;
}) {
  const { url, erro, tentarNovamente, falhar } = useFotoPrivada(caminho);

  if (erro) return <Pressable accessibilityRole="button" onPress={tentarNovamente} style={estilos.centro}>
    <Text style={visual.link}>Tentar carregar foto</Text>
  </Pressable>;
  if (!url) return <View style={estilos.centro}><ActivityIndicator color={paleta.petroleo} /></View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={rotulo} onPress={abrir}>
    <FotoCapa uri={url} altura={altura} foco={foco} onError={falhar} />
  </Pressable>;
}

const estilos = StyleSheet.create({
  quadro: { backgroundColor: paleta.claro },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
  contador: { position: 'absolute', top: 10, right: 10, paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, backgroundColor: '#102B36D9' },
  contadorTexto: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  navegacao: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  seta: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#102B36BF' },
  proxima: { marginLeft: 'auto' },
});
