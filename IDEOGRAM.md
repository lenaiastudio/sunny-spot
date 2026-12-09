# Ilustracje z Ideogram: ustawienia, prompty i pliki

Styl wyznacza obraz powitalny: ciągła, lekko nierówna czarna kreska i swobodna akwarela w kolorach miodu
i brzoskwini na kremowym papierze. Pies na wszystkich obrazach to ten sam stary, żółty pies z siwym pyskiem.
Kot to rudy, kremowy kot. Kolory są ciepłe i pogodne, bez szarości, a zwierzęta mają spokojne albo zadowolone miny.

## Ustawienia w Ideogram (grudzień 2026)

- **Model: Ideogram 4.6**, także do poprawek. To własny model Ideogram, więc obowiązuje regulamin opisany niżej.
  Modele innych firm dostępne w Ideogram (Nano Banana, GPT Image, Seedream) mogą mieć inne warunki, więc ich nie używamy.
- **Prywatność:** obraz jest prywatny, dopóki ktoś nie kliknie „Publish to community”. Nie publikujemy.
- **Magic Prompt: wyłączony.** Gdy jest obraz odniesienia, przełącznika nie ma i Ideogram nic nie dopisuje.
- **Nie ma pola negative prompt.** Zakazy (bez napisów, bez znaku wodnego) są w treści promptu.
- **Koszt za 4 warianty w 2K:** jakość High bez obrazu odniesienia 40 kredytów, High z obrazem odniesienia 88,
  Medium z obrazem odniesienia 24.
- **Koszt poprawki w Precise Edit:** 6 kredytów za jeden wynik w tej samej rozdzielczości.

## Jak powstał zestaw

1. **Obraz powitalny:** prompt 1 z opisem stylu, jakość High, proporcje 3:2. Wybrany wariant 2.
2. **Obrazy 2–6:** wariant 2 jako obraz odniesienia, jakość Medium. W galerii: strzałka przy „Edit”
   → „Generate Image”, potem wybór modelu Ideogram 4.6. Obraz odniesienia przenosi kreskę, kolory i wygląd psa,
   ale nie kadr.
3. **Koty 7–9:** tak samo, z obrazem powitalnym jako odniesieniem i pogodniejszą paletą w prompcie,
   bo pierwsze koty wyszły zbyt szare i ponure. 3 × 24 = 72 kredyty.
4. **Poprawki:** psy na obrazach 1, 2, 4 i 6 miały smutne miny, a kot na parapecie był szary.
   Zmienione w Precise Edit (opis niżej): 8 poprawek × 6 = 48 kredytów.

## Opis stylu

Do promptu 1 (bez obrazu odniesienia):

```
Minimal hand-drawn illustration, one continuous warm dark-brown ink line, soft flat watercolor washes in honey yellow and pale peach, lots of empty warm cream paper space, plain cream background (#FBF4EA). Gentle, calm, tender, quiet mood. Editorial picture-book style. Not cartoonish, not kawaii, no text, no letters, no logo, no watermark, no frame.
```

Do promptów 2–6 (z obrazem odniesienia):

```
Draw it in the same style as the reference image: the same bold, slightly wobbly continuous black ink line and loose watercolor washes in honey yellow and pale peach on warm cream paper. Use the reference image only for the drawing style, not for the composition or the scene. Minimal hand-drawn illustration with lots of empty cream paper space and a plain cream background. Gentle, calm, tender, quiet mood. Not cartoonish, not kawaii, no text, no letters, no logo, no watermark, no frame.
```

Do promptów 7–9 (koty, obraz powitalny jako odniesienie, pogodniejsze kolory):

```
Draw it in the same style as the reference image: the same bold, slightly wobbly continuous black ink line and loose watercolor washes on warm cream paper. Use the reference image only for the drawing style, not for the composition or the scene. Cheerful, warm, sunny colors: honey yellow, apricot orange, soft coral pink and a touch of fresh sage green, no grey gloom. Minimal hand-drawn illustration with lots of empty cream paper space and a plain cream background. Gentle, calm, tender, happy mood. Not cartoonish, not kawaii, no text, no letters, no logo, no watermark, no frame.
```

## Czego nie rysujemy

Tęczowy most, skrzydła, aureola, niebo z chmurami, pusta obroża, pusta miska, puste legowisko, łzy, szpital,
strzykawka, kroplówka, kołnierz ochronny, wychudzone ciało, mrok, fotorealizm, 3D. Także smutne miny i szare, ponure kolory.

Osoba, która otwiera aplikację, nie jest jeszcze w żałobie. Opiekuje się żywym zwierzęciem.
Dlatego nie ma symboli śmierci ani obrazów cierpienia.

## Obrazy

### 1. Ekran powitalny (3:2): `img/powitanie.jpg`
```
An elderly dog with a grey muzzle lying on a knitted blanket, head resting on its front paws, eyes open and calm, and an old cat curled up beside it, warm late-afternoon light.
```
Poprawka: mina psa.

### 2. Dłoń na głowie psa (1:1): `img/pomoc-pies.jpg`
Gdzie: góra ekranu Pomoc u opiekunów psów.
```
Close-up of a person's hand gently resting on the head of an old yellow dog with a grey muzzle and floppy ears, the dog's eyes half-closed in trust and comfort. The dog may look like the dog in the reference image.
```
Poprawka: mina psa (zamknięte z zadowolenia oczy, lekki uśmiech).

### 3. Kot na parapecie (1:1): `img/pomoc-kot.jpg`
Gdzie: góra ekranu Pomoc u opiekunów kotów.
Pierwsza wersja („An old thin cat…”) dała wychudzone, kościste koty, dlatego opis jest zmieniony:
```
An elderly cat with soft, slightly scruffy fur and a greying face, sitting peacefully on a windowsill in soft morning sunlight, seen from the side, looking outside, a small plant pot next to it. The cat looks well cared for and calm, with a soft rounded fluffy body, not skinny.
```
Poprawka: szare futro przemalowane na rude, jak u kotów 7–9.

### 4. Wieczór, herbata, notes (3:2): `img/wieczor-pies.jpg`
Gdzie: Więcej, karta „Wieczorne przypomnienie”, u opiekunów psów.
```
A cup of tea and a small open notebook with a pencil on a wooden table in warm evening lamp light, an old dog with a grey muzzle resting on a blanket in the background. The notebook pages are blank.
```
Poprawka: mina psa i koralowa poduszka zamiast szarej.

### 5. Powolny spacer (3:2): `img/tydzien-pies.jpg`
Gdzie: góra przeglądu „Ulubione rzeczy”, u opiekunów psów. Pies jest widoczny od tyłu, więc nie wymagał poprawki.
```
An old yellow dog with a grey muzzle walking slowly on a loose leash beside a person's legs on an autumn park path, seen from behind, a few fallen leaves.
```

### 6. Rozmowa z weterynarzem (3:2): `img/weterynarz-pies.jpg`
Gdzie: Podsumowanie, ramka „Dla weterynarza”, u opiekunów psów.
```
A calm conversation in a warm, homely veterinary room: a person holding a sheet of paper, an old yellow dog with a grey muzzle lying quietly at their feet, a friendly vet listening. Not clinical, no medical instruments.
```
Poprawki: pastelowe kolory ubrań zamiast szarych, potem mina psa (z maską, opis niżej).

### 7. Kot wieczorem (3:2): `img/wieczor-kot.jpg`
Gdzie: Więcej, karta „Wieczorne przypomnienie”, u opiekunów kotów.
```
A cup of tea and a small open notebook with a pencil on a wooden table in warm golden evening lamp light, and an elderly ginger and cream tabby cat curled up contentedly on a soft coral blanket beside them, eyes gently open, with a peaceful, content expression. The cat has soft, slightly scruffy fur with a few white hairs on its face, looks well cared for, with a soft rounded fluffy body, not skinny. The notebook pages are blank.
```

### 8. Kot w plamie słońca (3:2): `img/tydzien-kot.jpg`
Gdzie: góra przeglądu „Ulubione rzeczy”, u opiekunów kotów.
```
An elderly ginger and cream tabby cat stretched out happily in a warm patch of afternoon sunlight on a wooden floor near a window, eyes softly half-open, with a peaceful, content expression, a small ball of wool beside it. The cat has soft, slightly scruffy fur with a few white hairs on its face, looks well cared for, with a soft rounded fluffy body, not skinny.
```

### 9. Kot u weterynarza (3:2): `img/weterynarz-kot.jpg`
Gdzie: Podsumowanie, ramka „Dla weterynarza”, u opiekunów kotów.
```
A calm, friendly conversation in a bright, homely veterinary room: a smiling person holding a sheet of paper, an elderly ginger and cream tabby cat sitting calmly on their lap with a peaceful, content expression, and a kind vet sitting opposite, listening. The cat has soft, slightly scruffy fur with a few white hairs on its face, looks well cared for, with a soft rounded fluffy body, not skinny. Not clinical, no medical instruments.
```

## Poprawki w Precise Edit

W galerii: obraz → „Open in app” → „Precise Edit”, model Ideogram 4.6. Zmianę opisuje się w polu „What should change?”
i zawsze dopisuje, czego nie zmieniać („Keep everything else exactly the same: the same drawing, the same ink line
and watercolor style, …”).

Mina psa na obrazach 1 i 4:
```
Make the dog's face look a little happier and less sad: relaxed, softly raised eyebrows instead of worried ones, eyes gently open with a warm, bright, content look, and a slight relaxed smile.
```
Na obrazie 4 dodatkowo: `Also make the greyish cushion a soft, warm coral pink.`

Mina psa na obrazie 2:
```
Make the dog's face look happy and content while being petted: eyes softly closed in bliss, the closed eyelids gently curved like a smile, a relaxed brow instead of droopy, tired eyes, and a slight soft smile.
```

Obraz 6: pies jest mały na tle sceny. Poprawka całego obrazu zmieniała go w szczeniaka bez siwego pyska
albo prawie nie zmieniała miny. Pomogły dwa kroki. Najpierw kolory ubrań (`the vet's shirt and trousers in pale muted
sage green, the person's trousers in pale muted denim blue`, z prośbą o zachowanie psa). Potem „Mask & context window”:
prostokątna maska na głowie psa, okno kontekstu Auto i opis:
```
Make the old dog's face look happier and content: eyes open and bright with a warm, friendly, content look instead of tired, heavy eyelids, relaxed brows, and a gentle soft smile. Keep the grey muzzle, the floppy ears, the dog's age and pose, and the same ink line and watercolor style.
```

Obraz 3:
```
Recolor the cat's grey fur to a warm ginger and cream tabby: soft apricot-orange and honey yellow watercolor washes with a few soft ginger stripes and a creamy white chest, keeping a few pale hairs on its face, so it looks like a cheerful, well cared for old ginger cat.
```

## Pies czy kot

Który obraz widać, zależy od zwierzęcia w profilu (`ILLU` w `app.js`). Obraz powitalny pokazuje psa i kota razem.
Każde inne miejsce ma wersję z psem i z kotem. Gdyby którejś brakowało, opiekun nie zobaczy obrazu
zamiast obcego zwierzęcia. Nowy obraz: wygenerować go z obrazem odniesienia jak prompty 2–9, przygotować skryptem,
dopisać wpis w `ILLU` i plik do `ASSETS` w `sw.js`.

## Pliki

- **Oryginały PNG** (2496×1664 albo 2048×2048) leżą w `zrodla/`. Poprawione wersje mają literę po numerze
  (`1b-powitanie-mina.png`; `6b` to krok pośredni z samymi kolorami ubrań). Ten folder nie trafia do repozytorium.
  Kopie zostają też w bibliotece Ideogram.
- **Pliki w aplikacji** leżą w `img/` jako JPG o szerokości 1200 px. Przygotowuje je skrypt `narzedzia/przygotuj-ilustracje.ps1`:
  wyrównuje papier do koloru powierzchni, na której leży obraz (także w ciemniejszych rogach), kadruje i zmniejsza.
  Kadr zostawia wokół rysunku margines papieru, bo obraz leży w aplikacji w prostokątnej ramce, jak odbitka.
  ```powershell
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\1b-powitanie-mina.png -Dst img\powitanie.jpg -Ratio 2
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\2b-dlon-mina.png -Dst img\pomoc-pies.jpg -Ratio 1.3333
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\3b-kot-rudy.png -Dst img\pomoc-kot.jpg -Ratio 1.3333
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\4b-wieczor-mina.png -Dst img\wieczor-pies.jpg -Ratio 2 -Target '#FFFCF7'
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\5-spacer.png -Dst img\tydzien-pies.jpg -Ratio 2
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\6c-weterynarz-mina.png -Dst img\weterynarz-pies.jpg -Ratio 1.5 -Target '#F6EBDD'
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\7-wieczor-kot.png -Dst img\wieczor-kot.jpg -Ratio 2 -Target '#FFFCF7'
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\8-slonce-kot.png -Dst img\tydzien-kot.jpg -Ratio 2
  .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\9-weterynarz-kot.png -Dst img\weterynarz-kot.jpg -Ratio 1.5 -Target '#F6EBDD'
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
