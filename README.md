# lern

Osobista aplikacja do nauki masażu — most między oglądaniem kursów a wykonywaniem masażu na kliencie. Pozwala wyciąć techniki z dowolnych filmów YouTube, złożyć z nich własną bibliotekę i ułożyć je w plan konkretnej sesji.

Działa lokalnie na własnym serwerze Node.js.

## Tryby pracy

Trzy tryby tworzą jeden workflow: **wycinanie → układanie → wykonanie**.

- **Fragmenter** — cięcie filmów YouTube na pojedyncze techniki. Z jednego nagrania można wyciąć dziesiątki fragmentów i zbudować bibliotekę.
- **Composer** — układanie technik z biblioteki w sekwencje, czyli plany konkretnych sesji.
- **Practice** — odtwarzanie sekwencji podczas sesji z klientem. Każda technika gra w pętli, przejście do kolejnej na żądanie (docelowo hands-free, komendami głosowymi).

Wspólny odtwarzacz jest zawsze widoczny po prawej stronie: wskaźnik postępu, pętla i pauza z podglądem klatki, regulacja prędkości, tryb edycji granic techniki oraz przechwytywanie miniatury.

## Architektura

Czysty JavaScript (moduły ES), bez frameworka i bez kroku budowania. Serwer Node serwuje pliki statycznie i obsługuje zapis danych oraz miniatur.

Warstwy (`src/`):

- `core` — narzędzia wspólne: helpery DOM, okienka, zaznaczenie, miniatury
- `model` — warstwa danych (DAL); jedyne miejsce, które zna i zmienia plik bazy
- `player` — odtwarzacz YouTube i sterowanie nim
- `shell` — szkielet UI: pasek ikon i bazowa zakładka
- `features` — tryby: fragmenter oraz practice

Cała baza wczytywana jest raz na starcie do pamięci z `src/data/data.json`. Każda zmiana automatycznie zapisuje całość z powrotem do pliku — nie ma ręcznego „zapisz".

## Uruchomienie

```
npm start
```
