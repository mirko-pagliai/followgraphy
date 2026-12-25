# Guide

FollowGraphy compare les exportations de votre compte Instagram : chacune est un instantané de vos followers et des comptes que vous suivez, le jour où vous l’avez demandée.

Les textes en français ont été traduits par Claude, une intelligence artificielle. Si vous trouvez une erreur ou une incohérence, [signalez-la](#signaler-un-problème) ou [proposez une correction](https://github.com/mirko-pagliai/followgraphy/blob/main/CONTRIBUTING.md#translations) (en anglais).

## Ouvrez votre premier instantané

Depuis un ordinateur, dans le navigateur :

1. Sur Instagram, ouvrez l’[Espace Comptes](https://accountscenter.instagram.com/), appelé **Compte Meta** pour certains comptes.
2. Choisissez **Vos informations et autorisations**, puis **Exporter vos informations** et **Créer une exportation**.

   ![Exporter vos informations, avec le bouton Créer une exportation (Instagram en anglais)](../img/guide/create-export.png)

3. Sélectionnez le profil voulu, s’il y en a plusieurs, puis **Exporter sur mon appareil**.
4. Choisissez **Personnaliser les informations**, décochez tout, sélectionnez ce qu’il vous faut dans cette liste et cliquez sur **Enregistrer**. Le nom anglais, celui des images, est entre parenthèses, car dans votre Instagram le nom français peut être un peu différent :

   - **Followers et suivi(e)s** (Followers and following), le seul élément **obligatoire** : toutes les listes, les comparaisons et les graphiques. Il comprend déjà les demandes en attente, les ami(e)s proches et les favoris.
   - **J’aime** (Likes), facultatif : combien de j’aime vous avez laissés sur les publications et les commentaires de chaque compte.
   - **Commentaires** (Comments), facultatif : combien de commentaires vous avez laissés à chaque compte.
   - **Interactions avec les stories** (Story interactions), facultatif : combien de j’aime vous avez laissés sur les stories de chaque compte.
   - **Anciennes statistiques Instagram** (Past Instagram insights), facultatif et réservé aux comptes professionnels : la page **Audience**, avec l’âge, le genre, les villes et les pays de vos followers, et combien ont commencé et cessé de vous suivre en 90 jours environ.

   La page est longue : **Commentaires**, **J’aime** et **Interactions avec les stories** se trouvent dans « Votre activité Instagram » (Your Instagram activity), **Followers et suivi(e)s** dans « Contacts » (Connections) et **Anciennes statistiques Instagram** dans « Informations enregistrées » (Logged information). Si vous sélectionnez aussi d’autres données, ou toutes, ce n’est pas un problème : l’app les ignore, tant que le zip ne dépasse pas 500 Mo. Mais avec les seuls éléments dont vous avez besoin, l’exportation est plus légère et prête plus vite.

   ![Commentaires, J’aime et Interactions avec les stories sélectionnés, dans Votre activité Instagram (Instagram en anglais)](../img/guide/activity.png)

   ![Followers et suivi(e)s sélectionné, dans Contacts, et Anciennes statistiques Instagram, dans Informations enregistrées (Instagram en anglais)](../img/guide/connections-and-insights.png)

5. Choisissez la **période** (Date range) et sélectionnez **Depuis le début** (ou la période la plus longue disponible).
6. Choisissez **Format** et sélectionnez **JSON**.
7. Cliquez sur **Commencer l’exportation**. Quand l’exportation est prête, vous recevez un e-mail et vous trouvez l’archive à télécharger dans la même section.

   ![Confirmation de l’exportation, avec les éléments choisis, Depuis le début et JSON (Instagram en anglais)](../img/guide/confirm-export.png)

8. Téléchargez l’archive zip sur votre appareil, sans la décompresser.
9. Cliquez sur **Ouvrir des fichiers** et sélectionnez le zip.

S’il manque un élément facultatif, l’app fonctionne quand même : vous ne voyez simplement pas cette partie. Les j’aime et les commentaires apparaissent dans les listes, que vous pouvez trier par **Plus d’interactions**, et ne concernent que la période de l’exportation.

Vous avez quatre jours pour télécharger l’archive. Le navigateur parlera peut-être d’« importer » ou de « charger » des fichiers : ils sont seulement lus et restent sur votre appareil.

**L’app ne lit que les exportations au format JSON.** Si vous avez choisi HTML, refaites l’exportation.

Si vous ne changez pas la période, Instagram n’exporte que la dernière année.

## Ouvrir d’autres instantanés

Refaites l’exportation et ouvrez le nouveau zip de la même manière. Vous pouvez aussi en sélectionner plusieurs, ou les faire glisser sur la page.

Si vous rassemblez les zips dans un dossier, cliquez sur **Ouvrir un dossier** et sélectionnez-le : ils sont lus tous ensemble, et les instantanés que vous avez déjà ne sont pas dupliqués. Dans ce cas, ne renommez pas les zips, car l’app les reconnaît à leur nom. Si vous avez téléchargé l’app, il existe déjà un dossier pour eux, *snapshots*.

Les instantanés que vous avez ouverts sont toujours là la prochaine fois que vous ouvrez l’app, dans le même navigateur.

## Comparer deux instantanés

Avec un instantané, vous voyez qui ne vous suit pas en retour. **Il en faut au moins deux pour voir qui ne vous suit plus** : refaites donc l’exportation chaque fois que vous voulez savoir ce qui a changé.

L’app compare le dernier instantané avec le précédent. Pour en choisir d’autres, utilisez **Instantané** et **Comparer avec**, au-dessus des listes. Sur un petit écran, ouvrez d’abord **Listes et instantanés**.

Cliquez sur un nom d’utilisateur pour voir son historique dans tous vos instantanés.

## Où sont vos données

Les instantanés, les marqueurs et les réglages sont enregistrés dans le navigateur que vous utilisez, et nulle part ailleurs.

**Chaque navigateur a ses propres données.** Vous ne les trouverez pas dans un autre navigateur, dans un autre profil du même navigateur ni sur un autre appareil. L’app en ligne et une copie téléchargée ne les partagent pas non plus. Pour les emporter :

1. Dans le premier, ouvrez **Marqueurs** et cliquez sur **Exporter les marqueurs**.
2. Dans l’autre, ouvrez les mêmes zips et le fichier de marqueurs que vous venez d’exporter.

Dans une fenêtre privée, les données sont perdues à la fermeture.

Si les données du navigateur sont effacées :

- **Les instantanés** reviennent quand vous ouvrez à nouveau les zips : gardez-les donc.
- **Les marqueurs** ne reviennent que si vous les avez exportés. Gardez le fichier dans le même dossier que les zips : il est lu avec eux. S’il y a plusieurs fichiers, c’est la modification la plus récente qui compte pour chaque compte.

Pour repartir de zéro, ouvrez **Marqueurs** et cliquez sur **Tout retirer** : les marqueurs et les notes du compte affiché sont perdus, et les anciens fichiers de marqueurs ne les font pas revenir. Exportez ensuite à nouveau les marqueurs : si les données du navigateur sont effacées plus tard, c’est le nouveau fichier qui fait qu’ils restent retirés.

## Confidentialité

- **Vos données ne sont envoyées nulle part.** L’app lit les zips sur votre appareil. Il n’y a pas de compte à créer, pas de statistiques ni de suivi, et le navigateur bloque ses connexions à tout serveur.
- **Elle ne se connecte jamais à Instagram** et ne demande jamais votre mot de passe. Dans le zip, elle ne lit que les listes des followers, des comptes suivis, de ceux que vous avez récemment cessé de suivre, des demandes en attente, des ami(e)s proches et des favoris et, si vous les avez exportés, les statistiques d’audience, vos j’aime et vos commentaires. Les j’aime et les commentaires sont seulement comptés, pour chaque compte des listes : leur contenu n’est pas enregistré.
- **Si vous l’utilisez en ligne,** la page vient de GitHub, qui reçoit votre adresse IP comme n’importe quel site. Vos zips n’y sont pas envoyés.
- **Les liens ne s’ouvrent que si vous cliquez dessus.** À partir de là, vous êtes sur un autre site, comme Instagram ou GitHub.

Ce contre quoi l’app ne peut pas vous protéger :

- Les données enregistrées ne sont pas chiffrées : toute personne qui peut utiliser votre profil de navigateur peut les voir. Il en va de même pour vos zips, les fichiers de marqueurs et les listes exportées.
- Les extensions du navigateur autorisées à lire la page peuvent aussi voir vos données. Pour une copie téléchargée, elles ont besoin d’accéder aux fichiers locaux.
- Si vous utilisez une copie téléchargée, le navigateur peut laisser d’autres pages locales lire le même espace de stockage : n’ouvrez que des fichiers HTML locaux de confiance.

Les zips, le fichier de marqueurs et les listes exportées contiennent aussi les noms d’utilisateur d’autres personnes : faites attention à l’endroit où vous les copiez.

## Limites

- Des comptes désactivés peuvent apparaître parmi ceux qui ne vous suivent plus : l’exportation ne permet pas de les distinguer.
- Les graphiques utilisent un seul instantané, et une exportation ne contient que les comptes encore présents : ceux qui vous ont suivi puis ont cessé de le faire ne sont pas comptés.
- Les changements de nom d’utilisateur sont déduits de la date de suivi : ils demandent donc votre confirmation.
- L’app fonctionne dans les versions récentes de Chrome, Brave et Firefox sur ordinateur.

## Signaler un problème

Quelque chose ne fonctionne pas, ou vous avez une idée ? [Ouvrez une issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose) : il suffit d’un compte GitHub gratuit.

- **Écrivez uniquement en anglais.** Les issues dans d’autres langues ne seront pas prises en compte.
- Regardez d’abord les [issues existantes](https://github.com/mirko-pagliai/followgraphy/issues) : la vôtre y est peut-être déjà.
- Dites ce que vous avez fait, ce que vous attendiez et ce qui s’est passé.
- Indiquez votre navigateur, votre appareil et la version de l’app, affichée en bas de la page.
- **Ne joignez jamais votre exportation Instagram ni votre fichier de marqueurs**, et masquez les noms d’utilisateur dans les captures d’écran : les issues sont publiques, et ces fichiers contiennent des données personnelles, y compris sur d’autres personnes.
