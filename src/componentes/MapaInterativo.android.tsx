import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useCallback, useEffect, useRef, useState } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { coordenadasValidas } from '../lib/mapa';
import MapaOpenStreetMap, { type PropsMapa } from './MapaOpenStreetMap';

const visaoBrasil = { center: { latitude: -14, longitude: -52 }, zoom: 4 };
const margemMapa = { top: 48, right: 48, bottom: 48, left: 48 };
const usarGoogle = Constants.executionEnvironment === ExecutionEnvironment.StoreClient
  || Constants.expoConfig?.extra?.mapaGoogleAndroid === true;

export default function MapaInterativo(props: PropsMapa) {
  const [usarMapaAlternativo, setUsarMapaAlternativo] = useState(!usarGoogle);
  const mostrarMapaAlternativo = useCallback(() => setUsarMapaAlternativo(true), []);
  if (usarMapaAlternativo) return <MapaOpenStreetMap {...props} />;
  return <MapaGoogle {...props} onFalha={mostrarMapaAlternativo} />;
}

function MapaGoogle({ marcadores, editavel, pontoSelecionado, onEscolher, onVisita, onFalha }: PropsMapa & {
  onFalha: () => void;
}) {
  const mapa = useRef<MapView>(null);
  const [pronto, setPronto] = useState(false);
  const [temLayout, setTemLayout] = useState(false);
  const [carregou, setCarregou] = useState(false);
  const pontos = editavel && pontoSelecionado !== undefined
    ? (pontoSelecionado ? [{ ...pontoSelecionado, id: 'local', titulo: 'Local da visita' }] : [])
    : marcadores;

  useEffect(() => {
    if (carregou) return;
    const espera = setTimeout(onFalha, 12000);
    return () => clearTimeout(espera);
  }, [carregou, onFalha]);

  useEffect(() => {
    if (!pronto || !temLayout) return;
    const locais = marcadores.filter(coordenadasValidas);
    if (locais.length > 1) {
      mapa.current?.fitToCoordinates(locais, { edgePadding: margemMapa, animated: true });
    } else if (locais.length === 1) {
      mapa.current?.animateCamera({ center: locais[0], zoom: 15 });
    } else if (!editavel) {
      mapa.current?.animateCamera(visaoBrasil);
    }
  }, [pronto, temLayout, marcadores, editavel]);

  return <MapView
    ref={mapa}
    provider={PROVIDER_GOOGLE}
    style={{ flex: 1 }}
    initialCamera={{ ...visaoBrasil, pitch: 0, heading: 0 }}
    onMapReady={() => setPronto(true)}
    onMapLoaded={() => setCarregou(true)}
    onLayout={({ nativeEvent: { layout } }) => setTemLayout(layout.width > 0 && layout.height > 0)}
    onPress={editavel ? ({ nativeEvent: { coordinate } }) => {
      if (coordenadasValidas(coordinate)) onEscolher?.(coordinate);
    } : undefined}
    moveOnMarkerPress={false}
    loadingEnabled
    toolbarEnabled={false}
  >
    {pontos.filter(coordenadasValidas).map(ponto => <Marker
      key={ponto.id}
      coordinate={ponto}
      title={ponto.titulo}
      description={onVisita ? 'Ver visita' : undefined}
      onCalloutPress={onVisita ? () => onVisita(ponto.id) : undefined}
    />)}
  </MapView>;
}
