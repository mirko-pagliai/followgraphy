# Guida

FollowGraphy confronta gli export del tuo account Instagram: ognuno è uno snapshot dei tuoi follower e degli account che segui, nel giorno in cui l'hai chiesto.

## Apri il tuo primo snapshot

Da computer, nel browser:

1. su Instagram apri il [Centro gestione account](https://accountscenter.instagram.com/) (per alcuni è già **Account Meta**);
2. scegli **Le tue informazioni e autorizzazioni**, poi **Esporta le tue informazioni**, quindi **Crea esportazione**;

   ![Esporta le tue informazioni, con il pulsante Crea esportazione](../img/guide/create-export-it.png)

3. seleziona il profilo interessato, se ne hai e ne appare più di uno, quindi **Esporta sul dispositivo**;
4. scegli **Personalizza informazioni**, deseleziona tutte le opzioni, poi seleziona quelle che ti servono tra queste e premi **Salva**:

   - **Follower e persone/Pagine seguite**, l'unica **obbligatoria**: tutti gli elenchi, i confronti e i grafici. Contiene già anche le richieste in attesa, gli amici più stretti e i preferiti;
   - **Mi piace**, facoltativa: quanti like hai lasciato ai post e ai commenti di ogni account;
   - **Commenti**, facoltativa: quanti commenti hai lasciato a ogni account;
   - **Interazioni con le storie**, facoltativa: quanti like hai lasciato alle storie di ogni account;
   - **Insight precedenti di Instagram**, facoltativa e solo per gli account professionali: la pagina **Pubblico**, con età, genere, città e Paesi dei tuoi follower, e quanti hanno iniziato e smesso di seguirti in circa 90 giorni.

   La pagina è lunga: **Commenti**, **Mi piace** e **Interazioni con le storie** sono in "La tua attività su Instagram", **Follower e persone/Pagine seguite** in "Contatti" e **Insight precedenti di Instagram** in "Informazioni registrate". Se selezioni anche altri dati, o tutti, non è un problema: l'app li ignora, purché lo zip non superi i 500 MB. Con le sole voci che ti servono, però, l'export è più piccolo e pronto prima;

   ![Commenti, Mi piace e Interazioni con le storie selezionati, in La tua attività su Instagram](../img/guide/activity-it.png)

   ![Follower e persone/Pagine seguite selezionato, in Contatti, e Insight precedenti di Instagram, in Informazioni registrate](../img/guide/connections-and-insights-it.png)

5. scegli **Intervallo di date** e seleziona **Sempre** (o comunque l'intervallo di date più ampio disponibile);
6. scegli **Formato** e seleziona **JSON**;
7. avvia l'esportazione con **Avvia esportazione**. Quando l'esportazione sarà terminata, riceverai un avviso via email e troverai l'archivio scaricabile nella stessa sezione;

   ![Conferma la tua esportazione, con le voci scelte, Sempre e JSON](../img/guide/confirm-export-it.png)

8. scarica l'archivio in formato zip sul tuo dispositivo, senza decomprimerlo;
9. premi **Apri file** e seleziona lo zip.

Se una voce facoltativa manca, l'app funziona lo stesso: semplicemente non vedi quella parte. Like e commenti compaiono negli elenchi, che puoi ordinare per **Più interazioni**, e riguardano solo l'intervallo di date dell'esportazione.

Hai quattro giorni di tempo per scaricare l'archivio. Il browser può parlare di "caricamento": i file vengono solo letti e restano sul tuo dispositivo.

**L'app legge solo gli export in formato JSON.** Se hai scelto HTML, ripeti l'esportazione.

Se non cambi l'intervallo di date, Instagram esporta solo l'ultimo anno.

## Aprire altri snapshot

Ripeti l'esportazione e apri il nuovo zip allo stesso modo. Puoi anche selezionarne più di uno, oppure trascinarli sulla pagina.

Se raccogli gli zip in una cartella, premi **Apri cartella** e selezionala: vengono letti tutti insieme, e gli snapshot che hai già non vengono duplicati. In questo caso non rinominare gli zip, perché l'app li riconosce dal nome. Chi ha scaricato l'app ha già una cartella apposta, *snapshots*.

Gli snapshot che hai aperto restano lì anche la prossima volta che apri l'app, nello stesso browser.

## Confrontare due snapshot

Con uno snapshot vedi chi non ricambia. **Ne servono almeno due per vedere chi ti ha defollowato**, quindi ripeti l'esportazione quando vuoi sapere cosa è cambiato.

L'app confronta l'ultimo snapshot con quello precedente. Per sceglierne altri usa **Snapshot** e **Confronta con**, sopra gli elenchi. Su uno schermo piccolo apri prima **Elenchi e snapshot**.

Clicca uno username per vedere la sua storia in tutti i tuoi snapshot.

## Dove sono i dati

Snapshot, marcatori e impostazioni sono salvati nel browser che stai usando, e da nessun'altra parte.

**Ogni browser ha i propri dati.** Non li trovi in un altro browser, in un altro profilo dello stesso browser o su un altro dispositivo. Nemmeno l'app online e una copia scaricata li condividono. Per portarli con te:

1. Nel primo apri **Marcatori** e premi **Esporta marcatori**.
2. Nell'altro apri gli stessi zip e il file dei marcatori appena esportato.

In una finestra privata i dati si perdono quando la chiudi.

Se i dati del browser vengono cancellati:

- **Gli snapshot** tornano riaprendo gli zip, quindi conservali.
- **I marcatori** tornano solo se li hai esportati. Tieni il file nella stessa cartella degli zip: viene letto insieme a loro. Se ci sono più file, per ogni account vale la modifica più recente.

Per ricominciare da capo, apri **Marcatori** e premi **Rimuovi tutti**: i marcatori e le note dell'account mostrato vanno persi, e i vecchi file di marcatori non li fanno tornare. Poi esporta di nuovo i marcatori: se in seguito i dati del browser vengono cancellati, è il nuovo file a tenerli rimossi.

## Privacy

- **I tuoi dati non vengono inviati da nessuna parte.** L'app legge gli zip sul tuo dispositivo. Non richiede un account, non raccoglie statistiche e non ti traccia, e il browser blocca le sue connessioni a qualsiasi server.
- **Non accede a Instagram** e non chiede mai la password. Dallo zip legge solo gli elenchi dei follower, dei seguiti, degli account che hai smesso di seguire di recente, delle richieste in attesa, degli amici più stretti e dei preferiti e, se li hai esportati, gli insight sul pubblico e i tuoi like e commenti. Like e commenti vengono solo contati, per ogni account degli elenchi: il loro contenuto non viene salvato.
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
- L'app funziona nelle versioni recenti di Chrome, Brave e Firefox su computer.

## Segnalare un problema

Qualcosa non funziona o hai un'idea? [Apri una issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): basta un account GitHub gratuito.

- **Scrivi solo ed esclusivamente in inglese.** Le issue in altre lingue non saranno prese in considerazione.
- Guarda prima le [issue esistenti](https://github.com/mirko-pagliai/followgraphy/issues): la tua potrebbe esserci già.
- Scrivi cosa hai fatto, cosa ti aspettavi e cosa è successo.
- Indica il browser, il dispositivo e la versione dell'app, che trovi in fondo alla pagina.
- **Non allegare mai il tuo export di Instagram o il file dei marcatori** e nascondi gli username negli screenshot: le issue sono pubbliche e quei file contengono dati personali, anche di altre persone.
