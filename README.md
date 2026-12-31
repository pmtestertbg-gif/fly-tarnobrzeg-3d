![PM MIKER STUDIO](data/logo.webp)

# Symulator 3D TBG RST TSA

*nie tylko samolotem możesz polatać*

Przeglądarkowy symulator 3D prawdziwego Tarnobrzega, Stalowej Woli, Sandomierza i Baranowa Sandomierskiego. Miasta odtworzono ze zdjęć lotniczych, rzeźby terenu i mapy: ponad 60 tysięcy budynków, Wisła, San, Jezioro Tarnobrzeskie, sady w Strochcicach i drogi między miastami.

**PM MIKER STUDIO**

## Czym można polecieć i pojechać

- dwupłat
- Airbus A380: start na komendę „Rotate”, klapy, chowane podwozie, widok z kokpitu i z okna pasażera, własne lotnisko z pasem 2600 m
- F-16 z dopalaczem
- śmigłowiec Black Hawk: zawis, lot w bok i lądowanie na dachach
- motorówka: rejs Wisłą i po Jeziorze Tarnobrzeskim
- dron FPV z widokiem z gogli
- kobieta na odrzutowej miotle „Miotła 1.9 TDI” (do ok. 470 km/h) albo na zwykłej, z imieniem na proporcu
- pociąg: lokomotywa elektryczna z trzema wagonami osobowymi albo dziewięcioma węglarkami
- samochód: biała Warszawa albo żółty Maluch 126p, z widokiem zza kierownicy, światłami nocą i ruchem ulicznym
- imię pilota wpisywane w menu: widać je na burcie maszyny, w komunikatach i w wynikach
- osobne dźwięki każdej maszyny (silnik, wiatr, podwozie, lądowanie, kraksa), liczone na żywo w przeglądarce, bez pobierania nagrań

W menu jest też pole na hasło, które odkrywa ukryte postacie.

## Tryby

- **Lot swobodny**: 38 miejsc do odkrycia, w tym statek piracki na jeziorze
- **Trasa do Stalowej Woli**: 30 km wzdłuż drogi 871, w obie strony
- **Trasa do Sandomierza**: 16 km drogą 723 i mostem na Wiśle, w obie strony
- **Trasa do Baranowa Sandomierskiego**: 14 km Wisłostradą, do zamku
- **Trasa do Dąbrowicy**: 19 km
- **Trasa wokół Jeziora Tarnobrzeskiego**: 16 km
- **Kurs do Sandomierza**: pociąg osobowy albo towarowy z rozkładem jazdy, postojem w Sobowie, semaforami i przejazdami ze szlabanami (12 km, też w drugą stronę)
- **Sylwester**: odliczanie do północy (31 grudnia od 23:50 według prawdziwego zegara) i pokaz fajerwerków; spacja odpala własne rakiety
- **Wisłą do Sandomierza**: 14 km motorówką, z prądem albo pod prąd
- **Wyścig**: 20 bram nad Tarnobrzegiem
- **Poczta lotnicza**: zrzuty paczek na spadochronie
- **Bitwa powietrzna**: walka dwupłatów w trzech misjach (patrol, pojedynek z asem, balony), trzy poziomy przeciwników i stopnie pilota

Do wyboru jest dzień, zachód słońca i noc, lato albo zima oraz pogoda: ładna, mgła, deszcz i burza (zimą śnieg i śnieżyca). Wiatr znosi samoloty, a na mokrej i zaśnieżonej drodze samochód dłużej hamuje. Rekordy zapisują się w przeglądarce.

## Sterowanie

| Klawisz | Działanie |
| --- | --- |
| Strzałki lub WASD | lot, skręt |
| Shift / F | więcej / mniej gazu |
| Q, E | ster kierunku |
| Spacja | zrzut paczki, dym lub skok, w bitwie ogień |
| W, S, A, D | w samochodzie: gaz, hamulec i wstecz, skręt (B: hamulec ręczny, spacja: klakson) |
| W, S, F | w pociągu: więcej mocy, hamulec (na postoju przytrzymaj, żeby cofać), mniej mocy; spacja lub H: trąbka, B: hamulec nagły |
| V | w bitwie: patrz na wroga |
| C | zmiana kamery |
| P | pauza i pełna lista klawiszy |

Na telefonie pojawia się drążek ekranowy.

## Uruchomienie u siebie

Gra wczytuje pliki z folderu `data`, więc nie zadziała po dwukrotnym kliknięciu `index.html`. Potrzebny jest prosty serwer:

```
python3 -m http.server 8000
```

Potem otwórz w przeglądarce `http://localhost:8000`. Do wczytania biblioteki three.js i czcionek potrzebny jest internet.

## Pliki

- `index.html`: menu i wygląd
- `gra.js`: świat, fizyka i tryby gry
- `bitwa.js`: bitwy powietrzne
- `statki.js`: motorówka i statek piracki
- `pojazdy.js`: modele pojazdów i postaci
- `dzwieki.js`: dźwięki maszyn
- `pociag.js`: linia kolejowa Tarnobrzeg – Sobów – Sandomierz, stacje, przejazdy i pociągi (tor w `data/tory.json`)
- `pogoda.js`: zima, pogoda i fajerwerki
- `auta.js`: modele samochodów (siatki w `data/warszawa.json` i `data/maluch.json`)
- `data/`: zdjęcia, teren, budynki, drogi, drzewa

## Źródła danych

- Zdjęcia lotnicze i dane wysokościowe: Główny Urząd Geodezji i Kartografii, [geoportal.gov.pl](https://www.geoportal.gov.pl). Kolory zdjęć zostały zmienione.
- Budynki, drogi, wody i lasy: © autorzy [OpenStreetMap](https://www.openstreetmap.org/copyright), licencja ODbL. Dane z folderu `data` pochodzące z OpenStreetMap są dostępne na tej samej licencji.
- Modele Warszawy, Malucha 126p i pociągu: zbudowane od zera na potrzeby gry, bez cudzych modeli 3D i tekstur. Nazwy aut należą do ich właścicieli; projekt nie jest z nimi związany.
- Grafika 3D: [three.js](https://threejs.org), licencja MIT.

Oba lotniska (pas trawiasty i duży pas dla A380), malowanie samolotów, wysokości części budynków i wygląd elewacji są umowne.
