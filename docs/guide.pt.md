# Guia

O FollowGraphy compara as exportações da sua conta do Instagram: cada uma é um snapshot, um retrato dos seus seguidores e das contas que você segue, no dia em que você a pediu.

Os textos em português do Brasil foram traduzidos por Claude, uma inteligência artificial. Se você encontrar um erro ou algo que não bate, [avise](#relatar-um-problema) ou [proponha uma correção](https://github.com/mirko-pagliai/followgraphy/blob/main/CONTRIBUTING.md#translations) (em inglês).

## Abra seu primeiro snapshot

Em um computador, no navegador:

1. No Instagram, abra a [Central de Contas](https://accountscenter.instagram.com/) (em algumas contas já se chama **Conta da Meta**).
2. Escolha **Suas informações e permissões**, depois **Exportar suas informações** e **Criar exportação**.

   ![Exportar suas informações, com o botão Criar exportação (Instagram em inglês)](../img/guide/create-export.png)

3. Selecione o perfil que você quer, se aparecer mais de um, e depois **Exportar para o dispositivo**.
4. Escolha **Personalizar informações**, desmarque tudo, selecione os itens de que você precisa nesta lista e clique em **Salvar**. Entre parênteses está o nome em inglês, o das imagens, porque no seu Instagram o nome em português pode ser um pouco diferente:

   - **Seguidores e seguindo** (Followers and following), o único **obrigatório**: todas as listas, as comparações e os gráficos. Já inclui as solicitações pendentes, os melhores amigos e os favoritos.
   - **Curtidas** (Likes), opcional: quantas curtidas você deu nas publicações e nos comentários de cada conta.
   - **Comentários** (Comments), opcional: quantos comentários você deixou para cada conta.
   - **Interações com stories** (Story interactions), opcional: quantas curtidas você deu nos stories de cada conta.
   - **Insights anteriores do Instagram** (Past Instagram insights), opcional e só para contas profissionais: a página **Público**, com idade, gênero, cidades e países dos seus seguidores, e quantos começaram e deixaram de seguir você em cerca de 90 dias.

   A página é longa: **Comentários**, **Curtidas** e **Interações com stories** ficam em "Sua atividade no Instagram" (Your Instagram activity), **Seguidores e seguindo** em "Conexões" (Connections) e **Insights anteriores do Instagram** em "Informações registradas" (Logged information). Se você selecionar também outros dados, ou todos, não tem problema: o app os ignora, desde que o zip não passe de 500 MB. Mas, só com os itens de que você precisa, a exportação fica menor e pronta mais cedo.

   ![Comentários, Curtidas e Interações com stories selecionados, em Sua atividade no Instagram (Instagram em inglês)](../img/guide/activity.png)

   ![Seguidores e seguindo selecionado, em Conexões, e Insights anteriores do Instagram, em Informações registradas (Instagram em inglês)](../img/guide/connections-and-insights.png)

5. Escolha **Intervalo de datas** e selecione **Desde o início** (ou o intervalo mais amplo disponível).
6. Escolha **Formato** e selecione **JSON**.
7. Clique em **Iniciar exportação**. Quando a exportação estiver pronta, você vai receber um e-mail e encontrar o arquivo para baixar na mesma seção.

   ![Confirmação da exportação, com os itens escolhidos, Desde o início e JSON (Instagram em inglês)](../img/guide/confirm-export.png)

8. Baixe o arquivo zip no seu dispositivo, sem descompactar.
9. Clique em **Abrir arquivos** e selecione o zip.

Se faltar um item opcional, o app funciona do mesmo jeito: você simplesmente não vê aquela parte. As curtidas e os comentários aparecem nas listas, que você pode ordenar por **Mais interações**, e abrangem só o intervalo de datas da exportação.

Você tem quatro dias para baixar o arquivo. O navegador pode falar em "upload" ou "carregar": os arquivos são apenas lidos e não saem do seu dispositivo.

**O app só lê exportações em formato JSON.** Se você escolheu HTML, exporte de novo.

Se você não mudar o intervalo de datas, o Instagram exporta só o último ano.

## Abrir mais snapshots

Repita a exportação e abra o novo zip da mesma forma. Você também pode selecionar mais de um, ou arrastá-los para a página.

Se você reúne os zips em uma pasta, clique em **Abrir pasta** e selecione-a: eles são lidos todos juntos, e os snapshots que você já tem não são duplicados. Nesse caso, não mude o nome dos zips, porque o app os reconhece por ele. Se você baixou o app, já existe uma pasta para eles, *snapshots*.

Os snapshots que você abriu continuam lá na próxima vez que você abrir o app, no mesmo navegador.

## Comparar dois snapshots

Com um snapshot você vê quem não segue você de volta. **São necessários pelo menos dois para ver quem deixou de seguir você**, então repita a exportação sempre que quiser saber o que mudou.

O app compara o último snapshot com o anterior. Para escolher outros, use **Snapshot** e **Comparar com**, acima das listas. Em uma tela pequena, abra primeiro **Listas e snapshots**.

Clique em um nome de usuário para ver o histórico dele em todos os seus snapshots.

## Onde ficam os seus dados

Os snapshots, os marcadores e as configurações ficam salvos no navegador que você está usando, e em nenhum outro lugar.

**Cada navegador tem os próprios dados.** Você não vai encontrá-los em outro navegador, em outro perfil do mesmo navegador nem em outro dispositivo. O app online e uma cópia baixada também não os compartilham. Para levá-los com você:

1. No primeiro, abra **Marcadores** e clique em **Exportar marcadores**.
2. No outro, abra os mesmos zips e o arquivo de marcadores que você acabou de exportar.

Em uma janela anônima, os dados são perdidos quando você a fecha.

Se os dados do navegador forem apagados:

- **Os snapshots** voltam quando você abre os zips de novo, então guarde-os.
- **Os marcadores** só voltam se você os exportou. Deixe o arquivo na mesma pasta dos zips: ele é lido junto com eles. Se houver vários arquivos, para cada conta vale a alteração mais recente.

Para recomeçar do zero, abra **Marcadores** e clique em **Remover todos**: os marcadores e as notas da conta exibida são perdidos, e os arquivos de marcadores antigos não os trazem de volta. Depois exporte os marcadores de novo: se mais tarde os dados do navegador forem apagados, é o novo arquivo que os mantém removidos.

## Privacidade

- **Seus dados não são enviados a lugar nenhum.** O app lê os zips no seu dispositivo. Não exige criar uma conta, não coleta estatísticas nem rastreia você, e o navegador bloqueia as conexões dele com qualquer servidor.
- **Ele nunca entra no Instagram** e nunca pede sua senha. No zip, lê apenas as listas de seguidores, de contas que você segue, que deixou de seguir há pouco tempo, de solicitações pendentes, de melhores amigos e de favoritos e, se você os exportou, os insights sobre o público e as suas curtidas e comentários. As curtidas e os comentários são apenas contados, para cada conta das listas: o conteúdo deles não é salvo.
- **Se você usa o app online,** a página vem do GitHub, que recebe o seu endereço IP como qualquer site. Seus zips não são enviados para lá.
- **Os links só abrem quando você clica neles.** A partir daí você está em outro site, como o Instagram ou o GitHub.

Do que o app não pode proteger você:

- Os dados salvos não são criptografados: quem puder usar o seu perfil do navegador pode vê-los. O mesmo vale para os zips, os arquivos de marcadores e as listas exportadas.
- Extensões do navegador com permissão para ler a página também podem ver os seus dados. Em uma cópia baixada, elas precisam de acesso aos arquivos locais.
- Se você usa uma cópia baixada, o navegador pode permitir que outras páginas locais leiam o mesmo armazenamento: abra só arquivos HTML locais em que você confia.

Os zips, o arquivo de marcadores e as listas exportadas também contêm nomes de usuário de outras pessoas: cuidado com onde você os copia.

## Limites

- Contas desativadas podem aparecer entre as que deixaram de seguir você: a exportação não permite diferenciá-las.
- Os gráficos usam um só snapshot, e uma exportação contém apenas as contas que ainda estão lá: quem seguiu você e depois deixou de seguir não é contado.
- As mudanças de nome de usuário são deduzidas da data em que uma conta começou a seguir, então precisam da sua confirmação.
- O app funciona em versões recentes do Chrome, do Brave e do Firefox em um computador.

## Relatar um problema

Algo não funciona ou você tem uma ideia? [Abra uma issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): você só precisa de uma conta gratuita do GitHub.

- **Escreva apenas em inglês.** Issues em outros idiomas não serão consideradas.
- Veja antes as [issues existentes](https://github.com/mirko-pagliai/followgraphy/issues): a sua pode já estar lá.
- Diga o que você fez, o que esperava e o que aconteceu.
- Informe o navegador, o dispositivo e a versão do app, que aparece no fim da página.
- **Nunca anexe a sua exportação do Instagram nem o seu arquivo de marcadores**, e oculte os nomes de usuário nas capturas de tela: as issues são públicas, e esses arquivos contêm dados pessoais, também de outras pessoas.
