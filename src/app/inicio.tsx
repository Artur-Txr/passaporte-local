import BotaoNotificacoes from '../componentes/BotaoNotificacoes';
import { paleta } from "../lib/paleta";
import Text from "../componentes/Texto";
import Avatar from '../componentes/Avatar';
import AtalhosPessoais from '../componentes/AtalhosPessoais';
import usePerfilAtual from '../componentes/usePerfilAtual';
import BotaoAtualizar from "../componentes/BotaoAtualizar";
import { agruparCidades, rotuloCidade } from "../lib/cidades";
import { compararDatasVisitas, formatarDataVisita } from "../lib/formatacaoData";
import useFotoPrivada from "../componentes/useFotoPrivada";
import BotaoRegistrarVisita from "../componentes/BotaoRegistrarVisita";
import BilheteResumoPassaporte from "../componentes/BilheteResumoPassaporte";
import FotoCapa from "../componentes/FotoCapa";
import Icone from "../componentes/Icone";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAutenticacao } from "../contextos/AutenticacaoContext";
import { useVisitas } from "../contextos/VisitasContext";
import {
  BilheteVisita,
  Decoracao,
  NavegacaoInferior,
  cores,
  visual,
} from "../componentes/Design";
export default function Inicio() {
  const perfilAtual = usePerfilAtual();
  const { sessao } = useAutenticacao();
  const { visitas, carregando, erro, recarregarVisitas } = useVisitas();
  const nome =
    typeof sessao?.user.user_metadata.nome === "string"
      ? sessao.user.user_metadata.nome
      : "Viajante";
  const todas = [...visitas].sort((a, b) => compararDatasVisitas(b.data, a.data));
  const [destaque, ...recentes] = todas.slice(0, 3);
  const { url: fotoDestaque } = useFotoPrivada(destaque?.foto_path ?? null);
  const cidades = agruparCidades(visitas);
  const abrirCidades = () => router.push({ pathname: '/cidade', params: cidades.length === 1 ? { chave: cidades[0].chave } : {} });
  const abrir = (visita: (typeof todas)[number]) => {
    router.push({ pathname: "/detalhes", params: { id: visita.id } });
  };
  return (
    <SafeAreaView style={visual.screen}>
      <Decoracao />
      <ScrollView contentContainerStyle={visual.content}
        alwaysBounceVertical
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={() => { if (!carregando) recarregarVisitas(); }} colors={[cores.verde]} tintColor={cores.verde} />}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={visual.subtitle}>Olá, {nome.split(" ")[0]}</Text>
            <Text accessibilityRole="header" style={visual.title}>Meu passaporte</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 8 }}>
          <BotaoNotificacoes />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Meu perfil"
            onPress={() => router.push("/perfil")}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: paleta.coral,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Avatar nome={nome} caminho={perfilAtual?.avatar_path} tamanho={48} />
          </Pressable>
          </View>
        </View>
        <BilheteResumoPassaporte visitas={todas.length} cidades={cidades.length}
          abrirVisitas={() => router.push('/visitas')} abrirCidades={abrirCidades} />
        <BotaoRegistrarVisita desabilitado={carregando || !!erro} />
        <AtalhosPessoais />
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 18,
          }}
        >
          <Text style={visual.section}>Últimas descobertas</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/visitas")}
          >
            <Text style={visual.link}>Ver todas</Text>
          </Pressable>
        </View>
        {!!erro && visitas.length > 0 && <Pressable accessibilityRole="button" onPress={recarregarVisitas}><Text accessibilityLiveRegion="polite" style={visual.subtitle}>Não foi possível atualizar. Mostrando as visitas anteriores. Toque para tentar novamente.</Text></Pressable>}
        {carregando && !visitas.length ? (
          <ActivityIndicator style={{ margin: 25 }} color={cores.verde} />
        ) : erro && !visitas.length ? (
          <Pressable onPress={recarregarVisitas}>
            <Text style={visual.subtitle}>
              {erro} Toque para tentar novamente.
            </Text>
          </Pressable>
        ) : !destaque ? (
          <Text style={[visual.subtitle, { marginTop: 20 }]}>
            A primeira história ainda está por vir.
          </Text>
        ) : null}
        {destaque && (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalhes de ${destaque.lugar}`} onPress={() => abrir(destaque)}
              style={({ pressed }) => [estilos.destaque, pressed && estilos.pressionado]}>
              {fotoDestaque && <FotoCapa uri={fotoDestaque} foco={destaque.capa_foco} />}
              <View style={estilos.destaqueRodape}>
                <View style={estilos.destaqueDados}>
                  <Text style={estilos.destaqueTitulo}>{destaque.lugar}</Text>
                  <Text style={estilos.rotuloTotal}>{destaque.categoria} · {rotuloCidade(destaque.cidade, destaque.uf)}</Text>
                  <Text style={estilos.rotuloTotal}>{formatarDataVisita(destaque.data)}</Text>
                </View>
                <Icone nome="proximo" tamanho={21} cor={paleta.coral} />
              </View>
            </Pressable>
            {recentes.map((visita) => (
              <BilheteVisita key={visita.id} visita={visita} aoAbrir={() => abrir(visita)} />
            ))}
          </>
        )}
        {!!erro && <BotaoAtualizar carregando={carregando} onPress={recarregarVisitas} />}
      </ScrollView>
      <NavegacaoInferior ativa="inicio" />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  rotuloTotal: { color: paleta.claro, fontSize: 12, lineHeight: 18 },
  pressionado: { opacity: 0.78 },
  destaque: { borderRadius: 18, overflow: 'hidden', marginVertical: 12, backgroundColor: paleta.petroleo },
  destaqueRodape: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  destaqueDados: { flex: 1, minWidth: 0, gap: 2 },
  destaqueTitulo: { color: '#FFF', fontSize: 18, fontWeight: '800' },
});
