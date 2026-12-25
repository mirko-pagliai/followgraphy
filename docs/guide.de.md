# Anleitung

FollowGraphy vergleicht die Exporte deines Instagram-Kontos: Jeder ist ein Snapshot, eine Momentaufnahme deiner Follower und der Konten, denen du folgst, an dem Tag, an dem du ihn angefordert hast.

Die deutschen Texte hat Claude übersetzt, eine künstliche Intelligenz. Wenn du einen Fehler findest oder etwas nicht stimmig ist, [melde es](#ein-problem-melden) oder [schlage eine Korrektur vor](https://github.com/mirko-pagliai/followgraphy/blob/main/CONTRIBUTING.md#translations) (auf Englisch).

## Öffne deinen ersten Snapshot

Am Computer, im Browser:

1. Öffne auf Instagram die [Kontenübersicht](https://accountscenter.instagram.com/), die bei manchen Konten **Meta-Konto** heißt.
2. Wähle **Deine Informationen und Berechtigungen**, dann **Deine Informationen exportieren** und **Export erstellen**.

   ![Deine Informationen exportieren, mit der Schaltfläche Export erstellen (Instagram auf Englisch)](../img/guide/create-export.png)

3. Wähle das gewünschte Profil aus, falls mehrere erscheinen, und dann **Zu Gerät exportieren**.
4. Wähle **Informationen anpassen**, entferne alle Häkchen, wähle aus dieser Liste aus, was du brauchst, und klicke auf **Speichern**. In Klammern steht der englische Name, der auch auf den Bildern zu sehen ist, denn in deinem Instagram kann der deutsche Name etwas anders lauten:

   - **Follower und Gefolgt** (Followers and following), als Einziges **erforderlich**: alle Listen, die Vergleiche und die Diagramme. Offene Anfragen, enge Freunde und Favoriten sind schon dabei.
   - **„Gefällt mir“-Angaben** (Likes), optional: wie viele Likes du den Beiträgen und Kommentaren jedes Kontos gegeben hast.
   - **Kommentare** (Comments), optional: wie viele Kommentare du bei jedem Konto hinterlassen hast.
   - **Story-Interaktionen** (Story interactions), optional: wie viele Likes du den Storys jedes Kontos gegeben hast.
   - **Frühere Instagram-Insights** (Past Instagram insights), optional und nur für professionelle Konten: die Seite **Zielgruppe** mit Alter, Geschlecht, Städten und Ländern deiner Follower und der Angabe, wie viele dir in etwa 90 Tagen neu oder nicht mehr folgen.

   Die Seite ist lang: **Kommentare**, **„Gefällt mir“-Angaben** und **Story-Interaktionen** stehen unter „Deine Instagram-Aktivität“ (Your Instagram activity), **Follower und Gefolgt** unter „Verbindungen“ (Connections) und **Frühere Instagram-Insights** unter „Protokollierte Informationen“ (Logged information). Wenn du auch andere oder alle Daten auswählst, ist das kein Problem: Die App ignoriert sie, solange die Zip-Datei nicht größer als 500 MB ist. Nur mit den Daten, die du brauchst, ist der Export aber kleiner und schneller fertig.

   ![Kommentare, „Gefällt mir“-Angaben und Story-Interaktionen ausgewählt, unter Deine Instagram-Aktivität (Instagram auf Englisch)](../img/guide/activity.png)

   ![Follower und Gefolgt ausgewählt, unter Verbindungen, und Frühere Instagram-Insights, unter Protokollierte Informationen (Instagram auf Englisch)](../img/guide/connections-and-insights.png)

5. Wähle den **Zeitraum** (Date range) und dort **Gesamter Zeitraum** (oder den größten verfügbaren).
6. Wähle **Format** und dort **JSON**.
7. Klicke auf **Export starten**. Wenn der Export fertig ist, bekommst du eine E-Mail und findest das Archiv zum Herunterladen im selben Bereich.

   ![Bestätigung des Exports, mit den ausgewählten Informationen, Gesamter Zeitraum und JSON (Instagram auf Englisch)](../img/guide/confirm-export.png)

8. Lade das Zip-Archiv auf dein Gerät herunter, ohne es zu entpacken.
9. Klicke auf **Dateien öffnen** und wähle die Zip-Datei aus.

Fehlen optionale Daten, funktioniert die App trotzdem: Du siehst dann nur den entsprechenden Teil nicht. Likes und Kommentare erscheinen in den Listen, die du nach **Meiste Interaktionen** sortieren kannst, und betreffen nur den Zeitraum des Exports.

Du hast vier Tage Zeit, um das Archiv herunterzuladen. Der Browser spricht vielleicht von „Hochladen“: Die Dateien werden nur gelesen und bleiben auf deinem Gerät.

**Die App liest nur Exporte im JSON-Format.** Wenn du HTML gewählt hast, exportiere noch einmal.

Wenn du den Zeitraum nicht änderst, exportiert Instagram nur das letzte Jahr.

## Weitere Snapshots öffnen

Wiederhole den Export und öffne die neue Zip-Datei auf dieselbe Weise. Du kannst auch mehrere auswählen oder sie auf die Seite ziehen.

Wenn du die Zip-Dateien in einem Ordner sammelst, klicke auf **Ordner öffnen** und wähle ihn aus: Sie werden alle zusammen gelesen, und Snapshots, die du schon hast, werden nicht doppelt angelegt. Benenne die Zip-Dateien in diesem Fall nicht um, denn die App erkennt sie am Namen. Wenn du die App heruntergeladen hast, gibt es dafür schon einen Ordner, *snapshots*.

Die geöffneten Snapshots sind auch beim nächsten Öffnen der App noch da, im selben Browser.

## Zwei Snapshots vergleichen

Mit einem Snapshot siehst du, wer dir nicht zurückfolgt. **Um zu sehen, wer dir nicht mehr folgt, brauchst du mindestens zwei**. Wiederhole den Export also immer dann, wenn du wissen willst, was sich geändert hat.

Die App vergleicht den neuesten Snapshot mit dem davor. Andere wählst du mit **Snapshot** und **Vergleichen mit** über den Listen aus. Auf einem kleinen Bildschirm öffne zuerst **Listen und Snapshots**.

Klicke auf einen Benutzernamen, um seinen Verlauf in allen deinen Snapshots zu sehen.

## Wo deine Daten sind

Snapshots, Markierungen und Einstellungen werden in dem Browser gespeichert, den du gerade benutzt, und nirgendwo sonst.

**Jeder Browser hat seine eigenen Daten.** In einem anderen Browser, in einem anderen Profil desselben Browsers oder auf einem anderen Gerät findest du sie nicht. Auch die Online-App und eine heruntergeladene Kopie teilen sie nicht. So nimmst du sie mit:

1. Öffne im ersten **Markierungen** und klicke auf **Markierungen exportieren**.
2. Öffne im anderen dieselben Zip-Dateien und die gerade exportierte Markierungsdatei.

In einem privaten Fenster gehen die Daten verloren, wenn du es schließt.

Wenn die Browserdaten gelöscht werden:

- **Snapshots** kommen zurück, wenn du die Zip-Dateien wieder öffnest. Bewahre sie also auf.
- **Markierungen** kommen nur zurück, wenn du sie exportiert hast. Lege die Datei in denselben Ordner wie die Zip-Dateien: Sie wird zusammen mit ihnen gelesen. Bei mehreren Dateien gilt für jedes Konto die neueste Änderung.

Um von vorn zu beginnen, öffne **Markierungen** und klicke auf **Alle entfernen**: Markierungen und Notizen des angezeigten Kontos gehen verloren, und ältere Markierungsdateien bringen sie nicht zurück. Exportiere die Markierungen danach noch einmal: Werden die Browserdaten später gelöscht, sorgt die neue Datei dafür, dass sie entfernt bleiben.

## Datenschutz

- **Deine Daten werden nirgendwohin gesendet.** Die App liest die Zip-Dateien auf deinem Gerät. Du musst kein Konto anlegen, es gibt keine Statistiken und kein Tracking, und der Browser blockiert ihre Verbindungen zu jedem Server.
- **Sie meldet sich nie bei Instagram an** und fragt nie nach deinem Passwort. Aus der Zip-Datei liest sie nur die Listen der Follower, der Konten, denen du folgst oder kürzlich entfolgt bist, der offenen Anfragen, der engen Freunde und der Favoriten sowie, falls du sie exportiert hast, die Insights zur Zielgruppe und deine Likes und Kommentare. Likes und Kommentare werden nur gezählt, für jedes Konto in den Listen: Ihr Inhalt wird nicht gespeichert.
- **Wenn du sie online nutzt,** kommt die Seite von GitHub, das wie jede Website deine IP-Adresse erhält. Deine Zip-Dateien werden nicht dorthin gesendet.
- **Links öffnen sich nur, wenn du sie anklickst.** Ab dann bist du auf einer anderen Website, etwa Instagram oder GitHub.

Wovor dich die App nicht schützen kann:

- Die gespeicherten Daten sind nicht verschlüsselt: Wer dein Browserprofil benutzen kann, kann sie sehen. Dasselbe gilt für deine Zip-Dateien, die Markierungsdateien und die exportierten Listen.
- Auch Browser-Erweiterungen, die die Seite lesen dürfen, können deine Daten sehen. Bei einer heruntergeladenen Kopie brauchen sie Zugriff auf lokale Dateien.
- Wenn du eine heruntergeladene Kopie nutzt, lässt der Browser vielleicht andere lokale Seiten denselben Speicher lesen: Öffne nur lokale HTML-Dateien, denen du vertraust.

Die Zip-Dateien, die Markierungsdatei und die exportierten Listen enthalten auch Benutzernamen anderer Personen: Achte darauf, wohin du sie kopierst.

## Grenzen

- Deaktivierte Konten können unter denen erscheinen, die dir nicht mehr folgen: Der Export unterscheidet sie nicht.
- Die Diagramme nutzen einen einzigen Snapshot, und ein Export enthält nur die Konten, die noch da sind: Wer dir gefolgt ist und dann nicht mehr, wird nicht gezählt.
- Namensänderungen werden aus dem Datum abgeleitet, seit dem jemand folgt, und brauchen deshalb deine Bestätigung.
- Die App funktioniert in aktuellen Versionen von Chrome, Brave und Firefox am Computer.

## Ein Problem melden

Etwas funktioniert nicht oder du hast eine Idee? [Eröffne ein Issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): Du brauchst nur ein kostenloses GitHub-Konto.

- **Schreibe nur auf Englisch.** Issues in anderen Sprachen werden nicht berücksichtigt.
- Sieh dir zuerst die [vorhandenen Issues](https://github.com/mirko-pagliai/followgraphy/issues) an: Deins gibt es vielleicht schon.
- Schreibe, was du getan hast, was du erwartet hast und was stattdessen passiert ist.
- Nenne deinen Browser, dein Gerät und die Version der App, die unten auf der Seite steht.
- **Hänge nie deinen Instagram-Export oder deine Markierungsdatei an**, und mache Benutzernamen in Screenshots unkenntlich: Issues sind öffentlich, und diese Dateien enthalten persönliche Daten, auch von anderen Personen.
