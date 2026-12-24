# <img src="img/icon.svg" width="40" height="40" alt=""> FollowGraphy

*[Read in English](README.md)*

Mostra come cambiano nel tempo i tuoi follower di Instagram, a partire dagli zip di "Esporta le tue informazioni".

FollowGraphy è fatta solo di HTML, CSS e JavaScript e funziona interamente nel browser. Non richiede webserver, installazione o password di Instagram e non può collegarsi a internet: i dati restano sul tuo computer.

È gratuita e open source: chiunque può usarla, studiarla, modificarla e condividerla, secondo la [licenza MIT](LICENSE).

![Riepilogo con dati inventati](docs/screenshot-it.png)

## Funzioni

- **Elenchi:** chi non ricambia, chi ti segue e tu no, reciproci, richieste in attesa.
- **Confronto tra due snapshot:** chi ti ha defollowato, nuovi follower, chi ti ha riseguito, chi non segui più.
- **Marcatori:** whitelist, da unfolloware, più tardi, disattivato e una nota libera. "Da unfolloware" viene controllato a ogni nuovo snapshot e l'app ti avvisa se un account in whitelist smette di seguirti.
- **Cambi di nome:** l'app li propone; se confermi, il marcatore passa al nuovo nome.
- **Lingue:** inglese e italiano. Di norma l'app segue il browser, oppure puoi forzarne una dal menu.
- **Tema chiaro e scuro:** quello del sistema, oppure quello che scegli.

## Per iniziare

1. Scarica questo repository e decomprimilo.
2. Da Instagram esporta solo "Follower e persone/Pagine seguite", in formato **JSON** e con l'intervallo di date più ampio ("Sempre" o "Dall'inizio").
3. Metti lo zip ricevuto nella cartella `snapshots`, senza decomprimerlo né rinominarlo.
4. Apri `index.html` con un doppio clic, premi **Carica cartella** e scegli `snapshots`.

Ripeti i passi da 2 a 4 quando vuoi un nuovo snapshot. Ne servono almeno due per vedere chi ti ha defollowato.

## Dove sono i dati

Snapshot e marcatori sono salvati nel browser. Se i suoi dati vengono cancellati:

- **Gli snapshot** tornano ricaricando la cartella, quindi conserva gli zip originali.
- **I marcatori** tornano solo se li hai salvati: premi **Esporta marcatori** e sposta il file in `snapshots`. Viene letto insieme agli zip. Se ci sono più file, per ogni account vale la modifica più recente.

Per ricominciare da capo, apri **Marcatori** e premi **Rimuovi tutti**: i marcatori e le note dell'account mostrato vanno persi, e i vecchi file di marcatori non li fanno tornare. Poi esporta di nuovo i marcatori: se in seguito i dati del browser vengono cancellati, è il nuovo file a tenerli rimossi.

Il browser può permettere ad altre pagine locali (`file://`) di leggere lo stesso archivio: apri solo file HTML locali di cui ti fidi.

Il file `.gitignore` tiene fuori dal repository tutto il contenuto di `snapshots`.

## Limiti

- Chi ha disattivato l'account può comparire tra chi ti ha defollowato: l'export non permette di distinguerli.
- I cambi di nome sono dedotti dalla data del follow, quindi vanno confermati.
- Gli export in formato HTML non sono supportati.
- Provata in Chrome e Brave su computer.

## Issue

Per segnalare un problema o proporre un miglioramento, [apri una issue](https://github.com/mirko-pagliai/followgraphy/issues).

- **Scrivi solo ed esclusivamente in inglese.** Le issue in altre lingue non saranno prese in considerazione.
- Cerca prima tra le issue esistenti: la tua potrebbe esserci già.
- Per un problema indica la versione dell'app (vedi [VERSION](VERSION)), il browser, i passaggi per riprodurlo, cosa ti aspettavi e cosa è successo.
- **Non allegare mai il tuo export o il file dei marcatori** e nascondi gli username negli screenshot: le issue sono pubbliche e quei file contengono dati personali, anche di altre persone.

## Sviluppo

Non c'è nulla da compilare. I test usano dati inventati e richiedono solo Node.js 22 o successivo:

```
node --test
```

GitHub li esegue anche sulle pull request e su `main`, quando cambiano file da cui i test dipendono.

| Percorso | Contenuto |
|---|---|
| `VERSION` | Versione attuale, la stessa di `js/config.js` |
| `CHANGELOG.md` | Cosa cambia in ogni versione |
| `js/config.js` | Nome e versione dell'app |
| `js/i18n.js`, `js/lang/` | Traduzioni |
| `js/parser.js` | Lettura degli zip |
| `js/analysis.js` | Elenchi e confronti |
| `js/markers.js` | Marcatori e cambi di nome |
| `js/storage.js` | Salvataggio nel browser (IndexedDB) |
| `js/app.js` | Interfaccia |
| `js/theme.js` | Tema chiaro o scuro |

Per aggiungere una lingua, copia `js/lang/en.js`, traduci i messaggi e aggiungi il nuovo file a `index.html`.

## Licenza

FollowGraphy è software gratuito e open source, distribuito con [licenza MIT](LICENSE). Puoi usarla, modificarla e ridistribuirla, anche a fini commerciali, purché conservi la nota di copyright e la licenza. È fornita senza garanzie.

La cartella `lib` contiene librerie di terze parti, anch'esse open source: Bootstrap 5.3.9, Bootstrap Icons 1.13.2, jQuery 4.1.0 (slim) e JSZip 3.10.1, ciascuna con la propria licenza.

FollowGraphy non è affiliata a Instagram o Meta.
