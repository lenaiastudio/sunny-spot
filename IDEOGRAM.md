# Ilustracje z Ideogram: ustawienia, prompty i pliki

Styl wyznacza obraz powitalny: ciągła, lekko nierówna czarna kreska i swobodna akwarela w kolorach miodu
i brzoskwini na kremowym papierze. Pies na wszystkich obrazach to ten sam stary, żółty pies z siwym pyskiem.

## Ustawienia w Ideogram (grudzień 2026)

- **Model: Ideogram 4.6.** To własny model Ideogram, więc obowiązuje regulamin opisany niżej.
  Modele innych firm dostępne w Ideogram (Nano Banana, GPT Image, Seedream) mogą mieć inne warunki, więc ich nie używamy.
- **Prywatność:** obraz jest prywatny, dopóki ktoś nie kliknie „Publish to community”. Nie publikujemy.
- **Magic Prompt: wyłączony.** Gdy jest obraz odniesienia, przełącznika nie ma i Ideogram nic nie dopisuje.
- **Nie ma pola negative prompt.** Zakazy (bez napisów, bez znaku wodnego) są w treści promptu.
- **Koszt za 4 warianty w 2K:** jakość High bez obrazu odniesienia 40 kredytów, High z obrazem odniesienia 88,
  Medium z obrazem odniesienia 24.

## Jak powstał zestaw

1. **Obraz powitalny:** prompt 1 z opisem stylu, jakość High, proporcje 3:2. Wybrany wariant 2.
2. **Pozostałe obrazy:** wariant 2 jako obraz odniesienia, jakość Medium. W galerii: strzałka przy „Edit”
   → „Generate Image”, potem wybór modelu Ideogram 4.6. Obraz odniesienia przenosi kreskę, kolory i wygląd psa,
   ale nie kadr.

## Opis stylu

Do promptu 1 (bez obrazu odniesienia):

```
Minimal hand-drawn illustration, one continuous warm dark-brown ink line, soft flat watercolor washes in honey yellow and pale peach, lots of empty warm cream paper space, plain cream background (#FBF4EA). Gentle, calm, tender, quiet mood. Editorial picture-book style. Not cartoonish, not kawaii, no text, no letters, no logo, no watermark, no frame.
```

Do promptów 2–6 (z obrazem odniesienia):

```
Draw it in the same style as the reference image: the same bold, slightly wobbly continuous black ink line and loose watercolor washes in honey yellow and pale peach on warm cream paper. Use the reference image only for the drawing style, not for the composition or the scene. Minimal hand-drawn illustration with lots of empty cream paper space and a plain cream background. Gentle, calm, tender, quiet mood. Not cartoonish, not kawaii, no text, no letters, no logo, no watermark, no frame.
```

## Czego nie rysujemy

Tęczowy most, skrzydła, aureola, niebo z chmurami, pusta obroża, pusta miska, puste legowisko, łzy, szpital,
strzykawka, kroplówka, kołnierz ochronny, wychudzone ciało, mrok, fotorealizm, 3D.

Osoba, która otwiera aplikację, nie jest jeszcze w żałobie. Opiekuje się żywym zwierzęciem.
Dlatego nie ma symboli śmierci ani obrazów cierpienia.

## Obrazy

### 1. Ekran powitalny (3:2): w aplikacji jako `img/powitanie.jpg`
```
An elderly dog with a grey muzzle lying on a knitted blanket, head resting on its front paws, eyes open and calm, and an old cat curled up beside it, warm late-afternoon light.
```

### 2. Dłoń na głowie psa (1:1): `img/pomoc-pies.jpg`
Gdzie: góra ekranu Pomoc u opiekunów psów.
```
Close-up of a person's hand gently resting on the head of an old yellow dog with a grey muzzle and floppy ears, the dog's eyes half-closed in trust and comfort. The dog may look like the dog in the reference image.
```

### 3. Stary kot na parapecie (1:1): `img/pomoc-kot.jpg`
Gdzie: góra ekranu Pomoc u opiekunów kotów.
Pierwsza wersja („An old thin cat…”) dała wychudzone, kościste koty, dlatego opis jest zmieniony:
```
An elderly cat with soft, slightly scruffy fur and a greying face, sitting peacefully on a windowsill in soft morning sunlight, seen from the side, looking outside, a small plant pot next to it. The cat looks well cared for and calm, with a soft rounded fluffy body, not skinny.
```

### 4. Wieczór, herbata, notes (3:2): `img/wieczor-pies.jpg`
Gdzie: Więcej, karta „Wieczorne przypomnienie”, u opiekunów psów.
```
A cup of tea and a small open notebook with a pencil on a wooden table in warm evening lamp light, an old dog with a grey muzzle resting on a blanket in the background. The notebook pages are blank.
```

### 5. Powolny spacer (3:2): `img/tydzien-pies.jpg`
Gdzie: góra przeglądu „Ulubione rzeczy”, u opiekunów psów.
```
An old yellow dog with a grey muzzle walking slowly on a loose leash beside a person's legs on an autumn park path, seen from behind, a few fallen leaves.
```

### 6. Rozmowa z weterynarzem (3:2): `img/weterynarz-pies.jpg`
Gdzie: Podsumowanie, ramka „Dla weterynarza”, u opiekunów psów.
```
A calm conversation in a warm, homely veterinary room: a person holding a sheet of paper, an old yellow dog with a grey muzzle lying quietly at their feet, a friendly vet listening. Not clinical, no medical instruments.
```

## Pies czy kot

Który obraz widać, zależy od zwierzęcia w profilu (`ILLU` w `app.js`). Obraz powitalny pokazuje psa i kota razem.
Tam, gdzie nie ma jeszcze wersji z kotem (wieczór, spacer, weterynarz), opiekun kota nie widzi obrazu,
zamiast oglądać obcego psa. Żeby dodać kocią wersję: wygenerować ją z obrazem odniesienia jak prompty 2–6,
przygotować skryptem, dopisać wpis `kot` w `ILLU` i plik do `ASSETS` w `sw.js`.

## Pliki

- **Oryginały PNG** (2496×1664 albo 2048×2048) leżą w `zrodla/`. Ten folder nie trafia do repozytorium.
  Kopie zostają też w bibliotece Ideogram.
- **Pliki w aplikacji** leżą w `img/` jako JPG o szerokości 1200 px. Przygotowuje je skrypt `narzedzia/przygotuj-ilustracje.ps1`:
  wyrównuje papier do koloru powierzchni, na której leży obraz (także w ciemniejszych rogach), kadruje i zmniejsza.
  Kadr jest tak duży, żeby rysunek zmieścił się w obu kierunkach, bo brzegi obrazu w aplikacji są wygaszone.
  ```powershell
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\1-powitanie.png -Dst img\powitanie.jpg -Ratio 2
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\2-dlon.png -Dst img\pomoc-pies.jpg -Ratio 1.3333
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\3-kot.png -Dst img\pomoc-kot.jpg -Ratio 1.3333
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\4-wieczor.png -Dst img\wieczor-pies.jpg -Ratio 2 -Target '#FFFCF7'
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\5-spacer.png -Dst img\tydzien-pies.jpg -Ratio 2
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\6-weterynarz.png -Dst img\weterynarz-pies.jpg -Ratio 1.5 -Target '#F6EBDD'
  ```
  `-Target`: #FBF4EA dla obrazu na tle strony (domyślnie), #FFFCF7 w karcie (`.card`), #F6EBDD w miękkiej ramce (`.soft`).
  Ten sam kolor podaje się w `ILLU` jako `on: 'page'`, `'card'` albo `'soft'`.
- Każdy nowy plik w `img/` trzeba dopisać do listy `ASSETS` w `sw.js`, żeby działał offline.

## Prawa do obrazów (stan na grudzień 2026)

- Ideogram nie rości sobie praw do wygenerowanych obrazów i nie ogranicza ich użycia komercyjnego (Regulamin, pkt 2.1; ostatnia zmiana 14 sierpnia 2024).
- Ryzyko prawne użycia komercyjnego Ideogram przerzuca na użytkownika (pkt 4.2).
- Obrazy nie są na wyłączność: podobny obraz może powstać u kogoś innego.
- Publiczne obrazy inni użytkownicy mogą remiksować. Dlatego obrazy zostają prywatne.
- Nie wolno usuwać znaków wodnych, jeśli Ideogram je doda (pkt 6.2). Na tych obrazach ich nie ma.
- Obrazy w całości wygenerowane przez AI zwykle nie są chronione prawem autorskim, więc ktoś inny też mógłby je skopiować.
