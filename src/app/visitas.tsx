import { useMemo, useState } from "react";
import { ActivityIndicator, Keyboard, Pressable, SectionList, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BotaoRegistrarVisita from "../componentes/BotaoRegistrarVisita";
import { BilheteVisita, Filtro, NavegacaoInferior, cores, visual } from "../componentes/Design";
import FiltrosMinhasVisitas, { filtrosIniciais, type FiltrosVisitas } from "../componentes/FiltrosMinhasVisitas";
import Icone from "../componentes/Icone";
import Text from "../componentes/Texto";
import useLayoutResponsivo from "../componentes/useLayoutResponsivo";
import { useVisitas } from "../contextos/VisitasContext";
import { agruparCidades, chaveCidade, localizacaoVisita, normalizarTexto } from "../lib/cidades";
import { agruparVisitasPorMes, mesDaVisita } from "../lib/formatacaoData";
import { paleta } from "../lib/paleta";

const opcoesOrdem = [
  { id: "desc", nome: "Mais recentes" },
  { id: "asc", nome: "Mais antigas" },
];

export default function Visitas() {
  const { compacto } = useLayoutResponsivo();
  const { visitas, carregando, erro, recarregarVisitas } = useVisitas();
  const [busca, setBusca] = useState("");
  const [filtros, setFiltros] = useState(filtrosIniciais);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [ordem, setOrdem] = useState<"asc" | "desc">("desc");

  const grupos = useMemo(() => {
    const cidades = agruparCidades(visitas)
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      .map(({ chave, nome }) => ({ id: chave, nome }));
    const categorias = Array.from(new Set(visitas.map((visita) => visita.categoria)))
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .map((nome) => ({ id: nome, nome }));
    const periodos = agruparVisitasPorMes(visitas).map(({ key, titulo }) => ({ id: key, nome: titulo }));
    return [
      { campo: "cidade", titulo: "Cidade", opcoes: [{ id: "", nome: "Todas as cidades" }, ...cidades] },
      { campo: "categoria", titulo: "Categoria", opcoes: [{ id: "", nome: "Todas as categorias" }, ...categorias] },
      { campo: "periodo", titulo: "Mês da visita", opcoes: [{ id: "", nome: "Todos os meses" }, ...periodos] },
    ] as const;
  }, [visitas]);

  const etiquetas = grupos.flatMap(({ campo, opcoes }) => {
    const opcao = opcoes.find(({ id }) => id && id === filtros[campo]);
    return opcao ? [{ campo, ...opcao }] : [];
  });
  const ativos = Object.fromEntries(etiquetas.map(({ campo, id }) => [campo, id])) as Partial<FiltrosVisitas>;
  const { cidade, categoria, periodo } = ativos;
  const termo = normalizarTexto(busca);
  const filtradas = useMemo(() => visitas.filter((visita) =>
    (!cidade || chaveCidade(visita.cidade, visita.uf) === cidade) &&
    (!categoria || visita.categoria === categoria) &&
    (!periodo || mesDaVisita(visita.data).key === periodo) &&
    (!termo || normalizarTexto(
      `${visita.lugar} ${visita.cidade} ${localizacaoVisita(visita.cidade, visita.uf).cidade} ${visita.uf} ${visita.categoria}`,
    ).includes(termo)),
  ), [visitas, cidade, categoria, periodo, termo]);
  const secoes = useMemo(() => agruparVisitasPorMes(filtradas, ordem), [filtradas, ordem]);
  const restringida = !!termo || etiquetas.length > 0;

  return (
    <SafeAreaView style={visual.screen}>
      <SectionList
        sections={secoes}
        stickySectionHeadersEnabled={false}
        refreshing={carregando}
        onRefresh={() => { if (!carregando) recarregarVisitas(); }}
        alwaysBounceVertical
        keyExtractor={(visita) => visita.id}
        contentContainerStyle={visual.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={estilos.cabecalho}>
            <Text accessibilityRole="header" style={visual.title}>Minhas visitas</Text>
            {!!erro && (
              <View style={estilos.aviso}>
                <Text accessibilityLiveRegion="polite" style={visual.subtitle}>Não foi possível carregar suas visitas.</Text>
                <Pressable accessibilityRole="button" disabled={carregando} onPress={recarregarVisitas} style={estilos.tentar}>
                  <Text style={visual.link}>Tentar novamente</Text>
                </Pressable>
              </View>
            )}
            <View style={estilos.busca}>
              <Icone nome="busca" tamanho={20} cor={cores.suave} />
              <TextInput accessibilityLabel="Buscar por lugar ou cidade" placeholder="Buscar por lugar ou cidade"
                placeholderTextColor={cores.suave} value={busca} onChangeText={setBusca} style={estilos.campoBusca} />
              {!!busca && <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca"
                onPress={() => setBusca("")} style={estilos.limparBusca}>
                <Icone nome="fechar" tamanho={17} cor={cores.suave} />
              </Pressable>}
            </View>
            <View style={[estilos.ferramentas, compacto && estilos.ferramentasCompactas]}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: filtrosAbertos }}
                onPress={() => { Keyboard.dismiss(); setFiltrosAbertos(true); }}
                style={[visual.select, !!etiquetas.length && estilos.filtroAtivo]}>
                <Icone nome="filtros" tamanho={19} />
                <Text style={estilos.filtrosTexto}>Filtros{etiquetas.length ? ` (${etiquetas.length})` : ""}</Text>
              </Pressable>
              <Filtro valor={ordem} onChange={(valor) => setOrdem(valor === "asc" ? "asc" : "desc")}
                titulo="Ordenar por data" opcoes={opcoesOrdem} />
            </View>
            {!!etiquetas.length && (
              <View style={estilos.etiquetas}>
                {etiquetas.map(({ campo, nome }) => (
                  <Pressable key={campo} accessibilityRole="button" accessibilityLabel={`Remover filtro ${nome}`}
                    onPress={() => setFiltros((atuais) => ({ ...atuais, [campo]: "" }))} style={estilos.etiqueta}>
                    <Text style={estilos.etiquetaTexto}>{nome}</Text>
                    <Icone nome="fechar" tamanho={15} />
                  </Pressable>
                ))}
              </View>
            )}
            {!carregando && (!erro || visitas.length > 0) && (
              <Text accessibilityLiveRegion="polite" style={estilos.total}>
                {filtradas.length} {filtradas.length === 1 ? "visita" : "visitas"}
                {restringida && (filtradas.length === 1 ? " encontrada" : " encontradas")}
              </Text>
            )}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={estilos.mes}>
            <Text accessibilityRole="header" style={estilos.mesTexto}>{section.titulo}</Text>
            <View style={estilos.linha} />
          </View>
        )}
        renderItem={({ item }) => <BilheteVisita visita={item} bilhete />}
        ItemSeparatorComponent={() => <View style={estilos.espaco} />}
        ListEmptyComponent={
          carregando ? <ActivityIndicator color={cores.verde} style={estilos.espacoVazio} />
            : erro ? null : (
              <View style={estilos.espacoVazio}>
                <Text style={visual.subtitle}>
                  {restringida ? "Nenhuma visita corresponde à busca e aos filtros." : "Suas visitas aparecem aqui depois do primeiro registro."}
                </Text>
                {restringida && <Pressable accessibilityRole="button" style={estilos.tentar}
                  onPress={() => { setBusca(""); setFiltros(filtrosIniciais); }}>
                  <Text style={visual.link}>Limpar busca e filtros</Text>
                </Pressable>}
              </View>
            )
        }
      />
      <View style={estilos.rodape}>
        <BotaoRegistrarVisita desabilitado={carregando || !!erro} style={estilos.botaoRodape} />
      </View>
      <NavegacaoInferior ativa="visitas" />
      {filtrosAbertos && <FiltrosMinhasVisitas grupos={grupos} filtros={{ ...filtrosIniciais, ...ativos }}
        fechar={() => setFiltrosAbertos(false)} aplicar={(selecionados) => {
          setFiltros(selecionados);
          setFiltrosAbertos(false);
        }} />}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  cabecalho: { gap: 8 },
  aviso: { paddingHorizontal: 12, paddingTop: 7, backgroundColor: "#FFF", borderColor: cores.borda,
    borderWidth: 1, borderRadius: 12 },
  tentar: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center" },
  busca: { marginTop: 6, flexDirection: "row", alignItems: "center", paddingLeft: 12, borderWidth: 1,
    borderRadius: 16, borderColor: cores.borda, backgroundColor: "#FFF" },
  campoBusca: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 9, color: cores.tinta },
  limparBusca: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  ferramentas: { flexDirection: "row", gap: 8 },
  ferramentasCompactas: { flexDirection: "column" },
  filtroAtivo: { backgroundColor: paleta.claro, borderColor: cores.verde },
  filtrosTexto: { color: cores.verde, fontSize: 14, fontWeight: "700", flexShrink: 1 },
  etiquetas: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  etiqueta: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: paleta.claro,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, minHeight: 44, maxWidth: "100%" },
  etiquetaTexto: { color: cores.verde, fontSize: 12, fontWeight: "700", flexShrink: 1 },
  total: { color: cores.suave, fontSize: 13, marginTop: 5 },
  mes: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 15, marginBottom: 9 },
  mesTexto: { fontSize: 15, fontWeight: "800", color: cores.verde, flexShrink: 1 },
  linha: { flex: 1, height: 1, backgroundColor: cores.borda },
  espaco: { height: 9 },
  espacoVazio: { paddingVertical: 24 },
  rodape: { width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 22, paddingVertical: 8 },
  botaoRodape: { marginTop: 0 },
});
