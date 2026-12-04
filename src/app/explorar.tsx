import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../componentes/Avatar';
import { NavegacaoInferior, visual } from '../componentes/Design';
import GaleriaPublicacao from '../componentes/GaleriaPublicacao';
import Icone from '../componentes/Icone';
import InteracoesPublicacao from '../componentes/InteracoesPublicacao';
import Text from '../componentes/Texto';
import useLayoutResponsivo from '../componentes/useLayoutResponsivo';
import useListaPaginada from '../componentes/useListaPaginada';
import { fotosDaVisita } from '../dados/visitas';
import { rotuloCidade } from '../lib/cidades';
import { formatarDataVisita } from '../lib/formatacaoData';
import { apresentarLembranca } from '../lib/lembranca';
import { paleta } from '../lib/paleta';
import { categorias } from '../lib/validacaoVisita';
import { listarPublicacoes, type Publicacao } from '../servicos/comunidadeService';

const categoriasRapidas = ['Natureza', 'Praia', 'Trilha'];
const opcoesCategoria = ['', ...new Set([...categoriasRapidas, ...categorias])];

export default function Explorar() {
  const { largura } = useLayoutResponsivo();
  const alturaFoto = Math.min(220, (largura - 44) / 1.85);
  const [busca, setBusca] = useState('');
  const [termo, setTermo] = useState('');
  const [categoria, setCategoria] = useState('');

  useEffect(() => {
    const temporizador = setTimeout(() => setTermo(busca.trim()), 350);
    return () => clearTimeout(temporizador);
  }, [busca]);

  const buscar = useCallback((pagina: number) => listarPublicacoes(pagina, { busca: termo, categoria }), [termo, categoria]);
  const { itens, carregando, erro, mais, carregar } = useListaPaginada(buscar);

  return (
    <SafeAreaView style={visual.screen}>
      <FlatList
        data={itens}
        keyExtractor={(item) => item.id}
        initialNumToRender={4}
        contentContainerStyle={visual.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshing={carregando}
        onRefresh={() => void carregar(true)}
        ListHeaderComponent={
          <View style={estilos.cabecalho}>
            <Text accessibilityRole="header" style={visual.title}>Explorar</Text>
            <View style={estilos.busca}>
              <Icone nome="busca" tamanho={20} cor={paleta.suave} />
              <TextInput accessibilityLabel="Buscar lugar ou cidade" placeholder="Buscar lugar ou cidade" value={busca}
                onChangeText={setBusca} placeholderTextColor={paleta.suave} style={estilos.campoBusca} />
              {!!busca && <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca"
                onPress={() => { setBusca(''); setTermo(''); }} style={estilos.limparBusca}>
                <Icone nome="fechar" tamanho={17} cor={paleta.suave} />
              </Pressable>}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
              contentContainerStyle={estilos.categorias}>
              {opcoesCategoria.map((opcao) => (
                <Pressable key={opcao} accessibilityRole="button" accessibilityState={{ selected: categoria === opcao }}
                  accessibilityLabel={opcao || 'Todas as categorias'}
                  onPress={() => { Keyboard.dismiss(); setTermo(busca.trim()); setCategoria(opcao); }}
                  style={[estilos.filtro, categoria === opcao && estilos.filtroAtivo]}>
                  <Text style={[estilos.filtroTexto, categoria === opcao && estilos.filtroTextoAtivo]}>{opcao || 'Todas'}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {erro && <Pressable accessibilityRole="button" onPress={() => void carregar(true)} style={estilos.acaoTexto}>
              <Text accessibilityLiveRegion="polite" style={visual.link}>Não foi possível carregar as visitas. Tentar novamente</Text>
            </Pressable>}
          </View>
        }
        renderItem={({ item }) => <CartaoPublicacao publicacao={item} alturaFoto={alturaFoto} />}
        ListEmptyComponent={carregando ? <ActivityIndicator color={paleta.petroleo} /> : !erro ? (
          <Text style={visual.subtitle}>
            {termo || categoria ? 'Nenhuma visita encontrada.' : 'Ainda não há visitas na comunidade.'}
          </Text>
        ) : null}
        ListFooterComponent={mais && !erro ? <Pressable accessibilityRole="button" disabled={carregando}
          onPress={() => void carregar()} style={visual.button}>
          <Text style={visual.buttonText}>{carregando ? 'Carregando…' : 'Ver mais visitas'}</Text>
        </Pressable> : null}
      />
      <NavegacaoInferior ativa="explorar" />
    </SafeAreaView>
  );
}

function CartaoPublicacao({ publicacao, alturaFoto }: { publicacao: Publicacao; alturaFoto: number }) {
  const autor = publicacao.perfis?.nome ?? 'Viajante';
  const data = formatarDataVisita(publicacao.data_visita.split('-').reverse().join('/'));
  const fotos = fotosDaVisita(publicacao);
  const { lembranca, dataAproximada } = apresentarLembranca(publicacao.comentario ?? '');

  return (
    <View style={estilos.cartao}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Abrir perfil de ${autor}`}
        onPress={() => router.push({ pathname: '/perfil-publico', params: { id: publicacao.usuario_id } })} style={estilos.autor}>
        <Avatar nome={autor} caminho={publicacao.perfis?.avatar_path} tamanho={34} />
        <Text style={[visual.section, estilos.nome]}>{autor}</Text>
        <Icone nome="proximo" tamanho={18} cor={paleta.suave} />
      </Pressable>
      {fotos.length > 0 && <GaleriaPublicacao key={JSON.stringify(fotos)} fotos={fotos} lugar={publicacao.lugar}
        altura={alturaFoto} foco={publicacao.capa_foco} />}
      <View style={estilos.corpo}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalhes de ${publicacao.lugar}`}
          onPress={() => router.push({ pathname: '/publicacao', params: { id: publicacao.id } })} style={estilos.detalhes}>
          <View style={estilos.titulo}>
            <Text style={estilos.lugar}>{publicacao.lugar}</Text>
            <Text style={estilos.categoria}>{publicacao.categoria}</Text>
          </View>
          <View style={estilos.local}>
            <Icone nome="lugar" tamanho={15} cor={paleta.suave} />
            <Text style={[visual.meta, estilos.nome]}>
              {rotuloCidade(publicacao.cidade, publicacao.uf)} · {data}{dataAproximada ? ' (aprox.)' : ''}
            </Text>
          </View>
        </Pressable>
        {!!lembranca && <PreviaLembranca key={lembranca} texto={lembranca} />}
      </View>
      <InteracoesPublicacao visitaId={publicacao.id} compacto />
    </View>
  );
}

function PreviaLembranca({ texto }: { texto: string }) {
  const [expandida, setExpandida] = useState(false);
  const [alturaTexto, setAlturaTexto] = useState(0);
  const [alturaPrevia, setAlturaPrevia] = useState(0);
  const temMais = alturaPrevia > 0 && alturaTexto > alturaPrevia + 1;

  return <View>
    <Text numberOfLines={expandida ? undefined : 2} style={estilos.lembranca}
      onLayout={({ nativeEvent }) => { if (!expandida) setAlturaPrevia(nativeEvent.layout.height); }}>{texto}</Text>
    {!expandida && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      aria-hidden style={estilos.medicao}>
      <Text style={estilos.lembranca} onLayout={({ nativeEvent }) => setAlturaTexto(nativeEvent.layout.height)}>{texto}</Text>
    </View>}
    {(temMais || expandida) && <Pressable accessibilityRole="button" accessibilityState={{ expanded: expandida }}
      onPress={() => setExpandida((anterior) => !anterior)} style={estilos.acaoTexto}>
      <Text style={visual.link}>{expandida ? 'Mostrar menos' : 'Ler mais'}</Text>
    </Pressable>}
  </View>;
}

const estilos = StyleSheet.create({
  cabecalho: { gap: 12, marginBottom: 16 },
  busca: { flexDirection: 'row', alignItems: 'center', paddingLeft: 12, borderWidth: 1,
    borderRadius: 16, borderColor: paleta.borda, backgroundColor: '#FFF' },
  campoBusca: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 9, color: paleta.tinta, fontFamily: 'Manrope' },
  limparBusca: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  categorias: { gap: 8 },
  filtro: { minHeight: 44, borderRadius: 22, paddingHorizontal: 14, justifyContent: 'center',
    backgroundColor: '#FFF', borderColor: paleta.borda, borderWidth: 1 },
  filtroAtivo: { backgroundColor: paleta.petroleo, borderColor: paleta.petroleo },
  filtroTexto: { color: paleta.petroleo, fontSize: 13, fontWeight: '700' },
  filtroTextoAtivo: { color: '#FFF' },
  cartao: { backgroundColor: '#FFF', borderRadius: 18, borderWidth: 1, borderColor: paleta.borda, overflow: 'hidden', marginBottom: 16 },
  autor: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8, minHeight: 44 },
  nome: { flex: 1, minWidth: 0 },
  corpo: { padding: 14, gap: 8 },
  detalhes: { minHeight: 44, justifyContent: 'center', gap: 4 },
  titulo: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 4 },
  lugar: { color: paleta.tinta, fontSize: 18, fontWeight: '800', flexShrink: 1 },
  categoria: { color: paleta.petroleo, fontSize: 11, fontWeight: '700', backgroundColor: paleta.claro, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4, maxWidth: '100%' },
  local: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  lembranca: { color: paleta.tinta, fontSize: 14, lineHeight: 21 },
  medicao: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 },
  acaoTexto: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
