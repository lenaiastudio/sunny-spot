# Ilustracje z Ideogram: prompty i ustawienia

Obecne rysunki (pies i kot na kocu) są w `art.js` i działają od razu. Te prompty są na wypadek,
gdyby ilustracje miały być bogatsze. Styl jest dobrany tak, żeby pasował do palety aplikacji.

## Ustawienia w Ideogram

- **Visibility: Private.** Publiczne obrazy inni użytkownicy mogą remiksować i używać.
- **Magic Prompt: Off**, żeby Ideogram nie dopisywał nic od siebie.
- **Style:** General albo Design (nie Realistic, nie Anime, nie 3D).
- **Spójność:** gdy pierwszy obraz się uda, wgraj go jako *Style reference* do kolejnych.
- **Format:** proporcje podane przy każdym obrazie. Pobierz PNG w najwyższej rozdzielczości.

## Wspólny styl (doklej na końcu każdego promptu)

```
Minimal hand-drawn illustration, one continuous warm dark-brown ink line, soft flat watercolor washes in honey yellow and pale peach, lots of empty warm cream paper space, plain cream background (#FBF4EA). Gentle, calm, tender, quiet mood. Editorial picture-book style. Not cartoonish, not kawaii, no text, no letters, no logo, no watermark, no frame.
```

## Czego unikać (pole negative prompt, jeśli jest dostępne)

```
text, letters, watermark, rainbow, rainbow bridge, angel wings, halo, clouds heaven, empty collar, empty dog bed, empty bowl, crying, tears, hospital, syringe, needle, IV drip, cone collar, skeleton, dark gloomy, harsh shadows, photorealistic, 3D render
```

Symbole śmierci (tęczowy most, skrzydła, pusta obroża, pusta miska, puste legowisko) są tu celowo
zakazane. Osoba, która otwiera aplikację, nie jest jeszcze w żałobie. Opiekuje się żywym zwierzęciem.

## Obrazy

### 1. Ekran powitalny (proporcje 3:2)
Gdzie: zamiast rysunku psa i kota na ekranie „Dobre dni, złe dni”.
```
An elderly dog with a grey muzzle lying on a knitted blanket, head resting on its front paws, eyes open and calm, and an old cat curled up beside it, warm late-afternoon light.
```

### 2. Dłoń na głowie psa (proporcje 1:1)
Gdzie: nagłówek ekranu Pomoc albo odpowiedź „Kiedy jest bardzo ciężko”.
```
Close-up of a person's hand gently resting on the head of an old dog with a grey muzzle, the dog's eyes half-closed in trust and comfort.
```

### 3. Stary kot na parapecie (proporcje 1:1)
Gdzie: nagłówek Pomocy dla opiekunów kotów.
```
An old thin cat sitting on a windowsill in soft morning sunlight, looking outside, peaceful, a small plant pot next to it.
```

### 4. Wieczór, herbata, notes (proporcje 3:2)
Gdzie: sekcja „Wieczorne przypomnienie”.
```
A cup of tea and a small open notebook with a pencil on a wooden table in warm evening lamp light, an old dog resting on a blanket in the background.
```

### 5. Powolny spacer (proporcje 3:2)
Gdzie: przegląd „Ulubione rzeczy”.
```
An old dog walking slowly on a loose leash beside a person's legs on an autumn park path, seen from behind, a few fallen leaves.
```

### 6. Rozmowa z weterynarzem (proporcje 3:2)
Gdzie: strona „Dla weterynarza”.
```
A calm conversation in a warm, homely veterinary room: a person holding a printed sheet of paper, an old dog lying quietly at their feet, a friendly vet listening. Not clinical.
```

## Jak przekazać obrazy

Zapisz wybrane pliki PNG w jednym folderze z nazwami `1-powitanie.png`, `2-dlon.png` itd.
i podaj ścieżkę. Zmniejszę je, żeby aplikacja ładowała się szybko i działała offline, i podepnę w odpowiednich miejscach.

## Prawa do obrazów (stan na grudzień 2026)

- Ideogram nie rości sobie praw do wygenerowanych obrazów i nie ogranicza ich użycia komercyjnego (Regulamin, pkt 2.1; ostatnia zmiana 14 sierpnia 2024).
- Ryzyko prawne użycia komercyjnego Ideogram przerzuca na użytkownika (pkt 4.2).
- Obrazy nie są na wyłączność: podobny obraz może powstać u kogoś innego.
- Publiczne obrazy inni użytkownicy mogą remiksować. Dlatego ustaw tryb prywatny.
- Nie wolno usuwać znaków wodnych, jeśli Ideogram je doda (pkt 6.2).
- Obrazy w całości wygenerowane przez AI zwykle nie są chronione prawem autorskim, więc ktoś inny też mógłby je skopiować.
