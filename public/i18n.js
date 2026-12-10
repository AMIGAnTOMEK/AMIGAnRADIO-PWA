/* Local UI translations. Station names, stream metadata and diagnostics are not translated. */
(function(){
'use strict';
const languages={pl:'Polski',en:'English',de:'Deutsch',fr:'Français',es:'Español',it:'Italiano',pt:'Português',cs:'Čeština',sk:'Slovenčina',uk:'Українська'};
const codes=Object.keys(languages);
const rows=[
'Język|Language|Sprache|Langue|Idioma|Lingua|Idioma|Jazyk|Jazyk|Мова',
'Automatycznie (system)|Automatic (system)|Automatisch (System)|Automatique (système)|Automático (sistema)|Automatico (sistema)|Automático (sistema)|Automaticky (systém)|Automaticky (systém)|Автоматично (система)',
'Odtwarzacz|Player|Player|Lecteur|Reproductor|Lettore|Reprodutor|Přehrávač|Prehrávač|Програвач',
'Opcje|Settings|Einstellungen|Paramètres|Ajustes|Impostazioni|Definições|Nastavení|Nastavenia|Налаштування',
'AMIGAnRADIO – opcje|AMIGAnRADIO – settings|AMIGAnRADIO – Einstellungen|AMIGAnRADIO – paramètres|AMIGAnRADIO – ajustes|AMIGAnRADIO – impostazioni|AMIGAnRADIO – definições|AMIGAnRADIO – nastavení|AMIGAnRADIO – nastavenia|AMIGAnRADIO – налаштування',
'Wybierz stację|Choose a station|Sender wählen|Choisir une station|Elegir una emisora|Scegli una stazione|Escolher estação|Vyberte stanici|Vyberte stanicu|Виберіть станцію',
'Głośność|Volume|Lautstärke|Volume|Volumen|Volume|Volume|Hlasitost|Hlasitosť|Гучність',
'Lewy miernik VU|Left VU meter|Linkes VU-Meter|VU-mètre gauche|Medidor VU izquierdo|VU meter sinistro|Medidor VU esquerdo|Levý VU metr|Ľavý VU meter|Лівий VU-метр',
'Prawy miernik VU|Right VU meter|Rechtes VU-Meter|VU-mètre droit|Medidor VU derecho|VU meter destro|Medidor VU direito|Pravý VU metr|Pravý VU meter|Правий VU-метр',
'Poprzednia stacja|Previous station|Vorheriger Sender|Station précédente|Emisora anterior|Stazione precedente|Estação anterior|Předchozí stanice|Predchádzajúca stanica|Попередня станція',
'Odtwórz|Play|Wiedergabe|Lire|Reproducir|Riproduci|Reproduzir|Přehrát|Prehrať|Відтворити',
'Pauza|Pause|Pause|Pause|Pausa|Pausa|Pausa|Pauza|Pauza|Пауза',
'Stop|Stop|Stopp|Arrêt|Detener|Ferma|Parar|Zastavit|Zastaviť|Зупинити',
'Następna stacja|Next station|Nächster Sender|Station suivante|Emisora siguiente|Stazione successiva|Estação seguinte|Další stanice|Ďalšia stanica|Наступна станція',
'Dodaj stację|Add station|Sender hinzufügen|Ajouter une station|Añadir emisora|Aggiungi stazione|Adicionar estação|Přidat stanici|Pridať stanicu|Додати станцію',
'Edytuj stację|Edit station|Sender bearbeiten|Modifier la station|Editar emisora|Modifica stazione|Editar estação|Upravit stanici|Upraviť stanicu|Редагувати станцію',
'LOS|SHUFFLE|ZUFALL|ALÉATOIRE|AZAR|CASUALE|ALEATÓRIO|NÁHODNĚ|NÁHODNE|ВИПАДКОВО',
'LISTA|LIST|LISTE|LISTE|LISTA|ELENCO|LISTA|SEZNAM|ZOZNAM|СПИСОК',
'LISTA STACJI|STATION LIST|SENDERLISTE|LISTE DES STATIONS|LISTA DE EMISORAS|ELENCO STAZIONI|LISTA DE ESTAÇÕES|SEZNAM STANIC|ZOZNAM STANÍC|СПИСОК СТАНЦІЙ',
'SZUKAJ STACJI…|SEARCH STATIONS…|SENDER SUCHEN…|RECHERCHER…|BUSCAR EMISORAS…|CERCA STAZIONI…|PROCURAR ESTAÇÕES…|HLEDAT STANICE…|HĽADAŤ STANICE…|ПОШУК СТАНЦІЙ…',
'Szukaj stacji|Search stations|Sender suchen|Rechercher des stations|Buscar emisoras|Cerca stazioni|Procurar estações|Hledat stanice|Hľadať stanice|Пошук станцій',
'★ ULUBIONE|★ FAVORITES|★ FAVORITEN|★ FAVORIS|★ FAVORITAS|★ PREFERITE|★ FAVORITAS|★ OBLÍBENÉ|★ OBĽÚBENÉ|★ ОБРАНЕ',
'DO TESTÓW|TO TEST|ZU TESTEN|À TESTER|POR PROBAR|DA TESTARE|A TESTAR|K TESTOVÁNÍ|NA TESTOVANIE|ДЛЯ ТЕСТУ',
'WYŁ.|OFF|AUS|NON|NO|OFF|DESL.|VYP.|VYP.|ВИМК.',
'WŁ.|ON|EIN|OUI|SÍ|ON|LIG.|ZAP.|ZAP.|УВІМК.',
'RESET|RESET|RESET|RESET|REINICIAR|RESET|REPOR|RESET|RESET|СКИНУТИ',
'PRESETY|PRESETS|PRESETS|PRÉRÉGLAGES|PREAJUSTES|PRESET|PREDEFINIÇÕES|PŘEDVOLBY|PREDVOĽBY|ПРЕСЕТИ',
'Presety|Presets|Presets|Préréglages|Preajustes|Preset|Predefinições|Předvolby|Predvoľby|Пресети',
'Neutralny|Flat|Neutral|Neutre|Plano|Neutro|Neutro|Neutrální|Neutrálny|Нейтральний',
'Klasyka|Classical|Klassik|Classique|Clásica|Classica|Clássica|Klasika|Klasika|Класика',
'Elektroniczna|Electronic|Elektronisch|Électronique|Electrónica|Elettronica|Eletrónica|Elektronická|Elektronická|Електронна',
'Wzmocnienie basów|Bass boost|Bassverstärkung|Renfort des basses|Refuerzo de graves|Enfasi bassi|Reforço de graves|Zesílení basů|Zosilnenie basov|Підсилення басів',
'Wysokie tony|Treble|Höhen|Aigus|Agudos|Alti|Agudos|Výšky|Výšky|Високі частоти',
'Wokal|Vocals|Gesang|Voix|Voces|Voce|Voz|Vokály|Vokály|Вокал',
'Własne|Custom|Benutzerdefiniert|Personnalisé|Personalizado|Personalizzato|Personalizado|Vlastní|Vlastné|Власний',
'TEST AUTOMATYCZNY|AUTO TEST|AUTOTEST|TEST AUTO|PRUEBA AUTO|TEST AUTO|TESTE AUTO|AUTOTEST|AUTOTEST|АВТОТЕСТ',
'PRZERWIJ|ABORT|ABBRECHEN|INTERROMPRE|INTERRUMPIR|INTERROMPI|INTERROMPER|PŘERUŠIT|PRERUŠIŤ|ПЕРЕРВАТИ',
'WZNÓW TEST|RESUME TEST|TEST FORTSETZEN|REPRENDRE|REANUDAR|RIPRENDI|RETOMAR|POKRAČOVAT|POKRAČOVAŤ|ПРОДОВЖИТИ',
'ZAPISZ RAPORT|SAVE REPORT|BERICHT SPEICHERN|ENREGISTRER RAPPORT|GUARDAR INFORME|SALVA REPORT|GUARDAR RELATÓRIO|ULOŽIT ZPRÁVU|ULOŽIŤ SPRÁVU|ЗБЕРЕГТИ ЗВІТ',
'WSZYSTKIE|ALL|ALLE|TOUT|TODAS|TUTTE|TODAS|VŠE|VŠETKY|УСІ',
'WYNIKI|RESULTS|ERGEBNISSE|RÉSULTATS|RESULTADOS|RISULTATI|RESULTADOS|VÝSLEDKY|VÝSLEDKY|РЕЗУЛЬТАТИ',
'ODZNACZ|DESELECT|ABWÄHLEN|DÉSÉLECTIONNER|DESELECCIONAR|DESELEZIONA|DESMARCAR|ZRUŠIT VÝBĚR|ZRUŠIŤ VÝBER|ЗНЯТИ ВИБІР',
'ODWRÓĆ|INVERT|UMKEHREN|INVERSER|INVERTIR|INVERTI|INVERTER|OBRÁTIT|OBRÁTIŤ|ІНВЕРТУВАТИ',
'★ DODAJ|★ ADD|★ HINZUFÜGEN|★ AJOUTER|★ AÑADIR|★ AGGIUNGI|★ ADICIONAR|★ PŘIDAT|★ PRIDAŤ|★ ДОДАТИ',
'☆ USUŃ|☆ REMOVE|☆ ENTFERNEN|☆ RETIRER|☆ QUITAR|☆ RIMUOVI|☆ REMOVER|☆ ODEBRAT|☆ ODOBRAŤ|☆ ВИДАЛИТИ',
'EKSPORT WYBR.|EXPORT SELECTED|AUSWAHL EXPORT|EXPORT SÉLECTION|EXPORTAR SELECCIÓN|ESPORTA SELEZ.|EXPORTAR SELEÇÃO|EXPORT VÝBĚRU|EXPORT VÝBERU|ЕКСПОРТ ВИБР.',
'USUŃ WYBR.|DELETE SELECTED|AUSWAHL LÖSCHEN|SUPPRIMER SÉLECTION|BORRAR SELECCIÓN|ELIMINA SELEZ.|ELIMINAR SELEÇÃO|SMAZAT VÝBĚR|ZMAZAŤ VÝBER|ВИДАЛИТИ ВИБР.',
'GOTOWE|DONE|FERTIG|TERMINÉ|HECHO|FATTO|CONCLUÍDO|HOTOVO|HOTOVO|ГОТОВО',
'ZAZNACZ|SELECT|AUSWÄHLEN|SÉLECTIONNER|SELECCIONAR|SELEZIONA|SELECIONAR|VYBRAT|VYBRAŤ|ВИБРАТИ',
'EDYTUJ|EDIT|BEARBEITEN|MODIFIER|EDITAR|MODIFICA|EDITAR|UPRAVIT|UPRAVIŤ|РЕДАГУВАТИ',
'USUŃ|DELETE|LÖSCHEN|SUPPRIMER|BORRAR|ELIMINA|ELIMINAR|SMAZAT|ZMAZAŤ|ВИДАЛИТИ',
'IMPORT|IMPORT|IMPORT|IMPORTER|IMPORTAR|IMPORTA|IMPORTAR|IMPORT|IMPORT|ІМПОРТ',
'EKSPORT|EXPORT|EXPORT|EXPORTER|EXPORTAR|ESPORTA|EXPORTAR|EXPORT|EXPORT|ЕКСПОРТ',
'Zamknij|Close|Schließen|Fermer|Cerrar|Chiudi|Fechar|Zavřít|Zavrieť|Закрити',
'ZAMKNIJ|CLOSE|SCHLIESSEN|FERMER|CERRAR|CHIUDI|FECHAR|ZAVŘÍT|ZAVRIEŤ|ЗАКРИТИ',
'ZAINSTALUJ PWA|INSTALL PWA|PWA INSTALLIEREN|INSTALLER PWA|INSTALAR PWA|INSTALLA PWA|INSTALAR PWA|INSTALOVAT PWA|INŠTALOVAŤ PWA|ВСТАНОВИТИ PWA',
'SPRAWDŹ AKTUALIZACJE|CHECK UPDATES|UPDATES PRÜFEN|VÉRIFIER MAJ|BUSCAR ACTUALIZACIONES|CERCA AGGIORNAMENTI|VERIFICAR ATUALIZAÇÕES|ZKONTROLOVAT AKTUALIZACE|SKONTROLOVAŤ AKTUALIZÁCIE|ПЕРЕВІРИТИ ОНОВЛЕННЯ',
'Dekoder WebAssembly (MP3, eksperymentalny)|WebAssembly decoder (MP3, experimental)|WebAssembly-Decoder (MP3, experimentell)|Décodeur WebAssembly (MP3, expérimental)|Decodificador WebAssembly (MP3, experimental)|Decoder WebAssembly (MP3, sperimentale)|Descodificador WebAssembly (MP3, experimental)|Dekodér WebAssembly (MP3, experimentální)|Dekodér WebAssembly (MP3, experimentálny)|Декодер WebAssembly (MP3, експериментальний)',
'Alternatywny silnik DSP. Gdy format lub CORS uniemożliwia dekodowanie, używa zwykłego silnika.|Alternative DSP engine. Falls back to the standard engine if format or CORS prevents decoding.|Alternativer DSP. Bei Format- oder CORS-Problemen wird der Standardplayer verwendet.|DSP alternatif. Retour au lecteur standard si le format ou CORS bloque le décodage.|DSP alternativo. Usa el motor estándar si el formato o CORS impide decodificar.|DSP alternativo. Usa il motore standard se il formato o CORS impedisce la decodifica.|DSP alternativo. Usa o motor normal se o formato ou CORS impedir a descodificação.|Alternativní DSP. Pokud formát nebo CORS brání dekódování, použije běžný přehrávač.|Alternatívny DSP. Ak formát alebo CORS bráni dekódovaniu, použije bežný prehrávač.|Альтернативний DSP. Якщо формат або CORS заважає декодуванню, використовується звичайний рушій.',
'Silnik iOS – testy DSP|iOS engine – DSP tests|iOS-Engine – DSP-Tests|Moteur iOS – tests DSP|Motor iOS – pruebas DSP|Motore iOS – test DSP|Motor iOS – testes DSP|iOS – testy DSP|iOS – testy DSP|Рушій iOS – тести DSP',
'Tryb odtwarzania|Playback mode|Wiedergabemodus|Mode de lecture|Modo de reproducción|Modalità di riproduzione|Modo de reprodução|Režim přehrávání|Režim prehrávania|Режим відтворення',
'Dotychczasowy (ustawienie WASM powyżej)|Default (WASM setting above)|Standard (WASM oben)|Par défaut (WASM ci-dessus)|Predeterminado (WASM arriba)|Predefinito (WASM sopra)|Padrão (WASM acima)|Výchozí (WASM výše)|Predvolený (WASM vyššie)|Типовий (WASM вище)',
'HTML5 bez DSP – kontrolny|HTML5 without DSP – control|HTML5 ohne DSP – Kontrolle|HTML5 sans DSP – contrôle|HTML5 sin DSP – control|HTML5 senza DSP – controllo|HTML5 sem DSP – controlo|HTML5 bez DSP – kontrolní|HTML5 bez DSP – kontrolný|HTML5 без DSP – контроль',
'ZASTOSUJ I ODTWÓRZ|APPLY AND PLAY|ANWENDEN UND ABSPIELEN|APPLIQUER ET LIRE|APLICAR Y REPRODUCIR|APPLICA E RIPRODUCI|APLICAR E REPRODUZIR|POUŽÍT A PŘEHRÁT|POUŽIŤ A PREHRAŤ|ЗАСТОСУВАТИ Й ВІДТВОРИТИ',
'WASM AAC (ADTS/ADIF, eksperymentalny)|WASM AAC (ADTS/ADIF, experimental)|WASM AAC (ADTS/ADIF, experimentell)|WASM AAC (ADTS/ADIF, expérimental)|WASM AAC (ADTS/ADIF, experimental)|WASM AAC (ADTS/ADIF, sperimentale)|WASM AAC (ADTS/ADIF, experimental)|WASM AAC (ADTS/ADIF, experimentální)|WASM AAC (ADTS/ADIF, experimentálny)|WASM AAC (ADTS/ADIF, експериментальний)',
'LOGI ODTWARZANIA|PLAYBACK LOGS|WIEDERGABEPROTOKOLL|JOURNAUX DE LECTURE|REGISTROS DE REPRODUCCIÓN|LOG RIPRODUZIONE|REGISTOS DE REPRODUÇÃO|ZÁZNAMY PŘEHRÁVÁNÍ|ZÁZNAMY PREHRÁVANIA|ЖУРНАЛ ВІДТВОРЕННЯ',
'Logi odtwarzania|Playback logs|Wiedergabeprotokoll|Journaux de lecture|Registros de reproducción|Log riproduzione|Registos de reprodução|Záznamy přehrávání|Záznamy prehrávania|Журнал відтворення',
'PONÓW TEST DSP (iOS)|RETRY DSP TEST (iOS)|DSP-TEST WIEDERHOLEN (iOS)|RELANCER TEST DSP (iOS)|REPETIR PRUEBA DSP (iOS)|RIPETI TEST DSP (iOS)|REPETIR TESTE DSP (iOS)|OPAKOVAT DSP TEST (iOS)|OPAKOVAŤ DSP TEST (iOS)|ПОВТОРИТИ DSP ТЕСТ (iOS)',
'TEST DEKODOWANIA MP3 → PCM (iOS)|MP3 → PCM DECODING TEST (iOS)|MP3 → PCM DECODERTEST (iOS)|TEST DÉCODAGE MP3 → PCM (iOS)|PRUEBA MP3 → PCM (iOS)|TEST MP3 → PCM (iOS)|TESTE MP3 → PCM (iOS)|TEST MP3 → PCM (iOS)|TEST MP3 → PCM (iOS)|ТЕСТ MP3 → PCM (iOS)',
'O PROGRAMIE|ABOUT|ÜBER|À PROPOS|ACERCA DE|INFORMAZIONI|ACERCA DE|O APLIKACI|O APLIKÁCII|ПРО ПРОГРАМУ',
'Autor:|Author:|Autor:|Auteur :|Autor:|Autore:|Autor:|Autor:|Autor:|Автор:',
'Wersja|Version|Version|Version|Versión|Versione|Versão|Verze|Verzia|Версія',
'Program stworzony za pomocą ChatGPT.|Created with ChatGPT.|Erstellt mit ChatGPT.|Créé avec ChatGPT.|Creado con ChatGPT.|Creato con ChatGPT.|Criado com ChatGPT.|Vytvořeno pomocí ChatGPT.|Vytvorené pomocou ChatGPT.|Створено за допомогою ChatGPT.',
'Jeśli podoba Ci się AMIGAnRADIO, możesz wesprzeć jego rozwój, stawiając wirtualną kawę.|If you like AMIGAnRADIO, support development by buying a virtual coffee.|Wenn dir AMIGAnRADIO gefällt, unterstütze die Entwicklung mit einem virtuellen Kaffee.|Si AMIGAnRADIO vous plaît, soutenez son développement avec un café virtuel.|Si te gusta AMIGAnRADIO, apoya su desarrollo con un café virtual.|Se ti piace AMIGAnRADIO, sostieni lo sviluppo con un caffè virtuale.|Se gostas do AMIGAnRADIO, apoia o desenvolvimento com um café virtual.|Pokud se vám AMIGAnRADIO líbí, podpořte vývoj virtuální kávou.|Ak sa vám AMIGAnRADIO páči, podporte vývoj virtuálnou kávou.|Якщо вам подобається AMIGAnRADIO, підтримайте розробку віртуальною кавою.',
'Nazwa własnego presetu|Custom preset name|Eigener Presetname|Nom du préréglage|Nombre del preajuste|Nome del preset|Nome da predefinição|Název vlastní předvolby|Názov vlastnej predvoľby|Назва власного пресета',
'ZAPISZ|SAVE|SPEICHERN|ENREGISTRER|GUARDAR|SALVA|GUARDAR|ULOŽIT|ULOŽIŤ|ЗБЕРЕГТИ',
'Import playlisty|Import playlist|Playlist importieren|Importer la playlist|Importar lista|Importa playlist|Importar lista|Import seznamu|Import zoznamu|Імпорт списку',
'Dołącz bez duplikatów albo zastąp całą playlistę wraz z ulubionymi.|Append without duplicates or replace the playlist and favorites.|Ohne Duplikate hinzufügen oder Playlist und Favoriten ersetzen.|Ajouter sans doublons ou remplacer la playlist et les favoris.|Añadir sin duplicados o sustituir lista y favoritas.|Aggiungi senza duplicati o sostituisci playlist e preferiti.|Adicionar sem duplicados ou substituir lista e favoritas.|Přidat bez duplicit nebo nahradit seznam a oblíbené.|Pridať bez duplicít alebo nahradiť zoznam a obľúbené.|Додайте без дублікатів або замініть список і обране.',
'DOŁĄCZ|APPEND|HINZUFÜGEN|AJOUTER|AÑADIR|AGGIUNGI|ADICIONAR|PŘIDAT|PRIDAŤ|ДОДАТИ',
'ZASTĄP|REPLACE|ERSETZEN|REMPLACER|SUSTITUIR|SOSTITUISCI|SUBSTITUIR|NAHRADIT|NAHRADIŤ|ЗАМІНИТИ',
'ANULUJ|CANCEL|ABBRECHEN|ANNULER|CANCELAR|ANNULLA|CANCELAR|ZRUŠIT|ZRUŠIŤ|СКАСУВАТИ',
'Nazwa|Name|Name|Nom|Nombre|Nome|Nome|Název|Názov|Назва',
'Adres strumienia|Stream URL|Stream-Adresse|URL du flux|URL del flujo|URL flusso|URL do fluxo|Adresa streamu|Adresa streamu|Адреса потоку',
'Automatyczny test RDS|Automatic RDS test|Automatischer RDS-Test|Test RDS automatique|Prueba RDS automática|Test RDS automatico|Teste RDS automático|Automatický RDS test|Automatický RDS test|Автоматичний тест RDS',
'Zakres|Scope|Umfang|Périmètre|Alcance|Ambito|Âmbito|Rozsah|Rozsah|Обсяг',
'Stacje do testów|Stations to test|Sender zum Testen|Stations à tester|Emisoras por probar|Stazioni da testare|Estações a testar|Stanice k testování|Stanice na testovanie|Станції для тесту',
'Cała playlista|Entire playlist|Gesamte Playlist|Toute la playlist|Toda la lista|Intera playlist|Lista completa|Celý seznam|Celý zoznam|Увесь список',
'Szybki test – 20 sekund na stację|Quick test – 20 seconds per station|Schnelltest – 20 Sekunden pro Sender|Test rapide – 20 secondes par station|Prueba rápida – 20 segundos por emisora|Test rapido – 20 secondi per stazione|Teste rápido – 20 segundos por estação|Rychlý test – 20 sekund na stanici|Rýchly test – 20 sekúnd na stanicu|Швидкий тест – 20 секунд на станцію',
'Minuty na stację|Minutes per station|Minuten pro Sender|Minutes par station|Minutos por emisora|Minuti per stazione|Minutos por estação|Minuty na stanici|Minúty na stanicu|Хвилини на станцію',
'Dekoder WASM (z awaryjnym przełączeniem)|WASM decoder (with fallback)|WASM-Decoder (mit Fallback)|Décodeur WASM (avec secours)|Decodificador WASM (con respaldo)|Decoder WASM (con fallback)|Descodificador WASM (com alternativa)|Dekodér WASM (s náhradou)|Dekodér WASM (s náhradou)|Декодер WASM (з резервом)',
'HTML5 bez DSP (test kontrolny)|HTML5 without DSP (control test)|HTML5 ohne DSP (Kontrolltest)|HTML5 sans DSP (test témoin)|HTML5 sin DSP (prueba de control)|HTML5 senza DSP (test di controllo)|HTML5 sem DSP (teste de controlo)|HTML5 bez DSP (kontrolní test)|HTML5 bez DSP (kontrolný test)|HTML5 без DSP (контрольний тест)',
'Test w tle (eksperymentalny)|Background test (experimental)|Hintergrundtest (experimentell)|Test en arrière-plan (expérimental)|Prueba en segundo plano (experimental)|Test in background (sperimentale)|Teste em segundo plano (experimental)|Test na pozadí (experimentální)|Test na pozadí (experimentálny)|Фоновий тест (експериментальний)',
'ZAZNACZ WSZYSTKIE|SELECT ALL|ALLE AUSWÄHLEN|TOUT SÉLECTIONNER|SELECCIONAR TODAS|SELEZIONA TUTTE|SELECIONAR TODAS|VYBRAT VŠE|VYBRAŤ VŠETKY|ВИБРАТИ ВСІ',
'ODZNACZ WSZYSTKIE|DESELECT ALL|ALLE ABWÄHLEN|TOUT DÉSÉLECTIONNER|DESELECCIONAR TODAS|DESELEZIONA TUTTE|DESMARCAR TODAS|ZRUŠIT VÝBĚR VŠECH|ZRUŠIŤ VÝBER VŠETKÝCH|ЗНЯТИ ВСІ',
'ROZPOCZNIJ|START|STARTEN|DÉMARRER|INICIAR|AVVIA|INICIAR|SPUSTIT|SPUSTIŤ|ПОЧАТИ',
'KOPIUJ|COPY|KOPIEREN|COPIER|COPIAR|COPIA|COPIAR|KOPÍROVAT|KOPÍROVAŤ|КОПІЮВАТИ',
'ZAPISZ TXT|SAVE TXT|TXT SPEICHERN|ENREGISTRER TXT|GUARDAR TXT|SALVA TXT|GUARDAR TXT|ULOŽIT TXT|ULOŽIŤ TXT|ЗБЕРЕГТИ TXT',
'WYCZYŚĆ|CLEAR|LEEREN|EFFACER|LIMPIAR|SVUOTA|LIMPAR|VYMAZAT|VYMAZAŤ|ОЧИСТИТИ',
'BUFOROWANIE|BUFFERING|PUFFERN|MISE EN TAMPON|CARGANDO|BUFFERING|A CARREGAR|NAČÍTÁNÍ|NAČÍTANIE|БУФЕРИЗАЦІЯ',
'PAUZA|PAUSED|PAUSE|PAUSE|PAUSA|PAUSA|PAUSA|PAUZA|PAUZA|ПАУЗА',
'LIVE|LIVE|LIVE|DIRECT|EN VIVO|LIVE|EM DIRETO|ŽIVĚ|NAŽIVO|НАЖИВО',
'Zatrzymano|Stopped|Gestoppt|Arrêté|Detenido|Fermato|Parado|Zastaveno|Zastavené|Зупинено',
'Łączenie…|Connecting…|Verbinden…|Connexion…|Conectando…|Connessione…|A ligar…|Připojování…|Pripájanie…|Зʼєднання…',
'Buforowanie…|Buffering…|Puffern…|Mise en tampon…|Cargando…|Buffering…|A carregar…|Načítání…|Načítanie…|Буферизація…',
'Odtwarzanie|Playing|Wiedergabe|Lecture|Reproduciendo|Riproduzione|A reproduzir|Přehrávání|Prehrávanie|Відтворення',
'bez DSP|without DSP|ohne DSP|sans DSP|sin DSP|senza DSP|sem DSP|bez DSP|bez DSP|без DSP',
'Pauza systemowa|System pause|Systempause|Pause système|Pausa del sistema|Pausa di sistema|Pausa do sistema|Systémová pauza|Systémová pauza|Системна пауза',
'Brak połączenia ze stacją|Cannot connect to station|Keine Verbindung zum Sender|Connexion impossible|Sin conexión a la emisora|Connessione non disponibile|Sem ligação à estação|Nelze připojit stanici|Nedá sa pripojiť k stanici|Немає зʼєднання зі станцією',
'DSP dostępne dla strumieni z CORS.|DSP available for CORS-enabled streams.|DSP für Streams mit CORS verfügbar.|DSP disponible pour les flux CORS.|DSP disponible para flujos con CORS.|DSP disponibile per flussi con CORS.|DSP disponível para fluxos com CORS.|DSP dostupné pro streamy s CORS.|DSP dostupné pre streamy s CORS.|DSP доступний для потоків з CORS.',
'DSP niedostępne.|DSP unavailable.|DSP nicht verfügbar.|DSP indisponible.|DSP no disponible.|DSP non disponibile.|DSP indisponível.|DSP nedostupné.|DSP nedostupné.|DSP недоступний.',
'Weryfikacja sygnału DSP…|Checking DSP signal…|DSP-Signal prüfen…|Vérification du signal DSP…|Comprobando señal DSP…|Verifica segnale DSP…|A verificar sinal DSP…|Ověřování signálu DSP…|Overovanie signálu DSP…|Перевірка сигналу DSP…',
'Nie znaleziono stacji.|No stations found.|Keine Sender gefunden.|Aucune station trouvée.|No se encontraron emisoras.|Nessuna stazione trovata.|Nenhuma estação encontrada.|Nenalezeny žádné stanice.|Nenašli sa žiadne stanice.|Станцій не знайдено.',
'Brak stacji do testów w tej wersji.|No stations to test in this version.|Keine Testsender in dieser Version.|Aucune station à tester dans cette version.|No hay emisoras que probar en esta versión.|Nessuna stazione da testare in questa versione.|Sem estações a testar nesta versão.|V této verzi nejsou stanice k testování.|V tejto verzii nie sú stanice na testovanie.|У цій версії немає станцій для тесту.',
'Brak stacji do testów|No stations to test|Keine Testsender|Aucune station à tester|No hay emisoras por probar|Nessuna stazione da testare|Sem estações a testar|Žádné stanice k testování|Žiadne stanice na testovanie|Немає станцій для тесту',
'Wybierz stacje i czas testu (domyślnie 20 s)|Choose stations and test duration (default 20 s)|Sender und Testdauer wählen (Standard 20 s)|Choisir stations et durée (20 s par défaut)|Elegir emisoras y duración (20 s por defecto)|Scegli stazioni e durata (20 s predefiniti)|Escolher estações e duração (20 s por padrão)|Vyberte stanice a dobu testu (20 s)|Vyberte stanice a čas testu (20 s)|Виберіть станції і час тесту (20 с)',
'Najpierw zakończ test.|Finish the test first.|Zuerst Test beenden.|Terminez d’abord le test.|Termina primero la prueba.|Termina prima il test.|Termina primeiro o teste.|Nejprve ukončete test.|Najprv ukončite test.|Спочатку завершіть тест.',
'Wybierz jedną stację|Choose one station|Einen Sender wählen|Choisir une station|Elegir una emisora|Scegli una stazione|Escolher uma estação|Vyberte jednu stanici|Vyberte jednu stanicu|Виберіть одну станцію',
'Nieprawidłowy plik playlisty.|Invalid playlist file.|Ungültige Playlist-Datei.|Fichier de playlist invalide.|Archivo de lista no válido.|File playlist non valido.|Ficheiro de lista inválido.|Neplatný soubor seznamu.|Neplatný súbor zoznamu.|Некоректний файл списку.',
'Skopiowano logi|Logs copied|Protokoll kopiert|Journaux copiés|Registros copiados|Log copiati|Registos copiados|Záznamy zkopírovány|Záznamy skopírované|Журнал скопійовано',
'ukończony|completed|abgeschlossen|terminé|finalizado|completato|concluído|dokončeno|dokončené|завершено',
'przerwany ręcznie|stopped manually|manuell abgebrochen|arrêté manuellement|interrumpido manualmente|interrotto manualmente|interrompido manualmente|ručně přerušeno|ručne prerušené|перервано вручну',
'tryb w tle|background mode|Hintergrundmodus|mode arrière-plan|modo en segundo plano|modalità background|modo em segundo plano|režim na pozadí|režim na pozadí|фоновий режим',
'ekran ukryty|screen hidden|Bildschirm verborgen|écran masqué|pantalla oculta|schermo nascosto|ecrã oculto|skrytá obrazovka|skrytá obrazovka|екран приховано',
'Do testów|To test|Zu testen|À tester|Por probar|Da testare|A testar|K testování|Na testovanie|Для тесту'
];
const catalog=new Map(rows.map(row=>{const values=row.split('|');if(values.length!==codes.length)throw Error('Invalid translation row: '+values[0]);return [values[0],values]}));
function resolve(pref,locales=[]){if(pref!=='auto'&&codes.includes(pref))return pref;for(const tag of locales){const c=String(tag).toLowerCase().split(/[-_]/)[0];if(codes.includes(c))return c;}return 'en';}
function translate(value,lang){const text=String(value??'');if(lang==='pl')return text;const i=codes.indexOf(lang);if(i<0)return text;const raw=text.trim(),exact=catalog.get(raw);if(exact)return text.replace(raw,()=>exact[i]);const match=raw.match(/^(LISTA|★ ULUBIONE|DO TESTÓW|Wersja|Łączenie…)(?=\s|$)/);if(match)return text.replace(match[0],()=>catalog.get(match[0])[i]);if(raw.startsWith('Odtwarzanie · '))return text.replace('Odtwarzanie',()=>catalog.get('Odtwarzanie')[i]).replace('bez DSP',()=>catalog.get('bez DSP')[i]);return text;}
if(typeof module!=='undefined'&&module.exports){module.exports={languages,resolve,translate,catalog};return;}
if(typeof document==='undefined')return;
const key='amiganradio.language';let pref='auto';
try{pref=JSON.parse(localStorage.getItem(key))||'auto';}catch{}
if(pref!=='auto'&&!codes.includes(pref))pref='auto';
let lang=resolve(pref,navigator.languages?.length?navigator.languages:[navigator.language]);
const originals=new WeakMap(),attrs=new WeakMap();
const exclude='script,style,textarea,#stations,#autoTestChoices,#presets,#songTitle,#stationName,#logText,[data-i18n-ignore]';
function nodeText(n){if(!n.parentElement||n.parentElement.closest(exclude)||!n.nodeValue.trim())return;const old=originals.get(n);const source=old&&n.nodeValue===old.rendered?old.source:n.nodeValue;const rendered=translate(source,lang);originals.set(n,{source,rendered});if(n.nodeValue!==rendered)n.nodeValue=rendered;}
function nodeAttrs(el){if(el.closest(exclude))return;let store=attrs.get(el)||{};for(const name of ['aria-label','placeholder']){if(!el.hasAttribute(name))continue;const current=el.getAttribute(name),old=store[name],source=old&&current===old.rendered?old.source:current,rendered=translate(source,lang);store[name]={source,rendered};if(current!==rendered)el.setAttribute(name,rendered);}attrs.set(el,store);}
function apply(root){if(root.nodeType===3){nodeText(root);return;}if(root.nodeType!==1||root.closest(exclude))return;nodeAttrs(root);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())nodeText(walker.currentNode);for(const el of root.querySelectorAll('[aria-label],[placeholder]'))nodeAttrs(el);}
const select=document.getElementById('uiLanguage');
function refresh(){document.documentElement.lang=lang;apply(document.body);if(select)select.value=pref;}
if(select){select.value=pref;select.addEventListener('change',()=>{pref=select.value;try{localStorage.setItem(key,JSON.stringify(pref));}catch{}lang=resolve(pref,navigator.languages?.length?navigator.languages:[navigator.language]);refresh();});}
window.addEventListener('languagechange',()=>{if(pref==='auto'){lang=resolve(pref,navigator.languages?.length?navigator.languages:[navigator.language]);refresh();}});
refresh();
// Observe only presentation changes; never rewrite station names, RDS, user presets or logs.
new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')nodeText(r.target);else if(r.type==='attributes')nodeAttrs(r.target);else for(const n of r.addedNodes)apply(n);}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder']});
})();
