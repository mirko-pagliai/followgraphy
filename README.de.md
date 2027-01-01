# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

[English](README.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md)

Zeigt, wie sich deine Instagram-Follower im Laufe der Zeit verändern, anhand der Zip-Dateien, die du auf Instagram über „Deine Informationen exportieren“ bekommst.

*FollowGraphy* läuft vollständig in deinem Browser: Deine Daten werden nirgendwohin gesendet und bleiben auf deinem Gerät. Du musst nichts installieren, dich nicht registrieren und kein Konto anlegen, und die Zugangsdaten deines Instagram-Kontos werden nicht verwendet (siehe [Datenschutz](#datenschutz)).

*FollowGraphy* ist entstanden, weil viele ähnliche Websites und Apps nur die Grundfunktionen kostenlos anbieten und für die übrigen Geld verlangen, dich vielleicht auffordern, ihnen deine Daten zu schicken, und nur mit einem oder zwei Snapshots auf einmal arbeiten. Hier sind alle Funktionen kostenlos, deine Daten verlassen dein Gerät nicht, und du kannst beliebig viele Snapshots aufbewahren und miteinander vergleichen.

Die App ist kostenlos und Open Source: Alle dürfen sie unter der [MIT-Lizenz](LICENSE) nutzen, untersuchen, verändern und weitergeben.

***FollowGraphy* steht in keiner Verbindung zu Instagram oder Meta.**

![Übersicht mit erfundenen Daten (App auf Englisch)](docs/screenshot-en.png)

## Funktionen

- **Listen:** wer dir nicht zurückfolgt, wem du nicht zurückfolgst, gegenseitige Follower, offene Anfragen. Jede Liste kannst du durchsuchen, sortieren und nach Markierung filtern, und unter „Folgen nicht zurück“ kannst du die Konten ausblenden, denen du erst seit Kurzem folgst. Ein Hinweis zeigt, wer auf Instagram zu deinen engen Freunden oder Favoriten gehört.
- **Vergleich zweier Snapshots:** wer dir nicht mehr folgt, neue Follower, wer dir wieder folgt, wem du nicht mehr folgst.
- **Verlauf eines Kontos:** Klicke auf einen Benutzernamen, um zu sehen, wann dir dieses Konto gefolgt ist, wann es damit aufgehört hat und ob es zurückgekommen ist, anhand aller deiner Snapshots. Ist der genaue Tag nicht bekannt, siehst du die beiden Snapshots, zwischen denen es passiert ist.
- **Entwicklung:** zwei Diagramme. Wie viele Tage es dauert, bis Konten dir zurückfolgen, damit du weißt, wie lange du warten solltest, bevor du jemanden abschreibst, und neue Follower pro Woche oder Monat.
- **Deine Likes und Kommentare:** wie viele du bei jedem Konto hinterlassen hast, wenn du sie mit exportierst, damit du vor dem Entfolgen weißt, wen du vermissen würdest. Du kannst die Listen auch danach sortieren.
- **Zielgruppe:** Alter, Geschlecht, Städte und Länder deiner Follower und wie viele du in etwa 90 Tagen gewonnen und verloren hast. Nur für professionelle Konten, die auch ihre Insights exportieren.
- **Markierungen:** Whitelist, zu entfolgen, später, deaktiviert, dazu eine freie Notiz. „Zu entfolgen“ wird bei jedem neuen Snapshot überprüft, und die App warnt dich, wenn dir ein Konto auf der Whitelist nicht mehr folgt. Du kannst mehrere Konten auswählen, oder alle, die zu Suche und Filtern passen, und sie zusammen markieren.
- **CSV-Export:** Jede Liste lässt sich als Datei für Excel und andere Tabellenkalkulationen speichern, mit Profillink, Datum, Markierung und Notiz. Sie enthält alle Konten, die zu Suche und Filtern passen.
- **Namensänderungen:** Die App schlägt sie vor; wenn du sie bestätigst, gilt die Markierung für den neuen Benutzernamen.
- **Sprachen:** Englisch, Italienisch, Spanisch, brasilianisches Portugiesisch, Deutsch und Französisch. Standardmäßig richtet sich die App nach dem Browser, oder du legst im Menü eine Sprache fest. Die italienischen Texte sind von Mirko Pagliai, dem Autor; die spanischen, portugiesischen, deutschen und französischen hat Claude übersetzt, eine künstliche Intelligenz. Wenn du einen Fehler findest oder etwas nicht stimmig ist, siehe [Probleme und Vorschläge](#probleme-und-vorschläge).
- **Helles und dunkles Design:** das deines Systems oder das, das du auswählst.

![Konten, die nicht zurückfolgen, mit erfundenen Daten (App auf Englisch)](docs/screenshot-list-en.png)

![Entwicklung, mit erfundenen Daten (App auf Englisch)](docs/screenshot-trends-en.png)

## Erste Schritte

**Öffne [*FollowGraphy*](https://mirko-pagliai.github.io/followgraphy/de.html)** und folge den Schritten auf der Seite. Die [Anleitung](docs/guide.de.md), die auch dort verlinkt ist, zeigt, wie du deine Daten aus Instagram exportierst. **Wähle das JSON-Format:** Es ist das einzige, das die App liest.

Im Export ist nur **Follower und Gefolgt** erforderlich. Alles andere ist [optional](docs/guide.de.md#öffne-deinen-ersten-snapshot): Fehlt es, siehst du nur die Teile nicht, die davon abhängen.

- **„Gefällt mir“-Angaben**, **Kommentare** und **Story-Interaktionen** ergänzen bei jedem Konto deine Likes und Kommentare.
- **Frühere Instagram-Insights** ergänzt die Seite **Zielgruppe**, für professionelle Konten.

Wenn der Export auch andere Daten enthält, ist das kein Problem: *FollowGraphy* ignoriert sie.

Wenn du lieber eine Kopie auf deinem Computer hast, die auch offline funktioniert:

1. Öffne die [Releases](https://github.com/mirko-pagliai/followgraphy/releases) und lade beim neuesten unter „Assets“ die Zip-Datei herunter, deren Name mit `followgraphy-` beginnt. Nimm die Zip-Datei des Releases, nicht den Quellcode: Dort fehlen die Bibliotheken, die mit `npm install` installiert werden müssen (siehe [CONTRIBUTING.md](CONTRIBUTING.md), auf Englisch).
2. Entpacke sie und doppelklicke auf `index.html`.
3. Um alle deine Zip-Dateien von Instagram beisammenzuhalten, lege sie in den Ordner `snapshots`, der dafür gedacht ist, und wähle ihn mit **Ordner öffnen** aus.

Die Website und die heruntergeladene Kopie speichern ihre Daten getrennt: Was du in der einen öffnest, erscheint nicht in der anderen.

## Datenschutz

*FollowGraphy* arbeitet nur auf deinem Gerät: Die App sendet nichts, hat keine Statistiken und kein Tracking und fragt nie nach deinem Instagram-Passwort. Die [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) in `index.html` sorgt dafür, dass der Browser Verbindungen zu jedem Server blockiert.

Die Anleitung erklärt auch, [wovor dich die App nicht schützen kann](docs/guide.de.md#datenschutz).

## Probleme und Vorschläge

Etwas funktioniert nicht oder du hast eine Idee? Lies, [wie du es meldest](docs/guide.de.md#ein-problem-melden), nur auf Englisch. **Hänge nie deinen Instagram-Export oder deine Markierungsdatei an:** Issues sind öffentlich.

Möchtest du beim Code oder bei den Übersetzungen helfen? Siehe [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch).

## Lizenz

*FollowGraphy* ist kostenlose Open-Source-Software unter der [MIT-Lizenz](LICENSE). Du darfst sie nutzen, verändern und weitergeben, auch kommerziell, solange du den Copyright-Hinweis und die Lizenz beibehältst. Sie wird ohne jede Gewährleistung bereitgestellt.

Die App verwendet Bibliotheken von Dritten, ebenfalls Open Source, die in der heruntergeladenen Kopie im Ordner `lib` liegen: Bootstrap, Bootstrap Icons, jQuery (slim) und JSZip, jede mit ihrer eigenen Lizenz.
