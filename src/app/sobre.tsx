import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho, visual } from '../componentes/Design';
import Text from '../componentes/Texto';
import { licencasFontes } from '../dados/licencasFontes';

export default function Sobre() {
  const [licencas, mostrarLicencas] = useState(false);
  const [fonteAberta, abrirFonte] = useState('');
  return <SafeAreaView style={visual.screen}>
    <ScrollView contentContainerStyle={visual.content}>
      <Cabecalho titulo="Sobre o aplicativo" voltar />
      <Text accessibilityRole="header" style={visual.title}>Passaporte Local</Text>
      <Text style={visual.subtitle}>Um lugar para guardar passeios, compartilhar descobertas e encontrar novas histórias pelo Brasil.</Text>
      <Text style={[visual.meta, { marginVertical: 16 }]}>Versão 0.1.0</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: licencas }} onPress={() => mostrarLicencas(valor => !valor)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text style={visual.link}>Licenças de recursos</Text>
      </Pressable>
      {licencas && <View style={{ gap: 12 }}>
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('https://commons.wikimedia.org/wiki/File:Largo_do_Pelourinho_Salvador_2019-9748.jpg')} style={{ minHeight: 48, justifyContent: 'center' }}><Text style={visual.link}>Foto de abertura · Paul R. Burley · CC BY-SA 4.0</Text></Pressable>
        {licencasFontes.map(fonte => <View key={fonte.nome}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: fonteAberta === fonte.nome }} onPress={() => abrirFonte(valor => valor === fonte.nome ? '' : fonte.nome)} style={{ minHeight: 48, justifyContent: 'center' }}><Text style={visual.link}>{fonte.nome}</Text></Pressable>
          {fonteAberta === fonte.nome && <Text style={visual.meta}>{fonte.texto}</Text>}
        </View>)}
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('https://github.com/Artur-Txr/passaporte-local/blob/main/package.json')} style={{ minHeight: 48, justifyContent: 'center' }}><Text style={visual.link}>Bibliotecas utilizadas</Text></Pressable>
      </View>}
    </ScrollView>
  </SafeAreaView>;
}
