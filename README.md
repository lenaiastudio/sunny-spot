# Dobre dni, złe dni

Kalendarz dla opiekuna starego lub nieuleczalnie chorego psa albo kota.
Co wieczór jedna ocena dnia. Po miesiącu opiekun ma fakty zamiast wrażeń
na rozmowę z weterynarzem i rodziną.

To notatki do rozmowy z weterynarzem, nie diagnoza.

## Pliki

| Plik | Co robi |
|---|---|
| `index.html` | szkielet strony, nawigacja, okno edycji dnia |
| `styles.css` | wygląd (jasny i ciemny motyw, styl wydruku A4) |
| `app.js` | cała logika: profil, oceny, kalendarz, bilans, przegląd tygodnia, wydruk, .ics, kopia JSON |
| `sw.js` | service worker, działanie offline |
| `manifest.webmanifest` | instalacja jako aplikacja na telefonie |
| `icons/` | ikony (SVG i PNG) |

Bez zależności, bez kroku budowania. Wystarczy wgrać pliki.

## Wdrożenie na GitHub Pages

1. Utwórz repozytorium i wgraj do niego wszystkie pliki z tego folderu (z katalogiem `icons`).
2. W repozytorium: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   gałąź `main`, katalog `/ (root)`.
3. Po minucie aplikacja będzie pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Wszystkie ścieżki są względne, więc aplikacja działa także w podkatalogu.

**Aktualizacje:** po zmianie plików zwiększ numer w `sw.js` (`const CACHE = 'dobre-dni-v2'`).
Telefony, które mają aplikację, pobiorą nową wersję przy kolejnym otwarciu, a pokażą ją po następnym.

## Instalacja na telefonie

- **iPhone (Safari):** Udostępnij → „Do ekranu początkowego”.
- **Android (Chrome):** menu ⋮ → „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.

## Dane

- Zapisywane wyłącznie w `localStorage` przeglądarki, pod kluczem `dobre-dni.v1`.
  Aplikacja prosi przeglądarkę o trwałe przechowywanie (`navigator.storage.persist`).
- Nic nie jest wysyłane na serwer. Brak kont, analityki i zewnętrznych skryptów.
- **Kopia zapasowa:** Więcej → „Zapisz kopię (.json)”. Plik można wczytać na innym urządzeniu
  (Więcej → „Wczytaj kopię” albo na ekranie powitalnym). Wczytanie zastępuje obecne dane.
- Na iPhonie dane aplikacji dodanej do ekranu początkowego są oddzielne od danych w Safari.

Format pliku kopii:

```json
{
  "version": 1,
  "pet": { "name": "Burek", "species": "pies", "loves": ["spacer wokół bloku", "..."] },
  "days": { "2026-12-08": { "r": "good", "note": "apetyt" } },
  "reviews": { "2026-12-07": { "items": [{ "t": "spacer wokół bloku", "v": true }] } },
  "reminder": "20:00",
  "created": "2026-11-01",
  "lastExport": "2026-12-08T15:02:08.000Z"
}
```

`r` to `good`, `meh` albo `bad`. Klucze w `reviews` to daty poniedziałków.

## Przypomnienie wieczorne

Więcej → „Pobierz przypomnienie (.ics)”. Plik zawiera jedno wydarzenie powtarzane codziennie
o wybranej godzinie, z powiadomieniem w chwili rozpoczęcia. Godzina jest zapisana jako czas lokalny
telefonu. Aby zmienić godzinę, usuń stare wydarzenie z kalendarza i pobierz nowy plik.

## Decyzje projektowe

- Aplikacja nie wydaje werdyktu, nie ma progów ani punktacji. Bilans to same liczby dni.
- Dni sprzed rozpoczęcia zapisków nie są liczone jako „bez oceny”.
- Oceny oznaczone są kolorem i symbolem (`+`, `~`, `−`), więc wydruk czarno-biały też jest czytelny.
- Brak oceny z wczoraj pokazuje się na ekranie „Dziś” z przyciskiem do uzupełnienia.
  Każdy miniony dzień można też zmienić w kalendarzu.
