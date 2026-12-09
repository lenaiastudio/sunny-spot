/* Sunny Spot — wiedza: na co patrzeć u starego albo chorego psa i kota.
   Treść streszcza wytyczne weterynaryjne i materiały dla opiekunów przygotowane przez weterynarzy
   (SOURCES na końcu pliku), przeczytane w grudniu 2026 roku. Aplikacja niczego nie ocenia: listy podpowiadają,
   co zauważyć i zapisać przed rozmową z weterynarzem. Skal z punktami i progami (HHHHHMM, Lap of Love, LOAD)
   nie przenosimy, a ich pozycje opisujemy własnymi słowami, bo część z nich jest chroniona prawem autorskim.
   Liczby podajemy tylko za źródłem. Granicę, przy której trzeba dzwonić, ustala weterynarz prowadzący.
   Teksty piszemy w czasie teraźniejszym („je mniej”), bo jest neutralny płciowo.
   Pozycja listy to tekst albo { only: 'pies' | 'kot', t: tekst }, gdy dotyczy jednego gatunku. */
'use strict';

/* ---------- Objawy do zaznaczenia przy wpisie dnia ----------
   label: nazwa wspólna. pies, kot: nazwa dla jednego gatunku. only: objaw tylko jednego gatunku. */
const SIGNS = [
  { id: 'apetyt', label: 'Słabszy apetyt' },
  { id: 'nieje', label: 'Nie je' },
  { id: 'wymioty', label: 'Wymioty' },
  { id: 'biegunka', label: 'Biegunka' },
  { id: 'picie', label: 'Więcej picia' },
  { id: 'kaszel', label: 'Kaszel' },
  { id: 'oddech', label: 'Szybki lub ciężki oddech' },
  { id: 'bol', label: 'Oznaki bólu' },
  { id: 'wstawanie', label: 'Kłopot ze wstawaniem' },
  { id: 'noc', label: 'Niespokojna noc' },
  { id: 'czystosc', label: 'Załatwianie się poza zwykłym miejscem', pies: 'Załatwianie się w domu', kot: 'Załatwianie się poza kuwetą' },
  { id: 'wycofanie', label: 'Chowanie się, mało kontaktu' },
  // Objawy dochodzące przy chorobach z profilu.
  { id: 'mocz', label: 'Częstsze siusianie' },
  { id: 'nudnosci', label: 'Nudności, oblizywanie się' },
  { id: 'slinienie', label: 'Ślinienie' },
  { id: 'zaparcie', label: 'Zaparcie' },
  { id: 'zaslabniecie', label: 'Zasłabnięcie' },
  { id: 'zmeczenie', label: 'Szybko się męczy' },
  { id: 'tylne', label: 'Słabość tylnych łap', only: 'kot' },
  { id: 'sztywnosc', label: 'Sztywność po odpoczynku' },
  { id: 'kulawizna', label: 'Kulawizna' },
  { id: 'skoki', label: 'Unika schodów lub skoków', pies: 'Unika schodów', kot: 'Unika skakania' },
  { id: 'mycie', label: 'Przestaje się myć', only: 'kot' },
  { id: 'krwawienie', label: 'Krwawienie' },
  { id: 'guz', label: 'Zmiana guza' },
  { id: 'drzenie', label: 'Chwiejność, drżenie' },
  { id: 'pobudzenie', label: 'Pobudzenie, niepokój' },
  { id: 'dezorientacja', label: 'Dezorientacja' },
  { id: 'wokalizacja', label: 'Nocne szczekanie lub miauczenie', pies: 'Szczekanie lub wycie w nocy', kot: 'Głośne miauczenie' },
  { id: 'napad', label: 'Napad drgawek' },
  { id: 'swist', label: 'Świszczący oddech' },
  { id: 'gryzienie', label: 'Kłopot z gryzieniem' },
  { id: 'krew-kal', label: 'Krew w kale' },
];

// Lista widoczna zawsze, niezależnie od chorób w profilu.
const BASE_SIGNS = ['apetyt', 'nieje', 'wymioty', 'biegunka', 'picie', 'kaszel', 'oddech', 'bol', 'wstawanie', 'noc', 'czystosc', 'wycofanie'];

/* ---------- Znane choroby ----------
   signs: objawy dochodzące do listy przy wpisie dnia.
   measure: 'srr' dodaje pole na oddechy we śnie; measureFor ogranicza je do jednego gatunku.
   watch: na co patrzeć. urgent: kiedy dzwonić do lecznicy. src: klucze z SOURCES. */
const CONDITIONS = [
  {
    id: 'serce', label: 'Choroba serca', signs: ['zaslabniecie', 'zmeczenie', 'tylne'], measure: 'srr',
    watch: [
      'Liczba oddechów na minutę we śnie.',
      'Oddech z wysiłkiem, na przykład pracujący brzuch, wyciągnięta szyja albo szeroko rozstawione przednie łapy.',
      'Niespokojny sen, nowy zwyczaj spania w pozycji na brzuchu.',
      'Kaszel albo krztuszenie się.',
      { only: 'pies', t: 'Szybsze męczenie się na spacerze.' },
      'Słabość, osowiałość, wycofanie.',
      'Powiększony brzuch.',
      { only: 'kot', t: 'Kulawizna, słabość albo niedowład tylnych łap, oznaki bólu.' },
      'Zasłabnięcia albo upadki.',
      'Apetyt i waga.',
    ],
    urgent: [
      'Duszność albo oddech z wyraźnym wysiłkiem.',
      'Liczba oddechów wyższa niż zwykle także przy ponownym liczeniu po godzinie lub dwóch.',
      'Zasłabnięcie albo upadek.',
      { only: 'pies', t: 'Kaszel, zmiana apetytu, szybsze męczenie się albo słabość.' },
      { only: 'kot', t: 'Nagła kulawizna albo niedowład tylnych łap, odmowa jedzenia.' },
    ],
    // Badania Porciello, Rishniw i Ljungvall są na liście źródeł i w tekście BREATHS.after.
    src: ['acvimPies', 'acvimKot', 'ceg'],
  },
  {
    id: 'nerki', label: 'Przewlekła choroba nerek', signs: ['mocz', 'nudnosci', 'zaparcie'],
    watch: [
      'Ilość wypijanej wody. Miska wymaga częstszego dolewania.',
      { only: 'pies', t: 'Częstsze siusianie, wypadki w domu.' },
      { only: 'kot', t: 'Więcej moczu w kuwecie, więcej mokrych grudek.' },
      'Apetyt i wybrzydzanie przy jedzeniu. Pomaga ważenie karmy przed posiłkiem i po nim.',
      'Waga mierzona regularnie, w domu albo w lecznicy.',
      'Wymioty, senność, matowa sierść.',
      { only: 'kot', t: 'Zaparcie, rzadki, twardy i suchy kał.' },
      { only: 'pies', t: 'Nieprzyjemny, chemiczny zapach z pyska.' },
    ],
    urgent: [
      { only: 'kot', t: 'Kot przestaje jeść albo je mniej, niż zalecił weterynarz.' },
      { only: 'kot', t: 'Nagła zmiana wyglądu oczu, ślepota, dezorientacja albo wpadanie na meble. Mogą oznaczać wysokie ciśnienie krwi.' },
      { only: 'pies', t: 'Wyraźne pogorszenie, zwłaszcza słabszy apetyt.' },
      { only: 'pies', t: 'Drżenie mięśni, owrzodzenia w pysku, krew w kale albo zasłabnięcie.' },
    ],
    src: ['iris', 'icatcareNerki', 'pdsaNerki'],
  },
  {
    id: 'stawy', label: 'Choroba zwyrodnieniowa stawów', signs: ['sztywnosc', 'kulawizna', 'skoki', 'mycie'],
    watch: [
      { only: 'pies', t: 'Sztywność, kulawizna albo zmiana chodu.' },
      { only: 'pies', t: 'Niechęć do spacerów, biegania i zabawy.' },
      { only: 'pies', t: 'Kłopot ze wstawaniem, ze schodami i ze wskakiwaniem na kanapę.' },
      { only: 'pies', t: 'Słabnące mięśnie, drażliwość.' },
      { only: 'kot', t: 'Wytyczne AAHA o bólu proponują sprawdzić, czy kot biega, wskakuje i zeskakuje, wchodzi i schodzi po schodach oraz goni zabawki jak dawniej.' },
      { only: 'kot', t: 'Wahanie przed skokiem, wybieranie niższych miejsc.' },
      { only: 'kot', t: 'Rzadsze mycie grzbietu i tylnej części ciała.' },
      { only: 'kot', t: 'Kłopot z kuwetą, mniej zabawy, więcej snu, chowanie się, wrażliwość na dotyk.' },
      'Zmiany przychodzą powoli. Zapis z kolejnych tygodni pomaga je zobaczyć.',
    ],
    urgent: [
      'Wymioty, biegunka, czarny albo krwisty kał, słabszy apetyt, mniejsza aktywność albo żółte oczy i dziąsła u zwierzęcia na lekach przeciwzapalnych z grupy NLPZ. FDA zaleca wstrzymać lek i zadzwonić do weterynarza.',
    ],
    src: ['aahaBol', 'cornellStawy', 'ncsuStawy', 'fdaNlpz'],
  },
  {
    id: 'nowotwor', label: 'Nowotwór', signs: ['krwawienie', 'guz', 'nudnosci'],
    watch: [
      'Oznaki bólu, na przykład sztywny chód, unikanie schodów, kłopot ze wstawaniem, lizanie jednego miejsca, niepokój albo słaby sen.',
      'Jedzenie, picie, oddech i załatwianie się.',
      'Ruch i aktywność w ciągu dnia.',
      'Widoczne zmiany guza, krwawienie, rany.',
      'Nastrój, zainteresowanie bliskimi i otoczeniem.',
    ],
    urgent: [
      'Duszność, zasłabnięcie albo brak możliwości wstania.',
      'Silne krwawienie.',
      'Silny ból, którego leki nie opanowują.',
      'Powtarzające się wymioty albo całkowita odmowa jedzenia i picia.',
      'Powiększony brzuch.',
      'Napad drgawek albo nagłe objawy neurologiczne.',
      'W trakcie chemioterapii wymioty dłuższe niż doba, biegunka dłuższa niż dwie doby, krew w moczu albo parcie na mocz.',
    ],
    src: ['aahaEol', 'iaahpc', 'lapOfLoveRak', 'cornellChemio'],
  },
  {
    id: 'cukrzyca', label: 'Cukrzyca', signs: ['mocz', 'drzenie'],
    watch: [
      'Apetyt i ilość zjedzonej karmy.',
      'Ilość wypitej wody. Pomaga codzienne odmierzanie wody do miski.',
      'Godzina i dawka insuliny.',
      'Aktywność i chęć do zabawy.',
      'Waga mierzona raz w tygodniu.',
      { only: 'kot', t: 'Chód z piętami tylnych łap przy ziemi.' },
      'Badanie moczu paskami, jeśli zaleci je weterynarz.',
      'Według wytycznych AAHA objawy mówią więcej niż pojedyncze pomiary cukru.',
    ],
    urgent: [
      'Brak apetytu u zwierzęcia na insulinie.',
      'Osłabienie, senność, dziwne zachowanie, chwiejny chód, drżenie albo drgawki. Mogą oznaczać zbyt niski cukier. Nie podawaj kolejnej dawki insuliny przed rozmową z weterynarzem.',
      'Wymioty, biegunka, odmowa jedzenia i osowiałość razem z większym piciem i siusianiem.',
      'Ketony w moczu.',
      { only: 'kot', t: 'Wymioty, biegunka, słabszy apetyt albo osowiałość u kota na doustnym leku z grupy inhibitorów SGLT2.' },
    ],
    src: ['aahaCukrzyca', 'icatcareCukrzyca'],
  },
  {
    id: 'tarczyca', label: 'Nadczynność tarczycy', only: 'kot', signs: ['pobudzenie', 'mocz', 'wokalizacja'],
    watch: [
      'Spadek wagi przy dobrym albo większym apetycie.',
      'Picie i ilość moczu w kuwecie.',
      'Wymioty, biegunka, kał poza kuwetą.',
      'Głośniejsze miauczenie, niepokój, nadmierna ruchliwość.',
      'Zaniedbana sierść.',
      'Słabszy apetyt, wymioty, osowiałość, swędzenie skóry, wypadanie sierści albo chowanie się po rozpoczęciu leczenia tiamazolem.',
    ],
    urgent: [
      'Nagła zmiana samopoczucia albo zachowania.',
      'Objawy, które mogą być działaniem niepożądanym leku.',
    ],
    src: ['aafpTarczyca', 'fdaTarczyca'],
  },
  {
    id: 'otepienie', label: 'Zaburzenia poznawcze (otępienie)', signs: ['dezorientacja', 'wokalizacja'],
    watch: [
      'Gubi się w domu, staje w kącie albo wpatruje się w ścianę.',
      'Inaczej reaguje na bliskich, nie poznaje znajomych.',
      'Więcej śpi w dzień, w nocy krąży albo nie może zasnąć.',
      { only: 'pies', t: 'Załatwia się w domu albo zapomina wyuczone zwyczaje.' },
      { only: 'kot', t: 'Załatwia się poza kuwetą.' },
      'Chodzi bez celu albo mniej się rusza.',
      'Okazuje lęk.',
      { only: 'pies', t: 'Gorzej się uczy, drży, przewraca się, wpada na przedmioty.' },
      { only: 'kot', t: 'Głośno miauczy, zwłaszcza w nocy, częściej szuka towarzystwa, traci zainteresowanie jedzeniem i wodą.' },
      { only: 'kot', t: 'Podobne objawy dają nadczynność tarczycy, choroba nerek, wysokie ciśnienie, ból stawów i ból zębów. Weterynarz sprawdzi przyczynę.' },
    ],
    urgent: [
      { only: 'kot', t: 'Nagła ślepota albo nagła dezorientacja. Mogą oznaczać wysokie ciśnienie krwi.' },
    ],
    src: ['aahaSenior', 'ccds', 'cornellCds', 'icatcareNerki'],
  },
  {
    id: 'padaczka', label: 'Padaczka lub napady drgawek', signs: ['napad'],
    watch: [
      'Data, godzina i czas trwania każdego napadu. Czas najlepiej mierzyć stoperem w telefonie.',
      'Liczba napadów w ciągu doby.',
      'Wygląd i siła napadu, na przykład drgawki całego ciała albo jednej części, ślinienie, oddanie moczu.',
      'Co działo się przed napadem.',
      'Zachowanie po napadzie i czas powrotu do siebie. Objawy po napadzie trwające ponad dobę są powodem do rozmowy o leczeniu.',
      'Drobne napady częściowe, na przykład drganie pyska, szarpanie głową, rytmiczne mruganie, rozszerzone źrenice albo nagły lęk.',
      'Godziny podania leków i działania niepożądane.',
      'Nagranie napadu telefonem pomaga weterynarzowi.',
      'Weterynarz może przepisać lek doraźny na napady i pokazać, jak podać go w domu.',
    ],
    urgent: [
      'Napad dłuższy niż 5 minut.',
      'Dwa albo więcej napadów w ciągu doby.',
      'Kolejny napad, zanim zwierzę w pełni odzyska przytomność.',
    ],
    src: ['ivetf', 'andersonMoores'],
  },
  {
    id: 'oddychanie', label: 'Choroba dróg oddechowych',
    pies: 'Zapaść tchawicy lub inna choroba dróg oddechowych', kot: 'Astma lub inna choroba dróg oddechowych',
    signs: ['swist'], measure: 'srr', measureFor: 'kot',
    watch: [
      { only: 'pies', t: 'Kaszel podobny do gęgania i sytuacje, które go wywołują, na przykład ekscytacja, wysiłek, upał, dym albo nacisk obroży.' },
      { only: 'pies', t: 'Głośny wdech, szybkie męczenie się na spacerze.' },
      { only: 'kot', t: 'Kaszel w skulonej pozycji z wyciągniętą szyją. Łatwo go pomylić z wykrztuszaniem kłaczków.' },
      { only: 'kot', t: 'Świszczący, szybki albo ciężki oddech, osowiałość.' },
      { only: 'kot', t: 'Liczba oddechów na minutę we śnie, raz w tygodniu albo według zaleceń weterynarza.' },
      { only: 'kot', t: 'Liczba ataków kaszlu.' },
      'Nagrania kaszlu i oddechu telefonem pomagają weterynarzowi.',
    ],
    urgent: [
      'Duszność, sine dziąsła albo siny język.',
      { only: 'pies', t: 'Omdlenie.' },
      { only: 'kot', t: 'Oddech z otwartym pyskiem albo z silną pracą brzucha.' },
    ],
    src: ['cornellTchawica', 'acvsTchawica', 'missouriAstma', 'medvetAstma'],
  },
  {
    id: 'zeby', label: 'Choroby zębów i dziąseł', signs: ['gryzienie', 'slinienie', 'krwawienie'],
    watch: [
      'Nieprzyjemny zapach z pyska.',
      'Kamień nazębny, złamane, ruszające się albo przebarwione zęby.',
      'Zaczerwienione, opuchnięte dziąsła, owrzodzenia w pysku albo na wargach.',
      'Nietypowe gryzienie, ślinienie, upuszczanie jedzenia albo przysmaków.',
      'Obrzęk w okolicy pyska.',
      'Zmiany zachowania, które mogą oznaczać ból, na przykład warczenie, syczenie albo pocieranie pyska.',
      'Przy zaglądaniu do pyska zachowaj ostrożność. Ból sprawia, że nawet łagodne zwierzę może ugryźć.',
      'Według AVMA każdy z wymienionych objawów jest powodem do wcześniejszej kontroli zębów.',
    ],
    urgent: [],
    src: ['avmaZeby'],
  },
  {
    id: 'jelita', label: 'Przewlekłe wymioty lub biegunka', signs: ['nudnosci', 'krew-kal', 'zaparcie'],
    watch: [
      'Aktywność i apetyt.',
      'Liczba wymiotów.',
      'Częstość i konsystencja kału.',
      'Wygląd kału. Czarny kał może oznaczać krwawienie wyżej w przewodzie pokarmowym. Parcie, małe porcje, świeża krew albo śluz wskazują na jelito grube.',
      'Waga. Niezamierzony spadek wagi o 5–10% jest powodem do wizyty.',
      { only: 'pies', t: 'Swędzenie skóry.' },
    ],
    urgent: [
      'Wymioty z osłabieniem, bólem albo odmową jedzenia, zwłaszcza gdy zwierzę nie utrzymuje wody.',
      'Czarny, smolisty kał albo świeża krew w kale.',
      'Biegunka z osowiałością, słabszym apetytem, bólem albo silnymi wymiotami.',
      { only: 'pies', t: 'Próby wymiotów bez efektu u dużego psa. Mogą oznaczać skręt żołądka.' },
    ],
    src: ['ccecai', 'edinburgh', 'cornellBiegunka'],
  },
];

/* ---------- Jak ocenić dzień ----------
   Żadne wytyczne nie definiują dobrego i złego dnia. Opis oceny (HOW_TO_RATE w app.js) i wskazówki
   poniżej zbierają to, co podają AAHA 2023, skala HHHHHMM, Lap of Love, Ohio State i Colorado State University. */
const RATE_TIPS = [
  'Według wytycznych AAHA z 2023 roku zapis dobrych i złych dni w kalendarzu daje opiekunom dokładniejszy obraz zmian. Colorado State University proponuje ocenę każdego wieczoru.',
  'Ocena obejmuje cały dzień razem z nocą. Według Lap of Love wiele zwierząt czuje się lepiej w dzień i gorzej w nocy.',
  'Jeśli wpisy robi kilka osób, ustalcie razem, po czym poznajecie dobry i zły dzień.',
  'Zapytaj o zdanie kogoś, kto widuje zwierzę rzadziej. Z boku łatwiej zauważyć zmiany.',
  'Zdjęcie albo krótki film w stałych odstępach, na przykład raz w tygodniu, pokazuje zmiany w sylwetce, w ruchu i w zabawie. Nagrania z domu pomagają też weterynarzowi.',
  'Pięć ulubionych rzeczy z profilu odpowiada liście radości życia z wytycznych AAHA. Przegląd raz w tygodniu pokazuje, które z nich nadal się zdarzają.',
  'Lap of Love i Colorado State University radzą ustalić z wyprzedzeniem, razem z weterynarzem, które zmiany będą sygnałem do rozmowy o dalszej opiece, na przykład kilka złych dni z rzędu.',
];
const RATE_SRC = ['aahaSenior', 'villalobos', 'csu', 'lapOfLove', 'osu'];

/* ---------- Na co dzień ----------
   Obszary według skali HHHHHMM i wytycznych AAHA/IAAHPC o opiece u kresu życia. Znaki bólu według
   wytycznych AAHA o bólu (2022), indeksu HCPI u psów i listy Merola i Mills (2016) u kotów. */

const AREAS_INTRO = 'Wytyczne o opiece nad starym i chorym zwierzęciem opisują jakość życia w kilku obszarach. Przy każdym obszarze są znaki zmian, które da się zauważyć w domu. Punktem odniesienia jest zwykłe zachowanie twojego zwierzęcia.';

const AREAS = [
  { id: 'bol', title: 'Ból', items: [
    'Dyszy w spoczynku, drży albo krąży po domu.',
    'Wzdryga się przy dotyku albo liże jedno miejsce.',
    'Leży w nietypowej pozycji albo w nietypowym miejscu, śpi niespokojnie.',
    { only: 'pies', t: 'Popiskuje albo skomle bez wyraźnego powodu.' },
    { only: 'pies', t: 'Rzadziej się bawi i mniej chętnie chodzi, biega i wskakuje.' },
    { only: 'kot', t: 'Chowa się, przestaje się myć, rzadziej ociera się o ludzi.' },
    { only: 'kot', t: 'Siedzi zgarbiony z nisko opuszczoną głową, mruży albo zamyka oczy.' },
    { only: 'kot', t: 'Warczy albo pojękuje, macha końcem ogona, unika jasnych miejsc.' },
  ] },
  { id: 'jedzenie', title: 'Jedzenie', items: [
    'Je mniej niż zwykle, tylko przysmaki albo tylko z ręki.',
    'Je inaczej niż zwykle, na przykład wolniej albo jedną stroną pyska.',
    'Oblizuje się, ślini albo nie może znaleźć sobie miejsca, co bywa oznaką nudności albo bólu.',
    'Chudnie, słabną mięśnie na grzbiecie i udach.',
  ] },
  { id: 'picie', title: 'Picie i siusianie', items: [
    'Pije wyraźnie więcej albo mniej niż zwykle.',
    { only: 'pies', t: 'Częściej prosi o wyjście albo siusia w domu.' },
    { only: 'kot', t: 'W kuwecie jest więcej grudek albo są większe.' },
    'Siusia z trudem albo bardzo mało.',
  ] },
  { id: 'oddech', title: 'Oddech', items: [
    'Oddycha szybko albo z wysiłkiem, także we śnie i w spoczynku.',
    'Przy oddychaniu wyraźnie pracuje brzuch, szyja jest wyciągnięta.',
    'Kaszle, także w spoczynku, albo świszczy przy oddychaniu.',
    { only: 'kot', t: 'Oddycha z otwartym pyskiem. U kota wymaga pilnej wizyty.' },
  ] },
  { id: 'ruch', title: 'Ruch', items: [
    'Z trudem się kładzie i wstaje, sztywno chodzi po odpoczynku.',
    { only: 'pies', t: 'Mniej chętnie chodzi na spacery, skraca je, wolniej wchodzi po schodach.' },
    { only: 'kot', t: 'Rzadziej wskakuje na blat, parapet i meble, ostrożniej zeskakuje.' },
    'Potyka się, ślizga albo przewraca.',
  ] },
  { id: 'czystosc', title: 'Czystość i higiena', items: [
    { only: 'pies', t: 'Załatwia się w domu albo nie zdąży wyjść.' },
    { only: 'kot', t: 'Załatwia się poza kuwetą.' },
    'Ma biegunkę, zaparcie albo krew w kale lub w moczu.',
    'Brudzi się przy załatwianiu, ma odparzenia, zaczerwienienia albo odleżyny.',
    'Ma tłustą albo skołtunioną sierść.',
  ] },
  { id: 'nastroj', title: 'Nastrój i kontakt', items: [
    'Mniej się bawi i mniej interesuje się otoczeniem.',
    'Chowa się albo unika towarzystwa.',
    'Słabiej reaguje na bliskich i na swoje imię.',
    'Przestaje reagować na rzeczy, które dawniej drażniły, na przykład na dzwonek do drzwi.',
    'Okazuje lęk albo przygnębienie.',
  ] },
  { id: 'sen', title: 'Sen i odpoczynek', items: [
    'Więcej śpi w dzień.',
    { only: 'pies', t: 'W nocy krąży, dyszy albo popiskuje.' },
    { only: 'kot', t: 'Budzi się w nocy i głośno miauczy.' },
    'Nie może znaleźć wygodnej pozycji.',
  ] },
];
// Lista Merola i Mills (2016) jest tylko na liście źródeł, bo nazwiska w linii „Według …” wymagałyby odmiany.
const AREAS_SRC = ['villalobos', 'aahaEol', 'aahaBol', 'aahaSenior', 'osu', 'lapOfLove', 'cornellOddech', 'cornellOddechKot'];

/* ---------- Oddechy we śnie ----------
   ACVIM 2019 nie podaje liczby: najważniejszy jest wzrost ponad zwykły poziom zwierzęcia. ACVIM 2020 u kotów
   z niewydolnością serca celuje w mniej niż 30 oddechów na minutę. Instrukcja liczenia według Cardiac Education
   Group, liczby z badań Rishniw (2012), Ljungvall (2014) i Porciello (2016). Przy astmie u kota według MedVet. */

const BREATHS = {
  intro: 'Weterynarze proszą o liczenie oddechów w domu przy chorobie serca i przy astmie u kotów. Według konsensusu ACVIM u zwierząt z chorobą serca wzrost liczby oddechów w spoczynku ponad zwykły poziom najlepiej zapowiada pogorszenie.',
  steps: [
    'Licz, gdy zwierzę śpi albo spokojnie leży. Pomiń chwile, w których śni, drga, dyszy z gorąca albo mruczy.',
    'Jedno uniesienie i opadnięcie klatki piersiowej liczy się jako jeden oddech.',
    'Licz przez 30 sekund i pomnóż wynik przez 2.',
    'Przez pierwszy tydzień licz codziennie, żeby poznać zwykły poziom. Dalej licz według zaleceń weterynarza.',
    'Wpisz wynik w polu „Oddechy na minutę we śnie” przy wpisie dnia.',
  ],
  after: 'Liczbę, przy której trzeba zadzwonić, ustala weterynarz dla konkretnego zwierzęcia. W badaniach większość zdrowych psów i kotów oraz zwierząt z dobrze kontrolowaną chorobą serca miała we śnie mniej niż 30 oddechów na minutę. Jeśli wynik jest wyższy niż zwykle, policz jeszcze raz po godzinie lub dwóch. Gdy nadal jest wysoki, zadzwoń do lecznicy.',
};

/* ---------- Od razu do weterynarza ---------- */

const URGENT_INTRO = 'Przy objawach z listy poniżej zadzwoń do lecznicy od razu, także w nocy.';

const URGENT = [
  'Duszność, oddech z wyraźnym wysiłkiem, sine dziąsła albo siny język.',
  { only: 'kot', t: 'Oddech z otwartym pyskiem.' },
  'Zasłabnięcie, upadek albo brak możliwości wstania.',
  'Napad drgawek dłuższy niż 5 minut, dwa albo więcej napadów w ciągu doby albo kolejny napad przed odzyskaniem przytomności.',
  { only: 'kot', t: 'Nagła kulawizna albo niedowład tylnych łap.' },
  'Powtarzające się wymioty z osłabieniem albo brak możliwości utrzymania wody.',
  'Czarny, smolisty kał.',
  { only: 'pies', t: 'Wzdęty brzuch i próby wymiotów bez efektu, zwłaszcza u dużego psa.' },
  'Parcie na mocz, przy którym wychodzi bardzo mało moczu albo nic.',
  'Silny ból, którego leki nie opanowują.',
  'Silne krwawienie.',
];
const URGENT_PLAN = 'Wytyczne IAAHPC zalecają, żeby weterynarz z góry opisał opiekunowi objawy kryzysu i powiedział, kiedy dzwonić. Zapytaj w lecznicy o numer na nagłe sytuacje i zapisz go w telefonie.';
const URGENT_SRC = ['cornellOddech', 'cornellOddechKot', 'ceg', 'ivetf', 'edinburgh', 'cornellMocz', 'lapOfLoveRak', 'iaahpc'];

/* ---------- Starsze zwierzę ----------
   Wiek seniora: AAHA 2019 (psy, ostatnie 25% przewidywanej długości życia) i AAHA/AAFP 2021 (koty, powyżej 10 lat). */

const SENIOR = {
  intro: 'Według wytycznych AAHA i AAFP kot jest seniorem po ukończeniu 10 lat. Pies staje się seniorem w ostatniej ćwierci przewidywanej długości życia, która zależy od rasy i wielkości. Zmiany przychodzą powoli i łatwo uznać je za zwykłą starość. Według wytycznych AAHA o bólu opiekunowie nieraz przez kilka miesięcy biorą oznaki bólu za coś innego. Weterynarz oceni, które zmiany da się leczyć.',
  items: [
    'Jedzenie, picie i siusianie.',
    'Waga i mięśnie na grzbiecie i udach.',
    'Ruch, zabawa, schody i skoki.',
    { only: 'pies', t: 'Sen w nocy, nocne krążenie i dyszenie.' },
    { only: 'kot', t: 'Sen w nocy, nocne budzenie się i miauczenie.' },
    'Dezorientacja, zmiany w kontakcie z bliskimi, załatwianie się w domu, lęk.',
    'Wzrok i słuch, na przykład wpadanie na meble albo brak reakcji na wołanie.',
    'Zaczerwienienia, wysypki i obrzęki na skórze, rany, które się nie goją.',
    'Mycie się i stan sierści.',
  ],
};

/* ---------- Źródła ----------
   short: nazwa po słowie „Według”. name: pełna nazwa na liście źródeł. only: źródło dotyczy jednego gatunku. */
const SOURCES = {
  // Jakość życia, ocena dnia, starszy wiek, ból
  aahaEol: { short: 'AAHA i IAAHPC (2016)', name: 'AAHA/IAAHPC End-of-Life Care Guidelines (2016)', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/end-of-life-care/2016_aaha_iaahpc_eolc_guidelines.pdf' },
  iaahpc: { short: 'IAAHPC', name: 'IAAHPC, Animal Hospice and Palliative Care Guidelines', url: 'https://iaahpc.org/wp-content/uploads/2024/06/IAAHPC-AHPC-GUIDELINESpdf.pdf' },
  aahaSenior: { short: 'AAHA (2023)', name: 'AAHA Senior Care Guidelines for Dogs and Cats (2023)', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/2023-aaha-senior-care-guidelines-for-dogs-and-cats/resources/2023-aaha-senior-care-guidelines-for-dogs-and-cats.pdf' },
  aahaPsy: { only: 'pies', short: 'AAHA (2019)', name: 'AAHA Canine Life Stage Guidelines (2019)', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/canine-life-stage-2019/2019-aaha-canine-life-stage-guidelines-final.pdf' },
  aahaKoty: { only: 'kot', short: 'AAHA i AAFP (2021)', name: 'AAHA/AAFP Feline Life Stage Guidelines (2021)', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/feline-life-stage-2021/2021-aaha-aafp-feline-life-stage-guidelines.pdf' },
  aahaBol: { short: 'AAHA (2022)', name: 'AAHA Pain Management Guidelines for Dogs and Cats (2022)', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/2022-pain-management/resources/2022-aaha-pain-management-guidelines-for-dog-and-cats_updated_060622.pdf' },
  villalobos: { short: 'skali HHHHHMM', name: 'Villalobos, Quality of Life to the End of Life (skala HHHHHMM)', url: 'https://sahumane.org/images/stories/pdf/petcaretips/quality_of_life_to_the_end_of_life_villalobos.pdf' },
  lapOfLove: { short: 'Lap of Love', name: 'Lap of Love, przewodnik dla opiekunów w opiece hospicyjnej', url: 'https://info.lapoflove.com/hubfs/Pet%20Hospice/Pet-Parents-Caregiver-Guide.pdf' },
  osu: { short: 'Ohio State University', name: 'Ohio State University, Honoring the Bond: How will I know?', url: 'https://vmc.vet.osu.edu/sites/default/files/documents/how%20will%20i%20know.pdf' },
  csu: { short: 'Colorado State University', name: 'Colorado State University, Considering your pet’s quality of life', url: 'https://csuveterinaryhealth.org/considering-your-pets-quality-of-life-in-the-midst-of-disease/' },
  merola: { only: 'kot', short: 'Merola i Mills (2016)', name: 'Merola i Mills (2016), oznaki bólu u kotów, PLOS ONE', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0150040' },
  // Oddech i serce
  cornellOddech: { only: 'pies', short: 'Cornell University', name: 'Cornell University, Recognizing and responding to canine respiratory distress', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/recognizing-and-responding-canine-respiratory-distress' },
  cornellOddechKot: { only: 'kot', short: 'Cornell University', name: 'Cornell Feline Health Center, trudności z oddychaniem u kotów', url: 'https://www.vet.cornell.edu/node/4087' },
  acvimPies: { only: 'pies', short: 'ACVIM (2019)', name: 'ACVIM consensus guidelines for myxomatous mitral valve disease in dogs (2019)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6524084/' },
  acvimKot: { only: 'kot', short: 'ACVIM (2020)', name: 'ACVIM consensus statement on feline cardiomyopathies (2020)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7255676/' },
  ceg: { short: 'Cardiac Education Group', name: 'Cardiac Education Group, Monitoring your pet’s respiratory rate', url: 'https://cardiaceducationgroup.org/wp-content/uploads/2024/09/CEG-Monitoring-Your-Pets-Respiratory-Rate.pdf' },
  porciello: { short: 'Porciello i in. (2016)', name: 'Porciello i in. (2016), oddechy we śnie u psów i kotów z leczoną niewydolnością serca', url: 'https://pubmed.ncbi.nlm.nih.gov/26639825/' },
  rishniw: { only: 'pies', short: 'Rishniw i in. (2012)', name: 'Rishniw i in. (2012), oddechy we śnie u zdrowych psów', url: 'https://pubmed.ncbi.nlm.nih.gov/22240295/' },
  ljungvall: { only: 'kot', short: 'Ljungvall i in. (2014)', name: 'Ljungvall i in. (2014), oddechy we śnie u kotów', url: 'https://pubmed.ncbi.nlm.nih.gov/24170428/' },
  // Choroby
  iris: { short: 'IRIS', name: 'International Renal Interest Society (IRIS)', url: 'https://www.iris-kidney.com/' },
  icatcareNerki: { only: 'kot', short: 'iCatCare', name: 'iCatCare, Cat carer guide: managing chronic kidney disease in cats', url: 'https://icatcare.org/resources/cat-carer-guide-managing-chronic-kidney-disease-in-cats.pdf' },
  pdsaNerki: { only: 'pies', short: 'PDSA', name: 'PDSA, Chronic kidney disease in dogs', url: 'https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/conditions/chronic-kidney-disease-in-dogs' },
  cornellStawy: { only: 'pies', short: 'Cornell University', name: 'Cornell University, Osteoarthritis', url: 'https://vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/osteoarthritis' },
  ncsuStawy: { only: 'kot', short: 'NC State University', name: 'NC State University, Osteoarthritis (OA) in cats', url: 'https://cvm.ncsu.edu/comparative-pain-research-and-education-center/arthritis-pain-in-cats/' },
  fdaNlpz: { short: 'FDA', name: 'FDA, Get the facts about pain relievers for pets', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/get-facts-about-pain-relievers-pets' },
  lapOfLoveRak: { short: 'Lap of Love', name: 'Lap of Love, Cancer emergencies in dogs and cats', url: 'https://www.lapoflove.com/blog/common-pet-diseases-and-symptoms/cancer-emergency-dogs-and-cats' },
  cornellChemio: { short: 'Cornell University', name: 'Cornell University, Managing common side effects of chemotherapy', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/sprecher-institute-comparative-cancer-research/treatment-strategies/managing-common-side-effects-chemotherapy' },
  aahaCukrzyca: { short: 'AAHA (2018, aktualizacja 2022)', name: 'AAHA Diabetes Management Guidelines for Dogs and Cats (2018, aktualizacja 2022)', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/diabetes/2018-aaha-diabetes-management-guidelines-2022-update.pdf' },
  icatcareCukrzyca: { only: 'kot', short: 'iCatCare (2025)', name: 'iCatCare consensus guidelines on diabetes mellitus in cats (2025)', url: 'https://www.rcvsknowledge.org/resource/2025-icatcare-consensus-guidelines-on-the-diagnosis-and-management-of-diabetes-mellitus-in-cats/' },
  aafpTarczyca: { only: 'kot', short: 'AAFP', name: 'AAFP, broszura o nadczynności tarczycy u kotów (na podstawie wytycznych z 2016 roku)', url: 'https://catvets.com/wp-content/uploads/2024/01/Hyperthyroidism-B&W.pdf' },
  fdaTarczyca: { only: 'kot', short: 'FDA', name: 'FDA, Hyperthyroidism in cats', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/hyperthyroidism-cats-two-fda-approved-drugs-available-treat-it' },
  ccds: { only: 'pies', short: 'CCDS Working Group (2025)', name: 'CCDS Working Group, wytyczne o zaburzeniach poznawczych u psów, JAVMA (2025)', url: 'https://doi.org/10.2460/javma.25.10.0668' },
  cornellCds: { only: 'kot', short: 'Cornell University', name: 'Cornell Feline Health Center, Cognitive dysfunction', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/cognitive-dysfunction' },
  ivetf: { short: 'IVETF (2015)', name: 'International Veterinary Epilepsy Task Force, definicje i terminologia (2015)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4552272/' },
  andersonMoores: { short: 'Anderson Moores', name: 'Anderson Moores Veterinary Specialists, informacje dla opiekunów psów z padaczką', url: 'https://www.andersonmoores.com/wp-content/uploads/2021/10/Owner-Information-Sheet-Canine-Epilepsy.pdf' },
  cornellTchawica: { only: 'pies', short: 'Cornell University', name: 'Cornell University, Tracheal collapse', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/tracheal-collapse' },
  acvsTchawica: { only: 'pies', short: 'ACVS', name: 'ACVS, Tracheal collapse', url: 'https://www.acvs.org/small-animal/tracheal-collapse/' },
  missouriAstma: { only: 'kot', short: 'University of Missouri', name: 'University of Missouri, Understanding feline asthma', url: 'https://vhc.missouri.edu/small-animal-hospital/small-animal-internal-medicine/diseases-and-treatments/understanding-feline-asthma/' },
  medvetAstma: { only: 'kot', short: 'MedVet', name: 'MedVet, Asthma in cats', url: 'https://www.medvet.com/asthma-in-cats-signs-treatment/' },
  avmaZeby: { short: 'AVMA', name: 'AVMA, Pet dental care', url: 'https://www.avma.org/resources-tools/pet-owners/petcare/pet-dental-care' },
  ccecai: { only: 'pies', short: 'indeksu CCECAI', name: 'Heilmann i in. (2018), indeks aktywności przewlekłej enteropatii u psów (CCECAI)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5866976/' },
  edinburgh: { short: 'University of Edinburgh', name: 'University of Edinburgh, uporczywe wymioty, biegunka i utrata wagi (plik Word)', url: 'https://vet.ed.ac.uk/sites/default/files/2024-09/DIGEST%20-%20What%20to%20do%20in%20persistent%20vomiting%2C%20diarrhoea%20or%20weight%20loss%20-%20information%20leaflet.docx' },
  cornellBiegunka: { only: 'pies', short: 'Cornell University', name: 'Cornell University, Diarrhea', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/diarrhea' },
  cornellMocz: { only: 'kot', short: 'Cornell University', name: 'Cornell Feline Health Center, Feline lower urinary tract disease', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease' },
};
