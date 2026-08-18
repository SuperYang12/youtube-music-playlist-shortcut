# Playlist Shortcut for YouTube Music

Extensie Manifest V3 pentru Brave și alte browsere Chromium. Adaugă melodia
curentă într-un playlist YouTube Music cu un singur shortcut.

## Ce face

- `Alt+Shift+P` deschide direct selectorul de playlist pentru melodia curentă.
- Poți seta un playlist favorit, iar extensia îl alege automat.
- Dacă melodia este deja în playlistul favorit, extensia nu o elimină.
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
3. Apasă `Alt+Shift+P` din orice filă. Extensia activează fila YouTube Music și
   adaugă melodia sau deschide selectorul nativ.

Shortcutul poate fi schimbat din `brave://extensions/shortcuts`. Pe macOS,
valoarea implicită este `Control+Shift+P`.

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

