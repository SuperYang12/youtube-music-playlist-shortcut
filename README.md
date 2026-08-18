# Playlist Shortcut for YouTube Music

Extensie Manifest V3 pentru Brave și alte browsere Chromium. Adaugă melodia
curentă într-un playlist YouTube Music cu un singur shortcut.

## Ce face

- `Numpad 9` deschide direct selectorul când fila YouTube Music este activă.
- Tasta locală poate fi schimbată direct din popup: apasă tasta afișată și apoi
  noua tastă sau combinație.
- `Alt+Shift+P` rămâne disponibil ca shortcut de browser și poate activa fila
  YouTube Music din altă filă.
- Poți seta un playlist favorit, iar extensia îl alege automat.
- Dacă melodia este deja în playlistul favorit, extensia nu o elimină.
- Confirmă adăugarea printr-un toast și trece automat la melodia următoare.
- Funcționează în interfața YouTube Music în română și engleză.
- Setarea este sincronizată prin profilul browserului; extensia nu colectează date.

## Instalare în Brave

1. Descarcă repository-ul sau clonează-l local.
2. Deschide `brave://extensions`.
3. Activează **Developer mode** în colțul din dreapta sus.
4. Apasă **Load unpacked** și selectează directorul repository-ului.
5. Deschide sau reîncarcă `https://music.youtube.com`.

## Folosire

1. Pornește o melodie în YouTube Music.
2. Opțional, apasă iconița extensiei și scrie numele exact al playlistului
   favorit.
3. Apasă `Numpad 9` în fila YouTube Music pentru a adăuga melodia sau a deschide
   selectorul nativ.

După adăugare, extensia afișează confirmarea și trece automat la următoarea
melodie. Același flux funcționează și când alegi manual playlistul din selector.

Pentru a schimba tasta locală, deschide popup-ul extensiei, apasă butonul
**Num 9**, apoi apasă noua tastă sau combinație. `Escape` anulează înregistrarea.
Tasta nu este interceptată când scrii într-un input, textarea sau câmp de
căutare.

`Alt+Shift+P` funcționează la nivelul browserului, inclusiv din altă filă.
Brave/Chromium impune ca astfel de shortcuturi să conțină `Ctrl` sau `Alt`, de
aceea o singură tastă precum `Numpad 9` poate funcționa doar în pagina YouTube
Music.

Shortcutul global poate fi schimbat din popup prin **Schimbă în Brave** sau
direct din `brave://extensions/shortcuts`. Pe macOS, valoarea implicită este
`Control+Shift+P`.

## Dezvoltare și verificare

Nu este necesar niciun build sau pachet extern. Pentru verificările locale ai
nevoie de Node.js 20 sau mai nou:

```sh
npm run check
npm test
```

După modificarea fișierelor, reîncarcă extensia din `brave://extensions` și apoi
reîncarcă fila YouTube Music.

## Cum funcționează

Extensia automatizează interfața nativă YouTube Music: deschide meniul melodiei,
alege „Salvează în playlist” și, dacă este configurat, selectează playlistul
favorit. Nu folosește parola, cookie-urile sau un API extern.

YouTube Music își poate modifica structura paginii fără notificare. Dacă
shortcutul nu mai găsește meniul, deschide un issue cu limba interfeței și o
captură de ecran fără informații personale.

## Confidențialitate

Singura informație salvată este numele playlistului favorit, prin
`chrome.storage.sync`. Nu există analytics, server propriu sau transfer de date
către terți.

## Licență

[MIT](LICENSE)
