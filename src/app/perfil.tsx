import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AtalhosPessoais from '../componentes/AtalhosPessoais';
import Avatar from '../componentes/Avatar';
import BilheteResumoPassaporte from '../componentes/BilheteResumoPassaporte';
import BotaoNotificacoes from '../componentes/BotaoNotificacoes';
import CartaoCidade from '../componentes/CartaoCidade';
import { Dialogo, NavegacaoInferior, cores, visual } from '../componentes/Design';
import Icone from '../componentes/Icone';
import Text from '../componentes/Texto';
import usePerfilAtual from '../componentes/usePerfilAtual';
import { useAutenticacao } from '../contextos/AutenticacaoContext';
import { useVisitas } from '../contextos/VisitasContext';
import { agruparCidades } from '../lib/cidades';
import { compararDatasVisitas } from '../lib/formatacaoData';
import { paleta } from '../lib/paleta';

export default function Perfil() {
  const perfilAtual = usePerfilAtual();
  const { emailPendente } = useLocalSearchParams<{ emailPendente?: string }>();
  const { sessao, carregando, sair } = useAutenticacao();
  const { visitas, erro, recarregarVisitas } = useVisitas();
  const [saindo, setSaindo] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [falha, setFalha] = useState('');
  const emAndamento = useRef(false);
  const cidades = useMemo(() => agruparCidades([...visitas].sort((a, b) => compararDatasVisitas(b.data, a.data))), [visitas]);

  if (carregando) return <SafeAreaView style={visual.screen}><ActivityIndicator color={paleta.petroleo} /></SafeAreaView>;
  if (!sessao) return <Redirect href="/login" />;

  const usuarioId = sessao.user.id;
  const nomeDaConta = sessao.user.user_metadata.nome;
  const nome = perfilAtual?.nome ?? (typeof nomeDaConta === 'string' ? nomeDaConta : 'Viajante');

  async function encerrar() {
    if (emAndamento.current) return;
    emAndamento.current = true;
    setSaindo(true);
    setFalha('');
    try { await sair(); }
    catch { setFalha('Não foi possível sair. Confira sua conexão.'); }
    finally {
      emAndamento.current = false;
      setSaindo(false);
      setConfirmar(false);
    }
  }

  return (
    <SafeAreaView style={visual.screen}>
      <ScrollView contentContainerStyle={visual.content}>
        <View style={estilos.topo}>
          <Text accessibilityRole="header" style={[visual.title, estilos.preencher]}>Meu perfil</Text>
          <BotaoNotificacoes />
        </View>
        <View style={estilos.identidade}>
          <View style={estilos.pessoa}>
            <Avatar nome={nome} caminho={perfilAtual?.avatar_path} tamanho={80} />
            <View style={estilos.preencher}>
              <Text style={estilos.nome}>{nome}</Text>
              <Pressable accessibilityRole="button" onPress={() => router.push('/editar-perfil')}
                style={({ pressed }) => [estilos.editar, pressed && estilos.pressionado]}>
                <Icone nome="editar" tamanho={17} />
                <Text style={estilos.editarTexto}>Editar perfil</Text>
              </Pressable>
            </View>
          </View>
          {!!perfilAtual?.bio && <Text style={estilos.bio}>{perfilAtual.bio}</Text>}
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/perfil-publico', params: { id: usuarioId } })}
            style={({ pressed }) => [estilos.verPublico, pressed && estilos.pressionado]}>
            <Icone nome="mundo" tamanho={20} />
            <Text style={[estilos.acaoTexto, estilos.preencher]}>Ver perfil público</Text>
            <Icone nome="proximo" tamanho={17} cor={paleta.suave} />
          </Pressable>
        </View>
        <BilheteResumoPassaporte visitas={visitas.length} cidades={cidades.length}
          abrirVisitas={() => router.push('/visitas')}
          abrirCidades={() => router.push('/cidade')} />
        {!!erro && <Pressable accessibilityRole="button" onPress={recarregarVisitas}>
          <Text accessibilityLiveRegion="polite" style={visual.subtitle}>Não foi possível atualizar suas visitas. Toque para tentar novamente.</Text>
        </Pressable>}
        <AtalhosPessoais />
        <View style={estilos.secao}>
          <Text accessibilityRole="header" style={visual.section}>Cidades no passaporte</Text>
          {cidades.length ? cidades.map((cidade) => <CartaoCidade key={cidade.chave} cidade={cidade} />)
            : <Text style={visual.subtitle}>Suas cidades aparecem depois da primeira visita.</Text>}
        </View>
        <View style={estilos.secao}>
          <Text accessibilityRole="header" style={visual.section}>Minha conta</Text>
          {emailPendente === '1' && <Text accessibilityLiveRegion="polite" style={visual.subtitle}>
            Confira sua caixa de entrada para confirmar a mudança de e-mail.
          </Text>}
          <View style={estilos.conta}>
            <View style={estilos.linhaConta}>
              <Icone nome="email" tamanho={20} />
              <View style={estilos.preencher}>
                <Text style={visual.meta}>E-mail</Text>
                <Text style={estilos.email}>{sessao.user.email ?? 'Não informado'}</Text>
              </View>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/sobre')}
              style={({ pressed }) => [estilos.linhaConta, estilos.divisor, pressed && estilos.pressionado]}>
              <Icone nome="informacao" tamanho={20} />
              <Text style={[estilos.acaoTexto, estilos.preencher]}>Sobre o aplicativo</Text>
              <Icone nome="proximo" tamanho={17} cor={paleta.suave} />
            </Pressable>
            <Pressable accessibilityRole="button" disabled={saindo} onPress={() => setConfirmar(true)}
              style={({ pressed }) => [estilos.linhaConta, estilos.divisor, (pressed || saindo) && estilos.pressionado]}>
              <Icone nome="sair" tamanho={20} cor={cores.laranja} />
              <Text style={[estilos.acaoTexto, estilos.sair]}>{saindo ? 'Saindo…' : 'Sair da conta'}</Text>
            </Pressable>
          </View>
          {!!falha && <Text accessibilityRole="alert" style={estilos.sair}>{falha}</Text>}
        </View>
      </ScrollView>
      <NavegacaoInferior ativa="perfil" />
      <Modal visible={confirmar} transparent animationType="fade" onRequestClose={() => !saindo && setConfirmar(false)}>
        <View style={visual.overlay}>
          <Dialogo>
            <Text style={[visual.section, estilos.central]} accessibilityRole="header">Sair da conta?</Text>
            <Text style={[visual.subtitle, estilos.central]}>Você precisará entrar novamente para acessar seu passaporte.</Text>
            <Pressable accessibilityRole="button" disabled={saindo} onPress={() => setConfirmar(false)} style={visual.button}>
              <Text style={visual.buttonText}>Cancelar</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={saindo} onPress={encerrar} style={[visual.button, estilos.confirmarSair]}>
              <Text style={visual.buttonText}>{saindo ? 'Saindo…' : 'Sair'}</Text>
            </Pressable>
          </Dialogo>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  topo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  preencher: { flex: 1, minWidth: 0 },
  identidade: { marginTop: 14, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: paleta.borda, backgroundColor: '#FFF' },
  pessoa: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  nome: { color: paleta.tinta, fontSize: 22, fontWeight: '800' },
  editar: { alignSelf: 'flex-start', maxWidth: '100%', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5 },
  editarTexto: { color: paleta.petroleo, flexShrink: 1, fontSize: 13, fontWeight: '700' },
  bio: { color: paleta.tinta, fontSize: 14, lineHeight: 21, marginTop: 10 },
  verPublico: { minHeight: 44, marginTop: 12, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12,
    backgroundColor: paleta.claro, flexDirection: 'row', alignItems: 'center', gap: 7 },
  acaoTexto: { color: paleta.petroleo, fontSize: 14, fontWeight: '700' },
  pressionado: { opacity: 0.7 },
  secao: { gap: 9, marginTop: 22 },
  conta: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: paleta.borda, overflow: 'hidden' },
  linhaConta: { minHeight: 52, paddingHorizontal: 12, paddingVertical: 9, gap: 10, flexDirection: 'row', alignItems: 'center' },
  divisor: { borderTopWidth: 1, borderTopColor: paleta.borda },
  email: { color: paleta.tinta, fontSize: 14, marginTop: 3 },
  sair: { color: cores.laranja, flexShrink: 1 },
  confirmarSair: { backgroundColor: cores.laranja },
  central: { textAlign: 'center' },
});
