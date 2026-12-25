# Guida

FollowGraphy confronta gli export del tuo account Instagram: ognuno è uno snapshot dei tuoi follower e degli account che segui, nel giorno in cui l'hai chiesto.

## Esportare da Instagram

Da computer, nel browser:

1. Accedi a Instagram, apri [Esporta le tue informazioni](https://accountscenter.instagram.com/info_and_permissions/dyi/) e premi **Crea esportazione**. Se il link non funziona, vai in **Altro > Impostazioni > Centro gestione account > Le tue informazioni e autorizzazioni > Esporta le tue informazioni**.

   ![Esporta le tue informazioni, con il pulsante Crea esportazione (in inglese)](../img/guide/create-export.png)

2. Scegli il tuo profilo Instagram, poi **Esporta sul dispositivo**.
3. Apri **Personalizza informazioni**, lascia selezionato solo **Follower e persone/Pagine seguite** e premi **Salva**.

   ![Follower e persone/Pagine seguite selezionato (in inglese)](../img/guide/followers-and-following.png)

4. In **Intervallo di date** scegli **Sempre** (o **Dall'inizio**), perché quello predefinito è solo l'ultimo anno. In **Formato** scegli **JSON**.
5. Controlla che il riepilogo mostri queste scelte e premi **Avvia esportazione**.

   ![Il riepilogo con Follower e persone/Pagine seguite, Sempre e JSON (in inglese)](../img/guide/confirm-export.png)

6. Quando Instagram ti avvisa che l'esportazione è pronta, torna alla stessa pagina e scarica lo zip. Hai quattro giorni di tempo.

All'app bastano quegli elenchi e il download resta leggero. Funziona anche un export con tutti i tuoi dati, fino a 500 MB: il resto viene ignorato. Va bene anche il formato HTML, con qualche [limite](#limiti).

## Caricare i file

1. Tieni tutti gli zip in una cartella, senza decomprimerli né rinominarli. Se hai scaricato l'app, ce n'è già una apposta: `snapshots`.
2. Premi **Carica cartella** e selezionala. Il browser può parlare di "caricamento": i file vengono solo letti e restano sul tuo dispositivo.

Puoi anche premere **Aggiungi file**, oppure trascinare gli zip sulla pagina.

Quello che hai caricato resta lì anche la prossima volta che apri l'app, nello stesso browser.

## Confrontare due snapshot

Con uno snapshot vedi chi non ricambia. **Ne servono almeno due per vedere chi ti ha defollowato**, quindi ripeti l'esportazione quando vuoi sapere cosa è cambiato.

L'app confronta l'ultimo snapshot con quello precedente. Per sceglierne altri usa **Snapshot** e **Confronta con**, sopra gli elenchi. Su uno schermo piccolo apri prima **Elenchi e snapshot**.

Clicca uno username per vedere la sua storia in tutti i tuoi snapshot.

## Dove sono i dati

Snapshot, marcatori e impostazioni sono salvati nel browser che stai usando, e da nessun'altra parte.

**Ogni browser ha i propri dati.** Non li trovi in un altro browser, in un altro profilo dello stesso browser o su un altro dispositivo. Nemmeno l'app online e una copia scaricata li condividono. Per portarli con te:

1. Nel primo apri **Marcatori** e premi **Esporta marcatori**.
2. Nell'altro carica gli stessi zip e il file dei marcatori appena esportato.

In una finestra privata i dati si perdono quando la chiudi.

Se i dati del browser vengono cancellati:

- **Gli snapshot** tornano ricaricando gli zip, quindi conservali.
- **I marcatori** tornano solo se li hai esportati. Tieni il file nella stessa cartella degli zip: viene letto insieme a loro. Se ci sono più file, per ogni account vale la modifica più recente.

Per ricominciare da capo, apri **Marcatori** e premi **Rimuovi tutti**: i marcatori e le note dell'account mostrato vanno persi, e i vecchi file di marcatori non li fanno tornare. Poi esporta di nuovo i marcatori: se in seguito i dati del browser vengono cancellati, è il nuovo file a tenerli rimossi.

## Privacy

- **I tuoi dati non vengono inviati da nessuna parte.** L'app legge gli zip sul tuo dispositivo. Non richiede un account, non raccoglie statistiche e non ti traccia, e il browser blocca le sue connessioni a qualsiasi server.
- **Non accede a Instagram** e non chiede mai la password. Dallo zip legge solo gli elenchi dei follower, dei seguiti, degli account che hai smesso di seguire di recente e delle richieste in attesa.
- **Se la usi online,** la pagina arriva da GitHub, che riceve il tuo indirizzo IP come qualsiasi sito. I tuoi zip non vengono inviati lì.
- **I link si aprono solo se li clicchi.** Da lì in poi sei su un altro sito, come Instagram o GitHub.

Da cosa l'app non può proteggerti:

- I dati salvati non sono cifrati: chi può usare il tuo profilo del browser può vederli. Lo stesso vale per gli zip, i file dei marcatori e gli elenchi esportati.
- Anche le estensioni del browser autorizzate a leggere la pagina possono vedere i tuoi dati. Per una copia scaricata devono avere accesso ai file locali.
- Se usi una copia scaricata, il browser può permettere ad altre pagine locali di leggere lo stesso archivio: apri solo file HTML locali di cui ti fidi.

Gli zip, il file dei marcatori e gli elenchi esportati contengono anche gli username di altre persone: fai attenzione a dove li copi.

## Limiti

- Chi ha disattivato l'account può comparire tra chi ti ha defollowato: l'export non permette di distinguerli.
- I grafici usano un solo snapshot, e un export contiene solo gli account ancora presenti: chi ti ha seguito e poi ha smesso non è contato.
- I cambi di nome sono dedotti dalla data del follow, quindi vanno confermati.
- Negli export in HTML le date dei follow sono senza secondi, quindi i cambi di nome sono un po' più difficili da riconoscere: JSON è la scelta migliore. Gli snapshot nei due formati si possono confrontare tra loro.
- Gli export in HTML si leggono se Instagram è in inglese, italiano, spagnolo, francese, tedesco, portoghese o olandese.
- L'app funziona nelle versioni recenti di Chrome, Brave e Firefox su computer.

## Segnalare un problema

Qualcosa non funziona o hai un'idea? [Apri una issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): basta un account GitHub gratuito.

- **Scrivi solo ed esclusivamente in inglese.** Le issue in altre lingue non saranno prese in considerazione.
- Guarda prima le [issue esistenti](https://github.com/mirko-pagliai/followgraphy/issues): la tua potrebbe esserci già.
- Scrivi cosa hai fatto, cosa ti aspettavi e cosa è successo.
- Indica il browser, il dispositivo e la versione dell'app, che trovi in fondo alla pagina.
- **Non allegare mai il tuo export di Instagram o il file dei marcatori** e nascondi gli username negli screenshot: le issue sono pubbliche e quei file contengono dati personali, anche di altre persone.
