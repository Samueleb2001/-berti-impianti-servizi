/* =========================================================
   PERIODI DI ASSENZA – il pulsante "Chiama" del sito resta spento
   ---------------------------------------------------------
   Scrivi una riga per ogni periodo, con le date nel formato
   "AAAA-MM-GG" (anno-mese-giorno). Le date sono comprese:
   dal primo all'ultimo giorno il pulsante è spento.

   Esempio (togli le due barre // all'inizio per attivarlo):
   // {dal:"2026-12-10", al:"2026-12-17"},

   Finito il periodo puoi lasciare la riga: viene ignorata da sola.
   ========================================================= */

window.BERTI_ASSENZE = [
  {dal:"2026-12-10", al:"2026-12-15"},
  {dal:"2026-12-29", al:"2027-01-02"},

];

/* =========================================================
   ORARI SPECIALI — per singole date, al posto dell'orario normale
   ---------------------------------------------------------
   Una riga per giorno: data "AAAA-MM-GG", orari "HH:MM".
   Il pulsante "Chiama" è acceso solo tra "dalle" e "alle".
   Per spegnerlo tutto il giorno usa BERTI_ASSENZE qui sopra.
   Finito il giorno puoi lasciare la riga: viene ignorata da sola.
   ========================================================= */

window.BERTI_ORARI_SPECIALI = [
  {data:"2026-12-24", dalle:"08:00", alle:"14:00"},

];

/* =========================================================
   PAUSE — poche ore in una data in cui non ci sei (es. pranzo di Natale):
   in quella fascia il pulsante "Chiama" e' spento, anche nei giorni di festa.
   Data "AAAA-MM-GG", orari "HH:MM" ("24:00" = fino a fine giornata).
   Finito il giorno puoi lasciare la riga: viene ignorata da sola.
   ========================================================= */

window.BERTI_PAUSE = [
  {data:"2026-12-24", dalle:"14:00", alle:"24:00"},
  {data:"2026-12-25", dalle:"00:00", alle:"08:00"},
  {data:"2026-12-25", dalle:"11:30", alle:"14:30"},
  {data:"2026-12-26", dalle:"11:30", alle:"15:00"},

];

/* =========================================================
   AVVISI — compaiono nella sezione Contatti del sito
   solo tra la data "dal" e la data "al" (comprese).
   Una riga per avviso. Finito il periodo spariscono da soli.
   ========================================================= */

window.BERTI_AVVISI = [
  {dal:"2026-12-10", al:"2026-12-15", testo:"Chiuso per ferie fino a martedì 15 dicembre: puoi scrivermi su WhatsApp o lasciare una richiesta, ti rispondo da mercoledì 16 dicembre, in ordine di arrivo."},
  {dal:"2026-12-24", al:"2026-12-24", testo:"Oggi, vigilia di Natale, sono disponibile solo fino alle 14:00."},
  {dal:"2026-12-25", al:"2026-12-25", testo:"Oggi è Natale ma ci sono per le urgenze: dalle 8:00 alle 11:30 e dalle 14:30 alle 22:30."},
  {dal:"2026-12-26", al:"2026-12-26", testo:"Oggi è Santo Stefano ma ci sono per le urgenze: dalle 8:00 alle 11:30 e dalle 15:00 alle 22:30."},
  {dal:"2026-12-22", al:"2027-01-02", testo:"Chiuso dal 29 dicembre al 2 gennaio. Per le urgenze puoi chiamarmi da domenica 3 gennaio, con la tariffa festiva. Per tutto il resto scrivimi su WhatsApp o lascia una richiesta: ti rispondo da lunedì 4 gennaio, in ordine di arrivo."},
  {dal:"2027-01-06", al:"2027-01-06", testo:"Oggi è festa ma ci sono: interventi dalle 8:00 alle 22:30."},

];

/* =========================================================
   EFFETTI DELLE FESTE (feste.js) — si accendono da soli ogni anno:
   Natale 1/12–5/1, Capodanno 31/12–1/1, Befana 6/1, San Valentino 14/2,
   Carnevale (giovedì–martedì grasso), Pasqua e Pasquetta,
   Festa della Repubblica 2/6, Halloween 31/10.
   Per spegnerli tutti scrivi false al posto di true.
   ========================================================= */

window.BERTI_FESTE = true;
