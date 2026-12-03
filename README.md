# AMIGAnRADIO-PWA

Testowa wersja 0.1.9. Instalowalna aplikacja radiowa dla Androida, iOS i komputerów.
[Uruchom AMIGAnRADIO](https://amigantomek.github.io/AMIGAnRADIO-PWA/).

127 stacji, 21 domyślnych ulubionych, oryginalne picony i zaakceptowana grafika z Androida. 10 pasm Web Audio, preamp, presety i rzeczywiste mierniki RMS. Tryb bez DSP dla serwerów bez CORS. Stacje korzystają z mapy kandydatów HTTPS, automatycznego przełączania i zapamiętywania ostatniego działającego adresu. Oryginalny adres jest kluczem ulubionych; mapa aktualizuje się niezależnie od lokalnej playlisty. HLS.js 1.7.4 dołączany lokalnie w buildzie, Safari może używać natywnego HLS. Osobny audyt GitHub Actions sprawdza odpowiedzi wszystkich stacji (nie zastępuje testu odtwarzania). Belka playlisty pozostaje widoczna przy dopasowaniu do wysokości ekranu. Dane użytkownika są przechowywane lokalnie. PWA nie podaje niepotwierdzonych parametrów źródłowych strumienia (częstotliwość PCM to częstotliwość kontekstu audio). Odtwarzanie w tle i obsługę iOS należy przetestować na urządzeniach. Brak natywnej integracji CarPlay.

GitHub Actions weryfikuje sumy Git SHA-1 wszystkich piconów i publikuje wyłącznie katalog dist. Nie wymaga sekretów. Oryginalne zasoby pobrane z wersji Android, commit 12fd56dd1a746663434b97df1463b0dbe870ebfb.

Instalacja: Chrome na Androidzie → Dodaj do ekranu głównego / Zainstaluj; Safari na iOS → Udostępnij → Dodaj do ekranu początkowego.

0.1.2: osobny test 16 zgłoszonych stacji przed publikacją. Do mapy zapasowej trafiają tylko adresy zwracające próbkę audio/HLS przez HTTPS (w tym docelowe adresy przekierowań). Kandydaci nie stanowią gwarancji tożsamości strumienia ani zgodności odtwarzania na urządzeniu. Nasze Radio próbuje najpierw bez DSP. Bez pośrednika i bez wyłączania TLS; stacje wyłącznie HTTP mogą pozostać niedostępne.

0.1.3: domyślny widok TEST (9) zawiera wyłącznie nadal niedziałające stacje; WSZYSTKIE i ULUBIONE pozostają dostępne. Siedem potwierdzonych alternatyw zapisano w źródłowej mapie. Krótsze próby MP3, pamięć działającego trybu DSP, logi lokalne z numerem próby, adresem, czasem i wynikiem; Opcje → Logi odtwarzania → Kopiuj lub Zapisz TXT. PLAYING oznacza rozruch przeglądarki, nie gwarantuje słyszalnego dźwięku.

0.1.4: TEST (8), Nasze Radio potwierdzone na urządzeniu (HTTPS, bez DSP, 2,114 s), teraz tylko bez DSP. Nowe kandydatury Radio Hit (mpc.my-control-panel.eu) i Radio Anioł Beskidów (publiczny pośrednik Tunzilla, nie własna infrastruktura), weryfikowane przed publikacją. Jeżeli istnieje zweryfikowana alternatywa HTTPS dla stacji testowej, pomijamy nieskuteczną automatyczną zamianę HTTP na HTTPS. Nie wyłączamy walidacji TLS.

0.1.5: cache aktualizacji pobierany z identyfikatorem kompilacji, weryfikacja spójności plików, automatyczna aktywacja nowego service workera i poprawione oczekiwanie na instalację w opcjach. Nie czyści danych użytkownika.

0.1.6: TEST (6). Radio Hit i Anioł Beskidów potwierdzone na urządzeniu w DSP, adresy zapisano w mapie źródłowej. Pozostałe sześć: test kandydatów HTTPS poprzez publiczny pośrednik Tunzilla (zewnętrzna usługa, dostępność i warunki użycia niepotwierdzone; brak własnego proxy). Do publikowanej mapy trafiają jedynie odpowiedzi rozpoznane jako audio/HLS przez resolver. Nie próbujemy ponownie automatycznie podmieniać HTTP na HTTPS dla testowanych stacji bez potwierdzonego adresu; log BLOCKED oznacza brak takiego adresu. Logi zawierają wersję aplikacji.

0.1.7: TEST (4). Wnet (bez DSP) i eM (DSP) potwierdzone na urządzeniu, adresy utrwalone. PiK, Centrum Kalisz, Fara i Twoje Radio: 12 s na próbę, najpierw bez DSP, nowe kandydatury Centrum (shot2.inten.pl:8888/rcfm.mp3) oraz Fara (/relay i /), przez dotychczasowy zewnętrzny pośrednik. Weryfikacja przed publikacją; brak gwarancji odtwarzania lub ciągłości usługi. Zwykłe stacje zachowują krótkie limity.

0.1.8: TEST (1), tylko Radio Fara. PiK, Centrum Kalisz i Twoje Radio zapisane z potwierdzonymi adresami i trybem bez DSP (12 s limit), zachowana pełna playlista. Resolver analizuje publiczny odtwarzacz sluchaj.radiofara.pl i wybrane skrypty tej samej witryny w celu znalezienia źródła Fara; każdy kandydat nadal wymaga odpowiedzi audio/HLS przez HTTPS. Nie gwarantuje znalezienia kompatybilnego strumienia. Nieskuteczny adres IP Fara nie jest ponawiany. Zewnętrzny pośrednik pozostaje zależnością.

0.1.9: 127/127 według testów użytkownika. Radio Fara ma potwierdzony adres /relay przez Tunzilla (bez DSP, 567 ms); utrwalono go w mapie. TEST DSP obejmuje sześć stacji znanych z odtwarzania bez DSP oraz pozostałe wykryte w lokalnej pamięci i w kolejnych odtworzeniach. Test wymusza próbę DSP, sprawdza realny PCM (do 5 s), loguje DSP_CONFIRMED lub DSP_NO_SIGNAL i zachowuje działający tryb bez DSP jako fallback. Brak sygnału w tym oknie nie dowodzi braku obsługi DSP; możliwa cisza. Potwierdzone stacje znikają z listy testowej. Pełna lista i ulubione dostępne. W zwykłym widoku znane stacje bez DSP zachowują szybki start w tym trybie. Zewnętrzny pośrednik pozostaje zależnością; testy na iOS nadal wymagane.
