export const enquadramentosCapa = [
  { foco: 0, rotulo: 'Início' },
  { foco: 50, rotulo: 'Centro' },
  { foco: 100, rotulo: 'Fim' },
] as const;

export type FocoCapa = (typeof enquadramentosCapa)[number]['foco'];

export function enquadrarCapa(largura: number, altura: number, proporcao: number, foco: FocoCapa) {
  const larguraFoto = Math.max(largura, altura * proporcao);
  const alturaFoto = Math.max(altura, largura / proporcao);
  return {
    width: larguraFoto,
    height: alturaFoto,
    left: 0 - (larguraFoto - largura) * foco / 100,
    top: 0 - (alturaFoto - altura) * foco / 100,
  };
}
