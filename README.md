![PM MIKER STUDIO](data/logo.webp)

# Symulator lotu TBG RST TSA

Przeglądarkowy symulator lotu w 3D nad prawdziwym Tarnobrzegiem, Stalową Wolą i Sandomierzem. Miasta odtworzono ze zdjęć lotniczych, rzeźby terenu i mapy: ponad 40 tysięcy budynków, Wisła, San, Jezioro Tarnobrzeskie, sady w Strochcicach i drogi między miastami.

**PM MIKER STUDIO**

## Czym można polecieć

- dwupłat
- Airbus A380: start na komendę „Rotate”, klapy, chowane podwozie, widok z kokpitu i z okna pasażera, własne lotnisko z pasem 2600 m
- F-16 z dopalaczem
- śmigłowiec Black Hawk: zawis, lot w bok i lądowanie na dachach
- motorówka: rejs Wisłą i po Jeziorze Tarnobrzeskim
- dron FPV z widokiem z gogli
- kobieta na miotle z imieniem na proporcu
- imię pilota wpisywane w menu: widać je na burcie maszyny, w komunikatach i w wynikach
- osobne dźwięki każdej maszyny (silnik, wiatr, podwozie, lądowanie, kraksa), liczone na żywo w przeglądarce, bez pobierania nagrań

W menu jest też pole na hasło, które odkrywa ukryte postacie.

## Tryby

- **Lot swobodny**: 32 miejsca do odkrycia, w tym statek piracki na jeziorze
- **Trasa do Stalowej Woli**: 30 km wzdłuż drogi 871, w obie strony
- **Trasa do Sandomierza**: 16 km drogą 723 i mostem na Wiśle, w obie strony
- **Wisłą do Sandomierza**: 14 km motorówką, z prądem albo pod prąd
- **Wyścig**: 20 bram nad Tarnobrzegiem
- **Poczta lotnicza**: zrzuty paczek na spadochronie
- **Bitwa powietrzna**: walka dwupłatów w trzech misjach (patrol, pojedynek z asem, balony), trzy poziomy przeciwników i stopnie pilota

Do wyboru jest dzień, zachód słońca i noc. Rekordy zapisują się w przeglądarce.

## Sterowanie

| Klawisz | Działanie |
| --- | --- |
| Strzałki lub WASD | lot, skręt |
| Shift / F | więcej / mniej gazu |
| Q, E | ster kierunku |
| Spacja | zrzut paczki, dym lub skok, w bitwie ogień |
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
- `data/`: zdjęcia, teren, budynki, drogi, drzewa

## Źródła danych

- Zdjęcia lotnicze i dane wysokościowe: Główny Urząd Geodezji i Kartografii, [geoportal.gov.pl](https://www.geoportal.gov.pl). Kolory zdjęć zostały zmienione.
- Budynki, drogi, wody i lasy: © autorzy [OpenStreetMap](https://www.openstreetmap.org/copyright), licencja ODbL. Dane z folderu `data` pochodzące z OpenStreetMap są dostępne na tej samej licencji.
- Grafika 3D: [three.js](https://threejs.org), licencja MIT.

Oba lotniska (pas trawiasty i duży pas dla A380), malowanie samolotów, wysokości części budynków i wygląd elewacji są umowne.
