# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

[English](README.md) · [Italiano](README.it.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md)

Mostra como seus seguidores do Instagram mudam com o tempo, a partir dos arquivos zip que você obtém em "Exportar suas informações" do Instagram.

O *FollowGraphy* funciona inteiramente no seu navegador: não envia seus dados a lugar nenhum e os mantém no seu dispositivo. Não exige instalação, cadastro nem a criação de uma conta, e não usa as credenciais da sua conta do Instagram (veja [Privacidade](#privacidade)).

O *FollowGraphy* nasceu porque muitos sites e apps parecidos oferecem de graça só as funções básicas e cobram pelas outras, podem pedir que você envie seus dados e trabalham com um ou dois snapshots por vez. Aqui todas as funções são gratuitas, seus dados não saem do seu dispositivo e você pode guardar quantos snapshots quiser e compará-los entre si.

É gratuito e de código aberto: qualquer pessoa pode usar, estudar, modificar e compartilhar o app, de acordo com a [licença MIT](LICENSE).

**O *FollowGraphy* não tem ligação com o Instagram nem com a Meta.**

![Resumo com dados inventados (app em inglês)](docs/screenshot-en.png)

## Funções

- **Listas:** quem não segue você de volta, quem você não segue de volta, mútuos, solicitações pendentes. Em cada lista você pode buscar, ordenar e filtrar por marcador e, em "Não seguem de volta", ocultar as contas que você segue há pouco tempo. Uma etiqueta mostra quem está entre seus melhores amigos ou favoritos no Instagram.
- **Comparação entre dois snapshots:** quem deixou de seguir você, novos seguidores, quem voltou a seguir você, quem você não segue mais.
- **Histórico de uma conta:** clique em um nome de usuário para ver quando aquela conta começou a seguir você, quando deixou de seguir e se voltou, com base em todos os seus snapshots. Quando não se sabe o dia exato, você vê os dois snapshots entre os quais aconteceu.
- **Evolução:** dois gráficos. Quantos dias as contas levam para seguir você de volta, para saber quanto esperar antes de decidir que alguém não vai fazer isso, e os novos seguidores por semana ou por mês.
- **Suas curtidas e comentários:** quantos você deixou para cada conta, se também os exportar, para saber de quem você sentiria falta antes de deixar de seguir. Você também pode ordenar as listas por eles.
- **Público:** idade, gênero, cidades e países dos seus seguidores, e quantos você ganhou e perdeu em cerca de 90 dias. Só para contas profissionais que também exportam os insights.
- **Marcadores:** lista branca, para deixar de seguir, mais tarde, desativada, além de uma nota livre. "Para deixar de seguir" é verificado a cada novo snapshot, e o app avisa se uma conta da lista branca deixa de seguir você. Você pode selecionar várias contas, ou todas as que correspondem à busca e aos filtros, e marcá-las juntas.
- **Exportação em CSV:** cada lista pode ser salva em um arquivo para o Excel e outras planilhas, com link do perfil, data, marcador e nota. Ele contém todas as contas que correspondem à busca e aos filtros.
- **Mudanças de nome:** o app as sugere; se você confirmar, o marcador passa para o novo nome de usuário.
- **Idiomas:** inglês, italiano, espanhol, português do Brasil, alemão e francês. Por padrão o app segue o idioma do navegador, ou você pode escolher um no menu. Os textos em italiano são de Mirko Pagliai, o autor; os textos em espanhol, português, alemão e francês foram traduzidos por Claude, uma inteligência artificial. Se você encontrar um erro ou algo que não bate, veja [Problemas e sugestões](#problemas-e-sugestões).
- **Tema claro e escuro:** o do seu sistema, ou o que você escolher.

![Contas que não seguem de volta, com dados inventados (app em inglês)](docs/screenshot-list-en.png)

![Evolução, com dados inventados (app em inglês)](docs/screenshot-trends-en.png)

## Primeiros passos

**Abra o [*FollowGraphy*](https://mirko-pagliai.github.io/followgraphy/pt.html)** e siga os passos na página. O [guia](docs/guide.pt.md), que você também encontra lá, mostra como exportar seus dados do Instagram. **Escolha o formato JSON:** é o único que o app lê.

O único item obrigatório da exportação é **Seguidores e seguindo**. Os outros são [opcionais](docs/guide.pt.md#abra-seu-primeiro-snapshot): sem eles, você simplesmente não vê as partes que dependem deles.

- **Curtidas**, **Comentários** e **Interações com stories** acrescentam a cada conta as suas curtidas e comentários.
- **Insights anteriores do Instagram** acrescenta a página **Público**, para contas profissionais.

Se a exportação também tiver outros dados, não tem problema: o *FollowGraphy* os ignora.

Se você prefere uma cópia no seu computador, que também funciona offline:

1. Abra as [versões publicadas](https://github.com/mirko-pagliai/followgraphy/releases) e, em "Assets" da mais recente, baixe o zip cujo nome começa com `followgraphy-`. Baixe o zip da versão, não o código-fonte: nele faltam as bibliotecas, que precisam ser instaladas com `npm install` (veja [CONTRIBUTING.md](CONTRIBUTING.md), em inglês).
2. Descompacte o zip e clique duas vezes em `index.html`.
3. Para manter juntos todos os seus zips do Instagram, coloque-os na pasta `snapshots`, que existe para isso, e selecione-a com **Abrir pasta**.

O site e a cópia baixada guardam os dados separadamente: o que você abre em um não aparece na outra.

## Privacidade

O *FollowGraphy* trabalha só no seu dispositivo: não envia nada, não coleta estatísticas, não rastreia você e nunca pede sua senha do Instagram. A [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) em `index.html` faz o navegador bloquear conexões com qualquer servidor.

O guia também explica [do que ele não pode proteger você](docs/guide.pt.md#privacidade).

## Problemas e sugestões

Algo não funciona ou você tem uma ideia? Veja [como relatar](docs/guide.pt.md#relatar-um-problema), só em inglês. **Nunca anexe a sua exportação do Instagram nem o seu arquivo de marcadores:** as issues são públicas.

Quer ajudar com código ou traduções? Veja [CONTRIBUTING.md](CONTRIBUTING.md) (em inglês).

## Licença

O *FollowGraphy* é um software gratuito e de código aberto, distribuído sob a [licença MIT](LICENSE). Você pode usá-lo, modificá-lo e redistribuí-lo, inclusive para fins comerciais, desde que mantenha o aviso de copyright e a licença. Ele é fornecido sem nenhuma garantia.

O app usa bibliotecas de terceiros, também de código aberto, que na cópia baixada ficam na pasta `lib`: Bootstrap, Bootstrap Icons, jQuery (slim) e JSZip, cada uma com a própria licença.
