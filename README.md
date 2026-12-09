# Sunny Spot

Dziennik dobrych i złych dni dla opiekuna starego lub nieuleczalnie chorego psa albo kota.
Co wieczór jedna ocena dnia. Po miesiącu opiekun ma fakty zamiast wrażeń
na rozmowę z weterynarzem i rodziną.

To notatki do rozmowy z weterynarzem, nie diagnoza.

Aplikacja: https://lenaiastudio.github.io/sunny-spot/

Nazwa to ciepłe miejsce w słońcu, w którym stary pies albo kot lubi drzemać, i jasny punkt trudnego dnia.
Do grudnia 2026 aplikacja nazywała się „Dobre dni, złe dni” (opis przeprowadzki niżej).

## Pliki

| Plik | Co robi |
|---|---|
| `index.html` | szkielet strony, dolna nawigacja, arkusz edycji dnia |
| `styles.css` | wygląd (jasny i ciemny motyw, styl wydruku A4) |
| `art.js` | rysunki psa i kota, ikony pogody i ikony interfejsu (SVG) |
| `app.js` | cała logika: powitanie, profil ze zdjęciem, oceny, kalendarz, podsumowanie, przegląd tygodnia, pomoc, wydruk, .ics, kopia JSON |
| `sw.js` | service worker, działanie offline |
| `manifest.webmanifest` | instalacja jako aplikacja na telefonie |
| `icons/` | ikony (SVG i PNG) |
| `img/` | ilustracje z Ideogram (JPG, 1200 px) |
| `narzedzia/` | skrypt przygotowujący ilustracje (nie jest potrzebny do działania aplikacji) |

Bez zależności, bez kroku budowania. Wystarczy wgrać pliki.

## Wdrożenie na GitHub Pages

1. Utwórz repozytorium i wgraj do niego wszystkie pliki z tego folderu (z katalogiem `icons`).
2. W repozytorium: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   gałąź `main`, katalog `/ (root)`.
3. Po minucie aplikacja będzie pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Wszystkie ścieżki są względne, więc aplikacja działa także w podkatalogu.

**Aktualizacje:** po zmianie plików zwiększ numer w `sw.js` (`const CACHE = PREFIX + 'v1'`).
Telefony, które mają aplikację, pobiorą nową wersję przy kolejnym otwarciu, a pokażą ją po następnym.
Service worker usuwa tylko własne stare kopie (przedrostek `sunny-spot-`), bo inne aplikacje z tego samego
adresu `github.io` korzystają ze wspólnej pamięci podręcznej. Kopii ze starej nazwy (`dobre-dni-`) celowo
nie usuwa, żeby dawna ikona na telefonie dalej się otwierała.

## Instalacja na telefonie

- **iPhone (Safari):** Udostępnij → „Do ekranu początkowego”.
- **Android (Chrome):** menu ⋮ → „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.

## Przeprowadzka ze starego adresu

W grudniu 2026 aplikacja zmieniła nazwę i adres: z `lenaiastudio.github.io/dobre-dni-zle-dni`
na `lenaiastudio.github.io/sunny-spot`. Stary adres już nie działa.

- **Android i komputer:** otwórz nowy adres w tej samej przeglądarce. Notatki są na miejscu,
  bo przeglądarka trzyma je dla całego `lenaiastudio.github.io`. Dodaj ikonę od nowa, starą usuń.
- **iPhone:** aplikacja z ekranu początkowego ma osobne dane. Otwórz starą ikonę (dalej działa z pamięci
  telefonu), wybierz Więcej → „Zapisz kopię”. Potem otwórz nowy adres w Safari, dodaj go do ekranu
  początkowego i w nowej ikonie wybierz „Wczytaj kopię”. Na koniec usuń starą ikonę.

## Dane

- Zapisywane wyłącznie w `localStorage` przeglądarki, pod kluczem `dobre-dni.v1`.
  Klucz pochodzi z pierwszej nazwy aplikacji i zostaje, żeby notatki nie zginęły po zmianie nazwy.
  Aplikacja prosi przeglądarkę o trwałe przechowywanie (`navigator.storage.persist`).
- Nic nie jest wysyłane na serwer. Brak kont, analityki i zewnętrznych skryptów.
- **Kopia zapasowa:** Więcej → „Zapisz kopię (.json)”. Plik można wczytać na innym urządzeniu
  (Więcej → „Wczytaj kopię” albo na ekranie powitalnym). Wczytanie zastępuje obecne dane.
- Na iPhonie dane aplikacji dodanej do ekranu początkowego są oddzielne od danych w Safari.

Format pliku kopii:

```json
{
  "version": 1,
  "pet": { "name": "Burek", "species": "pies", "loves": ["spacer wokół bloku", "..."], "photo": "data:image/jpeg;base64,..." },
  "days": { "2026-12-08": { "r": "good", "note": "apetyt" } },
  "reviews": { "2026-12-07": { "items": [{ "t": "spacer wokół bloku", "v": true }] } },
  "reminder": "20:00",
  "created": "2026-11-01",
  "lastExport": "2026-12-08T15:02:08.000Z",
  "ui": { "firstStepsHidden": false, "reminderAdded": true, "backupNudgeAt": null }
}
```

`r` to `good`, `meh` albo `bad`. Klucze w `reviews` to daty poniedziałków. Zdjęcie jest zmniejszane
w telefonie do 640 px (JPEG) i zapisywane razem z notatkami, więc trafia też do kopii.

## Przypomnienie wieczorne

Więcej → „Pobierz przypomnienie (.ics)”. Plik zawiera jedno wydarzenie powtarzane codziennie
o wybranej godzinie, z powiadomieniem w chwili rozpoczęcia. Godzina jest zapisana jako czas lokalny
telefonu. Aby zmienić godzinę, usuń stare wydarzenie z kalendarza i pobierz nowy plik.

## Dla kogo i jak to brzmi

Użytkowniczka to zwykle zmęczona, smutna i zdenerwowana osoba, często wieczorem, z telefonem w jednej ręce.
Stąd decyzje:

- **Pogoda zamiast punktów.** Dobry dzień to słońce, taki sobie to słońce za chmurką, zły to deszcz.
  Bez czerwieni alarmowej. Każda ocena ma ikonę, więc nie trzeba rozróżniać kolorów, a wydruk czarno-biały jest czytelny.
- **Żadnych werdyktów.** Nie ma progów ani punktacji. Podsumowanie to same liczby dni.
  Pomoc wprost mówi, że decyzję podejmuje się z weterynarzem.
- **Bez poczucia winy.** Brak wpisu z wczoraj: „To nic, możesz go dodać teraz”. Każdy wpis można zmienić.
- **Tekst neutralny płciowo.** Bez form „zapomniałaś/zapomniałeś”. Czas teraźniejszy, przyszły i tryb rozkazujący.
- **Bez wykrzykników, gamifikacji i infantylnych obrazków.** Ilustracje to spokojna kreska i ciepła, pogodna akwarela:
  stary pies z siwym pyskiem i rudy kot, oba ze spokojną albo zadowoloną miną. Opiekun kota widzi kota, opiekun psa psa.
- **Spokojny, poważny układ, jak zeszyt z kartą pacjenta.** Proste kąty i cienkie linie zamiast zaokrąglonych kart
  z cieniem. Oceny, ostatnie 7 dni i liczby dni to rubryki w jednej ramce, kalendarz to siatka z linii, a zdjęcie
  zwierzęcia i rysunki mają prostokątne ramki, jak odbitki wklejone do zeszytu.
- **Pogodne kolory bez brązu.** Jasny motyw to kremowy papier z atramentem w kolorze głębokiej morskiej zieleni.
  Ciemny motyw na wieczorne wpisy to ta sama morska zieleń z kremowym tekstem i morelowymi przyciskami, a nie czerń,
  żeby wieczorem nie było ponuro. Dni mają kolory pogody: słoneczne złoto, koral i chabrowy deszcz, z ciemnym napisem.
- **Duże cele dotyku i duży tekst**, żeby dało się wpisać dzień jedną ręką.
- **Wyjaśnienia tam, gdzie są potrzebne:** ekran powitalny „Jak to działa”, „Nie wiesz, co wybrać?” pod oceną,
  karta „Na początek” (ikona na ekranie, przypomnienie) i pełna Pomoc z pytaniami.
- **iPhone:** przed startem aplikacja prosi o dodanie ikony do ekranu, bo Safari i aplikacja z ekranu mają osobne dane.
- Dni sprzed rozpoczęcia notatek nie są liczone jako „bez wpisu”.

Ilustracje w `img/` pochodzą z Ideogram: powitanie, góra Pomocy, przegląd ulubionych rzeczy, wieczorne przypomnienie
i ramka „Dla weterynarza”. Obraz zależy od tego, czy w profilu jest pies, czy kot (`ILLU` w `app.js`):
poza powitaniem, na którym są oba, każde miejsce ma wersję z psem i z kotem.
Rysunki leżą w prostokątnej ramce. W jasnym motywie papier obrazka ma kolor powierzchni, na której leży,
a w ciemnym jest lekko przygaszony. Małe rysunki psa i kota w formularzu oraz ikony są własne (SVG w `art.js`).
Ustawienia, prompty, koszty, przygotowanie plików i prawa do obrazów opisuje `IDEOGRAM.md`.

## Lokalnie

Na `localhost` service worker jest wyłączony, żeby zmiany było widać od razu. Działanie offline sprawdza się na GitHub Pages.
