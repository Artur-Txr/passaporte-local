import { router } from "expo-router";
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { useAutenticacao } from "../contextos/AutenticacaoContext";
import { cores, visual } from "./Design";
import Icone from "./Icone";
import Text from "./Texto";
import useRascunhoPendente from "./useRascunhoPendente";

const corTexto = "#321B16";

export default function BotaoRegistrarVisita({ desabilitado, style }: {
  desabilitado: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { sessao } = useAutenticacao();
  const temRascunho = useRascunhoPendente(sessao?.user.id);

  return (
    <Pressable accessibilityRole="button" disabled={desabilitado} onPress={() => router.push("/nova-visita")}
      style={({ pressed }) => [visual.button, estilos.botao, style, pressed && estilos.pressionado, desabilitado && estilos.desabilitado]}>
      <Icone nome={temRascunho ? "editar" : "adicionar"} tamanho={21} cor={corTexto} />
      <Text style={[visual.buttonText, estilos.texto]}>{temRascunho ? "Continuar rascunho" : "Registrar visita"}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: { flexDirection: "row", gap: 8, backgroundColor: cores.coral },
  texto: { color: corTexto, flexShrink: 1 },
  pressionado: { opacity: 0.8 },
  desabilitado: { opacity: 0.5 },
});
