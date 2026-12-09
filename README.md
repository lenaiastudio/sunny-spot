# Sunny Spot

Dziennik dobrych i złych dni dla opiekuna starego lub nieuleczalnie chorego psa albo kota.
Opiekun co wieczór zaznacza, jaki był dzień. Po miesiącu ma zapis, z którym łatwiej rozmawiać
z weterynarzem i z rodziną.

> Pamiętaj, że diagnozę może postawić tylko weterynarz.

Aplikacja: https://lenaiastudio.github.io/sunny-spot/

Nazwa oznacza ciepłe miejsce w słońcu, w którym stary pies albo kot lubi drzemać, i jasny punkt trudnego dnia.
Do grudnia 2026 aplikacja nazywała się „Dobre dni, złe dni” (opis przeprowadzki niżej).

## Pliki

| Plik | Co robi |
|---|---|
| `index.html` | szkielet strony, dolna nawigacja, arkusz edycji dnia |
| `styles.css` | wygląd (jasny i ciemny motyw, styl wydruku A4) |
| `art.js` | rysunki psa i kota, ikony pogody i ikony interfejsu (SVG) |
| `wiedza.js` | treść ekranu „Na co patrzeć”: objawy do zaznaczania, znane choroby, obszary obserwacji, źródła |
| `app.js` | cała logika: powitanie, profil ze zdjęciem, wiekiem i chorobami, oceny z objawami, kalendarz, podsumowanie, przegląd tygodnia, „Na co patrzeć”, pomoc, wydruk, .ics, kopia JSON |
| `sw.js` | service worker, działanie offline |
| `manifest.webmanifest` | instalacja jako aplikacja na telefonie |
| `icons/` | ikony (SVG i PNG) |
| `img/` | ilustracje z Ideogram (JPG, 1200 px) |
| `narzedzia/` | skrypt przygotowujący ilustracje (aplikacja działa bez niego) |

Aplikacja nie ma zależności ani kroku budowania. Pliki trafiają na serwer w niezmienionej postaci.

## Wdrożenie na GitHub Pages

1. Utwórz repozytorium i wgraj do niego wszystkie pliki projektu (razem z katalogami `icons` i `img`).
2. W repozytorium wybierz **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   gałąź `main`, katalog `/ (root)`.
3. Po minucie aplikacja będzie pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Wszystkie ścieżki są względne, więc aplikacja działa także w podkatalogu.

### Aktualizacje

Po każdej zmianie plików zwiększ numer w `sw.js` (`const CACHE = PREFIX + 'v6'`).
Telefony, które mają aplikację, pobiorą nową wersję przy kolejnym otwarciu, a pokażą ją po następnym.
Nowa wersja pobiera pliki prosto z serwera (`cache: 'reload'`), z pominięciem pamięci HTTP przeglądarki,
bo GitHub Pages pozwala trzymać pliki 10 minut.
Service worker usuwa wyłącznie własne stare kopie (przedrostek `sunny-spot-`), bo inne aplikacje spod adresu
`lenaiastudio.github.io` korzystają ze wspólnej pamięci podręcznej. Kopie ze starej nazwy (`dobre-dni-`) zostają,
żeby dawna ikona na telefonie dalej się otwierała.

## Instalacja na telefonie

- Na iPhonie w Safari wybierz Udostępnij, a potem „Do ekranu początkowego”.
- Na Androidzie w Chrome otwórz menu ⋮ i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.

## Przeprowadzka ze starego adresu

W grudniu 2026 aplikacja zmieniła nazwę i adres: z `lenaiastudio.github.io/dobre-dni-zle-dni`
na `lenaiastudio.github.io/sunny-spot`. Stary adres już nie działa.

- Na Androidzie i na komputerze otwórz nowy adres w dotychczasowej przeglądarce. Notatki są na miejscu,
  bo przeglądarka trzyma je dla całego `lenaiastudio.github.io`. Dodaj ikonę od nowa, starą usuń.
- Na iPhonie aplikacja z ekranu początkowego ma osobne dane. Otwórz starą ikonę (dalej działa z pamięci
  telefonu) i wybierz Więcej → „Zapisz kopię”. Potem otwórz nowy adres w Safari, dodaj go do ekranu
  początkowego i w nowej ikonie wybierz „Wczytaj kopię”. Na koniec usuń starą ikonę.

## Dane

- Notatki leżą wyłącznie w `localStorage` przeglądarki, pod kluczem `dobre-dni.v1`.
  Klucz pochodzi z pierwszej nazwy aplikacji i zostaje, żeby notatki nie zginęły po zmianie nazwy.
  Aplikacja prosi przeglądarkę o trwałe przechowywanie (`navigator.storage.persist`).
- Aplikacja niczego nie wysyła na serwer i nie ma kont, analityki ani zewnętrznych skryptów.
- Kopię zapasową zapisuje przycisk Więcej → „Zapisz kopię”. Plik można wczytać na innym urządzeniu
  (Więcej → „Wczytaj kopię” albo na ekranie powitalnym). Wczytanie zastępuje obecne dane.
- Na iPhonie dane aplikacji dodanej do ekranu początkowego są oddzielne od danych w Safari.

Format pliku kopii:

```json
{
  "version": 1,
  "pet": {
    "name": "Burek", "species": "pies", "loves": ["spacer wokół bloku", "..."], "photo": "data:image/jpeg;base64,...",
    "born": "2013-12", "conds": ["serce", "nerki"], "condOther": "choroba wątroby"
  },
  "days": {
    "2026-12-08": { "r": "good", "note": "apetyt" },
    "2026-12-09": { "r": "meh", "note": "", "s": ["kaszel", "mocz"], "srr": 26 }
  },
  "reviews": { "2026-12-07": { "items": [{ "t": "spacer wokół bloku", "v": true }] } },
  "reminder": "20:00",
  "created": "2026-11-01",
  "lastExport": "2026-12-08T15:02:08.000Z",
  "ui": { "firstStepsHidden": false, "reminderAdded": true, "backupNudgeAt": null, "profileNudgeHidden": false }
}
```

Pole `r` przyjmuje wartości `good`, `meh` albo `bad`. Klucze w `reviews` oznaczają daty poniedziałków.
Wiek leży w `born` jako przybliżony miesiąc urodzenia, wyliczony z wieku wpisanego w profilu, więc z czasem rośnie sam.
`conds` zawiera identyfikatory chorób z `CONDITIONS` w `wiedza.js`, `s` identyfikatory objawów z `SIGNS`,
a `srr` liczbę oddechów na minutę we śnie. Starsze kopie bez tych pól wczytują się bez zmian.
Zdjęcie jest zmniejszane w telefonie do 640 px (JPEG) i zapisywane razem z notatkami, więc trafia też do kopii.

## Przypomnienie wieczorne

Więcej → „Dodaj przypomnienie do kalendarza” pobiera plik `.ics` z jednym wydarzeniem powtarzanym codziennie
o wybranej godzinie, z powiadomieniem w chwili rozpoczęcia. Godzina jest zapisana jako czas lokalny
telefonu. Aby zmienić godzinę, usuń stare wydarzenie z kalendarza i pobierz nowy plik.

## Dla kogo i w jakim tonie

Aplikację otwiera zwykle osoba zmęczona i smutna, często wieczorem, z telefonem w jednej ręce.
Decyzje projektowe:

- **Oceny jako pogoda.** Dobry dzień ma ikonę słońca, taki sobie słońca za chmurką, zły deszczu.
  Kolory są spokojne, bez alarmowej czerwieni. Każda ocena ma ikonę, więc nie trzeba rozróżniać kolorów,
  a wydruk czarno-biały jest czytelny.
- **Żadnych werdyktów.** Aplikacja nie ma progów ani punktacji. Podsumowanie pokazuje liczby dni.
  Pomoc mówi wprost, że decyzję podejmuje się razem z weterynarzem.
- **Wiek i znane choroby w profilu.** Wiek wpisuje się w przybliżeniu, w latach. Choroby wybiera się z listy
  (inna dla psa i dla kota) albo wpisuje w polu „Inne”. Wiek i choroby trafiają na stronę dla weterynarza.
- **Objawy przy wpisie dnia.** Pod polem na słowo jest zwinięta lista „Zauważone objawy”: dwanaście objawów
  ogólnych i objawy dopasowane do chorób z profilu. Przy chorobie serca i przy astmie u kota dochodzi pole
  na liczbę oddechów na minutę we śnie. Ocena dnia nadal zajmuje jedno stuknięcie. Objawy zaznacza się
  w razie potrzeby. Strona dla weterynarza pokazuje, ile dni wystąpił każdy objaw i kiedy.
- **Opis ocen.** Opis dobrego, słabszego i złego dnia idzie za skalą HHHHHMM i materiałami Ohio State
  University, bo wytyczne nie definiują dobrego i złego dnia. Ból i duszność ważą w nim najwięcej. Punktem
  odniesienia jest zwykłe zachowanie zwierzęcia.
- **„Na co patrzeć” z wytycznych.** Ekran streszcza wytyczne weterynaryjne (AAHA, IAAHPC, AAFP, ACVIM, IRIS,
  IVETF, iCatCare), badania i materiały dla opiekunów z wydziałów weterynarii i organizacji weterynaryjnych.
  Zawiera opis oceny dnia ze wskazówkami, osiem obszarów obserwacji na co dzień, osobne listy przy chorobach
  z profilu, objawy wymagające telefonu od razu i zmiany typowe dla starszego wieku. Pod każdą kartą stoi linia
  „Według …”. Na dole jest pełna lista źródeł z odnośnikami, sprawdzonymi w grudniu 2026 roku. Liczby pojawiają
  się tylko za źródłem. Liczbę oddechów, przy której trzeba dzwonić, ustala weterynarz. Skal z punktami
  (HHHHHMM, Lap of Love) aplikacja nie przenosi.
- **Bez poczucia winy.** Przy brakującym wpisie z wczoraj pojawia się zdanie „Brakuje wpisu z wczoraj.
  Możesz go dodać teraz.” Każdy wpis można zmienić.
- **Tekst neutralny płciowo.** Teksty omijają formy „zapomniałaś/zapomniałeś” i używają czasu teraźniejszego,
  przyszłego oraz trybu rozkazującego.
- **Prosty, ludzki język.** Teksty nie używają zaimków wskazujących („to”, „ta”, „ten”, „tym”), zestawień
  w rodzaju „nie A, tylko B” ani zwrotów typowych dla czatbotów („Warto…”, „Pamiętaj…”, „Nie musisz…”,
  nagłówków z dwukropkiem). Zdania mówią wprost, co się dzieje i co zrobić. Jedynym świadomym wyjątkiem
  jest plakietka o diagnozie (niżej).
- **Osobna plakietka o diagnozie.** Dwa krótkie zdania postawione obok siebie też potrafią brzmieć
  jak zestawienie „A, nie B”. Dlatego pod opisem „Notatki do rozmowy z weterynarzem” zdanie „Pamiętaj, że
  diagnozę może postawić tylko weterynarz” stoi w osobnym wierszu, w bezszeryfowym kroju, z ikoną stetoskopu,
  na podświetlonym tle bez ramki (`.vet-note`).
- **Bez wykrzykników, gamifikacji i infantylnych obrazków.** Ilustracje mają spokojną kreskę i ciepłą, pogodną
  akwarelę. Przedstawiają starego psa z siwym pyskiem i rudego kota, oba ze spokojną albo zadowoloną miną.
  Opiekun kota widzi kota, opiekun psa widzi psa.
- **Spokojny, poważny układ, jak zeszyt z kartą pacjenta.** Proste kąty, cienkie linie i karty bez cieni.
  Oceny, ostatnie 7 dni i liczby dni tworzą rubryki w jednej ramce, kalendarz ma postać siatki z linii,
  a zdjęcie zwierzęcia i rysunki mają prostokątne ramki, jak odbitki wklejone do zeszytu.
- **Wyrównanie.** Nagłówki ekranów, powitanie, pytanie o dzień, pasek ostatnich 7 dni i karty z siatką dni
  stoją na środku. Dłuższe teksty, listy, Pomoc, formularze i strona dla weterynarza zostają przy lewej krawędzi.
- **Pogodne kolory bez brązu.** Jasny motyw przypomina kremowy papier z atramentem w kolorze głębokiej morskiej
  zieleni. Ciemny motyw na wieczorne wpisy używa morskiej zieleni z kremowym tekstem i morelowymi przyciskami,
  żeby wieczorem nie było ponuro. Dni mają kolory pogody (słoneczne złoto, koral i chabrowy deszcz) z ciemnym napisem.
- **Duże cele dotyku i duży tekst**, żeby dało się wpisać dzień jedną ręką.
- **Wyjaśnienia tam, gdzie są potrzebne.** Ekran powitalny z kartą „Jak korzystać z aplikacji”, „Nie wiesz,
  co wybrać?” pod oceną, karta „Na początek” (ikona na ekranie, przypomnienie) i pełna Pomoc z pytaniami.
- **Najpierw ikona na iPhonie.** Przed startem aplikacja prosi o dodanie ikony do ekranu, bo Safari i aplikacja
  z ekranu mają osobne dane.
- Dni sprzed rozpoczęcia notatek nie są liczone jako „bez wpisu”.

Ilustracje w `img/` pochodzą z Ideogram: powitanie, góra Pomocy, przegląd ulubionych rzeczy, wieczorne przypomnienie
i ramka „Dla weterynarza”. Obraz zależy od gatunku w profilu (`ILLU` w `app.js`). Poza powitaniem, na którym są
oba zwierzęta, każde miejsce ma wersję z psem i z kotem.
Rysunki leżą w prostokątnej ramce. W jasnym motywie papier obrazka ma kolor powierzchni, na której leży,
a w ciemnym jest lekko przygaszony. Małe rysunki psa i kota w formularzu oraz ikony są własne (SVG w `art.js`).
Ustawienia, prompty, koszty, przygotowanie plików i prawa do obrazów opisuje `IDEOGRAM.md`.

## Lokalnie

Na `localhost` service worker jest wyłączony, żeby zmiany było widać od razu. Działanie offline sprawdza się na GitHub Pages.
