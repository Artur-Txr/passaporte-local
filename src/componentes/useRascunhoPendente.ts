import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { agendarRascunho } from '../lib/filaRascunho';
import { chaveRascunhoNovaVisita, temRascunhoVisita } from '../lib/rascunhoVisita';

export default function useRascunhoPendente(usuarioId?: string) {
  const [contaComRascunho, setContaComRascunho] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    if (!usuarioId) return;
    let ativo = true;
    const chave = chaveRascunhoNovaVisita(usuarioId);
    void agendarRascunho(chave, async () => {
      const texto = await AsyncStorage.getItem(chave);
      if (ativo) setContaComRascunho(texto && temRascunhoVisita(JSON.parse(texto)) ? usuarioId : null);
    }).catch(() => { if (ativo) setContaComRascunho(null); });
    return () => { ativo = false; };
  }, [usuarioId]));

  return !!usuarioId && contaComRascunho === usuarioId;
}
