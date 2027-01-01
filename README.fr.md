# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

[English](README.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français**

Montre comment vos followers Instagram évoluent au fil du temps, à partir des fichiers zip que vous obtenez avec « Exporter vos informations » sur Instagram.

*FollowGraphy* fonctionne entièrement dans votre navigateur : elle n’envoie vos données nulle part et les garde sur votre appareil. Il n’y a rien à installer, pas d’inscription ni de compte à créer, et elle n’utilise pas les identifiants de votre compte Instagram (voir [Confidentialité](#confidentialité)).

*FollowGraphy* est née parce que beaucoup de sites et d’apps semblables n’offrent gratuitement que les fonctions de base et font payer les autres, peuvent vous demander de leur envoyer vos données et ne traitent qu’un ou deux instantanés à la fois. Ici, toutes les fonctions sont gratuites, vos données ne quittent pas votre appareil, et vous pouvez conserver autant d’instantanés que vous le souhaitez et les comparer entre eux.

Elle est gratuite et open source : tout le monde peut l’utiliser, l’étudier, la modifier et la partager, selon la [licence MIT](LICENSE).

***FollowGraphy* n’est pas affiliée à Instagram ni à Meta.**

![Résumé avec des données inventées (app en anglais)](docs/screenshot-en.png)

## Fonctions

- **Listes :** qui ne vous suit pas en retour, qui vous ne suivez pas en retour, mutuels, demandes en attente. Dans chaque liste, vous pouvez chercher, trier et filtrer par marqueur et, dans « Ne suivent pas en retour », masquer les comptes que vous suivez depuis peu. Une étiquette indique qui fait partie de vos ami(e)s proches ou de vos favoris sur Instagram.
- **Comparaison de deux instantanés :** qui ne vous suit plus, nouveaux followers, qui vous suit à nouveau, qui vous ne suivez plus.
- **Historique d’un compte :** cliquez sur un nom d’utilisateur pour voir quand ce compte vous a suivi, quand il a cessé de le faire et s’il est revenu, d’après tous vos instantanés. Quand le jour exact n’est pas connu, vous voyez les deux instantanés entre lesquels cela s’est produit.
- **Évolution :** deux graphiques. Combien de jours les comptes mettent à vous suivre en retour, pour savoir combien de temps attendre avant de décider que quelqu’un ne le fera pas, et les nouveaux followers par semaine ou par mois.
- **Vos j’aime et commentaires :** combien vous en avez laissé à chaque compte, si vous les exportez aussi, pour savoir qui vous manquerait avant de cesser de le suivre. Vous pouvez aussi trier les listes en fonction de ceux-ci.
- **Audience :** âge, genre, villes et pays de vos followers, et combien vous en avez gagné et perdu en 90 jours environ. Seulement pour les comptes professionnels qui exportent aussi leurs statistiques.
- **Marqueurs :** liste blanche, à ne plus suivre, plus tard, désactivé, et une note libre. « À ne plus suivre » est vérifié à chaque nouvel instantané, et l’app vous avertit si un compte de la liste blanche cesse de vous suivre. Vous pouvez sélectionner plusieurs comptes, ou tous ceux qui correspondent à la recherche et aux filtres, et les marquer ensemble.
- **Exportation en CSV :** chaque liste peut être enregistrée dans un fichier pour Excel et d’autres tableurs, avec le lien du profil, la date, le marqueur et la note. Il contient tous les comptes qui correspondent à la recherche et aux filtres.
- **Changements de nom :** l’app les propose ; si vous confirmez, le marqueur passe au nouveau nom d’utilisateur.
- **Langues :** anglais, italien, espagnol, portugais du Brésil, allemand et français. Par défaut, l’app suit la langue du navigateur, ou vous pouvez en choisir une dans le menu. Les textes en italien sont de Mirko Pagliai, l’auteur ; ceux en espagnol, portugais, allemand et français ont été traduits par Claude, une intelligence artificielle. Si vous trouvez une erreur ou une incohérence, voir [Problèmes et suggestions](#problèmes-et-suggestions).
- **Thème clair et sombre :** celui de votre système, ou celui que vous choisissez.

![Comptes qui ne suivent pas en retour, avec des données inventées (app en anglais)](docs/screenshot-list-en.png)

![Évolution, avec des données inventées (app en anglais)](docs/screenshot-trends-en.png)

## Pour commencer

**Ouvrez [*FollowGraphy*](https://mirko-pagliai.github.io/followgraphy/fr.html)** et suivez les étapes de la page. Le [guide](docs/guide.fr.md), que vous trouverez aussi là-bas, montre comment exporter vos données depuis Instagram. **Choisissez le format JSON :** c’est le seul que l’app lit.

Le seul élément obligatoire de l’exportation est **Followers et suivi(e)s**. Les autres sont [facultatifs](docs/guide.fr.md#ouvrez-votre-premier-instantané) : sans eux, vous ne voyez simplement pas les parties qui en dépendent.

- **J’aime**, **Commentaires** et **Interactions avec les stories** ajoutent à chaque compte vos j’aime et vos commentaires.
- **Anciennes statistiques Instagram** ajoute la page **Audience**, pour les comptes professionnels.

Si l’exportation contient aussi d’autres données, ce n’est pas un problème : *FollowGraphy* les ignore.

Si vous préférez une copie sur votre ordinateur, qui fonctionne aussi hors ligne :

1. Ouvrez les [versions publiées](https://github.com/mirko-pagliai/followgraphy/releases) et, sous « Assets » de la plus récente, téléchargez le zip dont le nom commence par `followgraphy-`. Prenez le zip de la version, pas le code source : il y manque les bibliothèques, qu’il faut installer avec `npm install` (voir [CONTRIBUTING.md](CONTRIBUTING.md), en anglais).
2. Décompressez-le et double-cliquez sur `index.html`.
3. Pour garder ensemble tous vos zips Instagram, mettez-les dans le dossier `snapshots`, prévu pour cela, et sélectionnez-le avec **Ouvrir un dossier**.

Le site et la copie téléchargée conservent des données séparées : ce que vous ouvrez dans l’un n’apparaît pas dans l’autre.

## Confidentialité

*FollowGraphy* travaille uniquement sur votre appareil : elle n’envoie rien, ne recueille pas de statistiques, ne vous suit pas à la trace et ne demande jamais votre mot de passe Instagram. La [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) dans `index.html` fait que le navigateur bloque les connexions à tout serveur.

Le guide explique aussi [ce contre quoi elle ne peut pas vous protéger](docs/guide.fr.md#confidentialité).

## Problèmes et suggestions

Quelque chose ne fonctionne pas, ou vous avez une idée ? Voir [comment le signaler](docs/guide.fr.md#signaler-un-problème), uniquement en anglais. **Ne joignez jamais votre exportation Instagram ni votre fichier de marqueurs :** les issues sont publiques.

Vous voulez aider pour le code ou les traductions ? Voir [CONTRIBUTING.md](CONTRIBUTING.md) (en anglais).

## Licence

*FollowGraphy* est un logiciel gratuit et open source, distribué sous [licence MIT](LICENSE). Vous pouvez l’utiliser, le modifier et le redistribuer, y compris à des fins commerciales, à condition de conserver la mention de copyright et la licence. Il est fourni sans aucune garantie.

L’app utilise des bibliothèques tierces, elles aussi open source, qui se trouvent dans le dossier `lib` de la copie téléchargée : Bootstrap, Bootstrap Icons, jQuery (slim) et JSZip, chacune avec sa propre licence.
