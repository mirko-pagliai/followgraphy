# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

*[Read in English](README.md)*

Mostra come cambiano nel tempo i tuoi follower di Instagram, a partire dagli zip di "Esporta le tue informazioni".

FollowGraphy è fatta solo di HTML, CSS e JavaScript e funziona interamente nel browser. Non richiede webserver, installazione o password di Instagram e non invia i tuoi dati da nessuna parte: vedi [Privacy e sicurezza](#privacy-e-sicurezza).

È gratuita e open source: chiunque può usarla, studiarla, modificarla e condividerla, secondo la [licenza MIT](LICENSE).

**FollowGraphy non è affiliata a Instagram o Meta.**

![Riepilogo con dati inventati](docs/screenshot-it.png)

## Funzioni

- **Elenchi:** chi non ricambia, chi ti segue e tu no, reciproci, richieste in attesa. In ogni elenco puoi cercare, ordinare e filtrare per marcatore, e in "Non ricambiano" nascondere gli account che segui da poco.
- **Confronto tra due snapshot:** chi ti ha defollowato, nuovi follower, chi ti ha riseguito, chi non segui più.
- **Storia di un account:** clicca uno username per vedere quando quell'account ti ha seguito, quando ha smesso e se è tornato, in base a tutti gli snapshot caricati. Se il giorno esatto non si conosce, vedi i due snapshot tra cui è successo.
- **Andamento:** due grafici. Quanti giorni ci mettono gli account a ricambiare, per sapere quanto aspettare prima di decidere che qualcuno non lo fa, e i nuovi follower per settimana o mese.
- **Marcatori:** whitelist, da unfolloware, più tardi, disattivato e una nota libera. "Da unfolloware" viene controllato a ogni nuovo snapshot e l'app ti avvisa se un account in whitelist smette di seguirti. Puoi selezionare più account, o tutti quelli che corrispondono a ricerca e filtri, e marcarli insieme.
- **Esportazione in CSV:** ogni elenco si può salvare in un file per Excel e altri fogli di calcolo, con link al profilo, data, marcatore e nota. Contiene tutti gli account che corrispondono a ricerca e filtri.
- **Cambi di nome:** l'app li propone; se confermi, il marcatore passa al nuovo nome.
- **Lingue:** inglese e italiano. Di norma l'app segue il browser, oppure puoi forzarne una dal menu.
- **Tema chiaro e scuro:** quello del sistema, oppure quello che scegli.

![Account che non ricambiano, con dati inventati](docs/screenshot-list-it.png)

![Andamento, con dati inventati](docs/screenshot-trends-it.png)

## Per iniziare

1. Scarica questo repository e decomprimilo.
2. Da Instagram esporta solo "Follower e persone/Pagine seguite", in formato **JSON** e con l'intervallo di date più ampio ("Sempre" o "Dall'inizio"). Va bene anche HTML: vedi [Limiti](#limiti). All'app bastano quegli elenchi e il download resta leggero. Funziona anche un export con tutti i tuoi dati, fino a 500 MB: il resto viene ignorato.
3. Metti lo zip ricevuto nella cartella `snapshots`, senza decomprimerlo né rinominarlo.
4. Apri `index.html` con un doppio clic, premi **Carica cartella** e scegli `snapshots`.

Ripeti i passi da 2 a 4 quando vuoi un nuovo snapshot. Ne servono almeno due per vedere chi ti ha defollowato.

## Privacy e sicurezza

FollowGraphy lavora solo sul dispositivo su cui la usi.

- **Non invia nulla.** Non ha un server, non richiede un account e non raccoglie statistiche né ti traccia. "Caricare" uno zip significa solo che il browser lo legge dal tuo disco.
- **È il browser a impedirlo.** La [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) in `index.html` blocca le connessioni a qualsiasi server e permette alla pagina di caricare solo file locali. Tutto ciò che le serve, librerie comprese, è in questo repository.
- **Non accede a Instagram** e non chiede mai la password: dallo zip legge solo gli elenchi dei follower, dei seguiti, degli account che hai smesso di seguire di recente e delle richieste in attesa.
- **I link si aprono solo se li clicchi.** L'icona accanto a uno username apre quel profilo su Instagram e i link in fondo alla pagina aprono GitHub e il profilo Instagram dell'autore: da lì in poi sei sul loro sito.
- **Puoi verificarlo.** Il codice è pubblico e non è minificato, tranne le librerie di terze parti.

Da cosa non può proteggerti:

- I dati salvati non sono cifrati: chi può usare il tuo profilo del browser può vederli. Lo stesso vale per gli zip, i file dei marcatori e gli elenchi esportati.
- Le estensioni del browser autorizzate a leggere i file locali possono leggere anche questa pagina.
- Il browser può permettere ad altre pagine locali (`file://`) di leggere lo stesso archivio: apri solo file HTML locali di cui ti fidi.

Gli zip, il file dei marcatori e gli elenchi esportati contengono anche gli username di altre persone: fai attenzione a dove li copi. Il file `.gitignore` tiene fuori dal repository tutto il contenuto di `snapshots` e gli elenchi esportati.

## Dove sono i dati

Snapshot, marcatori e impostazioni sono salvati nell'archivio del browser che stai usando, e da nessun'altra parte.

**Ogni browser ha i propri dati.** Se usi un altro browser, un altro profilo dello stesso browser o un altro dispositivo, lì non trovi gli stessi dati, anche se sei la stessa persona: non c'è alcuna sincronizzazione. Per portarli con te:

1. Nel primo browser apri **Marcatori** e premi **Esporta marcatori**.
2. Nell'altro carica gli stessi zip e il file dei marcatori appena esportato.

In una finestra privata i dati si perdono quando la chiudi.

Se i dati del browser vengono cancellati:

- **Gli snapshot** tornano ricaricando la cartella, quindi conserva gli zip originali.
- **I marcatori** tornano solo se li hai salvati: apri **Marcatori**, premi **Esporta marcatori** e sposta il file in `snapshots`. Viene letto insieme agli zip. Se ci sono più file, per ogni account vale la modifica più recente.

Per ricominciare da capo, apri **Marcatori** e premi **Rimuovi tutti**: i marcatori e le note dell'account mostrato vanno persi, e i vecchi file di marcatori non li fanno tornare. Poi esporta di nuovo i marcatori: se in seguito i dati del browser vengono cancellati, è il nuovo file a tenerli rimossi.

## Limiti

- Chi ha disattivato l'account può comparire tra chi ti ha defollowato: l'export non permette di distinguerli.
- I grafici usano un solo snapshot, e un export contiene solo gli account ancora presenti: chi ti ha seguito e poi ha smesso non è contato.
- I cambi di nome sono dedotti dalla data del follow, quindi vanno confermati.
- Negli export in HTML le date dei follow sono senza secondi, quindi i cambi di nome sono un po' più difficili da riconoscere: JSON è la scelta migliore. Gli snapshot nei due formati si possono confrontare tra loro.
- Gli export in HTML si leggono se Instagram è in inglese, italiano, spagnolo, francese, tedesco, portoghese o olandese.
- Funziona nelle versioni recenti di Chrome, Brave e Firefox su computer.

## Segnalazioni e proposte

Qualcosa non funziona o hai un'idea? [Apri una issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): basta un account GitHub gratuito.

- **Scrivi solo ed esclusivamente in inglese.** Le issue in altre lingue non saranno prese in considerazione.
- Guarda prima le [issue esistenti](https://github.com/mirko-pagliai/followgraphy/issues): la tua potrebbe esserci già.
- Scrivi cosa hai fatto, cosa ti aspettavi e cosa è successo.
- Indica il browser, il dispositivo e la versione dell'app, che trovi in fondo alla pagina.
- **Non allegare mai il tuo export di Instagram o il file dei marcatori** e nascondi gli username negli screenshot: le issue sono pubbliche e quei file contengono dati personali, anche di altre persone.

Vuoi contribuire con codice o traduzioni? Leggi [CONTRIBUTING.md](CONTRIBUTING.md) (in inglese).

## Licenza

FollowGraphy è software gratuito e open source, distribuito con [licenza MIT](LICENSE). Puoi usarla, modificarla e ridistribuirla, anche a fini commerciali, purché conservi la nota di copyright e la licenza. È fornita senza garanzie.

La cartella `lib` contiene librerie di terze parti, anch'esse open source: Bootstrap, Bootstrap Icons, jQuery (slim) e JSZip, ciascuna con la propria licenza.
