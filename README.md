# Passaporte Local

Criei o Passaporte Local para guardar as fotos e as lembranças dos lugares que conheço. Cada passeio pode ser registrado com nome, cidade, data, fotos e um ponto no mapa. A ideia do passaporte aparece nos carimbos que o app mostra ao guardar uma visita.

O projeto foi desenvolvido na disciplina de Desenvolvimento Mobile do curso de Sistemas de Informação da UniRios.

## O que dá para fazer

- Registrar, editar e excluir visitas. Cada passeio pode ter até cinco fotos, uma capa e uma lembrança escrita.
- Buscar visitas por lugar ou cidade, filtrar por categoria e consultar os passeios no mapa.
- Explorar as visitas da comunidade, abrir perfis, curtir e comentar.
- Salvar lugares na lista **Quero conhecer** e receber notificações sobre interações nas próprias publicações.
- Criar conta, editar o perfil com foto e bio e recuperar a senha.

## Como o app foi feito

| Tecnologia | Uso no projeto |
| --- | --- |
| React Native e Expo SDK 57 | Interface e execução do aplicativo no celular. |
| TypeScript e Expo Router | Tipagem do código e navegação entre telas. |
| Supabase Auth, PostgreSQL e Storage | Login, registros das visitas e da comunidade, fotos e avatares. |
| Leaflet e OpenStreetMap | Mapa e marcadores das visitas. |
| Photon e Expo Location | Busca de lugares por nome ou endereço e uso da localização atual. |

As telas ficam em `src/app/`. Os componentes compartilhados estão em `src/componentes/` e as operações de dados ficam em `src/servicos/`. A pasta `supabase/` reúne os scripts do banco.

Cada visita pertence a um perfil. Curtidas, comentários e favoritos se ligam à visita e a quem interagiu com ela. As visitas podem ser consultadas por contas conectadas e só o autor pode editá-las. As fotos ficam no Storage e os rascunhos de texto ficam no aparelho.

## Como executar

1. Instale o Node.js 24 e rode `npm ci` na pasta do projeto.
2. Copie `.env.example` para `.env.local` e preencha `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_KEY` com a URL e a chave pública do seu projeto Supabase.
3. Rode `npm start -- --lan`. Com o celular e o computador na mesma rede, escaneie o QR code no Expo Go compatível com o SDK 57.

No Windows, também dá para usar `Iniciar-Celular-WiFi.cmd`, `Iniciar-BlueStacks.cmd` ou `Iniciar-PC.cmd`.

Se estiver criando um banco do zero, aplique os arquivos de `supabase/migrations/` em ordem. Depois execute, dentro de `supabase/`, os scripts `comunidade-social.sql`, `perfis-publicos-e-categorias.sql`, `resumo-viajante.sql`, `busca-lugares.sql`, `favoritos-notificacoes-localizacao.sql` e `sincronizar-nome-perfil.sql`, nessa ordem.

## Protótipo

A primeira versão das telas foi montada em HTML, CSS e JavaScript e está publicada no GitHub Pages. As fotos de exemplo e seus créditos ficam na pasta do protótipo. [Abrir o protótipo](https://artur-txr.github.io/passaporte-local/).
