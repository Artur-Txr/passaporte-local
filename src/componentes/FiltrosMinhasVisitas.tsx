import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { cores, visual } from "./Design";
import Icone from "./Icone";
import Text from "./Texto";

export type FiltrosVisitas = { cidade: string; categoria: string; periodo: string };
export const filtrosIniciais: FiltrosVisitas = { cidade: "", categoria: "", periodo: "" };

type GrupoFiltro = {
  campo: keyof FiltrosVisitas;
  titulo: string;
  opcoes: readonly { id: string; nome: string }[];
};

export default function FiltrosMinhasVisitas({ filtros, grupos, fechar, aplicar }: {
  filtros: FiltrosVisitas;
  grupos: readonly GrupoFiltro[];
  fechar: () => void;
  aplicar: (filtros: FiltrosVisitas) => void;
}) {
  const [selecionados, setSelecionados] = useState(filtros);
  const podeLimpar = Object.values(selecionados).some(Boolean);

  return (
    <Modal transparent visible animationType="fade" onRequestClose={fechar}>
      <View style={visual.overlay}>
        <Pressable accessible={false} importantForAccessibility="no" onPress={fechar} style={StyleSheet.absoluteFill} />
        <View style={[visual.dialog, estilos.painel]} accessibilityViewIsModal>
          <View style={estilos.cabecalho}>
            <Text accessibilityRole="header" style={estilos.titulo}>Filtrar visitas</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar filtros" onPress={fechar} style={estilos.fechar}>
              <Icone nome="fechar" tamanho={21} />
            </Pressable>
          </View>
          <ScrollView style={estilos.conteudo} contentContainerStyle={estilos.grupos}>
            {grupos.map(({ campo, titulo, opcoes }) => (
              <View key={campo} style={estilos.grupo}>
                <Text accessibilityRole="header" style={visual.section}>{titulo}</Text>
                <View style={estilos.opcoes}>
                  {opcoes.map(({ id, nome }) => {
                    const ativo = selecionados[campo] === id;
                    return (
                      <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: ativo }}
                        onPress={() => setSelecionados((atuais) => ({ ...atuais, [campo]: id }))}
                        style={[estilos.opcao, ativo && estilos.opcaoAtiva]}>
                        <Text style={[estilos.opcaoTexto, ativo && estilos.opcaoTextoAtivo]}>{nome}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={estilos.rodape}>
            <Pressable accessibilityRole="button" disabled={!podeLimpar} onPress={() => setSelecionados(filtrosIniciais)}
              style={[estilos.limpar, !podeLimpar && estilos.inativo]}>
              <Text style={visual.link}>Limpar filtros</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => aplicar(selecionados)} style={[visual.button, estilos.aplicar]}>
              <Text style={visual.buttonText}>Aplicar filtros</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  painel: { maxWidth: 430, padding: 0, flexShrink: 1 },
  cabecalho: { flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 20, paddingRight: 10, paddingVertical: 10 },
  titulo: { flex: 1, fontSize: 21, color: cores.tinta, fontWeight: "800" },
  fechar: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "center" },
  conteudo: { flexGrow: 0, flexShrink: 1 },
  grupos: { gap: 17, paddingHorizontal: 20, paddingBottom: 18 },
  grupo: { gap: 8 },
  opcoes: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  opcao: { maxWidth: "100%", borderRadius: 12, borderWidth: 1, borderColor: cores.borda, backgroundColor: "#FFF",
    paddingHorizontal: 11, paddingVertical: 7, justifyContent: "center", minHeight: 44 },
  opcaoAtiva: { borderColor: cores.verde, backgroundColor: cores.verde },
  opcaoTexto: { color: cores.tinta, fontSize: 13 },
  opcaoTextoAtivo: { color: "#FFF", fontWeight: "700" },
  rodape: { gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: cores.borda },
  limpar: { alignSelf: "center", justifyContent: "center", minHeight: 44 },
  inativo: { opacity: 0.45 },
  aplicar: { marginTop: 0 },
});
