import { Pressable, StyleSheet, View } from 'react-native';
import { paleta } from '../lib/paleta';
import Icone from './Icone';
import Text from './Texto';

export default function BilheteResumoPassaporte({ visitas, cidades, abrirVisitas, abrirCidades }: {
  visitas: number;
  cidades: number;
  abrirVisitas: () => void;
  abrirCidades: () => void;
}) {
  const totais = [
    { numero: visitas, rotulo: visitas === 1 ? 'Visita guardada' : 'Visitas guardadas', icone: 'lugar', abrir: abrirVisitas },
    { numero: cidades, rotulo: cidades === 1 ? 'Cidade conhecida' : 'Cidades conhecidas', icone: 'cidade', abrir: abrirCidades },
  ] as const;

  return <View style={estilos.bilhete}>
    <Text style={estilos.titulo}>Lugares vividos</Text>
    <View pointerEvents="none" style={estilos.perfuracao}>
      <View style={[estilos.recorte, { left: -6 }]} />
      <View style={estilos.tracejado} />
      <View style={[estilos.recorte, { right: -6 }]} />
    </View>
    <View style={estilos.totais}>
      {totais.map(({ numero, rotulo, icone, abrir }, indice) => (
        <Pressable key={icone} accessibilityRole="button" accessibilityLabel={`${numero} ${rotulo.toLowerCase()}`}
          onPress={abrir} style={({ pressed }) => [estilos.total, indice === 1 && estilos.totalCidades, pressed && estilos.pressionado]}>
          <Icone nome={icone} tamanho={20} cor={paleta.coral} />
          <View style={estilos.dadosTotal}>
            <Text style={estilos.numero}>{numero}</Text>
            <Text style={estilos.rotulo}>{rotulo}</Text>
          </View>
          <Icone nome="proximo" tamanho={16} cor={paleta.claro} />
        </Pressable>
      ))}
    </View>
  </View>;
}

const estilos = StyleSheet.create({
  bilhete: { backgroundColor: paleta.petroleo, borderRadius: 20, marginTop: 16, overflow: 'hidden' },
  titulo: { color: paleta.claro, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.7, paddingHorizontal: 16, paddingVertical: 10 },
  perfuracao: { height: 10, justifyContent: 'center', paddingHorizontal: 12 },
  tracejado: { borderWidth: 1, borderRadius: 1, borderStyle: 'dashed', borderColor: '#FFFFFF40' },
  recorte: { position: 'absolute', top: -1, width: 12, height: 12, borderRadius: 6, backgroundColor: paleta.papel },
  totais: { flexDirection: 'row', paddingHorizontal: 7, paddingVertical: 6 },
  total: { flex: 1, minWidth: 0, minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 5, padding: 7 },
  totalCidades: { borderLeftWidth: 1, borderLeftColor: '#FFFFFF33' },
  dadosTotal: { flex: 1, minWidth: 0 },
  numero: { color: '#FFF', fontSize: 25, fontWeight: '800' },
  rotulo: { color: paleta.claro, fontSize: 12, lineHeight: 18 },
  pressionado: { opacity: 0.78 },
});
