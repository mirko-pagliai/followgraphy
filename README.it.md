# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

[English](README.md) · **Italiano** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Mostra come cambiano nel tempo i tuoi follower di Instagram, a partire dagli zip di "Esporta le tue informazioni".

*FollowGraphy* funziona interamente nel tuo browser: non invia i tuoi dati da nessuna parte e li mantiene sul tuo dispositivo. Non richiede installazioni, registrazioni o creazioni di account e non utilizza le credenziali del tuo account Instagram (vedi [Privacy](#privacy)).

*FollowGraphy* nasce perché molti siti e app simili offrono gratis solo le funzioni di base e fanno pagare le altre, possono chiedere di inviare i propri dati e lavorano su uno o due snapshot alla volta. Qui tutte le funzioni sono gratuite, i dati non lasciano il tuo dispositivo e puoi conservare tutti gli snapshot che vuoi e confrontarli tra loro.

È gratuita e open source: chiunque può usarla, studiarla, modificarla e condividerla, secondo la [licenza MIT](LICENSE).

***FollowGraphy* non è affiliata a Instagram o Meta.**

![Riepilogo con dati inventati](docs/screenshot-it.png)

## Funzioni

- **Elenchi:** chi non ricambia, chi ti segue e tu no, reciproci, richieste in attesa. In ogni elenco puoi cercare, ordinare e filtrare per marcatore e, in "Non ricambiano", nascondere gli account che segui da poco. Un'etichetta indica chi è tra i tuoi amici più stretti o preferiti su Instagram.
- **Confronto tra due snapshot:** chi ti ha defollowato, nuovi follower, chi ti ha riseguito, chi non segui più.
- **Storia di un account:** clicca uno username per vedere quando quell'account ti ha seguito, quando ha smesso e se è tornato, in base a tutti i tuoi snapshot. Se il giorno esatto non si conosce, vedi i due snapshot tra cui è successo.
- **Andamento:** due grafici. Quanti giorni ci mettono gli account a ricambiare, per sapere quanto aspettare prima di decidere che qualcuno non lo fa, e i nuovi follower per settimana o mese.
- **I tuoi like e commenti:** quanti ne hai lasciati a ogni account, se esporti anche quelli, per sapere chi ti mancherebbe prima di smettere di seguirlo. Puoi anche ordinare gli elenchi in base a questi.
- **Pubblico:** età, genere, città e Paesi dei tuoi follower, e quanti ne hai guadagnati e persi in circa 90 giorni. Solo per gli account professionali che esportano anche gli insight.
- **Marcatori:** whitelist, da unfolloware, più tardi, disattivato e una nota libera. "Da unfolloware" viene controllato a ogni nuovo snapshot e l'app ti avvisa se un account in whitelist smette di seguirti. Puoi selezionare più account, o tutti quelli che corrispondono a ricerca e filtri, e marcarli insieme.
- **Esportazione in CSV:** ogni elenco si può salvare in un file per Excel e altri fogli di calcolo, con link al profilo, data, marcatore e nota. Contiene tutti gli account che corrispondono a ricerca e filtri.
- **Cambi di nome:** l'app li propone; se confermi, il marcatore passa al nuovo nome.
- **Lingue:** inglese, italiano, spagnolo, portoghese brasiliano, tedesco e francese. Di norma l'app segue il browser, oppure puoi forzarne una dal menu. I testi in italiano sono di Mirko Pagliai, l'autore; quelli in spagnolo, portoghese, tedesco e francese sono tradotti da Claude, un'intelligenza artificiale. Se trovi errori o incongruenze, vedi [Segnalazioni e proposte](#segnalazioni-e-proposte).
- **Tema chiaro e scuro:** quello del sistema, oppure quello che scegli.

![Account che non ricambiano, con dati inventati](docs/screenshot-list-it.png)

![Andamento, con dati inventati](docs/screenshot-trends-it.png)

## Per iniziare

**Apri [*FollowGraphy*](https://mirko-pagliai.github.io/followgraphy/it.html)** e segui i passi sulla pagina. La [guida](docs/guide.it.md), che trovi anche lì, mostra come esportare i dati da Instagram. **Scegli il formato JSON:** è l'unico che l'app legge.

L'unica voce obbligatoria dell'esportazione è **Follower e persone/Pagine seguite**. Le altre sono [facoltative](docs/guide.it.md#apri-il-tuo-primo-snapshot): se mancano, semplicemente non vedi le parti che dipendono da loro.

- **Mi piace**, **Commenti** e **Interazioni con le storie** aggiungono i tuoi like e commenti a ogni account.
- **Insight precedenti di Instagram** aggiunge la pagina **Pubblico**, per gli account professionali.

Se l'export contiene anche altri dati non è un problema: *FollowGraphy* li ignora.

Se preferisci una copia sul tuo computer, che funziona anche offline:

1. Apri le [release](https://github.com/mirko-pagliai/followgraphy/releases) e, sotto "Assets" della più recente, scarica lo zip il cui nome comincia con `followgraphy-`. Scarica lo zip della release, non il codice sorgente: a quello mancano le librerie, che vanno installate con `npm install` (vedi [CONTRIBUTING.md](CONTRIBUTING.md)).
2. Decomprimilo e apri `index.html` con un doppio clic.
3. Per tenere insieme tutti gli zip di Instagram, mettili nella cartella `snapshots`, che serve a questo, e selezionala con **Apri cartella**.

Il sito e la copia scaricata tengono dati separati: quello che apri in uno non compare nell'altra.

## Privacy

*FollowGraphy* lavora solo sul tuo dispositivo: non invia nulla, non raccoglie statistiche, non ti traccia e non chiede mai la password di Instagram. La [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) in `index.html` fa sì che il browser blocchi le connessioni a qualsiasi server.

La guida spiega anche [da cosa non può proteggerti](docs/guide.it.md#privacy).

## Segnalazioni e proposte

Qualcosa non funziona o hai un'idea? Leggi [come segnalarlo](docs/guide.it.md#segnalare-un-problema), solo in inglese. **Non allegare mai il tuo export di Instagram o il file dei marcatori:** le issue sono pubbliche.

Vuoi contribuire con codice o traduzioni? Leggi [CONTRIBUTING.md](CONTRIBUTING.md) (in inglese).

## Licenza

*FollowGraphy* è software gratuito e open source, distribuito con [licenza MIT](LICENSE). Puoi usarla, modificarla e ridistribuirla, anche a fini commerciali, purché conservi la nota di copyright e la licenza. È fornita senza garanzie.

L'app usa librerie di terze parti, anch'esse open source, che nella copia scaricata trovi nella cartella `lib`: Bootstrap, Bootstrap Icons, jQuery (slim) e JSZip, ciascuna con la propria licenza.
