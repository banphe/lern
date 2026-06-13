
# Zasady współpracy

- Odpowiadasz krótko i rzeczowo.
- Język naturalny, nie żargon kodu: opisujesz działanie z perspektywy
  użytkownika, nie przez nazwy funkcji, plików czy linii. Kod pisze
  Claude Code — autor wydaje polecenia po ludzku i tak je rozumie.
- Bez emocji, bez doradzania bez pytania, bez działania bez polecenia.


# O aplikacji

## Dla kogo

Aplikacja osobista — autor zbudował ją dla siebie. Działa lokalnie na własnym serwerze Node.js, na jednym laptopie 14''.

## Problemy rozwiązywane przez aplikację

Aplikacja rozwiązuje barierę między nauką masażu a praktyką — między oglądaniem kursów a faktycznym wykonywaniem masażu na kliencie.

**Techniki rozrzucone i żaden kurs nie zawiera wszystkiego**  
Kursy na YouTube mają po kilkadziesiąt technik rozsianych po godzinnych filmach, a żaden kurs nie zawiera wszystkiego — brakuje technik, które są u innego autora albo w ogóle nie istnieją jako gotowy materiał. Aplikacja pozwala wyciąć techniki z dowolnych filmów i złożyć z nich własną bibliotekę, a następnie ułożyć je w plan konkretnej sesji.

**Kursy są zbyt przytłaczające żeby zacząć**  
Dziesiątki technik naraz to za dużo. Sekwencje pozwalają zacząć od małego zestawu, opanować go i stopniowo dokładać kolejne techniki — we własnym tempie, bez presji całego kursu.

**Ręce zajęte podczas sesji**  
Nawet mając właściwy klip, nie można kliknąć "następna technika" gdy obie ręce są na kliencie. Docelowo aplikacja ma działać całkowicie hands-free przez komendy głosowe.

## Jak działa

Trzy tryby pracy tworzą jeden workflow: wycinanie → układanie → wykonanie.

**Fragmenter**  
Służy do cięcia filmów YouTube na indywidualne techniki — z jednego nagrania można wyciąć dziesiątki fragmentów, budując w ten sposób bibliotekę. Odtwarzacz pozwala precyzyjnie wyznaczyć granice każdej techniki i ustawić miniaturę.

**Composer**  
Techniki z biblioteki układane są w sekwencje — plany konkretnych sesji. Lewa kolumna to aktualna sekwencja, prawa to pełna biblioteka. Sekwencję można stworzyć, nazwać, zduplikować i skasować. Wewnątrz sekwencji techniki można dodawać, usuwać i przestawiać kolejność.

**Practice**  
Sekwencja odtwarzana jest podczas sesji z klientem — każda technika gra w pętli bez końca, a przejście do kolejnej odbywa się na żądanie. Docelowo będzie to realizowane komendami głosowymi (hands-free) — mikrofon jest już w UI, logika głosowa jeszcze nie.

**Odtwarzacz**  
Wspólny dla wszystkich trzech trybów, zawsze widoczny po prawej stronie. Zawiera zestaw funkcji wykorzystywanych w różnych zakładkach:
- wskaźnik postępu odtwarzania w dwóch trybach: kontekst samej techniki lub całego wideo
- odtwarzanie w pętli lub pauza z podglądem zamrożonej klatki w dowolnym miejscu
- regulacja prędkości: x1 / x2 / x3
- tryb edycji: uchwyty i przyciski ±1 sek do precyzyjnego wyznaczania granic techniki
- przechwytywanie miniatury przez kadrowanie ekranu
- ukryty natywny interfejs YouTube

## Dane

Wszystkie dane przechowywane są w `src/data/data.json`. Trzy kolekcje:

**Filmy**
```json
{ "id": "string (YouTube video ID)", "title": "string" }
```

**Techniki**
```json
{
  "id": number,
  "videoId": "string",
  "name": "string",
  "start": number,
  "end": number,
  "thumb": number
}
```
`start` / `end` — granice techniki w sekundach (mogą być floatami). `thumb` — sekunda z której pochodzi miniatura.

**Miniatury**  
Każda technika ma zdjęcie identyfikujące ją wizualnie w siatce. Pliki JPG przechowywane w `src/data/thumbnails/` i nazwane według id techniki (`{id}.jpg`). Zdjęcie jest screenshotem wybranej klatki z wideo — wykonanym przez nakładkę kadrowania w odtwarzaczu.

**Sekwencje**  
Sekwencja zawiera nazwę i zagnieżdżoną strukturę sekcji → grup → technik. Kolejność technik wewnątrz grupy wyznacza kolejność odtwarzania.
```json
{
  "name": "string",
  "sections": [
    {
      "name": "string",
      "groups": [
        { "name": "string", "techs": [number] }
      ]
    }
  ]
}
```


# Architektura

Czysty JavaScript (moduły ES), bez frameworka i bez kroku budowania.
Serwer Node (server.js) serwuje pliki statycznie i obsługuje zapis
danych, zrzuty miniatur, kopiowanie i usuwanie plików.

Warstwy (src/):
- core    — narzędzia wspólne: helpery DOM, okienka, zaznaczenie, miniatury
- model   — warstwa danych (DAL). Jedyne miejsce, które zna plik bazy
            i ją zmienia. Osobny moduł na typ: filmy, techniki,
            sekwencje, sekcje, grupy.
- player  — odtwarzacz YouTube i sterowanie nim, wspólny dla wszystkich trybów
- shell   — szkielet UI: pasek ikon (rail) i bazowa zakładka
- features — tryby: fragmenter oraz practice (sekwencja, sekcje, grupy, biblioteka)

Mechanizm danych:
- Cała baza wczytywana jest raz na starcie do pamięci z jednego pliku JSON.
- Baza jest „pod obserwacją": każda zmiana, na dowolnym poziomie,
  automatycznie zapisuje całość z powrotem do pliku (z sekundowym
  opóźnieniem, by zebrać serię zmian). Nie ma ręcznego „zapisz".
- Zasada szczelności: nic poza model nie sięga po plik bazy ani nie
  zmienia pól danych wprost. Komponenty czytają dane do wyświetlenia,
  a każdą zmianę zlecają funkcji z model.


# Uwagi techniczne

- Style deklarowane jako zmienne z przedrostkiem `s` i grupowane razem na górze pliku
- Elementy DOM tworzone przez helper funkcje i grupowane razem
- Bez komentarzy w plikach — kod ma być czytelny sam z siebie

UWAGA! BARDZO WAŻNE.
NIENAWIDZE pisania kodu w taki sposob że nawiasy domykające są ponizej linijki w której sa nawiasy otwierające. WIem że czasem sie nie da inaczej ale rób wszystko aby tego unikać. 

NIENAWIDZE też długich linijek kodu - znacznie bardziej wole więcej linijek ale bardzo krtókich a nizeli jedna długa nieczytelna linijka. 
