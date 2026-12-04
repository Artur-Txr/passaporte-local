import { paleta } from "../lib/paleta";
import { Text } from "react-native";
const glifos = {
  inicio: "\ue88a",
  lugar: "\ue0c8",
  perfil: "\ue7fd",
  camera: "\ue3b0",
  excluir: "\ue872",
  calendario: "\ue916",
  cidade: "\ue7f1",
  mundo: "\ue80b",
  email: "\ue0e1",
  aviao: "\ue539",
  busca: "\ue8b6",
  natureza: "\uea35",
  museu: "\ue84f",
  cafe: "\ue541",
  editar: "\ue3c9",
  voltar: "\ue5cb",
  senha: "\ue897",
  olho: "\ue8f4",
  olhoFechado: "\ue8f5",
  expandir: "\ue5cf",
  proximo: "\ue5cc",
  atualizar: "\ue5d5",
  notificacoes: "\ue7f4",
  mapa: "\ue55b",
  salvar: "\ue866",
  salvo: "\ue867",
  curtir: "\ue87e",
  curtido: "\ue87d",
  comentar: "\ue0cb",
  adicionar: "\ue145",
  filtros: "\ue429",
  fechar: "\ue5cd",
  informacao: "\ue88e",
  sair: "\ue9ba",
};
export default function Icone({
  nome,
  tamanho = 24,
  cor = paleta.petroleo,
}: {
  nome: keyof typeof glifos;
  tamanho?: number;
  cor?: string;
}) {
  return (
    <Text
      accessible={false}
      allowFontScaling={false}
      style={{
        fontFamily: "Simbolos",
        fontSize: tamanho,
        color: cor,
        lineHeight: tamanho + 4,
        includeFontPadding: false,
        textAlign: "center",
        minWidth: tamanho + 4,
        flexShrink: 0,
      }}
    >
      {glifos[nome]}
    </Text>
  );
}
