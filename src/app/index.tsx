import { paleta } from '../lib/paleta';
import { Redirect, router } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icone from '../componentes/Icone';
import Text from '../componentes/Texto';
import { useAutenticacao } from '../contextos/AutenticacaoContext';
import { urlBuscaGoogleMaps } from '../lib/mapa';

const destinos = [
  {
    nome: 'Cristo Redentor', local: 'Rio de Janeiro · RJ', descricao: 'Cristo Redentor com vista para o Rio de Janeiro',
    buscaMapa: 'Cristo Redentor, Rio de Janeiro, RJ',
    imagem: require('../../assets/identidade/cristo-redentor.jpg'), proporcao: 736 / 1308, foco: 0.32,
  },
  {
    nome: 'Fernando de Noronha', local: 'Pernambuco · PE', descricao: 'Tartaruga marinha com a ilha de Fernando de Noronha ao fundo',
    buscaMapa: 'Fernando de Noronha, PE',
    imagem: require('../../assets/identidade/fernando-de-noronha.jpg'), proporcao: 736 / 1629, foco: 0.25,
  },
  {
    nome: 'Lençóis Maranhenses', local: 'Maranhão · MA', descricao: 'Dunas brancas e lagoas dos Lençóis Maranhenses',
    buscaMapa: 'Parque Nacional dos Lençóis Maranhenses, MA',
    imagem: require('../../assets/identidade/lencois-maranhenses.jpg'), proporcao: 736 / 1318, foco: 0.38,
  },
];

export default function Welcome() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { sessao, carregando, erro, recuperandoSenha } = useAutenticacao();
  const [alturaFotoMedida, medirFoto] = useState(0);
  const [fotoAtual, selecionarFoto] = useState(0);
  const [erroMapa, setErroMapa] = useState(false);
  const indiceAtual = useRef(0);
  const carrossel = useRef<ScrollView>(null);
  const reduzirMovimento = useReducedMotion();
  const [entrada] = useState(() => new Animated.Value(reduzirMovimento ? 1 : 0));
  const largura = Math.min(width, 600);
  const alturaDisponivel = Math.max(0, height - insets.top - insets.bottom);
  const compacto = largura < 360;
  const margem = compacto ? 20 : 24;
  const alturaMinimaFoto = Math.max(235, Math.min(270, largura * 0.68));
  const alturaFoto = alturaFotoMedida || alturaMinimaFoto;
  const fotoCurta = alturaFoto < 300;

  useEffect(() => {
    if (reduzirMovimento) return;
    const animacao = Animated.timing(entrada, {
      toValue: 1, duration: 520, easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    });
    animacao.start();
    return () => animacao.stop();
  }, [entrada, reduzirMovimento]);

  useLayoutEffect(() => {
    carrossel.current?.scrollTo({ x: indiceAtual.current * largura, animated: false });
  }, [largura]);

  function abrirLocalizacao(busca: string) {
    const url = urlBuscaGoogleMaps(busca);
    if (!url) return;
    setErroMapa(false);
    void Linking.openURL(url).catch(() => setErroMapa(true));
  }

  if (!carregando && sessao && recuperandoSenha) return <Redirect href="/recuperar-senha" />;
  if (!carregando && sessao && !erro) return <Redirect href="/inicio" />;

  return <SafeAreaView style={estilos.tela}>
    <ScrollView contentContainerStyle={estilos.conteudo} showsVerticalScrollIndicator={false}>
      <View style={[estilos.abertura, { width: largura, minHeight: alturaDisponivel }]}>
        <View style={[estilos.foto, { minHeight: alturaMinimaFoto }]}
          onLayout={({ nativeEvent }) => medirFoto(nativeEvent.layout.height)}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: entrada.interpolate({ inputRange: [0, 0.52, 1], outputRange: [0.64, 1, 1] }) }]}>
            <ScrollView ref={carrossel} horizontal pagingEnabled nestedScrollEnabled directionalLockEnabled
              bounces={false} showsHorizontalScrollIndicator={false} scrollEventThrottle={32}
              onScroll={({ nativeEvent }) => {
                if (largura <= 0) return;
                const indice = Math.max(0, Math.min(destinos.length - 1, Math.round(nativeEvent.contentOffset.x / largura)));
                if (indice !== indiceAtual.current) {
                  indiceAtual.current = indice;
                  selecionarFoto(indice);
                  setErroMapa(false);
                }
              }}>
              {destinos.map((destino, indice) => {
                const alturaImagem = Math.max(alturaFoto, largura / destino.proporcao);
                return <View key={destino.nome} aria-hidden={indice !== fotoAtual} style={[estilos.pagina, { width: largura, height: alturaFoto }]}>
                  <Image source={destino.imagem} accessibilityLabel={destino.descricao} resizeMode="cover"
                    style={[estilos.imagem, { height: alturaImagem, top: (alturaFoto - alturaImagem) * destino.foco }]} />
                  <View pointerEvents="none" style={[StyleSheet.absoluteFill, estilos.filtroFoto]} />
                  <Image accessible={false} source={require('../../assets/identidade/sombra-boas-vindas.png')} style={estilos.sombra} resizeMode="stretch" />
                  <Pressable accessibilityRole="link" accessibilityLabel={`Abrir ${destino.nome} no Google Maps`}
                    onPress={() => abrirLocalizacao(destino.buscaMapa)}
                    style={({ pressed }) => [estilos.local, { left: margem, maxWidth: largura - 2 * margem }, fotoCurta && estilos.localFotoCurta, pressed && { opacity: 0.75 }]}>
                    <View style={estilos.pinFundo}><Image accessible={false} source={require('../../assets/identidade/pin-boas-vindas.png')} style={estilos.pin} /></View>
                    <View style={{ flexShrink: 1 }}><Text style={estilos.nomeLocal}>{destino.nome}</Text><Text style={estilos.cidade}>{destino.local}</Text></View>
                    <Icone nome="proximo" tamanho={16} cor="#FFFFFF" />
                  </Pressable>
                </View>;
              })}
            </ScrollView>
          </Animated.View>
          <Animated.View pointerEvents="none" style={[estilos.logo, { left: margem, opacity: entrada.interpolate({ inputRange: [0, 0.22, 0.84, 1], outputRange: [0, 0, 1, 1] }) }, compacto && estilos.logoCompacta, fotoCurta && estilos.logoFotoCurta]}>
            <Image source={require('../../assets/identidade/logo-boas-vindas.png')} accessibilityLabel="Passaporte Local" style={estilos.logoImagem} resizeMode="contain" />
          </Animated.View>
          <View style={estilos.indicadores}>
            {destinos.map((destino, indice) => <Pressable key={destino.nome} accessibilityRole="button"
              accessibilityLabel={`Mostrar ${destino.nome}`} accessibilityState={{ selected: indice === fotoAtual }}
              onPress={() => carrossel.current?.scrollTo({ x: largura * indice, animated: !reduzirMovimento })} style={estilos.indicadorBotao}>
              <View style={[estilos.indicador, indice === fotoAtual && estilos.indicadorAtivo]} />
            </Pressable>)}
          </View>
        </View>
        <Animated.View style={[estilos.painel, { paddingHorizontal: margem, opacity: entrada.interpolate({ inputRange: [0, 0.42, 1], outputRange: [0.83, 0.83, 1] }) }]}>
          <View>
            <View style={estilos.identificador}><View style={estilos.traco} /><Text style={estilos.chamada}>Seu diário de descobertas</Text></View>
            <Text accessibilityRole="header" style={[estilos.titulo, compacto && { fontSize: 29, lineHeight: 35 }]}>{'Cada lugar, uma\nparte da sua história.'}</Text>
            <Text style={estilos.subtitulo}>Do café de todo dia à próxima viagem. Colecione lugares, cultura e lembranças.</Text>
          </View>
          <View style={estilos.acoes}>
            {!!erro && <Text accessibilityLiveRegion="polite" style={estilos.erro}>{erro}</Text>}
            {erroMapa && <Text accessibilityLiveRegion="polite" style={estilos.erro}>Não foi possível abrir o Google Maps. Tente novamente.</Text>}
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: carregando, busy: carregando }} disabled={carregando}
              onPress={() => router.push('/cadastro')} style={({ pressed }) => [estilos.botao, (pressed || carregando) && { opacity: 0.7 }]}>
              <Text style={estilos.textoBotao}>{carregando ? 'Carregando…' : 'Criar minha conta'}</Text>
              <Image accessible={false} source={require('../../assets/identidade/seta-boas-vindas.png')} style={estilos.seta} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Já tenho conta. Entrar" accessibilityState={{ disabled: carregando }} disabled={carregando}
              onPress={() => router.push('/login')} style={({ pressed }) => [estilos.link, (pressed || carregando) && { opacity: 0.7 }]}>
              <Text style={estilos.textoLink}>Já tenho conta <Text style={estilos.entrar}>· Entrar</Text></Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: paleta.papel },
  conteudo: { flexGrow: 1, alignItems: 'center' },
  abertura: { flexGrow: 1 },
  foto: { flexGrow: 1, overflow: 'hidden', backgroundColor: paleta.petroleo },
  pagina: { overflow: 'hidden' },
  imagem: { position: 'absolute', left: 0, width: '100%' },
  filtroFoto: { backgroundColor: '#0D2B3626' },
  sombra: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  logo: { position: 'absolute', top: 24, width: 240, height: 72 },
  logoCompacta: { width: 205, height: 62 },
  logoFotoCurta: { top: 12, width: 175, height: 48 },
  logoImagem: { height: '100%', width: '100%' },
  local: { position: 'absolute', bottom: 74, flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: '#0D2B36B8', borderRadius: 16, paddingVertical: 7, paddingLeft: 8, paddingRight: 12 },
  localFotoCurta: { bottom: 63 },
  pinFundo: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF1F', borderWidth: 1, borderColor: '#FFFFFF52' },
  pin: { width: 20, height: 20 },
  nomeLocal: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', lineHeight: 21 },
  cidade: { color: '#FFFFFF', fontSize: 13, lineHeight: 19, marginTop: 2 },
  indicadores: { position: 'absolute', bottom: 28, alignSelf: 'center', flexDirection: 'row' },
  indicadorBotao: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  indicador: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFFFFF8C' },
  indicadorAtivo: { width: 19, backgroundColor: '#FFFFFF' },
  painel: { flexShrink: 0, marginTop: -28, backgroundColor: paleta.papel, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 24, paddingBottom: 12 },
  identificador: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  traco: { width: 20, height: 3, borderRadius: 2, backgroundColor: paleta.coral },
  chamada: { flexShrink: 1, color: paleta.petroleo, fontSize: 10, lineHeight: 16, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' },
  titulo: { color: paleta.petroleo, fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -1, marginTop: 14, marginBottom: 12 },
  subtitulo: { color: '#465D68', fontSize: 16, lineHeight: 25 },
  acoes: { marginTop: 20 },
  botao: { minHeight: 56, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: paleta.petroleo },
  textoBotao: { color: '#FFFFFF', fontSize: 16, lineHeight: 22, fontWeight: '800', flexShrink: 1 },
  seta: { width: 20, height: 20 },
  link: { minHeight: 48, marginTop: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  textoLink: { color: '#465D68', fontSize: 14, lineHeight: 22, textAlign: 'center' },
  entrar: { color: paleta.petroleo, fontWeight: '800' },
  erro: { color: '#9B4028', fontSize: 14, lineHeight: 21, marginBottom: 12 },
});
