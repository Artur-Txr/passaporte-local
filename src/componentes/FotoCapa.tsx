import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { enquadrarCapa, type FocoCapa } from '../lib/capaVisita';

export const alturaFotoCapa = 202;

export default function FotoCapa({ uri, foco = 50, descricao, altura = alturaFotoCapa, onError }: {
  uri: string;
  foco?: FocoCapa;
  descricao?: string;
  altura?: number;
  onError?: () => void;
}) {
  const [largura, setLargura] = useState(0);
  const [imagem, setImagem] = useState<{ uri: string; proporcao: number }>();

  useEffect(() => {
    let ativo = true;
    Image.getSize(uri, (width, height) => {
      if (ativo && width > 0 && height > 0) setImagem({ uri, proporcao: width / height });
    }, () => {});
    return () => { ativo = false; };
  }, [uri]);

  const quadro = largura > 0 && imagem?.uri === uri
    ? enquadrarCapa(largura, altura, imagem.proporcao, foco)
    : StyleSheet.absoluteFill;

  return <View pointerEvents="none" onLayout={({ nativeEvent }) => setLargura(nativeEvent.layout.width)} style={[styles.area, { height: altura }]}>
    <Image source={{ uri }} resizeMode="cover" accessible={!!descricao} accessibilityLabel={descricao} onError={onError}
      style={[styles.foto, quadro]} />
  </View>;
}

const styles = StyleSheet.create({
  area: { overflow: 'hidden' },
  foto: { position: 'absolute' },
});
