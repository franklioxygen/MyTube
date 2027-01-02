export const de = {
  // Author avatar management
  authorAvatarSourceFetch: "Von Quelle neu laden",
  authorAvatarSourceChannel: "Quellkanal",
  authorAvatarSourceUnavailable: "Keine Kanaladresse verfügbar. Stattdessen ein lokales Bild wählen.",
  authorAvatarSourceError: "Bild konnte nicht geladen werden. Das aktuelle Bild bleibt erhalten. Verbindung, Cookies oder Plattformeinstellungen prüfen.",
  authorAvatarSourcePreview: "Vorschau des neuen Bildes. Speichern ersetzt das Autorenbild; der Standard bleibt das ursprüngliche gespeicherte Bild.",
  authorAvatarSourceHint: "Das Laden erzeugt eine Vorschau. Erst Speichern ändert das Bild.",
  authorAvatarTitle: "Autorenbild",
  authorAvatarChange: "Bild ändern",
  authorAvatarSet: "Bild festlegen",
  authorAvatarScope: "Bild von „{author}“ für {count} Videos aktualisieren.",
  authorAvatarMultipleSources: "Diese Autorengruppe enthält mehrere Quellen. Das Bild gilt für alle.",
  authorAvatarMove: "Zuschnitt durch Ziehen oder mit den Pfeiltasten verschieben.",
  authorAvatarZoom: "Zoom",
  authorAvatarCenter: "Zentrieren",
  authorAvatarSmall: "Dieses kleine Bild könnte unscharf wirken.",
  authorAvatarCustom: "Eigenes Bild",
  authorAvatarAuto: "Automatisch geladenes Bild",
  authorAvatarNone: "Kein Bild festgelegt",
  authorAvatarRestoring: "Standardbild ausgewählt. Zum Anwenden speichern.",
  authorAvatarRestore: "Standardbild wiederherstellen",
  authorAvatarSave: "Bild speichern",
  authorAvatarSaved: "Autorenbild gespeichert",
  authorAvatarLoadError: "Autorendaten konnten nicht geladen werden.",
  authorAvatarSaveError: "Speichern nicht bestätigt. Der aktuelle Stand wurde neu geladen. Erneut versuchen möglich.",
  authorAvatarFormatHint: "JPEG, PNG oder WebP · bis 5 MiB · nur Standbilder",
  authorAvatarFormatError: "Ein gültiges JPEG-, PNG- oder WebP-Standbild bis 5 MiB auswählen.",
  authorAvatarDimensionsError: "Höchstens 8192 Pixel je Seite und 16 Megapixel.",
  authorAvatarUploadHint: "Wird separat gespeichert und gilt für alle Videos dieses Autors.",
  authorAvatarNewAuthor: "Neuer Autor",
  authorAvatarPending: "Vorschau — zum Anwenden speichern",

  // Bulk video organization
  bulkInvalidVideos: "Gespeicherte Tags von {count} ausgewählten Videos sind beschädigt. Keine Videos wurden geändert. Zum Fortfahren diese Videos ausschließen oder die Tags reparieren.",
  bulkRemoveInvalid: "Beschädigte Videos ausschließen",
  bulkRequestNotSent: "Die Anfrage konnte nicht gesendet werden. Keine Videos wurden geändert. Bitte erneut versuchen.",
  bulkSelectVideos: "Videos auswählen",
  bulkExitSelection: "Auswahl beenden",
  bulkSelectedCount: "{count} ausgewählt",
  bulkSelectPage: "Alle",
  bulkSelectPageDescription: "Alle Videos auf dieser Seite",
  bulkSelectResults: "Ergebnisse auswählen ({count})",
  bulkClearSelection: "Aufheben",
  bulkSelectionLimit: "Select up to 500 videos. Narrow the filter or select videos individually.",
  bulkTagsTitle: "Add tags to {count} videos",
  bulkTagsHint: "Existing tags are preserved. Only the selected tags will be added.",
  bulkTagsValidation: "Add 1–20 tags, up to 80 characters each. Press Enter to add a tag.",
  bulkCollectionTitle: "Add {count} videos to a collection",
  bulkCollectionHint: "Existing collection memberships and video file locations are preserved.",
  bulkExistingCollection: "Vorhandene Sammlung",
  bulkNewCollection: "Neue Sammlung",
  bulkCollectionNameHint: "1–200 characters; no filesystem-reserved characters.",
  bulkAddToCollection: "Zur Sammlung hinzufügen",
  bulkSelectVideo: "{title} auswählen",
  bulkSaved: "Updated {changed} videos; {unchanged} needed no changes.",
  bulkUnchanged: "All selected videos already have these tags or collection membership.",
  bulkSavedRefreshFailed: "Saved, but the list could not refresh. Refresh the page to see the changes.",
  bulkMissingVideos: "{count} selected videos no longer exist. This request changed no videos.",
  bulkRemoveMissing: "Remove unavailable videos",
  bulkCollectionConflict: "This collection name already exists. Choose the existing collection to continue.",
  bulkRequestUnknown: "No response was received. The operation may have completed. Retrying these same choices is safe.",

  // Header
  myTube: "MyTube",
  // Auto Delete (library-wide age-based cleanup)
  autoDelete: "Automatisch löschen",
  autoDeleteDescription:
    "Heruntergeladene Videos automatisch löschen, nachdem sie eine festgelegte Anzahl von Tagen in Ihrer Bibliothek waren. Standardmäßig deaktiviert. Sperren Sie einzelne Videos, um sie zu schützen.",
  autoDeleteInterval: "Löschen nach",
  autoDeleteIntervalHelp: "Videos, die älter sind, werden dauerhaft gelöscht.",
  autoDeleteIntervalError: "Geben Sie eine ganze Anzahl von Tagen ein (1–3650).",
  autoDeleteHowItWorks: "So funktioniert das automatische Löschen",
  autoDeleteHowItWorksScan:
    "Jeden Tag um 03:00 Uhr (Serverzeit) durchsucht MyTube Ihre Bibliothek.",
  autoDeleteHowItWorksDelete:
    "Jedes Video, das vor längerer Zeit als dem oben angegebenen Intervall zu Ihrer Bibliothek hinzugefügt wurde, wird dauerhaft gelöscht – die Datei, das Vorschaubild und die Untertitel werden entfernt, während Download-Verlauf und -Tracking als gelöscht markiert werden, genau wie beim manuellen Löschen. („Hinzugefügt“ bezeichnet, wann es zu MyTube kam, nicht das ursprüngliche Upload-Datum des Videos.)",
  autoDeleteHowItWorksLock:
    "Ein von Ihnen gesperrtes Video (die Sperr-Schaltfläche im Player und auf den Videokarten) wird niemals durch eine automatische Regel gelöscht, egal wie alt es ist. Neue Downloads sind zunächst entsperrt.",
  autoDeleteHowItWorksDisable:
    "Das Deaktivieren stoppt diese bibliotheksweite Richtlinie zum automatischen Löschen sofort, einschließlich eines aktiven Durchlaufs bei seiner nächsten Sicherheitsprüfung pro Video. Die separate Aufbewahrungsrichtlinie eines Abonnements kann weiterhin entsperrte Videos löschen; sperren Sie ein Video, um es vor jeder automatischen Regel zu schützen.",
  autoDeleteHowItWorksDowntime:
    "War der Server um 03:00 Uhr ausgeschaltet, läuft die Prüfung kurz nach dem nächsten Start.",
  lockVideo: "Sperren (vor automatischem Löschen schützen)",
  unlockVideo: "Entsperren (automatisches Löschen erlauben)",
  videoLocked: "Video gesperrt – vor automatischem Löschen geschützt",
  videoUnlocked: "Video entsperrt",
  manage: "Verwalten",
  settings: "Einstellungen",
  logout: "Abmelden",
  pleaseEnterUrlOrSearchTerm:
    "Bitte geben Sie eine Video-URL oder einen Suchbegriff ein",
  unexpectedErrorOccurred:
    "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
  uploadVideo: "Video Hochladen",
  enterUrlOrSearchTerm: "Video-URL oder Suchbegriff eingeben",
  enterSearchTerm: "Suchbegriff eingeben",
  manageVideos: "Videos Verwalten",
  instruction: "Anleitung",


  // Home
  pasteUrl: "Video- oder Sammlungs-URL einfügen",
  download: "Herunterladen",
  search: "Suchen",
  recentDownloads: "Letzte Downloads",
  noDownloads: "Noch keine Downloads",
  downloadStarted: "Download gestartet",
  downloadFailed: "Download fehlgeschlagen",
  downloadSuccess: "Download erfolgreich gestartet",
  downloadAudioOnly: "Nur Audio herunterladen",
  downloadAudioOnlyHint: "Speichert nur die Tonspur (ohne Video).",
  audioFormat: "Format für reine Audio-Downloads",
  audioFormatM4a: "M4A",
  audioFormatMp3: "MP3",
  audioFormatOpus: "Opus",
  confirmDownloadAllPlaylists:
    "Alle Wiedergabelisten von diesem Kanal herunterladen? Dadurch wird für jede Wiedergabeliste eine Sammlung erstellt.",
  downloadAll: "Alles herunterladen",
  loadingVideos: "Videos werden geladen...",
  searchResultsFor: "Suchergebnisse für",
  fromYourLibrary: "Aus Ihrer Bibliothek",
  noMatchingVideos: "Keine passenden Videos in Ihrer Bibliothek.",
  fromYouTube: "Von YouTube",
  loadingYouTubeResults: "YouTube-Ergebnisse werden geladen...",
  noYouTubeResults: "Keine YouTube-Ergebnisse gefunden",
  fromBilibili: "Von Bilibili",
  loadingBilibiliResults: "Bilibili-Ergebnisse werden geladen...",
  noBilibiliResults: "Keine Bilibili-Ergebnisse gefunden",
  bilibiliSearchFailed: "Die Bilibili-Videosuche ist fehlgeschlagen. Versuchen Sie es erneut oder prüfen Sie Ihre Netzwerk- und Proxy-Einstellungen. Andere Suchergebnisse bleiben verfügbar.",
  bilibiliSearchRiskControlled: "Bilibili verlangt eine Sicherheitsprüfung. Die Videosuche ist vorübergehend nicht verfügbar. Aktualisieren Sie das Bilibili-Cookie in den Einstellungen und versuchen Sie es erneut. Andere Suchergebnisse bleiben verfügbar.",
  noVideosYet:
    "Noch keine Videos. Reichen Sie eine Video-URL ein, um Ihr erstes herunterzuladen!",
  views: "Aufrufe",


  // Settings
  general: "Allgemein",
  videoListAndSearch: "Videolisten und Suche",
  security: "Sicherheit",
  videoDefaults: "Player-Standardeinstellungen",
  downloadSettings: "Download-Einstellungen",

  // Settings Categories
  interfaceDisplay: "Oberfläche & Anzeige",
  videoPlayback: "Videowiedergabe",
  downloadsFiles: "Downloads & Dateien",
  libraryStorage: "Bibliothek & Speicher",
  securityAccess: "Sicherheit & Zugriff",
  integrationsAdvanced: "Integrationen & Erweitert",
  fileOrganization: "Dateiorganisation",
  language: "Sprache",
  websiteName: "Website-Name",
  websiteNameHelper: "{current}/{max} Zeichen (Standard: {default})",
  appIcon: "App-Symbol",
  appIconDescription: "Ersetzt das Tab-Symbol im Browser, das Symbol auf dem Startbildschirm und das Logo in der Kopfzeile. Verwende ein quadratisches Bild mit mindestens 512 × 512 Pixeln; andere Formate werden mittig zugeschnitten.",
  appIconCustom: "Eigenes",
  appIconDefault: "Standard",
  uploadAppIcon: "Bild hochladen",
  restoreDefaultAppIcon: "Standard wiederherstellen",
  confirmRestoreDefaultAppIcon: "Das hochgeladene Symbol entfernen und zum MyTube-Symbol zurückkehren?",
  appIconInvalidFile: "Wähle ein PNG-, JPEG- oder WebP-Bild bis 5 MiB.",
  theme: "Design",
  themeLight: "Immer Hell",
  themeDark: "Immer Dunkel",
  themeSystem: "Systemstandard",
  showThemeButtonInHeader: "Design-Button in der Kopfzeile anzeigen",
  showAudioDownloadButton: "Schaltfläche für Audio-Download anzeigen",
  tmdbApiKey: "TMDB API-Schlüssel",
  tmdbApiKeyHelper:
    "TheMovieDB API-Schlüssel zum Abrufen von Film-/Serien-Metadaten und Postern. Holen Sie sich Ihren Schlüssel unter https://www.themoviedb.org/settings/api",
  testTmdbCredential: "Anmeldedaten testen",
  tmdbCredentialMissing: "Bitte geben Sie zuerst TMDB-Anmeldedaten ein.",
  tmdbCredentialValid: "Die TMDB-Anmeldedaten sind gültig.",
  tmdbCredentialTestFailed: "Die TMDB-Anmeldedaten konnten nicht getestet werden.",
  tmdbCredentialValidApiKey: "Der TMDB-API-Schlüssel ist gültig.",
  tmdbCredentialValidReadAccessToken:
    "Das TMDB-Read-Access-Token ist gültig.",
  tmdbCredentialInvalid:
    "Die TMDB-Anmeldedaten sind ungültig. Prüfen Sie, ob es sich um einen gültigen API-Schlüssel oder ein gültiges Read-Access-Token handelt.",
  tmdbCredentialRequestFailed:
    "TMDB konnte nicht erreicht werden. Bitte versuchen Sie es erneut.",
  mountDirectories: "Einhängeverzeichnisse",
  mountDirectoriesPlaceholder:
    "Einhängeverzeichnisse eingeben (eines pro Zeile)\nBeispiel:\n/mnt/media1\n/mnt/media2",
  mountDirectoriesHelper:
    "Geben Sie die Einhängeverzeichnisse ein, in denen Videodateien gespeichert sind, ein Verzeichnis pro Zeile",
  mountDirectoriesEmptyError:
    "Bitte geben Sie mindestens ein Einhängeverzeichnis ein",
  infiniteScroll: "Unendliches Scrollen",
  infiniteScrollDisabled:
    "Deaktiviert, wenn unendliches Scrollen aktiviert ist",
  maxVideoColumns: "Maximale Videospalten (Startseite)",
  videoColumns: "Videospalten (Startseite)",
  columnsCount: "{count} Spalten",
  enableLogin: "Anmeldeschutz aktivieren",
  loginSection: "Anmeldung",
  allowPasswordLogin: "Passwort-Anmeldung zulassen",
  allowPasswordLoginHelper:
    "Wenn deaktiviert, ist die Passwort-Anmeldung nicht verfügbar. Sie müssen mindestens einen Passkey haben, um die Passwort-Anmeldung zu deaktivieren.",
  allowPasswordLoginHttpsOnlyHelper:
    "Um die Passwort-Anmeldung zu deaktivieren, öffnen Sie diese Seite über HTTPS oder localhost. Eine reine Passkey-Anmeldung erfordert einen sicheren Ursprung.",
  allowResetPassword: "Passwort zurücksetzen zulassen",
  allowResetPasswordHelper:
    "Wenn deaktiviert, wird die Schaltfläche zum Zurücksetzen des Passworts auf der Anmeldeseite nicht angezeigt und die API zum Zurücksetzen des Passworts wird blockiert.",
  enableApiKeyAuth: "API-Key-Authentifizierung aktivieren",
  apiKeyAuthHelper:
    "Wenn aktiviert, können API-Anfragen mit X-API-Key ohne Anmeldesitzung authentifiziert werden.",
  apiKey: "API-Schlüssel",
  refreshApiKey: "Aktualisieren",
  refreshApiKeyTitle: "API-Schlüssel aktualisieren",
  refreshApiKeyConfirm:
    "Die Neuerstellung des API-Schlüssels macht den bestehenden ungültig. Alle Clients, die den alten Schlüssel verwenden, müssen nach dem Speichern aktualisiert werden.",
  copyApiKey: "Kopieren",
  apiKeySaveHint: "Einstellungen speichern, um Änderungen am API-Schlüssel zu aktivieren.",
  apiKeyCopied: "API-Schlüssel in die Zwischenablage kopiert",
  apiKeyCopyFailed: "API-Schlüssel konnte nicht kopiert werden. Bitte manuell kopieren.",
  password: "Passwort",
  enterPassword: "Passwort eingeben",
  togglePasswordVisibility: "Passwort sichtbar machen",
  passwordHelper:
    "Leer lassen, um das aktuelle Passwort beizubehalten, oder eingeben, um es zu ändern",
  passwordSetHelper:
    "Legen Sie ein Passwort für den Zugriff auf die Anwendung fest",
  adminPasswordRequiredForLogin: "Lege ein Administratorpasswort fest, bevor du die Anmeldung aktivierst.",
  adminPasswordRetiredDefault: "Das alte Standard-Administratorpasswort 123 funktioniert nicht mehr. Lege in den Einstellungen ein neues Administratorpasswort fest oder, falls du dich nicht anmelden kannst, mit dem Skript reset-password.",
  adminPasswordRetiredDefaultNotAllowed: "123 war das alte Standard-Administratorpasswort und kann nicht verwendet werden.",
  autoPlay: "Videos beim Laden automatisch abspielen",
  autoLoop: "Automatische Schleife",
  maxConcurrent: "Max. gleichzeitige Downloads",
  maxConcurrentDescription:
    "Begrenzt die Anzahl gleichzeitiger Downloads, einschließlich regulärer Downloads und kontinuierlicher Abonnementaufgaben.",
  autoRetry: "Automatische Wiederholung",
  autoRetryDescription:
    "Plant fehlgeschlagene Downloads nach einer festen Verzögerung automatisch erneut ein.",
  retryTimes: "Anzahl Wiederholungen",
  retryTimesDescription:
    "Wähle, wie oft das System eine fehlgeschlagene Aufgabe erneut versucht.",
  retryInterval: "Wiederholungsintervall",
  retryIntervalDescription:
    "Wähle, wie lange das System vor einem erneuten Versuch einer fehlgeschlagenen Aufgabe wartet.",
  dontSkipDeletedVideo: "Gelöschte Videos nicht überspringen",
  dontSkipDeletedVideoDescription:
    "Wenn aktiviert, werden Videos mit gelöschtem Status automatisch erneut heruntergeladen, anstatt übersprungen zu werden.",
  mediaServerExportMode: "Media-Server-Sidecar-Export",
  mediaServerExportModeDescription:
    "Schreibt Kodi-kompatible NFO-Sidecars und Grafik-Aliase neben die Videos für Emby, Jellyfin und Plex. Die besten Ergebnisse erzielen Namensvorlagen mit Serien- und Staffelstruktur.",
  mediaServerExportModeOff: "Aus",
  mediaServerExportModeNfo: "NFO-Sidecars schreiben",
  mediaServerExportModeNfoAndSourceJson:
    "NFO + JSON-Quellmetadaten schreiben",
  mediaServerExportModeOffDescription:
    "Do not generate new sidecars for future downloads. You can still clean up files that MyTube generated earlier.",
  mediaServerExportCleanupHint:
    "Current mode only cleans up previously generated sidecar files and will not generate new ones.",
  mediaServerExportRecommendedLayoutWarning:
    "Die aktuelle Vorschau des Dateinamenschemas ist noch nicht TV-Bibliotheks-freundlich. Emby, Jellyfin und Plex funktionieren am besten mit Serienordnern und Unterordnern vom Typ Season XX.",
  mediaServerExportRebuild: "Media-Server-Sidecars neu erstellen",
  mediaServerExportRebuildConfirmTitle:
    "Media-Server-Sidecars neu erstellen?",
  mediaServerExportRebuildConfirmBody:
    "Dadurch werden von MyTube verwaltete NFO-, Quell-JSON- und Grafik-Sidecars für vorhandene lokale Videos neu geschrieben. Manuelle Änderungen an generierten Sidecars können überschrieben werden.",
  mediaServerExportRebuildError:
    "Media-Server-Sidecars konnten nicht neu erstellt werden.",
  mediaServerExportRebuildRunning:
    "Media-Server-Sidecars werden neu erstellt",
  mediaServerExportRebuildComplete:
    "Neuaufbau der Media-Server-Sidecars abgeschlossen",
  mediaServerExportRebuildSummary:
    "{succeeded} aktualisiert, {skipped} übersprungen, {failed} fehlgeschlagen.",
  mediaServerExportRebuildDisabledOff:
    "Wählen Sie einen NFO-Exportmodus, bevor Sie die Sidecars neu erstellen.",
  mediaServerExportRebuildDisabledRunning:
    "Eine Neu-Erstellung der Media-Server-Sidecars läuft bereits.",
  mediaServerExportCleanup: "Clean Up Media Server Sidecars",
  mediaServerExportCleanupConfirmTitle: "Clean up media server sidecars?",
  mediaServerExportCleanupConfirmBody:
    "This removes MyTube-generated NFO, source JSON, and artwork sidecar files for existing local videos. Video files and thumbnails are not deleted.",
  mediaServerExportCleanupError: "Failed to clean up media server sidecars.",
  mediaServerExportCleanupRunning: "Cleaning up media server sidecars",
  mediaServerExportCleanupComplete: "Media server sidecar cleanup complete",
  mediaServerExportCleanupSummary:
    "{succeeded} cleaned, {skipped} skipped, {failed} failed.",
  mediaServerExportSweptSummary:
    "Außerdem {count} verwaiste Begleitdateien entfernt.",
  mediaServerExportActiveDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are active.",
  mediaServerExportQueuedDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are queued.",
  mediaServerExportUnsupportedModeError:
    "The selected media server export mode is not supported.",
  mediaServerExportCleanupUnsupportedModeError:
    "This server version does not support cleanup while media server sidecar export is off.",
  liveTranslation: "Live-Audioübersetzung",
  liveTranslationDescription: "Überträgt den Ton des aktuellen Videos an Gemini Live Translation und gibt die übersetzte Sprache mit Live-Untertiteln wieder. Während der Nutzung wird der Videoton an die Gemini-API von Google gesendet.",
  enableLiveTranslation: "Live-Audioübersetzung aktivieren",
  liveTranslationOriginalAudioWithSubtitles: "Originalton und übersetzte Untertitel",
  liveTranslationOriginalAudioWithSubtitlesDescription:
    "Den Originalton des Videos beibehalten und übersetzte Untertitel anzeigen, ohne übersetzte Sprache abzuspielen.",
  liveTranslationApiKey: "Gemini-API-Schlüssel",
  liveTranslationApiKeyConfigured: "API-Schlüssel ist konfiguriert",
  liveTranslationApiKeyReplaceHelper: "Ein API-Schlüssel ist konfiguriert. Geben Sie einen neuen Schlüssel ein, um ihn zu ersetzen, oder lassen Sie das Feld leer, um den aktuellen Schlüssel zu behalten.",
  liveTranslationClearApiKey: "Schlüssel löschen",
  liveTranslationModel: "Live-Übersetzungsmodell",
  liveTranslationSourceLanguage: "Ausgangssprache",
  liveTranslationTargetLanguage: "Zielsprache",
  liveTranslationSourceAuto: "Automatisch erkennen",
  liveTranslationTargetRequired: "Eine Zielsprache ist erforderlich.",
  liveTranslationSettingsSaved: "Einstellungen für Live-Übersetzung gespeichert.",
  liveTranslationDocumentation: "Dokumentation zu Gemini Live Translation",
  liveTranslate: "Live-Übersetzung",
  stopLiveTranslation: "Live-Übersetzung stoppen",
  liveTranslationConnecting: "Verbinden…",
  liveTranslationTranslatingTo: "Übersetzung nach {language}",
  liveTranslationPaused: "Pausiert",
  liveTranslationRetry: "Erneut versuchen",
  liveTranslationUnavailable: "Live-Übersetzung ist derzeit nicht verfügbar.",
  liveTranslationUnsupportedBrowser: "Dieser Browser unterstützt keine Live-Übersetzung.",
  liveTranslationInsecureContext: "Live-Übersetzung erfordert eine sichere Verbindung (HTTPS oder localhost).",
  liveTranslationAudioCaptureBlocked: "Für die Audioquelle dieses Videos ist keine Live-Übersetzung verfügbar.",
  liveTranslationAdminRequiredPlayer: "Live-Übersetzung erfordert ein Administratorkonto.",
  liveTranslationApiKeyMissingPlayer: "Live-Übersetzung ist nicht konfiguriert. Fügen Sie in den Einstellungen einen Gemini-API-Schlüssel hinzu.",
  liveTranslationErrorGeneric: "Fehler bei der Live-Übersetzung. Bitte versuchen Sie es erneut.",
  liveTranslationErrorRequiresNormalSpeed: "Live-Übersetzung erfordert 1x-Wiedergabegeschwindigkeit.",
  liveTranslationErrorTicket: "Die Live-Übersetzungssitzung konnte nicht gestartet werden. Bitte versuchen Sie es erneut.",
  liveTranslationErrorCaptureFailed: "Der Ton dieses Videos konnte nicht erfasst werden.",
  liveTranslationErrorConnection: "Verbindung zum Übersetzungsdienst fehlgeschlagen. Bitte versuchen Sie es erneut.",
  liveTranslationErrorWebSocket: "Die Verbindung für die Live-Übersetzung konnte nicht hergestellt werden. Wenn diese Seite hinter einem Reverse-Proxy läuft, stellen Sie sicher, dass er WebSocket-(Upgrade-)Anfragen für /api/live-translation/ws weiterleitet.",
  liveTranslationErrorRateLimited: "Der Übersetzungsdienst ist ausgelastet. Bitte versuchen Sie es in Kürze erneut.",
  liveTranslationErrorSessionTimeout: "Die Live-Übersetzungssitzung hat ihr Zeitlimit erreicht. Sie können sie neu starten.",
  liveTranslationErrorTooManySessions: "Zu viele aktive Live-Übersetzungssitzungen. Bitte versuchen Sie es in Kürze erneut.",
  preferredAudioLanguage: "Bevorzugte Audiosprache",
  preferredAudioLanguageDescription:
    "Wenn verfügbar, wird YouTube-Multistream-Audio in dieser Sprache für Downloads bevorzugt.",
  preferredAudioLanguageDefault: "Standard",
  preferredAudioLanguage_en: "Englisch",
  preferredAudioLanguage_zh: "Chinesisch",
  preferredAudioLanguage_ja: "Japanisch",
  preferredAudioLanguage_ko: "Koreanisch",
  preferredAudioLanguage_es: "Spanisch",
  preferredAudioLanguage_fr: "Französisch",
  preferredAudioLanguage_de: "Deutsch",
  preferredAudioLanguage_pt: "Portugiesisch",
  preferredAudioLanguage_ru: "Russisch",
  preferredAudioLanguage_ar: "Arabisch",
  preferredAudioLanguage_hi: "Hindi",
  preferredAudioLanguage_it: "Italienisch",
  preferredAudioLanguage_nl: "Niederländisch",
  preferredAudioLanguage_pl: "Polnisch",
  preferredAudioLanguage_tr: "Türkisch",
  preferredAudioLanguage_vi: "Vietnamesisch",
  preferredVideoResolution: "Bevorzugte Videoauflösung",
  preferredVideoResolutionDescription: "Bevorzugt beim Herunterladen eine maximale Auflösung. yt-dlp wählt den besten Stream mit dieser Höhe oder darunter, damit Episoden einer Sammlung nicht uneinheitlich auf eine niedrige Auflösung zurückfallen. Eine eigene yt-dlp-Konfiguration hat Vorrang.",
  preferredVideoResolutionAuto: "Automatisch (beste verfügbare)",
  preferredVideoResolutionStrict: "Auflösungsgrenze strikt erzwingen",
  preferredVideoResolutionStrictDescription: "Wenn aktiviert, schlägt eine Episode ohne Stream innerhalb der Grenze fehl, statt in höherer Auflösung geladen zu werden. Deaktiviert lassen, um die Auflösung als weiche Präferenz zu behandeln.",
  defaultVideoCodec: "Download-Formatvorgabe",
  defaultVideoCodecDescription:
    "Wähle das Standardformatverhalten für neue Downloads. Auto nutzt die hochwertigen MyTube-Standardeinstellungen. Beste Kompatibilität bevorzugt H.264-Video mit MP4/M4A-Ausgabe. Beste Qualität bevorzugt VP9/WebM. Dies ist eine Präferenz mit Fallbacks; eigene yt-dlp-Formateinstellungen überschreiben sie.",
  defaultVideoCodecDefault: "Auto (MyTube-Standard)",
  defaultVideoCodec_h264: "Beste Kompatibilität (H.264 / MP4)",
  defaultVideoCodec_h265: "Erweitert: H.265 (HEVC / MP4)",
  defaultVideoCodec_av1: "Erweitert: AV1 (MP4)",
  defaultVideoCodec_vp9: "Beste Qualität (VP9 / WebM)",
  preferredVideoContainer: "Finaler Container",
  preferredVideoContainerDescription:
    "Wähle den Container für die gespeicherte Datei, nachdem yt-dlp die Streams zusammengeführt hat. Auto behält das Verhalten der Vorgabe bei und ist am sichersten. MP4/WebM sollten zur gewählten Codec-Vorgabe passen; MKV ist am besten für gemischte Codecs und Medienserver, kann aber im Browser eventuell nicht direkt abgespielt werden. Ein eigenes yt-dlp merge-output-format überschreibt diese Einstellung.",
  preferredVideoContainer_auto: "Auto (Vorgabe folgen)",
  preferredVideoContainer_mp4: "MP4",
  preferredVideoContainer_webm: "WebM",
  preferredVideoContainer_mkv: "MKV",
  saveSettings: "Einstellungen Speichern",
  saving: "Speichern...",
  backToManage: "Zurück zu Verwalten",
  settingsSaved: "Einstellungen erfolgreich gespeichert",
  settingsLoadFailed:
    "Einstellungen konnten nicht geladen werden. Prüfen Sie die Verbindung zum Server und versuchen Sie es erneut.",
  unsavedChanges: "Ungespeicherte Änderungen",
  restoredUnsavedChanges:
    "Ihre vorherigen Änderungen wurden nicht gespeichert und werden hier erneut angezeigt. Speichern Sie sie oder verwerfen Sie sie, um zu den gespeicherten Einstellungen zurückzukehren.",
  discardChanges: "Änderungen verwerfen",
  settingsSaveBlocked:
    "Speichern ist erst möglich, wenn die Fehler behoben sind in:",
  settingsFailed: "Fehler beim Speichern der Einstellungen",
  debugMode: "Debug-Modus",
  debugModeDescription:
    "Gilt nur für diesen Browser und wird sofort gespeichert und angewendet.",
  debugModeToggle: "Debug-Meldungen in der Browserkonsole anzeigen",
  telegramNotifications: "Telegram-Funktionen",
  telegramNotificationsDescription:
    "Verwenden Sie einen Telegram-Bot, um Links zur Download-Warteschlange hinzuzufügen oder Benachrichtigungen über abgeschlossene Downloads zu erhalten.",
  telegramEnabled: "Telegram-Funktionen aktivieren",
  telegramBotToken: "Bot-Token",
  telegramBotTokenHelper: "Erstellen Sie einen Bot über @BotFather auf Telegram, um Ihren Token zu erhalten.",
  telegramChatId: "Chat-ID",
  telegramChatIdHelper: "Senden Sie eine Nachricht an @RawDataBot auf Telegram, um Ihre Chat-ID zu erhalten.",
  telegramDownloadEnabled: "Telegram-Link-Downloads erlauben",
  telegramNotifyOnSuccess: "Bei Erfolg benachrichtigen",
  telegramNotifyOnFail: "Bei Fehler benachrichtigen",
  telegramUseProxy: "Proxy für den Bot verwenden",
  telegramUseProxyDescription:
    "Verbindet sich über den Proxy aus der yt-dlp-Konfiguration mit Telegram, auch wenn dieser nur auf YouTube angewendet wird.",
  twitchSubscriptions: "Twitch-Abonnements",
  twitchSettingsDescription:
    "MyTube prüft die abonnierten Twitch-Kanäle auf neue VODs und lädt sie herunter, sobald Twitch sie veröffentlicht.",
  twitchClientId: "Twitch-Client-ID",
  twitchClientSecret: "Twitch-Client-Geheimnis",
  twitchSubscriptionCredentialsHelper:
    "Twitch-Client-Anmeldedaten sind optional. Ohne sie verwendet MyTube ein yt-dlp-Polling im Best-Effort-Modus, aber mit ihnen ist die Kanalerkennung zuverlässiger.",
  twitchSubscriptionDescription:
    "MyTube prüft diesen Twitch-Kanal auf neue VODs und lädt sie herunter, nachdem Twitch sie veröffentlicht hat.",
  twitchSubscriptionCredentialsMissing:
    "Das Twitch-Abo ist fehlgeschlagen. Client-Anmeldedaten sind optional, werden für zuverlässigere Kanal-Abos aber empfohlen.",
  twitchSubscriptionVodsOnly:
    "MyTube lädt Twitch-VODs herunter, nachdem sie veröffentlicht wurden. Das Mitschneiden von Livestreams ist in dieser Version nicht enthalten.",
  twitchClientHelpLink: "So erhalten Sie Twitch Client ID und Secret",
  twitchClientHelpTitle: "Twitch Client ID und Secret erhalten",
  twitchClientHelpIntro:
    "Dafür müssen Sie zuerst eine Twitch-Anwendung in der Twitch-Entwicklerkonsole erstellen.",
  twitchClientHelpStep1:
    "Öffnen Sie die Twitch-Entwicklerkonsole und melden Sie sich mit Ihrem Twitch-Konto an.",
  twitchClientHelpStep2: "Erstellen Sie eine neue Anwendung für MyTube.",
  twitchClientHelpStep3:
    "Legen Sie eine OAuth-Redirect-URL fest. Wenn Sie nur serverseitige Abonnements verwenden, reicht ein Platzhalter wie http://localhost aus.",
  twitchClientHelpStep4:
    "Kopieren Sie nach dem Erstellen der Anwendung die Client-ID von der Detailseite der Anwendung.",
  twitchClientHelpStep5:
    "Erstellen oder blenden Sie ein Client-Secret ein und fügen Sie anschließend beide Werte in die MyTube-Einstellungen ein.",
  twitchClientHelpSecurity:
    "Bewahren Sie das Client-Secret vertraulich auf und teilen Sie es nicht in Screenshots oder öffentlichen Seiten.",
  twitchDeveloperConsole: "Twitch-Entwicklerkonsole",
  twitchDeveloperDocs: "Twitch-Entwicklerdokumentation",
  telegramTestButton: "Testnachricht senden",
  telegramTestSuccess: "Testnachricht erfolgreich gesendet!",
  telegramTestFailed: "Test fehlgeschlagen: {error}",
  telegramTestMissingFields: "Bitte geben Sie zuerst Bot-Token und Chat-ID ein.",
  pauseOnFocusLoss: "Video pausieren, wenn das Fenster den Fokus verliert",
  // SponsorBlock (issue #555)
  sponsorBlockTitle: "SponsorBlock",
  sponsorBlockDescription: "Überspringt Sponsorenwerbung und ähnliche Abschnitte in YouTube-Videos während der Wiedergabe, mit den Community-Daten von SponsorBlock. Der Server fragt die Abschnitte bei sponsor.ajay.app ab, sendet dabei nur die ersten 4 Zeichen eines Hashwerts der Video-ID und nutzt den Proxy, den deine yt-dlp-Einstellungen für YouTube verwenden. Heruntergeladene Dateien werden nie verändert. Abschnittsdaten: SponsorBlock, CC BY-NC-SA 4.0.",
  sponsorBlockEnable: "SponsorBlock-Abschnitte bei der Wiedergabe überspringen (nur YouTube)",
  sponsorBlockBilibiliDescription: "Bilibili-Videos erhalten ihre Abschnitte von BilibiliSponsorBlock, einem eigenen Community-Projekt, dessen Server auch Erweiterungen wie BiliFlashDrop nutzen. Der MyTube-Server fragt sie unter der unten eingetragenen Adresse ab, sendet dabei nur die ersten 4 Zeichen eines Hashwerts der BV-ID und nutzt den Proxy, den deine yt-dlp-Einstellungen für Bilibili verwenden. Hat ein Video Abschnitte, fragt er Bilibili außerdem einmal, welcher Teil des Videos die Datei ist, damit nie Abschnitte eines anderen Teils verwendet werden. Die Kategorien unten gelten auch für YouTube.",
  sponsorBlockBilibiliEnable: "BilibiliSponsorBlock-Abschnitte bei der Wiedergabe überspringen (nur Bilibili)",
  sponsorBlockBilibiliServerUrl: "BilibiliSponsorBlock-Server",
  sponsorBlockBilibiliServerUrlHelper: "Adresse eines BilibiliSponsorBlock-Servers, etwa eines der Server aus den Optionen von BiliFlashDrop. Solange das Feld leer ist, wird nichts abgefragt. Der Server entscheidet, was übersprungen wird – trage nur einen ein, dem du vertraust.",
  sponsorBlockBilibiliServerUrlInvalid: "Gib eine http://- oder https://-Adresse ohne Benutzername, Passwort, Abfrage und # ein.",
  sponsorBlockModeAuto: "Automatisch überspringen",
  sponsorBlockModeManual: "Überspringen-Taste anzeigen",
  sponsorBlockModeOff: "Aus",
  sponsorBlockCategorySponsor: "Sponsor",
  sponsorBlockCategorySponsorDescription: "Bezahlte Werbung, bezahlte Empfehlungen und direkte Anzeigen.",
  sponsorBlockCategorySelfpromo: "Unbezahlte / Eigenwerbung",
  sponsorBlockCategorySelfpromoDescription: "Merchandise, Spenden, Patreon oder Hinweise auf andere Kanäle.",
  sponsorBlockCategoryInteraction: "Interaktionserinnerung",
  sponsorBlockCategoryInteractionDescription: "Aufforderungen zu liken, abonnieren oder folgen.",
  sponsorBlockCategoryIntro: "Intro",
  sponsorBlockCategoryIntroDescription: "Intro-Animationen, Pausen oder Einleitungen ohne Inhalt.",
  sponsorBlockCategoryOutro: "Outro / Endkarten",
  sponsorBlockCategoryOutroDescription: "Abspann, Endkarten und Schlusssequenzen.",
  sponsorBlockCategoryPreview: "Vorschau / Rückblick",
  sponsorBlockCategoryPreviewDescription: "Rückblicke auf frühere Folgen oder Vorschauen auf später.",
  sponsorBlockCategoryHook: "Hook / Begrüßung",
  sponsorBlockCategoryHookDescription: "Gesprochene Vorschauen auf das Kommende, Begrüßungen und Verabschiedungen. Nur bei YouTube-Videos.",
  sponsorBlockCategoryMusicOfftopic: "Nicht-Musik-Abschnitt",
  sponsorBlockCategoryMusicOfftopicDescription: "Teile eines Musikvideos, die nicht zum Lied gehören.",
  sponsorBlockCategoryFiller: "Füllmaterial / Abschweifung",
  sponsorBlockCategoryFillerDescription: "Abschweifungen und Witze, die für das Video nicht nötig sind. Sehr aggressiv: kann Teile überspringen, die du sehen willst.",
  sponsorBlockSkipped: "Übersprungen: {category}",
  sponsorBlockUndo: "Rückgängig",
  sponsorBlockSkip: "{category} überspringen",
  sponsorBlockAutoSkipOn: "Automatisches Überspringen mit SponsorBlock ist auf diesem Gerät an",
  sponsorBlockAutoSkipOff: "Automatisches Überspringen mit SponsorBlock ist auf diesem Gerät aus",
  sponsorBlockDurationMismatch: "Die Abschnitte passen nicht zur Länge dieser Datei (sie wurde beim Herunterladen eventuell gekürzt), daher wird nichts übersprungen.",
  sponsorBlockAttribution: "Abschnittsdaten von SponsorBlock",
  sponsorBlockBilibiliAttribution: "Abschnittsdaten von BilibiliSponsorBlock",
  playFromBeginning: "Videos immer von Anfang an neu starten",
  seekControls: "Sprungsteuerung",
  seekControlsDescription:
    "Lege fest, wie weit die kurzen, mittleren und langen Sprungtasten springen. Die Pfeiltasten verwenden das kurze Intervall.",
  seekShortInterval: "Kurzes Intervall",
  seekMediumInterval: "Mittleres Intervall",
  seekLongInterval: "Langes Intervall",
  seekDurationUnit: "Einheit",
  seekUnitSeconds: "Sekunden",
  seekUnitMinutes: "Minuten",
  seekUnitHours: "Stunden",
  seekIntervalRangeError:
    "Gib eine ganze Dauer zwischen 1 Sekunde und 1 Stunde ein.",
  seekIntervalOrderError:
    "Kurz muss kleiner als mittel und mittel kleiner als lang sein.",
  resetSeekIntervals: "Sprungintervalle zurücksetzen",
  seekBackwardBy: "Um {duration} zurückspringen",
  seekForwardBy: "Um {duration} vorspringen",
  seekDurationSecond: "{count} Sekunde",
  seekDurationSeconds: "{count} Sekunden",
  seekDurationMinute: "{count} Minute",
  seekDurationMinutes: "{count} Minuten",
  seekDurationHour: "{count} Stunde",
  seekDurationHours: "{count} Stunden",
  tagsManagement: "Tag-Verwaltung",
  tagsSavedImmediately:
    "Änderungen an Tags und Aliasen werden sofort gespeichert; dafür ist „Speichern“ nicht nötig.",
  newTag: "Neues Tag",
  selectTags: "Tags auswählen",
  tags: "Tags",
  noTagsAvailable: "Keine Tags verfügbar",
  addTag: "Tag hinzufügen",
  addTags: "Tags hinzufügen",
  failedToSaveTags: "Fehler beim Speichern der Tags",
  renameTag: "Tag umbenennen",
  confirmRenameTag: "Umbenennen",
  tagRenamedSuccess: "Tag erfolgreich umbenannt",
  tagRenameFailed: "Tag-Umbenennung fehlgeschlagen",
  tagConflictCaseInsensitive:
    "Ein Tag mit diesem Namen existiert bereits (Tags sind nicht case-sensitiv).",
  renameTagDescription:
    "Das Umbenennen eines Tags überprüft und aktualisiert alle Videos, die diesen Tag derzeit verwenden.",
  enterNewTagName: "Neuen Namen für Tag '{tag}' eingeben",
  autoTagsFromSource: "Beim Herunterladen Tags von der Videoquelle übernehmen",
  autoTagsFromSourceDescription:
    "Tags der Quelle (z. B. YouTube, Bilibili) werden auf der Videoseite blass als Vorschläge angezeigt. Erst wenn du einen anklickst, wird er als Tag hinzugefügt und erscheint in den Tag-Filtern. Gilt für Videos, die nach dem Einschalten heruntergeladen oder erneut heruntergeladen werden.",
  searchAutoTags: "Beim Suchen auch vorgeschlagene Tags finden",
  searchAutoTagsDescription:
    "Die Bibliothekssuche findet auch die Tag-Vorschläge der Quelle, die auf Videoseiten angezeigt werden. Tag-Filter, RSS und Empfehlungen nutzen weiterhin nur deine eigenen Tags.",
  tagAliases: "Tag-Aliasse",
  tagAliasesDescription:
    "Stimmt ein Quell-Tag mit einem Alias überein, wird stattdessen der zugehörige Tag vorgeschlagen. Beim Umbenennen eines Tags wird der alte Name hier automatisch eingetragen.",
  tagAlias: "Alias",
  tagAliasTarget: "Tag",
  noTagAliases: "Noch keine Aliasse",
  tagAliasInvalid:
    "Dieser Alias kann nicht hinzugefügt werden: Ein Alias darf nicht auf seinen eigenen Namen zeigen, und ein Name darf nicht zugleich Alias und Ziel sein.",
  autoTagPromoteHint: "Vorschlag der Videoquelle. Klicken, um ihn als Tag hinzuzufügen.",
  autoTagSourceHint: "Vorschlag der Videoquelle",
  promoteAllAutoTags: "Alle als Tags hinzufügen",

  // Database
  database: "Datenbank",
  migrateDataDescription:
    "Daten von Legacy-JSON-Dateien zur neuen SQLite-Datenbank migrieren. Diese Aktion kann sicher mehrmals ausgeführt werden (Duplikate werden übersprungen).",
  migrateDataButton: "Daten aus JSON migrieren",
  scanFiles: "Dateien Scannen",
  scanFilesSuccess: "Scan abgeschlossen. {count} neue Videos hinzugefügt.",
  scanFilesDeleted: " {count} fehlende Dateien entfernt.",
  scanFilesFailed: "Scan fehlgeschlagen",
  scanAlreadyRunning:
    "Ein Scan läuft bereits. Bitte warte, bis er abgeschlossen ist.",
  scanMountDirectoriesSuccess:
    "Mount-Verzeichnisse-Scan abgeschlossen. {addedCount} neue Videos hinzugefügt. {deletedCount} fehlende Videos gelöscht.",
  subscribePlaylistsSuccess:
    "Erfolgreich {count} Wiedergabeliste{plural} abonniert.",
  subscribePlaylistsSkipped:
    "{count} Wiedergabeliste{plural} {wasWere} bereits abonniert.",
  subscribePlaylistsErrors: "{count} Fehler{plural} aufgetreten.",
  subscribePlaylistsNoNew: "Keine neuen Wiedergabelisten abonniert.",
  playlistsWatcher: "Wiedergabelisten-Wächter",
  scanFilesConfirmMessage:
    "Das System scannt den Stammordner des Videopfads. Neue Dateien werden hinzugefügt und fehlende Videodateien werden aus dem System entfernt.",
  scanning: "Scannen...",
  migrateConfirmation:
    "Sind Sie sicher, dass Sie Daten migrieren möchten? Dies kann einige Momente dauern.",
  migrationResults: "Migrationsergebnisse",
  migrationReport: "Migrationsbericht",
  migrationSuccess: "Migration abgeschlossen. Details in der Warnung anzeigen.",
  migrationNoData: "Migration abgeschlossen, aber keine Daten gefunden.",
  migrationFailed: "Migration fehlgeschlagen",
  migrationWarnings: "WARNUNGEN",
  migrationErrors: "FEHLER",
  itemsMigrated: "Elemente migriert",
  fileNotFound: "Datei nicht gefunden unter",
  noDataFilesFound:
    "Keine Datendateien zum Migrieren gefunden. Bitte überprüfen Sie Ihre Volume-Zuordnungen.",
  removeLegacyData: "Legacy-Daten Entfernen",
  legacyDataTools: "Werkzeuge für alte JSON-Daten",
  removeLegacyDataDescription:
    "Löschen Sie die alten JSON-Dateien, um Speicherplatz freizugeben. Tun Sie dies nur, nachdem Sie überprüft haben, dass Ihre Daten erfolgreich migriert wurden.",
  removeLegacyDataConfirmTitle: "Legacy-Daten löschen?",
  removeLegacyDataConfirmMessage:
    "Sind Sie sicher, dass Sie die Legacy-JSON-Datendateien löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.",
  legacyDataDeleted: "Legacy-Daten erfolgreich gelöscht.",
  legacyDataDeleteFailed: "Legacy-Daten konnten nicht gelöscht werden",
  deleteLegacyDataButton: "Veraltete Daten löschen",
  cleanupTempFiles: "Temporäre Dateien bereinigen",
  cleanupTempFilesDescription:
    "Alle temporären Download-Dateien (.ytdl, .part) aus dem Upload-Verzeichnis entfernen. Dies hilft, Speicherplatz von unvollständigen oder abgebrochenen Downloads freizugeben.",
  cleanupTempFilesConfirmTitle: "Temporäre Dateien bereinigen?",
  cleanupTempFilesConfirmMessage:
    "Dadurch werden alle .ytdl- und .part-Dateien im Upload-Verzeichnis dauerhaft gelöscht. Stellen Sie sicher, dass keine Downloads aktiv sind, bevor Sie fortfahren.",


  // Task Hooks
  taskHooks: "Aufgaben-Hoks",
  taskHooksDescription:
    "Führen Sie benutzerdefinierte Shell-Befehle an bestimmten Punkten im Aufgabenlebenszyklus aus. Verfügbare Umgebungsvariablen: MYTUBE_TASK_ID, MYTUBE_TASK_TITLE, MYTUBE_SOURCE_URL, MYTUBE_VIDEO_PATH.",
  taskHooksWarning:
    "Warnung: Befehle werden mit den Berechtigungen des Servers ausgeführt. Mit Vorsicht verwenden.",
  deploymentSecurityTitle: "Sicherheitsmodell der Bereitstellung",
  deploymentSecurityLoading:
    "Die Sicherheitsrichtlinie der Bereitstellung wird geladen. Eingeschränkte Funktionen bleiben verborgen, bis die Richtlinie verfügbar ist.",
  deploymentSecurityDetails: "Einzelheiten",
  deploymentSecurityDetailsTitle: "Details zum Bereitstellungsschutz",
  deploymentSecurityCapabilityFeature: "Fähigkeit / Funktion",
  deploymentSecurityClose: "Schließen",
  adminTrustLevelLabel: "Vertrauensstufe des Administrators",
  adminTrustLevelApplication: "Anwendung",
  adminTrustLevelContainer: "Container",
  adminTrustLevelHost: "Host",
  adminTrustLevelApplicationDescription:
    "Der Administrator gilt nur auf Anwendungsebene als vertrauenswürdig.",
  adminTrustLevelContainerDescription:
    "Der Administrator gilt für Backend- bzw. Container-Prozess-Aktionen als vertrauenswürdig.",
  adminTrustLevelHostDescription:
    "Der Administrator gilt für hostbezogene Verwaltungsaktionen als vertrauenswürdig.",
  deploymentSecurityStandardAppManagement:
    "Standard-App-Verwaltung (Videos, Sammlungen, Tags, Anmeldung, Backups)",
  deploymentSecurityTaskHooksCapability:
    "Task-Hooks hochladen/löschen/ausführen",
  deploymentSecurityRawYtDlpConfigTextArea:
    "Textfeld für rohe yt-dlp-Konfiguration",
  deploymentSecurityFullRawYtDlpFlagPassthrough:
    "Vollständige rohe yt-dlp-Flag-Weitergabe",
  deploymentSecurityMountDirectorySettingsPersistence:
    "Persistenz der Mount-Verzeichnis-Einstellungen",
  deploymentSecurityScanMountDirectories:
    "Dateien aus konfigurierten Mount-Verzeichnissen scannen",
  deploymentSecurityFutureHostPathMaintenanceFeatures:
    "Zukünftige Wartungsfunktionen für Host-Pfade",
  deploymentSecurityConfigurationTitle: "So konfigurieren Sie es",
  deploymentSecurityConfigurationValuesNote:
    "Verwenden Sie MYTUBE_ADMIN_TRUST_LEVEL mit application, container oder host. Fehlende oder ungültige Werte fallen auf container zurück.",
  deploymentSecurityDockerConfigTitle: "Docker / Docker Compose",
  deploymentSecurityDockerConfigDescription:
    "Setzen Sie MYTUBE_ADMIN_TRUST_LEVEL in der Service-Umgebung. Ersetzen Sie application bei Bedarf durch container oder host.",
  deploymentSecurityDockerPermissionsNote:
    "Wenn Sie eine vor Version 1.9.0 erstellte Bind-Mount-Installation aktualisieren, stellen Sie sicher, dass die hostseitigen uploads- und data-Ordner für uid/gid 1000 (`node`) beschreibbar sind. Dadurch werden auch root-eigene uploads/images-small-Verzeichnisse behoben, die sonst Thumbnail-Erzeugung oder Scans mit EACCES scheitern lassen können.",
  deploymentSecurityLocalConfigTitle: "Lokaler Quellcode-Start",
  deploymentSecurityLocalConfigDescription:
    "Exportieren Sie MYTUBE_ADMIN_TRUST_LEVEL vor dem Start von MyTube oder setzen Sie die Variable inline bei npm run dev.",
  deploymentSecurityLocalEnvFileNote:
    "Sie können dieselbe Zeile auch in backend/.env eintragen.",
  taskHooksPolicyNotice:
    "Task-Hooks sind im Vertrauensmodus application durch die Sicherheitsrichtlinie der Bereitstellung deaktiviert.",
  hookTaskBeforeStart: "Vor Aufgabenstart",
  hookTaskBeforeStartHelper: "Wird ausgeführt, bevor der Download beginnt.",
  hookTaskSuccess: "Aufgabe Erfolgreich",
  hookTaskSuccessHelper:
    "Wird nach erfolgreichem Download ausgeführt, vor Cloud-Upload/Löschung (wartet auf Abschluss).",
  hookTaskFail: "Aufgabe Fehlgeschlagen",
  hookTaskFailHelper: "Wird ausgeführt, wenn eine Aufgabe fehlschlägt.",
  hookTaskCancel: "Aufgabe Abgebrochen",
  hookTaskCancelHelper:
    "Wird ausgeführt, wenn eine Aufgabe manuell abgebrochen wird.",
  found: "Gefunden",
  notFound: "Nicht Gesetzt",
  deleteHook: "Hook-Skript Löschen",
  confirmDeleteHook:
    "Sind Sie sicher, dass Sie dieses Hook-Skript löschen möchten?",
  uploadHook: "Hochladen .sh",
  enterPasswordToUploadHook:
    "Bitte geben Sie Ihr Passwort ein, um dieses Hook-Skript hochzuladen.",
  riskCommandDetected: "Risikobefehl erkannt: {command}. Upload abgelehnt.",
  cleanupTempFilesActiveDownloads:
    "Temporäre Dateien können nicht bereinigt werden, während Downloads aktiv sind. Bitte warten Sie, bis alle Downloads abgeschlossen sind, oder brechen Sie sie zuerst ab.",
  itemsPerPage: "Elemente pro Seite",
  itemsPerPageHelper: "Anzahl der Videos pro Seite (Standard: 12)",
  showYoutubeSearch: "YouTube-Suchergebnisse anzeigen",
  showBilibiliSearch: "Bilibili-Suchergebnisse anzeigen",
  defaultSort: "Standardsortierung",
  showTagsOnThumbnail: "Tags auf dem Miniaturbild anzeigen",
  playSoundOnTaskComplete: "Ton bei Aufgabenabschluss abspielen",
  soundSuccess: "Erfolgston",
  visitorModeReadOnly: "Besuchermodus: Nur-Lesen",
  visitorModeUrlRestricted: "Besucher können keine URLs verarbeiten",
  visitorUser: "Besucher-Benutzer",
  enableVisitorUser: "Besucher-Benutzer aktivieren",
  visitorUserHelper:
    "Aktivieren Sie ein separates Besucherkonto mit schreibgeschütztem Zugriff. Besucher können Inhalte ansehen, aber keine Änderungen vornehmen.",
  visitorPassword: "Besucher-Passwort",
  visitorPasswordHelper: "Legen Sie das Passwort für das Besucherkonto fest.",
  visitorPasswordSetHelper:
    "Passwort ist gesetzt. Leer lassen, um es zu behalten.",
  visitorAccounts: "Besucherkonten",
  addVisitorUser: "Besucher-Benutzer hinzufügen",
  editVisitorUser: "Besucher-Benutzer bearbeiten",
  username: "Benutzername",
  userStatus: "Status",
  userEnabled: "Aktiviert",
  userDisabled: "Deaktiviert",
  userLastLogin: "Letzte Anmeldung",
  userNeverLoggedIn: "Nie",
  userActions: "Aktionen",
  enableUser: "Aktivieren",
  disableUser: "Deaktivieren",
  deleteUser: "Löschen",
  setNewPassword: "Neues Passwort festlegen",
  generatePassword: "Generieren",
  copyPassword: "Kopieren",
  passwordCopied: "Passwort in die Zwischenablage kopiert",
  userCreated: "Besucher-Benutzer erstellt",
  userUpdated: "Besucher-Benutzer aktualisiert",
  userDeleted: "Besucher-Benutzer gelöscht",
  userDeleteConfirm: "Dies entfernt das Konto und meldet den Benutzer sofort ab. Dies kann nicht rückgängig gemacht werden.",
  userDisableConfirm: "Beim Deaktivieren wird dieser Benutzer überall abgemeldet. Sie können ihn später wieder aktivieren.",
  userPasswordChangeWarning: "Das Ändern des Passworts meldet diesen Benutzer überall ab.",
  userUsernameInvalid: "Der Benutzername muss 3-32 Zeichen lang sein und darf nur Buchstaben, Zahlen, Punkte, Bindestriche oder Unterstriche enthalten.",
  userUsernameReserved: "Dieser Benutzername ist reserviert.",
  userUsernameTaken: "Der Benutzername ist bereits vergeben.",
  userPasswordInvalid: "Das Passwort muss 6-128 Zeichen lang sein.",
  userEnabledInvalid: "Ungültiger Aktivierungswert.",
  userNotFound: "Benutzer nicht gefunden.",
  userEmptyPatch: "Nichts zu aktualisieren.",
  noVisitorUsers: "Noch keine Besucherkonten.",
  legacySharedUserTooltip: "Aus dem gemeinsamen Besucher-Passwort migriert",
  visitorUsersImmediateHint: "Kontoänderungen werden sofort wirksam und erfordern kein Speichern der Einstellungen.",
  visitorLoginHint: 'Wenn Sie das alte gemeinsame Passwort verwendet haben, lautet Ihr Benutzername "visitor".',
  incorrectUsernameOrPassword: "Benutzername oder Passwort falsch",
  cleanupTempFilesSuccess: "Erfolgreich {count} temporäre Datei(en) gelöscht.",
  cleanupTempFilesFailed: "Fehler beim Bereinigen temporärer Dateien",


  // Cookie Settings
  cookieSettings: "Cookie-Einstellungen",
  cookieUploadDescription:
    'Laden Sie cookies.txt hoch, um YouTube-Bot-Prüfungen zu bestehen und Bilibili-Untertitel-Downloads zu aktivieren. Die Datei wird automatisch in cookies.txt umbenannt. (Beispiel: Verwenden Sie die Erweiterung "Get cookies.txt LOCALLY" zum Exportieren von Cookies)',
  uploadCookies: "Cookies hochladen",
  onlyTxtFilesAllowed: "Nur .txt-Dateien erlaubt",
  cookiesUploadedSuccess: "Cookies erfolgreich hochgeladen",
  cookiesUploadFailed: "Fehler beim Hochladen der Cookies",
  cookiesFound: "cookies.txt gefunden",
  cookiesNotFound: "cookies.txt nicht gefunden",
  deleteCookies: "Cookies löschen",
  confirmDeleteCookies:
    "Sind Sie sicher, dass Sie die Cookie-Datei löschen möchten? Dies beeinträchtigt Ihre Fähigkeit, altersbeschränkte oder nur für Mitglieder zugängliche Videos herunterzuladen.",
  cookiesDeletedSuccess: "Cookies erfolgreich gelöscht",
  cookiesDeleteFailed: "Fehler beim Löschen der Cookies",
  youtubeCookiesMayHaveExpired:
    "YouTube hat den Download abgelehnt (HTTP 403). Aktualisieren Sie zuerst yt-dlp in den Einstellungen. Wenn das nicht hilft, sind Ihre YouTube-Cookies möglicherweise abgelaufen; bitte laden Sie sie erneut hoch.",
  youtubeNoFormats:
    "YouTube hat keine herunterladbaren Formate geliefert. Aktualisieren Sie zuerst yt-dlp in den Einstellungen und laden Sie das Video dann erneut herunter.",


  // Cloud Drive
  cloudDriveSettings: "Cloud-Speicher (OpenList)",
  cloudDriveDescription:
    "Videos automatisch in den Cloud-Speicher (OpenList) hochladen und nach neuen Dateien in der Cloud suchen. Lokale Dateien werden nach erfolgreichem Upload gelöscht.",
  openListTokenHelper:
    "API-Token, mit dem sich MyTube bei Ihrem OpenList-Server anmeldet",
  enableAutoSave: "Cloud-Synchronisierung aktivieren",
  apiUrl: "API-URL",
  apiUrlHelper: "z.B. https://your-alist-instance.com/api/fs/put",
  token: "Token",
  publicUrl: "Öffentliche URL",
  publicUrlHelper:
    "Öffentliche Domain für den Dateizugriff (z.B. https://your-cloudflare-tunnel-domain.com). Wenn gesetzt, wird diese anstelle der API-URL für den Dateizugriff verwendet.",
  uploadPath: "Upload-Pfad",
  cloudDrivePathHelper:
    "Verzeichnispfad im Cloud-Speicher, z.B. /mytube-uploads",
  scanPaths: "Scan-Pfade",
  scanPathsHelper:
    "Ein Pfad pro Zeile. Videos werden von diesen Pfaden gescannt. Wenn leer, wird der Upload-Pfad verwendet. Beispiel:\n/a/Filme\n/b/Dokumentationen",
  cloudDriveNote:
    "Nach Aktivierung dieser Funktion werden neu heruntergeladene Videos automatisch in den Cloud-Speicher hochgeladen und lokale Dateien werden gelöscht. Videos werden über einen Proxy aus dem Cloud-Speicher abgespielt.",
  cloudScanAdded: "Aus Cloud hinzugefügt",
  testing: "Teste...",
  testConnection: "Verbindung testen",
  sync: "Synchronisieren",
  syncToCloud: "Zwei-Wege-Synchronisierung",
  syncWarning:
    "Dieser Vorgang lädt lokale Videos in die Cloud hoch und sucht im Cloud-Speicher nach neuen Dateien. Lokale Dateien werden nach dem Upload gelöscht.",
  syncing: "Synchronisiere...",
  syncCompleted: "Synchronisation abgeschlossen",
  syncFailed: "Synchronisation fehlgeschlagen",
  syncReport:
    "Gesamt: {total} | Hochgeladen: {uploaded} | Fehlgeschlagen: {failed}",
  syncErrors: "Fehler:",
  fillApiUrlToken: "Bitte füllen Sie zuerst API-URL und Token aus",
  connectionTestSuccess:
    "Verbindungstest erfolgreich! Einstellungen sind gültig.",
  connectionFailedStatus:
    "Verbindung fehlgeschlagen: Server gab Status {status} zurück",
  connectionFailedUrl:
    "Kann nicht mit Server verbinden. Bitte überprüfen Sie die API-URL.",
  authFailed:
    "Authentifizierung fehlgeschlagen. Bitte überprüfen Sie Ihr Token.",
  connectionTestFailed: "Verbindungstest fehlgeschlagen: {error}",
  syncFailedMessage:
    "Synchronisierung fehlgeschlagen. Bitte versuchen Sie es erneut.",
  foundVideosToSync:
    "{count} Videos mit lokalen Dateien zum Synchronisieren gefunden",
  uploadingVideo: "Lade hoch: {title}",
  clearThumbnailCache: "Lokalen Thumbnail-Cache leeren",
  clearing: "Leeren...",
  clearThumbnailCacheSuccess:
    "Thumbnail-Cache erfolgreich geleert. Thumbnails werden beim nächsten Zugriff neu generiert.",
  clearThumbnailCacheError: "Fehler beim Leeren des Thumbnail-Caches",
  clearThumbnailCacheConfirmMessage:
    "Dies löscht alle lokal zwischengespeicherten Thumbnails für Cloud-Videos. Thumbnails werden beim nächsten Zugriff aus dem Cloud-Speicher neu generiert. Fortfahren?",


  // Manage
  manageContent: "Inhalte Verwalten",
  videos: "Videos",
  collections: "Sammlungen",
  allVideos: "Alle Videos",
  delete: "Löschen",
  backToHome: "Zurück zur Startseite",
  confirmDelete: "Sind Sie sicher, dass Sie dies löschen möchten?",
  deleteSuccess: "Erfolgreich gelöscht",
  deleteFailed: "Löschen fehlgeschlagen",
  noVideos: "Keine Videos gefunden",
  noCollectionsFound: "Keine Sammlungen gefunden",
  noCollections: "Keine Sammlungen gefunden",
  searchVideos: "Videos suchen...",
  thumbnail: "Miniaturansicht",
  title: "Titel",
  author: "Autor",
  authors: "Autoren",
  all: "Alle",
  showAll: "Alle anzeigen",
  allAuthors: "Alle Autoren",
  allTags: "Alle Tags",
  showMoreTags: "Mehr Tags anzeigen",
  showLessTags: "Weniger Tags anzeigen",
  filteredByTags: "Gefiltert nach {count} Tags",

  created: "Erstellt",
  name: "Name",
  size: "Größe",
  actions: "Aktionen",
  deleteCollection: "Sammlung Löschen",
  cleanup: "Aufräumen",
  cleanupEmptyCollectionsTitle: "Leere Sammlungen aufräumen?",
  cleanupEmptyCollectionsMessage:
    "{count} Sammlung(en) enthalten keine Videos und werden gelöscht. Videos in anderen Sammlungen sind nicht betroffen.",
  cleanupEmptyCollectionsSuccess: "{count} leere Sammlung(en) gelöscht.",
  cleanupEmptyCollectionsFailed: "Leere Sammlungen konnten nicht aufgeräumt werden",
  deleteVideo: "Video Löschen",
  redownloadVideo: "Video erneut herunterladen",
  redownloadVideoConfirm:
    "Dieses Video erneut von der Quelle herunterladen? Nach Abschluss des Downloads ersetzt die neue Datei die aktuelle, und die Kopien in niedrigerer Qualität werden gelöscht.",
  redownloadThumbnail: "Vorschaubild erneut herunterladen",
  noSourceUrlAvailable: "Keine Quell-URL verfügbar",
  downloadAlreadyInProgress: "Download läuft bereits",
  refreshFileSizesSuccess: "Dateigrößen aktualisiert. {count} Videos aktualisiert.",
  refreshFileSizesFailed: " {count} fehlgeschlagen.",
  refreshFileSizesSkipped: " {count} unverändert oder nicht verfügbar.",
  refreshFileSizesError: "Fehler beim Aktualisieren der Dateigrößen: {error}",
  noVideosFoundMatching: "Keine Videos gefunden, die Ihrer Suche entsprechen.",
  refreshThumbnail: "Vorschaubild aktualisieren",
  confirmBulkDelete:
    "Sind Sie sicher, dass Sie diese Videos löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.",


  // Video Player
  playing: "Abspielen",
  paused: "Pause",
  next: "Weiter",
  previous: "Zurück",
  loop: "Schleife",
  autoPlayOn: "Automatische Wiedergabe Ein",
  autoPlayOff: "Automatische Wiedergabe Aus",
  autoPlayNext: "Nächstes automatisch abspielen",
  videoNotFound: "Video nicht gefunden",
  videoNotFoundOrLoaded:
    "Video nicht gefunden oder konnte nicht geladen werden.",
  deleting: "Löschen...",
  addToCollection: "Zu Sammlung Hinzufügen",
  originalLink: "Originallink",
  source: "Quelle:",
  addedDate: "Hinzugefügt am:",
  hideComments: "Kommentare ausblenden",
  showComments: "Kommentare anzeigen",
  latestComments: "Neueste Kommentare",
  noComments: "Keine Kommentare verfügbar.",
  upNext: "Als Nächstes",
  noOtherVideos: "Keine anderen Videos verfügbar",
  currentlyIn: "Derzeit in:",
  collectionWarning:
    "Das Hinzufügen zu einer anderen Sammlung entfernt es aus der aktuellen.",
  addToExistingCollection: "Zu bestehender Sammlung hinzufügen:",
  selectCollection: "Sammlung auswählen",
  add: "Hinzufügen",
  createNewCollection: "Neue Sammlung erstellen:",
  collectionName: "Sammlungsname",
  selectOrCreateCollection: "Sammlung auswählen oder erstellen",
  createNewCollectionLabel: '„{name}" erstellen',
  create: "Erstellen",
  removeFromCollection: "Aus Sammlung Entfernen",
  confirmRemoveFromCollection:
    "Sind Sie sicher, dass Sie dieses Video aus der Sammlung entfernen möchten?",
  remove: "Entfernen",
  loadingVideo: "Video wird geladen...",

  // Compatibility mode (canvas + WebCodecs playback, no media element)
  compatibilityMode: "D Mode",
  compatibilityModeEnter: "D Mode (Fahrzeugdisplay)",
  compatibilityModeExit: "Zurück zum Standardplayer",
  compatibilityModeFailed: "D-Mode-Wiedergabe fehlgeschlagen",
  compatibilityModeFallbackHint:
    "Schalte D Mode aus, um den Standardplayer zu nutzen.",
  compatibilityModeUnplayable:
    "Dieses Video kann auf diesem Bildschirm nicht wiedergegeben werden.",
  compatibilityModeUnavailable:
    "Dieser Browser unterstützt WebCodecs nicht, daher ist D Mode nicht verfügbar.",
  current: "(Aktuell)",
  rateThisVideo: "Dieses Video bewerten",
  enterFullscreen: "Vollbild",
  exitFullscreen: "Vollbild Verlassen",
  enterCinemaMode: "Kinomodus",
  exitCinemaMode: "Kinomodus Verlassen",
  share: "Teilen",
  editTitle: "Titel Bearbeiten",
  hideVideo: "Video für Besuchermodus ausblenden",
  showVideo: "Video für Besuchermodus sichtbar machen",
  toggleVisibility: "Sichtbarkeit Umschalten",
  titleUpdated: "Titel erfolgreich aktualisiert",
  titleUpdateFailed: "Fehler beim Aktualisieren des Titels",
  thumbnailRefreshed: "Vorschaubild erfolgreich aktualisiert",
  thumbnailRefreshFailed: "Aktualisierung des Vorschaubilds fehlgeschlagen",
  videoUpdated: "Video erfolgreich aktualisiert",
  videoUpdateFailed: "Videoaktualisierung fehlgeschlagen",
  failedToLoadVideos:
    "Videos konnten nicht geladen werden. Bitte versuchen Sie es später erneut.",
  videoRemovedSuccessfully: "Video erfolgreich entfernt",
  failedToDeleteVideo: "Löschen des Videos fehlgeschlagen",
  pleaseEnterSearchTerm: "Bitte geben Sie einen Suchbegriff ein",
  failedToSearch: "Suche fehlgeschlagen. Bitte versuchen Sie es erneut.",
  searchCancelled: "Suche abgebrochen",
  openInExternalPlayer: "In externem Player öffnen",
  playWith: "Abspielen mit...",
  systemPlayer: "System-Player",
  deleteAllFilteredVideos: "Alle gefilterten Videos löschen",
  confirmDeleteFilteredVideos:
    "Sind Sie sicher, dass Sie {count} Videos löschen möchten, die nach den ausgewählten Tags gefiltert wurden?",
  deleteFilteredVideosSuccess: "Erfolgreich {count} Videos gelöscht.",
  deletingVideos: "Videos werden gelöscht...",


  // Login
  signIn: "Anmelden",
  admin: "Admin",
  visitorSignIn: "Besucher-Anmeldung",
  orVisitor: "ODER BESUCHER",
  verifying: "Überprüfen...",
  incorrectPassword: "Falsches Passwort",
  loginFailed: "Fehler beim Überprüfen des Passworts",
  defaultPasswordHint: "Verwende das in den Einstellungen konfigurierte Admin-Passwort.",
  checkingConnection: "Verbindung wird überprüft...",
  connectionError: "Verbindungsfehler",
  backendConnectionFailed:
    "Verbindung zum Server nicht möglich. Bitte überprüfen Sie, ob das Backend läuft und der Port geöffnet ist, und versuchen Sie es erneut.",
  retry: "Wiederholen",
  resetPassword: "Passwort zurücksetzen",
  resetPasswordTitle: "Passwort zurücksetzen",
  resetPasswordMessage:
    "Die Passwortwiederherstellung muss aus der Backend-Umgebung erfolgen. Verwenden Sie einen Backend-Befehl, um ausdrücklich ein neues Passwort zu setzen.",
  resetPasswordConfirm: "Zurücksetzen",
  resetPasswordSuccess:
    "Die Anweisungen zur Passwortwiederherstellung werden unten angezeigt. Verwenden Sie einen Backend-Befehl, um das neue Passwort zu setzen.",
  resetPasswordRecoveryMessage:
    "Die Passwortwiederherstellung muss aus der Backend-Umgebung erfolgen. Setzen Sie das neue Passwort ausdrücklich, anstatt sich auf in Protokollen erzeugte Zugangsdaten zu verlassen.",
  resetPasswordRecoveryGuide:
    "Wählen Sie den Befehl, der zu Ihrer Umgebung passt:\n\nBackend-Shell\n  node dist/scripts/reset-password.js <new-password>\n\nDocker-Host\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nVerwenden Sie das Backend-Verzeichnis oder den Container mit Zugriff auf die persistenten Anwendungsdaten.",
  resetPasswordDisabledInfo:
    "Das Zurücksetzen des Passworts ist in der Weboberfläche deaktiviert. Um Ihr Passwort zurückzusetzen, führen Sie einen der folgenden Befehle in der Backend-Umgebung aus:\n\nBackend-Shell\n  node dist/scripts/reset-password.js <new-password>\n\nDocker-Host\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nVerwenden Sie das Backend-Verzeichnis oder den Container mit Zugriff auf die persistenten Anwendungsdaten.",
  resetPasswordScriptGuide:
    "Um das Passwort manuell zurückzusetzen, führen Sie einen der folgenden Befehle aus und geben Sie das neue Passwort explizit an:\n\nBackend-Shell\n  node dist/scripts/reset-password.js <new-password>\n\nDocker-Host\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nDas Skript generiert oder zeigt keine zufälligen Passwörter an.",
  waitTimeMessage: "Bitte warten Sie {time}, bevor Sie es erneut versuchen.",
  tooManyAttempts: "Zu viele fehlgeschlagene Versuche.",

  // Passkeys
  createPasskey: "Passkey erstellen",
  creatingPasskey: "Wird erstellt...",
  passkeyCreated: "Passkey erfolgreich erstellt",
  passkeyCreationFailed:
    "Passkey konnte nicht erstellt werden. Bitte versuchen Sie es erneut.",
  passkeyWebAuthnNotSupported:
    "WebAuthn wird in diesem Browser nicht unterstützt. Bitte verwenden Sie einen modernen Browser, der WebAuthn unterstützt.",
  passkeyRequiresHttps:
    "WebAuthn erfordert HTTPS oder localhost. Bitte greifen Sie über HTTPS auf die Anwendung zu oder verwenden Sie localhost anstelle einer IP-Adresse.",
  removePasskeys: "Alle Passkeys entfernen",
  removePasskeysTitle: "Alle Passkeys entfernen",
  removePasskeysMessage:
    "Sind Sie sicher, dass Sie alle Passkeys entfernen möchten? Diese Aktion kann nicht rückgängig gemacht werden.",
  passkeysRemoved: "Alle Passkeys wurden entfernt",
  passkeysRemoveFailed:
    "Passkeys konnten nicht entfernt werden. Bitte versuchen Sie es erneut.",
  loginWithPasskey: "Mit Passkey anmelden",
  authenticating: "Wird authentifiziert...",
  passkeyLoginFailed:
    "Passkey-Authentifizierung fehlgeschlagen. Bitte versuchen Sie es erneut.",
  passkeyErrorPermissionDenied:
    "Die Anfrage wird vom Benutzer-Agenten oder der Plattform im aktuellen Kontext nicht zugelassen, möglicherweise weil der Benutzer die Berechtigung verweigert hat.",
  passkeyErrorAlreadyRegistered:
    "Der Authentifikator wurde bereits zuvor registriert.",
  linkCopied: "Link in die Zwischenablage kopiert",
  copyFailed: "Link konnte nicht kopiert werden",
  copyUrl: "URL kopieren",


  // Collection Page
  loadingCollection: "Sammlung wird geladen...",
  collectionNotFound: "Sammlung nicht gefunden",
  noVideosInCollection: "Keine Videos in dieser Sammlung.",
  back: "Zurück",


  // Author Videos
  loadVideosError:
    "Fehler beim Laden der Videos. Bitte versuchen Sie es später erneut.",
  unknownAuthor: "Unbekannt",
  noVideosForAuthor: "Keine Videos für diesen Autor gefunden.",
  deleteAuthor: "Autor löschen",
  deleteAuthorConfirmation:
    "Sind Sie sicher, dass Sie den Autor {author} löschen möchten? Dies löscht alle Videos dieses Autors.",
  authorDeletedSuccessfully: "Autor erfolgreich gelöscht",
  failedToDeleteAuthor: "Fehler beim Löschen des Autors",
  createCollectionFromAuthor: "Sammlung vom Autor erstellen",
  createCollectionFromAuthorTooltip:
    "Alle Videos dieses Autors in eine Sammlung verschieben",
  creatingCollection: "Sammlung wird erstellt...",
  collectionCreatedFromAuthor:
    "Sammlung erstellt und alle Videos erfolgreich verschoben",
  failedToCreateCollectionFromAuthor: "Fehler beim Erstellen der Sammlung",
  collectionAlreadyExists: "Eine Sammlung mit diesem Namen existiert bereits",
  createCollectionFromAuthorConfirmation:
    'Eine Sammlung namens "{author}" wird erstellt und alle Videos dieses Autors werden dorthin verschoben. Fortfahren?',
  createCollectionFromAuthorConfirmationWithMove:
    'Eine Sammlung namens "{author}" wird erstellt und alle Videos dieses Autors werden dorthin verschoben. {count} Video(s), die sich derzeit in anderen Sammlungen befinden, werden in diese neue Sammlung verschoben. Fortfahren?',
  addVideosToCollection: "Videos zur Sammlung hinzufügen",
  addVideosToExistingCollectionConfirmation:
    '{count} Video(s) von Autor "{author}" zur bestehenden Sammlung "{author}" hinzufügen. Fortfahren?',
  addVideosToExistingCollectionConfirmationWithMove:
    '{count} Video(s) von Autor "{author}" zur bestehenden Sammlung "{author}" hinzufügen. {moveCount} Video(s), die sich derzeit in anderen Sammlungen befinden, werden in diese Sammlung verschoben. Fortfahren?',


  // Delete Collection Modal
  deleteCollectionTitle: "Sammlung Löschen",
  deleteCollectionConfirmation:
    "Sind Sie sicher, dass Sie die Sammlung löschen möchten",
  collectionContains: "Diese Sammlung enthält",
  deleteCollectionOnly: "Nur Sammlung Löschen",
  deleteCollectionAndVideos: "Sammlung und Alle Videos Löschen",


  // Common
  loading: "Laden...",
  error: "Fehler",
  success: "Erfolg",
  info: "Info",
  cancel: "Abbrechen",
  close: "Schließen",
  ok: "OK",
  confirm: "Bestätigen",
  save: "Speichern",
  note: "Hinweis",
  on: "Ein",
  off: "Aus",
  continue: "Weiter",
  expand: "Erweitern",
  collapse: "Einklappen",
  toggleSidebar: "Seitenleiste ein- oder ausblenden",


  // Video Card
  unknownDate: "Unbekanntes Datum",
  part: "Teil",
  collection: "Sammlung",
  new: "NEU",
  justNow: "Gerade eben",
  hoursAgo: "vor {hours} Std.",
  today: "Heute",
  thisWeek: "Diese Woche",
  weeksAgo: "vor {weeks} Wo.",


  // Upload Modal
  selectVideoFile: "Videodatei Auswählen",
  selectVideoFolder: "Ordner Auswählen",
  uploadFileLimitHint:
    "Sie können bis zu {count} Dateien und insgesamt {size} GB auf einmal hochladen. Bei Ordner-Uploads zählen jedes Video und dessen Dateigröße für diese Limits.",
  pleaseSelectVideo: "Bitte wählen Sie eine Videodatei aus",
  noSupportedVideosFound:
    "In Ihrer Auswahl wurden keine unterstützten Videodateien gefunden",
  tooManyFilesSelected:
    "Sie können bis zu {count} Dateien auf einmal hochladen. Bitte reduzieren Sie Ihre Auswahl und versuchen Sie es erneut.",
  totalUploadSizeExceeded:
    "Die ausgewählten Dateien überschreiten das gesamte Upload-Limit von {size} GB. Bitte reduzieren Sie Ihre Auswahl und versuchen Sie es erneut.",
  uploadFailed: "Upload fehlgeschlagen",
  failedToUpload: "Fehler beim Hochladen des Videos",
  uploading: "Hochladen...",
  upload: "Hochladen",
  uploadSummary:
    "{uploaded} hochgeladen, {duplicates} Duplikate, {failed} fehlgeschlagen",
  unsupportedFilesSkipped: "{count} nicht unterstützte Dateien übersprungen",
  multipleUploadUsesFilename:
    "Bei Mehrfach-Uploads wird jeder Dateiname als Titel verwendet",
  uploadThumbnail: "Miniaturansicht hochladen",
  clickToSelectImage: "Klicken Sie, um ein Bild auszuwählen",
  changeImage: "Bild ändern",
  selectImage: "Bild auswählen",
  thumbnailUploaded: "Miniaturansicht hochgeladen",


  // Bilibili Modal
  bilibiliCollectionDetected: "Bilibili-Sammlung Erkannt",
  bilibiliSeriesDetected: "Bilibili-Serie Erkannt",
  multiPartVideoDetected: "Mehrteiliges Video Erkannt",
  authorOrPlaylist: "Autor / Wiedergabeliste",
  playlistDetected: "Wiedergabeliste erkannt",
  playlistHasVideos: "Diese Wiedergabeliste hat {count} Videos.",
  downloadPlaylistAndCreateCollection:
    "Videos der Wiedergabeliste herunterladen und eine Sammlung dafür erstellen?",
  playlistDownloadStarted: "Playlist-Download gestartet",
  collectionHasVideos: "Diese Bilibili-Sammlung hat {count} Videos.",
  seriesHasVideos: "Diese Bilibili-Serie hat {count} Videos.",
  videoHasParts: "Dieses Bilibili-Video hat {count} Teile.",
  downloadAllVideos: "Alle {count} Videos Herunterladen",
  downloadAllParts: "Alle {count} Teile Herunterladen",
  downloadThisVideoOnly: "Nur Dieses Video Herunterladen",
  downloadCurrentPartOnly: "Nur Aktuellen Teil Herunterladen",
  processing: "Verarbeiten...",
  wouldYouLikeToDownloadAllParts: "Möchten Sie alle Teile herunterladen?",
  wouldYouLikeToDownloadAllVideos: "Möchten Sie alle Videos herunterladen?",
  allPartsAddedToCollection: "Alle Teile werden dieser Sammlung hinzugefügt",
  allVideosAddedToCollection: "Alle Videos werden dieser Sammlung hinzugefügt",
  queued: "In Warteschlange",
  waitingInQueue: "Warten in Warteschlange",


  // Downloads
  downloads: "Downloads",
  openMenu: "Menü öffnen",
  activeDownloads: "Aktive Downloads",
  manageDownloads: "Downloads Verwalten",
  queuedDownloads: "Warteschlange",
  downloadHistory: "Download-Verlauf",
  clearQueue: "Warteschlange Leeren",
  clearHistory: "Verlauf Löschen",
  noActiveDownloads: "Keine aktiven Downloads",
  noQueuedDownloads: "Keine Downloads in der Warteschlange",
  noDownloadHistory: "Kein Download-Verlauf",
  downloadSourceCollection: "Quellensammlung / Wiedergabeliste",
  downloadMediaInfo: "Medieninformationen",
  downloadExistingFile: "Vorhandene Datei",
  downloadEstimatedSize: "Geschätzte Gesamtgröße",
  downloadMediaInfoUnknown: "Technische Informationen nicht verfügbar",
  downloadCancelled: "Download abgebrochen",
  queueCleared: "Warteschlange geleert",
  historyCleared: "Verlauf gelöscht",
  removedFromQueue: "Aus der Warteschlange entfernt",
  removedFromHistory: "Aus dem Verlauf entfernt",
  status: "Status",
  progress: "Fortschritt",
  speed: "Geschwindigkeit",
  finishedAt: "Beendet am",
  failed: "Fehlgeschlagen",
  partialDownload: "Unvollständig",
  pendingRetry: "Wiederholung ausstehend",
  cancelRetry: "Wiederholung abbrechen",
  retryScheduledFor: "Wiederholung geplant für",
  retryAttemptProgress: "Wiederholung {current} von {total}",
  missingEpisodes: "Fehlende Folgen",
  missingVideos: "Fehlende Videos",
  incompleteDownloadVideoGap: "Video: {seconds} s fehlen bei {positions}",
  incompleteDownloadAudioGap: "Audio: {seconds} s fehlen bei {positions}",
  incompleteDownloadFragments: "Nicht heruntergeladene Fragmente: {count}. Erneut herunterladen, um sie wiederherzustellen.",


  // Snackbar Messages
  videoDownloading: "Video wird heruntergeladen",
  retryCancelled: "Wiederholung abgebrochen",
  downloadStartedSuccessfully: "Download erfolgreich gestartet",
  collectionCreatedSuccessfully: "Sammlung erfolgreich erstellt",
  videoAddedToCollection: "Video zur Sammlung hinzugefügt",
  videosAddedToCollection: "Videos zur Sammlung hinzugefügt",
  videoRemovedFromCollection: "Video aus der Sammlung entfernt",
  collectionDeletedSuccessfully: "Sammlung erfolgreich gelöscht",
  failedToDeleteCollection: "Fehler beim Löschen der Sammlung",

  collectionUpdatedSuccessfully: "Sammlung erfolgreich aktualisiert",
  failedToUpdateCollection:
    "Sammlung konnte nicht aktualisiert werden, bitte anderen Namen verwenden",
  collectionNameRequired: "Name der Sammlung ist erforderlich",
  collectionNameTooLong:
    "Name der Sammlung muss 200 Zeichen oder weniger lang sein",
  collectionNameInvalidChars: "Name der Sammlung enthält ungültige Zeichen",
  collectionNameReserved: "Name der Sammlung ist reserviert",
  updateCollectionFailed: "Sammlung konnte nicht aktualisiert werden",
  createCollectionFailed: "Sammlung konnte nicht erstellt werden",
  collectionExistsVideoAdded:
    "Sammlung existiert bereits – Video wurde stattdessen hinzugefügt",
  uploadSubtitle: "Untertitel hochladen",
  subtitleUploaded: "Untertitel erfolgreich hochgeladen",
  confirmDeleteSubtitle: "Diesen Untertitel löschen?",
  subtitleDeleted: "Untertitel gelöscht",

  // Batch Download
  batchDownload: "Stapel-Download",
  batchDownloadDescription: "Fügen Sie unten mehrere URLs ein, eine pro Zeile.",
  urls: "URLs",
  addToQueue: "Zur Warteschlange hinzufügen",
  batchTasksAdded: "{count} Aufgaben hinzugefügt",
  addBatchTasks: "Stapelaufgaben hinzufügen",


  // Subscriptions
  subscribeToAuthor: "Autor abonnieren",
  subscribeToChannel: "Kanal abonnieren",
  subscribeConfirmationMessage: "Möchten Sie {author} abonnieren?",
  subscribeChannelChoiceMessage: "Wie möchten Sie diesen Kanal abonnieren?",
  subscribeChannelChoiceDescription:
    "Wählen Sie, ob Sie alle Videos oder alle Wiedergabelisten dieses Kanals abonnieren möchten. Wenn Sie alle Wiedergabelisten abonnieren, werden auch zukünftige Wiedergabelisten abonniert, die vom Autor erstellt werden.",
  subscribeAllVideos: "Alle Videos abonnieren",
  subscribeAllPlaylists: "Alle Wiedergabelisten abonnieren",
  subscribeAllPlaylistsDescription:
    "Dies abonniert alle Wiedergabelisten auf diesem Kanal.",
  subscribeDescription:
    "Das System prüft automatisch auf neue Videos dieses Autors und lädt sie herunter.",
  checkIntervalMinutes: "Prüfintervall (Minuten)",
  subscribe: "Abonnieren",
  bilibiliAuthors: "Bilibili-Autoren",
  authorSearchHint: "Nach Namen suchen oder mit einer UID bzw. Bilibili-Profil-URL einen bestimmten Autor finden. Die Videoergebnisse bleiben unverändert.",
  authorLookupLabel: "Name, UID oder Profil-URL",
  loadingAuthors: "Autoren werden gesucht…",
  noAuthorsFound: "Keine passenden Autoren gefunden.",
  authorSearchFailed: "Die Autorensuche ist nicht verfügbar. Erneut versuchen oder eine UID bzw. Profil-URL verwenden. Videoergebnisse bleiben verfügbar.",
  authorSearchRiskControlled: "Bilibili verlangt eine Sicherheitsprüfung. Die Autorensuche ist daher vorübergehend nicht verfügbar. Aktualisieren Sie das Bilibili-Cookie in den Einstellungen oder suchen Sie per UID oder Profil-URL.",
  authorSubscriptionStatusFailed: "Abonnementstatus konnte nicht geladen werden. Vor dem Abonnieren erneut versuchen.",
  authorAlreadySubscribed: "Abonniert",
  authorSearchPage: "Seite {page}",
  subscriptions: "Abonnements",
  allSubscriptions: "Alle Abonnements",
  authorSubscriptions: "Autorenabonnements",
  playlistSubscriptions: "Playlist-Abonnements",
  subscriptionCategories: "Abonnementkategorien",
  noSubscriptions: "Noch keine Abonnements.",
  noAuthorSubscriptions: "Noch keine Autorenabonnements.",
  noPlaylistSubscriptions: "Noch keine Playlist-Abonnements.",
  subscriptionTasksAllCategories: "Die folgenden Aufgaben umfassen alle Abonnementkategorien.",
  interval: "Intervall",
  lastCheck: "Letzte Prüfung",
  nextCheck: "Nächste Prüfung",
  editInterval: "Intervall bearbeiten",
  platform: "Plattform",
  unsubscribe: "Deabonnieren",
  confirmUnsubscribe:
    "Sind Sie sicher, dass Sie {author} deabonnieren möchten?",
  subscribedSuccessfully: "Erfolgreich abonniert",
  unsubscribedSuccessfully: "Erfolgreich deabonniert",
  subscriptionUpdated: "Abonnement erfolgreich aktualisiert",
  subscriptionUpdateFailed: "Abonnement konnte nicht aktualisiert werden",
  subscriptionAlreadyExists: "Sie haben diesen Autor bereits abonniert.",
  minuteShort: "Min.",
  minutes: "Minuten",
  never: "Nie",
  downloadAllPreviousVideos:
    "Alle vorherigen Videos dieses Autors herunterladen",
  downloadShorts: "Shorts herunterladen",
  downloadOrder: "Download-Reihenfolge",
  downloadOrderDateDesc: "Datum (neueste zuerst)",
  downloadOrderDateAsc: "Datum (älteste zuerst)",
  downloadOrderViewsDesc: "Aufrufe (meiste zuerst)",
  downloadOrderViewsAsc: "Aufrufe (wenigste zuerst)",
  downloadOrderLargeChannelHint:
    "Große Kanäle benötigen möglicherweise länger, um Metadaten abzurufen, bevor der Download beginnt.",
  downloadOrderShortsHint:
    "Es werden zwei Download-Aufgaben erstellt: eine für Hauptvideos und eine für Shorts.",
  preparingOrderMetadata: "Metadaten fuer die Reihenfolge werden vorbereitet...",
  selectedDownloadOrder: "Reihenfolge: {order}",
  retryOrderPreparation: "Reihenfolge erneut vorbereiten",
  orderPreparationRetryStarted: "Erneute Vorbereitung der Reihenfolge gestartet",
  orderPreparationRetryFailed: "Reihenfolge konnte nicht erneut vorbereitet werden",
  downloadAllPreviousWarning:
    "Warnung: Dies lädt alle vorherigen Videos dieses Autors herunter. Dies kann erheblichen Speicherplatz verbrauchen und könnte Bot-Erkennungsmechanismen auslösen, die zu temporären oder dauerhaften Sperren der Plattform führen können. Verwenden Sie auf eigenes Risiko.",
  downloadAllPreviousVideosInPlaylists:
    "Vorherige Videos in Wiedergabelisten herunterladen",
  downloadAllPlaylistsWarning:
    "Warnung: Dies lädt alle Videos aus allen Wiedergabelisten auf diesem Kanal herunter. Dies kann eine große Anzahl von Videos sein und erheblichen Speicherplatz verbrauchen.",
  continuousDownloadTasks: "Kontinuierliche Download-Aufgaben",
  taskStatusActive: "Aktiv",
  taskStatusPaused: "Pausiert",
  taskStatusCompleted: "Abgeschlossen",
  taskStatusCancelled: "Abgebrochen",
  downloaded: "Heruntergeladen",
  cancelTask: "Aufgabe abbrechen",
  confirmCancelTask:
    "Sind Sie sicher, dass Sie die Download-Aufgabe für {author} abbrechen möchten?",
  taskCancelled: "Aufgabe erfolgreich abgebrochen",
  deleteTask: "Aufgabe löschen",
  confirmDeleteTask:
    "Sind Sie sicher, dass Sie den Aufgaben-Datensatz für {author} löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.",
  taskDeleted: "Aufgabe erfolgreich gelöscht",
  clearFinishedTasks: "Beendete Aufgaben löschen",
  tasksCleared: "Beendete Aufgaben erfolgreich gelöscht",
  confirmClearFinishedTasks:
    "Sind Sie sicher, dass Sie alle beendeten Aufgaben (abgeschlossen, abgebrochen) löschen möchten? Dies entfernt sie aus der Liste, löscht aber keine heruntergeladenen Dateien.",
  clear: "Löschen",

  // Subscription Retention
  retentionDays: "Automatisch löschen nach",
  retentionDaysUnit: "Tage",
  downloadHistoryRetention: "Aufbewahrung des Download-Verlaufs",
  downloadHistoryRetentionDescription:
    "Abgeschlossene Einträge im Download-Verlauf (erfolgreich, fehlgeschlagen, übersprungen), die älter als dieser Zeitraum sind, automatisch löschen. Einträge zu gelöschten Videos und geplanten Wiederholungen bleiben immer erhalten; Einträge, die das Auto-Lösch-Fenster eines Abonnements noch benötigt, werden nie entfernt.",
  downloadHistoryRetentionKeepForever: "Für immer behalten",
  backfillIntervalMin: "Kürzeste Wartezeit zwischen Videos",
  backfillIntervalMax: "Längste Wartezeit zwischen Videos",
  backfillIntervalDescription:
    "Kontinuierliche Download-Aufgaben warten nach jedem Video eine zufällige Zeit in diesem Bereich, egal ob es heruntergeladen wurde oder fehlschlug. Zwei gleiche Werte ergeben eine feste Wartezeit, 0 steht für den Standard von einer Sekunde. Videos, die bereits in der Bibliothek sind, lösen keine Wartezeit aus, und manuelle Downloads sind nicht betroffen. Jede Aufgabe wartet für sich.",
  backfillPauseAfterFailures:
    "Aufgaben nach aufeinanderfolgenden Fehlern pausieren",
  backfillPauseAfterFailuresDescription:
    "Pausiert eine kontinuierliche Download-Aufgabe, wenn so viele Videos hintereinander fehlschlagen, und sofort, wenn die Website Anfragen begrenzt (HTTP 429 oder eine Bot-Prüfung). Private Videos und Videos nur für Mitglieder zählen nicht. „Aus“ deaktiviert beides.",
  retentionDaysDisabled: "Aus",
  editRetention: "Automatisches Löschen bearbeiten",
  retentionDaysHelpTitle: "Über automatisches Löschen",
  retentionDaysHelpMessage:
    "Wenn aktiviert, löscht MyTube Videos, die von diesem Abonnement heruntergeladen wurden, nach der festgelegten Anzahl von Tagen automatisch. Bei Aus bleiben Videos erhalten. Videos, die noch von einem anderen Abonnement oder einem manuellen Download referenziert werden, werden übersprungen.",
  retentionDaysUpdated: "Aufbewahrungsrichtlinie aktualisiert",
  retentionDaysUpdateFailed:
    "Aufbewahrungsrichtlinie konnte nicht aktualisiert werden",

  // Per-subscription yt-dlp config override (issue #345)
  editYtdlpConfigOverride: "yt-dlp-Konfigurationsüberschreibung bearbeiten",
  ytdlpConfigOverrideHelp:
    "Freitext-yt-dlp-Optionen, die nur für dieses Abonnement gelten (z. B. --format bestaudio für einen reinen Audiokanal). Leer lassen, um die globale yt-dlp-Konfiguration zu verwenden. Hier gesetzte Optionen überschreiben die globale Konfiguration; ausgelassene Einstellungen (Proxy, Ratenlimits) werden von ihr übernommen.",
  ytdlpConfigOverridePlaceholder: "--format bestaudio",
  ytdlpConfigOverrideUpdated: "yt-dlp-Überschreibung aktualisiert",
  ytdlpConfigOverrideUpdateFailed:
    "yt-dlp-Überschreibung konnte nicht aktualisiert werden",

  // Per-subscription filename-template override (issue #368)
  subscriptionFilenameTemplate: "Dateinamenvorlagen-Überschreibung",
  subscriptionFilenameTemplateHelp:
    "Dateinamenvorlage, die nur auf Downloads dieses Abonnements angewendet wird. Verwendet dieselbe Syntax und Variablen wie Einstellungen → Dateibenennung. Leer lassen, um die globale Dateibenennungseinstellung zu verwenden.",
  subscriptionFilenameTemplateInherit:
    "Leer lassen, um die globale Dateibenennungseinstellung zu übernehmen.",
  subscriptionFilenameTemplatePlaceholder:
    "{{ source_custom_name }}/{{ title }}.{{ ext }}",
  subscriptionFilenameTemplatePreview: "Vorschau",
  subscriptionFilenameTemplateFutureOnly:
    "Änderungen wirken sich nur auf zukünftige Downloads aus. Bestehende Dateien werden nicht umbenannt.",
  editSubscriptionFilenameTemplate: "Dateinamenvorlagen-Überschreibung bearbeiten",
  subscriptionFilenameTemplateCustom: "Benutzerdefinierte Dateinamenvorlage",
  subscriptionFilenameTemplateUpdated: "Dateinamenvorlagen-Überschreibung aktualisiert",
  subscriptionFilenameTemplateUpdateFailed:
    "Dateinamenvorlagen-Überschreibung konnte nicht aktualisiert werden",

  // Subscription Pause/Resume
  pause: "Pause",
  resume: "Fortsetzen",
  pauseSubscription: "Abonnement pausieren",
  resumeSubscription: "Abonnement fortsetzen",
  pauseTask: "Aufgabe pausieren",
  resumeTask: "Aufgabe fortsetzen",
  subscriptionPaused: "Abonnement pausiert",
  subscriptionResumed: "Abonnement fortgesetzt",
  taskPaused: "Aufgabe pausiert",
  taskResumed: "Aufgabe fortgesetzt",
  taskPausedRateLimited:
    "Automatisch pausiert: Die Website begrenzt Anfragen. Warte eine Weile, bevor du fortsetzt; bei YouTube kann eine Begrenzung eine Stunde dauern.",
  taskPausedConsecutiveFailures:
    "Nach {count} Fehlern in Folge automatisch pausiert. Die Gründe stehen im Download-Verlauf.",
  taskPausedListingFailed:
    "Automatisch pausiert: Der nächste Teil der Videoliste war leer.",
  taskPausedStalled:
    "Beim Start pausiert: seit über einer Woche kein Fortschritt. Setze die Aufgabe fort, um weiterzumachen.",
  viaSubscription: "via Abonnement",
  viaContinuousDownload: "via kontinuierlichen Download",


  // Playlist Subscription
  subscribeToPlaylist: "Diese Playlist abonnieren",
  subscribePlaylistDescription:
    "Automatisch nach neuen Videos in dieser Playlist suchen",
  playlistSubscribedSuccessfully: "Playlist erfolgreich abonniert",
  downloadAndSubscribe: "Alle herunterladen & abonnieren",
  playlistSubscription: "Playlist",
  // Issue #368.2 — Nur neue Inhalte abonnieren / Verlauf-Download-Option
  subscribeOnlyNewPlaylistVideos:
    "Nur neue Videos abonnieren",
  subscribeOnlyNewPlaylistVideosHelp:
    "Vorhandene Playlist-Videos werden nicht in die Warteschlange aufgenommen. MyTube lädt neu erkannte Videos herunter, nachdem dieses Abonnement erstellt wurde.",
  downloadExistingPlaylistVideos:
    "Vorhandene Videos jetzt herunterladen",
  playlistSubscribedNewOnly:
    "Nur neue Videos abonniert. Vorhandene Videos wurden nicht in die Warteschlange aufgenommen.",
  playlistDownloadAndSubscriptionStarted:
    "Download gestartet und Playlist abonniert.",
  playlistBaselineFailed:
    "Playlist abonniert, aber das Herunterladen vorhandener Videos konnte nicht gestartet werden. Neue Videos werden weiterhin automatisch heruntergeladen.",


  // Instruction Page
  instructionSection1Title: "1. Download & Aufgabenverwaltung",
  instructionSection1Desc:
    "Dieses Modul umfasst Videoerfassung, Batch-Aufgaben und Dateiimportfunktionen.",
  instructionSection1Sub1: "Link-Download:",
  instructionSection1Item1Label: "Basis-Download:",
  instructionSection1Item1Text:
    "Fügen Sie Links von verschiedenen Videoseiten in das Eingabefeld ein, um direkt herunterzuladen.",
  instructionSection1Item2Label: "Berechtigungen:",
  instructionSection1Item2Text:
    "Für Seiten, die eine Mitgliedschaft oder Anmeldung erfordern, melden Sie sich bitte zuerst in einem neuen Browser-Tab im entsprechenden Konto an, um Download-Berechtigungen zu erhalten.",
  instructionSection1Sub2: "Intelligente Erkennung:",
  instructionSection1Item3Label: "YouTube-Autoren-Abonnement:",
  instructionSection1Item3Text:
    "Wenn der eingefügte Link der Kanal eines Autors ist, fragt das System, ob Sie abonnieren möchten. Nach dem Abonnieren kann das System automatisch nach Updates des Autors in festgelegten Intervallen suchen und diese herunterladen.",
  instructionSection1Item4Label: "Bilibili-Sammlungs-Download:",
  instructionSection1Item4Text:
    "Wenn der eingefügte Link ein Bilibili-Favorit/Sammlung ist, fragt das System, ob Sie den gesamten Inhalt der Sammlung herunterladen möchten.",
  instructionSection1Sub3: "Erweiterte Tools (Download-Verwaltungsseite):",
  instructionSection1Item5Label: "Batch-Aufgaben hinzufügen:",
  instructionSection1Item5Text:
    "Unterstützt das Einfügen mehrerer Download-Links auf einmal (einer pro Zeile) für das Batch-Hinzufügen.",
  instructionSection1Item6Label: "Dateien scannen:",
  instructionSection1Item6Text:
    "Sucht automatisch nach allen Dateien im Videospeicher-Stammverzeichnis und Ordnern der ersten Ebene. Diese Funktion eignet sich zum Synchronisieren von Dateien mit dem System, nachdem Administratoren sie manuell im Server-Backend abgelegt haben.",
  instructionSection1Item7Label: "Video hochladen:",
  instructionSection1Item7Text:
    "Unterstützt das Hochladen lokaler Videodateien direkt vom Client auf den Server.",

  instructionSection2Title: "2. Videobibliotheksverwaltung",
  instructionSection2Desc:
    "Verwalten und bearbeiten Sie heruntergeladene oder importierte Videoressourcen.",
  instructionSection2Sub1: "Sammlungs-/Video-Löschung:",
  instructionSection2Text1:
    "Beim Löschen einer Sammlung auf der Verwaltungsseite bietet das System zwei Optionen: nur das Sammlungslistenelement löschen (Dateien behalten) oder die physischen Dateien innerhalb der Sammlung vollständig löschen.",
  instructionSection2Sub2: "Thumbnail-Reparatur:",
  instructionSection2Text2:
    "Wenn ein Video nach dem Herunterladen kein Cover hat, klicken Sie auf die Aktualisieren-Schaltfläche auf dem Video-Thumbnail, und das System erfasst den ersten Frame des Videos erneut als neues Thumbnail.",

  instructionSection3Title: "3. Systemeinstellungen",
  instructionSection3Desc:
    "Systemparameter konfigurieren, Daten verwalten und Funktionen erweitern.",
  instructionSection3Sub1: "Sicherheitseinstellungen:",
  instructionSection3Text1:
    "Legen Sie das System-Login-Passwort fest, bevor Sie die Anmeldung aktivieren. Wenn Sie den Zugriff verlieren, setzen Sie es mit dem Backend-Skript reset-password zurück.",
  instructionSection3Sub2: "Tag-Verwaltung:",
  instructionSection3Text2:
    'Unterstützt das Hinzufügen oder Löschen von Videoklassifizierungs-Tags. Hinweis: Änderungen an Tags und Aliasen werden sofort gespeichert; die Schaltfläche "Speichern" ist dafür nicht nötig.',
  instructionSection3Sub3: "Systemwartung:",
  instructionSection3Item1Label: "Temporäre Dateien bereinigen:",
  instructionSection3Item1Text:
    "Wird verwendet, um restliche temporäre Download-Dateien zu löschen, die durch gelegentliche Backend-Fehler verursacht wurden, um Speicherplatz freizugeben.",
  instructionSection3Item2Label: "Datenbankmigration:",
  instructionSection3Item2Text:
    "Entwickelt für Benutzer früherer Versionen. Verwenden Sie diese Funktion, um Daten von JSON in die neue SQLite-Datenbank zu migrieren. Klicken Sie nach erfolgreicher Migration auf die Löschen-Schaltfläche, um alte Verlaufsdaten zu bereinigen.",
  instructionSection3Sub4: "Erweiterte Dienste:",
  instructionSection3Item3Label: "OpenList-Cloudspeicher:",
  instructionSection3Item3Text:
    "(In Entwicklung) Unterstützt die Verbindung zu benutzerbereitgestellten OpenList-Diensten. Fügen Sie hier eine Konfiguration hinzu, um die Cloud-Laufwerksintegration zu aktivieren.",


  // Disclaimer
  disclaimerTitle: "Haftungsausschluss",
  disclaimerText:
    "1. Zweck und Einschränkungen\nDiese Software (einschließlich Code und Dokumentation) ist ausschließlich für persönliches Lernen, Forschung und technischen Austausch bestimmt. Es ist strengstens untersagt, diese Software für kommerzielle Zwecke oder illegale Aktivitäten zu verwenden, die gegen lokale Gesetze und Vorschriften verstoßen.\n\n2. Haftung\nDer Entwickler hat keine Kontrolle darüber, wie Benutzer diese Software verwenden. Jegliche rechtliche Haftung, Streitigkeiten oder Schäden, die aus der illegalen oder unsachgemäßen Verwendung dieser Software entstehen (einschließlich, aber nicht beschränkt auf Urheberrechtsverletzungen), liegen allein beim Benutzer. Der Entwickler übernimmt keine direkte, indirekte oder gesamtschuldnerische Haftung.\n\n3. Änderungen und Verbreitung\nDieses Projekt ist Open Source. Jede Einzelperson oder Organisation, die diesen Code ändert oder forkt, muss die Open-Source-Lizenz einhalten. Wichtig: Wenn Dritte den Code ändern, um die ursprünglichen Benutzerauthentifizierungs-/Sicherheitsmechanismen zu umgehen oder zu entfernen, und solche Versionen verbreiten, trägt der Modifikator/Verteiler die volle Verantwortung für alle Konsequenzen. Wir raten dringend davon ab, Sicherheitsüberprüfungsmechanismen zu umgehen oder zu manipulieren.\n\n4. Gemeinnützige Erklärung\nDies ist ein komplett kostenloses Open-Source-Projekt. Der Entwickler akzeptiert keine Spenden und hat nie Spendenseiten veröffentlicht. Die Software selbst erlaubt keine Gebühren und bietet keine kostenpflichtigen Dienste an. Bitte seien Sie wachsam und hüten Sie sich vor Betrug oder irreführenden Informationen, die behaupten, Gebühren im Namen dieses Projekts zu erheben.",
  history: "Verlauf",


  // Existing Video Detection
  existingVideoDetected: "Vorhandenes Video erkannt",
  videoAlreadyDownloaded: "Dieses Video wurde bereits heruntergeladen.",
  viewVideo: "Video ansehen",
  previouslyDeletedVideo: "Zuvor gelöschtes Video",
  previouslyDeleted: "Zuvor gelöscht",
  videoWasDeleted: "Dieses Video wurde bereits heruntergeladen, aber gelöscht.",
  downloadAgain: "Erneut herunterladen",
  downloadedOn: "Heruntergeladen am",
  editDownloadTime: "Hinzufügedatum bearbeiten",
  downloadTimeOffset: "UTC-Abweichung",
  downloadTimeAutoDeleteWarning: "Automatisches Löschen nach {days} Tagen ist aktiviert. Dieses Video ist nicht gesperrt. Wenn Sie dieses ältere Hinzufügedatum speichern, kann eine geplante Bereinigung das Video und seine Dateien dauerhaft löschen.",
  addedTime: "Hinzugefügt am",
  publishDate: "Veröffentlichungsdatum",
  editPublishDate: "Veröffentlichungsdatum bearbeiten",
  publishDateUploadHelper: "Gilt für alle Dateien dieses Uploads. Leer lassen, um das heutige Datum zu verwenden.",
  publishedOnDate: "Veröffentlicht am {date}",
  addedOnDate: "Hinzugefügt am {date}",
  deletedOn: "Gelöscht am",
  existingVideo: "Vorhandenes Video",
  skipped: "Übersprungen",
  videoSkippedExists: "Video existiert bereits, Download übersprungen",
  videoSkippedDeleted: "Video wurde zuvor gelöscht, Download übersprungen",
  downloading: "Herunterladen...",
  poweredBy: "Bereitgestellt von MyTube",
  changeSettings: "Einstellungen ändern",


  // Sorting
  select: "Auswählen",
  sort: "Sortieren",
  sortBy: "Sortieren nach",
  dateDesc: "Hinzugefügt (Neueste)",
  dateAsc: "Hinzugefügt (Älteste)",
  viewsDesc: "Aufrufe (Absteigend)",
  viewsAsc: "Aufrufe (Aufsteigend)",
  nameAsc: "Name (A-Z)",
  videoDateDesc: "Veröffentlicht (Neueste)",
  videoDateAsc: "Veröffentlicht (Älteste)",
  random: "Zufallswiedergabe",


  // yt-dlp Configuration
  ytDlpConfiguration: "yt-dlp Konfiguration",
  ytDlpConfigurationDescription:
    "Konfigurieren Sie yt-dlp Download-Optionen. Siehe ",
  ytDlpConfigurationDocs: "Dokumentation",
  ytDlpConfigurationDescriptionEnd: " für weitere Informationen.",
  ytDlpConfigurationPolicyNotice:
    "Die rohe yt-dlp-Konfiguration ist im Vertrauensmodus application durch die Sicherheitsrichtlinie der Bereitstellung deaktiviert.",
  ytDlpVersion: "yt-dlp-Version:",
  ytDlpVersionUnknown: "unbekannt",
  ytDlpVersionUnavailable: "yt-dlp ist nicht verfügbar",
  ytDlpVersionCheckFailed: "Die yt-dlp-Version konnte nicht gelesen werden.",
  ytDlpBinaryPath: "Binärdatei: {path}",
  ytDlpCheckUpdate: "Nach Updates suchen",
  ytDlpUpdate: "yt-dlp aktualisieren",
  ytDlpUpdateAvailable: "Update verfügbar: {version}",
  ytDlpUpToDate: "Aktuell",
  ytDlpUpdateInProgress: "yt-dlp wird aktualisiert. Das kann einige Minuten dauern.",
  ytDlpUpdateSuccess: "yt-dlp wurde auf {version} aktualisiert.",
  ytDlpUpdateNoChange: "yt-dlp ist bereits auf der neuesten verfügbaren Version.",
  ytDlpUpdateFailed: "yt-dlp konnte nicht aktualisiert werden.",
  ytDlpUpdateCustomPathNotice:
    "YT_DLP_PATH legt eine bestimmte Binärdatei fest, daher kann MyTube sie nicht aktualisieren. Aktualisiere sie selbst oder entferne YT_DLP_PATH.",
  ytDlpUpdatePolicyNotice:
    "Das Aktualisieren von yt-dlp ist im Vertrauensmodus application durch die Sicherheitsrichtlinie der Bereitstellung deaktiviert.",
  mountDirectoriesPolicyNotice:
    "Mount-Verzeichnisse erfordern Admin-Vertrauen auf Host-Ebene.",
  customize: "Anpassen",
  hide: "Ausblenden",
  reset: "Zurücksetzen",
  more: "Mehr",
  proxyOnlyApplyToYoutube: "Proxy nur auf Youtube anwenden",
  proxyBypassHosts: "Proxy für Hosts umgehen",
  proxyBypassHostsHelp:
    "Durch Kommas getrennte Hostnamen, die yt-dlp direkt statt über den HTTP_PROXY des Containers erreicht. Subdomains sind automatisch enthalten (surrit.com deckt auch cdn.surrit.com ab). Gilt nur für die Downloads von yt-dlp; damit alle Anfragen von MyTube einen Host umgehen, setzen Sie stattdessen das NO_PROXY des Containers. Ohne Wirkung, wenn unten --proxy gesetzt ist, da dies den Proxy aus der Umgebung vollständig ersetzt.",
  moveSubtitlesToVideoFolder: "Untertitel-Speicherort",
  moveSubtitlesToVideoFolderOn: "Untertitel im Ordner des Videos speichern",
  moveSubtitlesToVideoFolderDescription:
    "Wenn aktiviert, werden Untertiteldateien in denselben Ordner wie die Videodatei verschoben. Wenn deaktiviert, werden sie in den isolierten Untertitelordner verschoben.",
  moveThumbnailsToVideoFolder: "Thumbnail-Speicherort",
  moveThumbnailsToVideoFolderOn:
    "Vorschaubilder im Ordner des Videos speichern",
  moveThumbnailsToVideoFolderDescription:
    "Wenn aktiviert, werden Thumbnail-Dateien in voller Größe in denselben Ordner wie die Videodatei verschoben. Wenn deaktiviert, werden sie in den isolierten Bilderordner verschoben. MyTube behält außerdem einen kleinen internen Vorschau-Cache unter `images-small/`, der die Thumbnail-Ordnerstruktur spiegelt; er kann ignoriert oder aus Medienserver-Bibliotheken ausgeschlossen werden.",
  uploadFilenameMode: "Dateinamen hochgeladener Videos",
  uploadFilenameModeOriginal: "Ursprünglichen Dateinamen beibehalten",
  uploadFilenameModeDescription:
    "Wenn aktiviert, behalten hochgeladene Videos ihren ursprünglichen Dateinamen. Existiert bereits eine Datei mit diesem Namen, wird eine kurze ID angehängt, z. B. \"My Video [3f9a2c1b].mp4\". Gilt nur für neue Uploads; vorhandene Dateien werden nicht umbenannt.",
  saveAuthorFilesToCollection: "Autorendateien in Sammlung speichern",
  saveAuthorFilesToCollectionOn: "Nach Autor organisieren",
  saveAuthorFilesToCollectionOff: "In Stammordnern speichern",
  saveAuthorFilesToCollectionDescription:
    "Wenn aktiviert, werden neu heruntergeladene Videos, Thumbnails und Untertitel automatisch in Sammlungen organisiert, die nach dem Videoautor benannt sind. Wenn eine Sammlung nicht existiert, wird sie automatisch erstellt.",
  authorOrganizationMode: "Autorenorganisation",
  authorOrganizationModeDescription:
    "Lege fest, ob Autorennamen physische Ordner, logische Sammlungen oder keines von beidem beeinflussen.",
  authorOrganizationModeRoot: "In Stammordnern belassen",
  authorOrganizationModeRootDescription:
    "Es werden keine Autorenordner oder Autorensammlungen erstellt. Nur Playlist- und manuelle Sammlungen gelten.",
  authorOrganizationModeAuthorFolderOnly: "Nur Autorenordner",
  authorOrganizationModeAuthorFolderOnlyDescription:
    "Bei Legacy-Dateinamen werden Dateien in nach dem Autor benannte Ordner verschoben, ohne eine Autorensammlung zu verknüpfen.",
  authorOrganizationModeAuthorCollectionLinked: "Autorensammlung + Ordner",
  authorOrganizationModeAuthorCollectionLinkedDescription:
    "Verknüpft Videos mit einer Autorensammlung. Bei Legacy-Dateinamen werden Dateien zusätzlich in den Autorenordner verschoben.",
  authorOrganizationModeRecommendation:
    "Wenn du autorbasierte Ordner ohne doppelte Autorensammlungen in MyTube willst, verwende Nur Autorenordner.",
  authorOrganizationModeTemplateNote:
    "Autorenordner gelten fuer Legacy- und Nicht-Legacy-Dateinamenvorlagen. Template-Unterordner werden im Autorenordner erstellt, wenn ein Autorenordner-Modus aktiviert ist.",
  authorOrganizationModeExistingFiles:
    "Dies gilt nur für neue Downloads. Um vorhandene Dateien zu verschieben, speichern Sie zuerst die Einstellungen und verwenden Sie dann die Umbenennung. Dabei können auch Dateien aus Playlist- und Sammlungsordnern verschoben werden.",
  cleanupAuthorCollections: "Vorhandene Autorensammlungen bereinigen",
  cleanupAuthorCollectionsDescription:
    "Nach dem Wechsel zu Nur Autorenordner werden redundante Autorensammlungs-Links von Videos entfernt, die bereits zu einer anderen Sammlung gehören. Dateien auf der Festplatte werden nicht verschoben.",
  cleanupAuthorCollectionsButton: "Redundante Links entfernen",
  cleanupAuthorCollectionsConfirmTitle: "Redundante Autorensammlungs-Links entfernen",
  cleanupAuthorCollectionsConfirmMessage:
    "Dadurch werden Autorensammlungen von Videos gelöst, die bereits zu einer anderen Sammlung gehören. Leere Autorensammlungen werden gelöscht. Dateien auf der Festplatte bleiben unverändert.",
  cleanupAuthorCollectionsSuccess:
    "{links} Links über {videos} Videos entfernt. {collections} leere Autorensammlungen gelöscht.",
  cleanupAuthorCollectionsNothingToDo:
    "Es mussten keine redundanten Autorensammlungs-Links bereinigt werden.",
  cleanupAuthorCollectionsFailed:
    "Bereinigung der Autorensammlungen fehlgeschlagen",


  // Cloudflare Tunnel
  cloudflaredTunnel: "Cloudflare Tunnel",
  enableCloudflaredTunnel: "Cloudflare Tunnel aktivieren",
  cloudflaredToken: "Tunnel-Token (Optional)",
  cloudflaredTokenHelper:
    "Fügen Sie hier Ihr Tunnel-Token ein oder lassen Sie es leer, um einen zufälligen Quick Tunnel zu verwenden.",
  allowedHosts: "Veröffentlichte Anwendungsrouten",
  allowedHostsHelper:
    "Durch Kommas getrennte Liste erlaubter Hosts für den Vite-Entwicklungsserver. Domain-Whitelist für Cloudflare Tunnel.",
  allowedHostsRequired:
    "Veröffentlichte Anwendungsrouten sind erforderlich, wenn ein Tunnel-Token bereitgestellt wird.",
  waitingForUrl: "Warte auf Quick Tunnel URL...",
  running: "Läuft",
  stopped: "Gestoppt",
  tunnelId: "Tunnel-ID",
  accountTag: "Konto-Tag",
  copied: "Kopiert!",
  clickToCopy: "Zum Kopieren klicken",
  quickTunnelWarning:
    "Quick Tunnel URLs ändern sich bei jedem Neustart des Tunnels.",
  managedInDashboard:
    "Öffentlicher Hostname wird in Ihrem Cloudflare Zero Trust Dashboard verwaltet.",


  // Database Export/Import
  exportImportDatabase: "Datenbank Exportieren/Importieren",
  exportImportDatabaseDescription:
    "Exportieren Sie Ihre Datenbank als Backup-Datei oder importieren Sie ein zuvor exportiertes Backup. Der Import überschreibt vorhandene Daten mit den Backup-Daten.",
  exportDatabase: "Datenbank Exportieren",
  importDatabase: "Datenbank Importieren",
  mergeDatabase: "Datenbank Zusammenführen",
  onlyDbFilesAllowed: "Nur .db-Dateien erlaubt",
  importDatabaseWarning:
    "Warnung: Das Importieren einer Datenbank überschreibt alle vorhandenen Daten. Stellen Sie sicher, dass Sie zuerst Ihre aktuelle Datenbank als Backup exportieren.",
  mergeDatabaseWarning:
    "Führen Sie ein weiteres MyTube-Backup mit dieser Instanz zusammen. Bestehende Einträge bleiben erhalten, und nur fehlende Einträge aus dem hochgeladenen Backup werden hinzugefügt.",
  mergeDatabaseContentsVideos:
    "Videos werden anhand der Quell-URL abgeglichen; vorhandene Videos bleiben erhalten.",
  mergeDatabaseContentsCollections:
    "Sammlungen und ihre Video-Zuordnungen werden in gleichnamige Sammlungen zusammengeführt.",
  mergeDatabaseContentsSubscriptions:
    "Abonnements werden anhand der Abonnement-URL zusammengeführt; vorhandene Abonnements bleiben erhalten.",
  mergeDatabaseContentsHistory:
    "Download-Verlauf und Download-Tracking werden hinzugefügt, wenn noch kein passender Eintrag existiert.",
  mergeDatabaseContentsTags:
    "Auch die Tag-Einstellungen werden zusammengeführt, damit importierte Tags in der Oberfläche verfügbar bleiben.",
  mergeDatabaseKeepsCurrentData:
    "Aktuelle Einstellungen, Passwörter, aktive Downloads und der Laufzeitstatus von Aufgaben werden nicht ersetzt.",
  mergeDatabaseStatisticsNotice:
    "Die von dieser Instanz erfassten Statistiken bleiben lokal und werden nicht aus der hochgeladenen Datenbank zusammengeführt.",
  mergeDatabasePreviewScanning: "Hochgeladene Datenbank wird gescannt...",
  mergeDatabasePreviewResults: "Zusammenführungsvorschau",
  mergeDatabasePreviewConfirmHint:
    "Fahren Sie nur fort, wenn diese Anzahlen Ihren Erwartungen entsprechen.",
  mergeDatabasePreviewFailed: "Hochgeladene Datenbank konnte nicht gescannt werden: {error}",
  mergeDatabasePreviewErrorDefault: "Die hochgeladene Datenbank konnte nicht gescannt werden.",
  mergeDatabaseMergedCount: "Zusammengeführt: {count}",
  mergeDatabaseSkippedCount: "Übersprungen: {count}",
  mergeDatabasePreviewVideos: "Videos",
  mergeDatabasePreviewCollections: "Sammlungen",
  mergeDatabasePreviewCollectionLinks: "Sammlungszuordnungen",
  mergeDatabasePreviewSubscriptions: "Abonnements",
  mergeDatabasePreviewDownloadHistory: "Download-Verlauf",
  mergeDatabasePreviewVideoDownloads: "Download-Tracking",
  mergeDatabasePreviewTags: "Tags",
  mergeDatabasePreviewFavoriteCollections: "Favorisierte Sammlungen",
  mergeDatabasePreviewFavoriteAuthors: "Favorisierte Autoren",
  selectDatabaseFile: "Datenbankdatei Auswählen",
  databaseExportedSuccess: "Datenbank erfolgreich exportiert",
  databaseExportFailed: "Fehler beim Exportieren der Datenbank",
  databaseImportedSuccess:
    "Datenbank erfolgreich importiert. Vorhandene Daten wurden mit den Backup-Daten überschrieben.",
  databaseImportFailed: "Fehler beim Importieren der Datenbank",
  databaseMergedSuccess:
    "Datenbank erfolgreich zusammengeführt. Vorhandene Daten wurden beibehalten und fehlende Daten aus dem Backup ergänzt.",
  databaseMergeFailed: "Fehler beim Zusammenführen der Datenbank",
  cleanupBackupDatabases: "Backup-Datenbanken Bereinigen",
  cleanupBackupDatabasesWarning:
    "Warnung: Dies löscht dauerhaft alle Backup-Datenbankdateien (mytube-backup-*.db.backup), die bei vorherigen Importen erstellt wurden. Diese Aktion kann nicht rückgängig gemacht werden. Sind Sie sicher, dass Sie fortfahren möchten?",
  backupDatabasesCleanedUp: "Backup-Datenbanken erfolgreich bereinigt",

  // Media Integrity Audit
  mediaIntegrityAudit: "Medien-Integritätsprüfung",
  mediaIntegrityAuditDescription:
    "Prüft Videos, die sich bereits in Ihrer Mediathek befinden, auf fehlende, abgeschnittene oder unlesbare Dateien. Es wird nichts verändert; zu jedem Problem gibt es eine empfohlene Maßnahme, über die Sie entscheiden.",
  mediaIntegrityAuditCheckTimeline:
    "Auch nach fehlenden Inhalten mitten in der Datei suchen (langsamer; kann bei einer großen Mediathek mehrere Minuten dauern)",
  mediaIntegrityAuditRun: "Prüfung starten",
  mediaIntegrityAuditRunning:
    "Mediathek wird geprüft. Das kann mehrere Minuten dauern; Sie können währenddessen den Tab wechseln.",
  mediaIntegrityAuditTimeout:
    "Die Prüfung hat länger gedauert, als der Server für eine einzelne Anfrage erlaubt. Sie läuft im Hintergrund weiter und merkt sich bereits geprüfte Dateien. Starten Sie sie in ein paar Minuten erneut, um dort fortzufahren.",
  mediaIntegrityAuditFailed: "Die Integritätsprüfung ist fehlgeschlagen.",
  mediaIntegrityAuditSummaryClean:
    "{checked} Video(s) geprüft; keine Probleme gefunden.",
  mediaIntegrityAuditSummaryProblems:
    "{checked} Video(s) geprüft; {count} erfordern Aufmerksamkeit.",
  mediaIntegrityAuditTimelineNotChecked:
    "Fehlende Inhalte mitten in Dateien wurden nicht geprüft. Aktivieren Sie die Option oben, um sie einzubeziehen.",
  mediaIntegrityAuditTimelineIncomplete:
    "Die Prüfung auf fehlende Inhalte mitten in der Datei war für {count} Datei(en) nicht eindeutig. Prüfen Sie sie manuell oder wiederholen Sie einen unterbrochenen Scan.",
  mediaIntegrityAuditActionRedownload:
    "Empfohlen: dieses Video erneut herunterladen.",
  mediaIntegrityAuditActionRefreshDuration:
    "Empfohlen: die gespeicherte Dauer aktualisieren. Die Datei selbst scheint intakt zu sein.",
  mediaIntegrityAuditActionManualReview:
    "Empfohlen: diese Datei manuell prüfen.",

  // History Filter
  filterAll: "Alle",
  backupDatabasesCleanupFailed: "Fehler beim Bereinigen der Backup-Datenbanken",
  restoreFromLastBackup: "Von Letztem Backup Wiederherstellen",
  restoreFromLastBackupWarning:
    "Warnung: Dies stellt die Datenbank aus der letzten automatischen Backup-Datei wieder her. Alle aktuellen Daten werden durch die Backup-Daten überschrieben. Diese Aktion kann nicht rückgängig gemacht werden. Sind Sie sicher, dass Sie fortfahren möchten?",
  restoreFromLastBackupSuccess:
    "Datenbank erfolgreich aus Backup wiederhergestellt",
  restoreFromLastBackupFailed: "Fehler beim Wiederherstellen aus Backup",
  lastBackupDate: "Datum des letzten Backups",
  noBackupAvailable: "Kein Backup verfügbar",
  failedToDownloadVideo:
    "Fehler beim Herunterladen des Videos. Bitte versuchen Sie es erneut.",
  failedToDownload: "Fehler beim Herunterladen. Bitte versuchen Sie es erneut.",
  openFolder: "Ordner öffnen",
  openInNewTab: "In neuem Tab öffnen",
  copyLink: "Link kopieren",
  refresh: "Aktualisieren",
  showSensitiveContent: "Sensible Inhalte anzeigen",
  hideSensitiveContent: "Sensible Inhalte ausblenden",
  sensitiveContentWarning:
    "Dieses Video kann sensible Inhalte enthalten. Zum Anzeigen klicken.",
  soundNone: "Keine",
  soundBell: "Glockenläuten",
  soundMessage: "Eingehende Nachricht",
  soundMicrowave: "Mikrowellenton",
  soundNotification: "Neue Benachrichtigung",
  soundDrop: "Objekt fällt ins Wasser",
  soundWater: "Wassertropfen auf Metall",
  videoLoadTimeout:
    "Das Video lädt zu lange. Bitte versuchen Sie es erneut oder prüfen Sie Ihre Verbindung.",
  failedToLoadVideo: "Video konnte nicht geladen werden.",
  videoLoadingAborted: "Das Laden des Videos wurde abgebrochen.",
  videoLoadNetworkError:
    "Netzwerkfehler beim Laden des Videos. Bitte prüfen Sie Ihre Verbindung.",
  safariWebmLimitedSupportError:
    "Safari unterstützt den WebM/VP9-Codec nur eingeschränkt, insbesondere bei 4K-Videos. Bitte laden Sie das Video für eine bessere Safari-Kompatibilität erneut im H.264/MP4-Format herunter.",
  safariVideoDecodeError:
    "Fehler beim Dekodieren des Videos. Safari unterstützt diesen Videocodec möglicherweise nicht. Versuchen Sie, das Video erneut im H.264/MP4-Format herunterzuladen.",
  videoDecodeError:
    "Fehler beim Dekodieren des Videos. Die Datei ist möglicherweise beschädigt oder verwendet einen nicht unterstützten Codec.",
  safariVideoFormatNotSupported:
    "Dieses Videoformat wird von Safari nicht unterstützt. Safari funktioniert am besten mit H.264/MP4-Videos. Bitte laden Sie das Video mit H.264-Codec erneut herunter oder versuchen Sie einen anderen Browser wie Chrome.",
  browserVideoFormatNotSupported:
    "Dieses Videoformat wird von Ihrem Browser nicht unterstützt.",

  // Rollenbasierte Einstellungs-Middleware-Fehler
  // RSS Feed Settings
  rssFeedSettings: "RSS Feeds",
  rssFeedSettingsDescription: "Manage private RSS feed links for external readers. RSS links must be accessed over HTTPS.",
  rssCreateToken: "Create RSS link",
  rssEditToken: "Edit RSS link",
  rssCopyLink: "Copy link",
  rssLinkCopied: "Link copied",
  rssResetLink: "Reset link",
  rssResetLinkConfirm: "The old link will stop working immediately.",
  rssDisableLink: "Disable",
  rssEnableLink: "Enable",
  rssDeleteLink: "Delete RSS link",
  rssDeleteLinkConfirm: "This RSS link will be permanently deleted.",
  rssAdminRoleWarning: "Admin RSS links can include hidden videos. Treat the URL like a password.",
  rssPublicAggregatorWarning: "Do not share this URL or paste it into public feed directories.",
  rssFilterAllVideos: "All videos",
  rssFilterAllSources: "All sources (no limit)",
  rssFilterChannels: "Channels",
  rssFilterAuthors: "Authors",
  rssFilterTags: "Tags",
  rssFilterSources: "Sources",
  rssFilterRecentDays: "Recent days",
  rssFilterMaxItems: "Max items",
  rssLoadTokensError: "Failed to load RSS tokens. Please try again.",
  rssNoFeeds: "No RSS feeds yet. Create one to get started.",
  rssNoLabel: "(no label)",
  rssActive: "Active",
  rssDisabled: "Disabled",
  rssAccessCount: "Created {date} - {count} access(es)",
  rssFiltersSummary: "Filters: {filters} - Max {maxItems} items",
  rssAuthorsSummary: "authors: {authors}",
  rssChannelsSummary: "{count} channel(s)",
  rssTagsSummary: "tags: {tags}",
  rssRecentDaysSummary: "last {days} days",
  rssEditAction: "Edit",
  rssLabel: "Label",
  rssLabelPlaceholder: "e.g. All Videos",
  rssRole: "Role",
  rssRoleCannotChange: "Role: {role} (cannot be changed - delete and recreate to change)",
  rssRoleDescription: "visitor zeigt nur öffentliche Videos; admin enthält auch versteckte Videos. Die Rolle kann nach der Erstellung nicht geändert werden.",
  rssFilters: "Filters",
  rssChannelsSelectedAuthorDisabled: "Channel selected - author filter disabled",
  rssDays: "{days} days",

  settingsApiKeyForbidden:
    "API-Schlüssel-Authentifizierung kann nicht auf Einstellungs-Endpunkte zugreifen.",
  settingsVisitorAccessRestricted:
    "Besucherrolle: Der Zugriff auf diese Ressource ist eingeschränkt.",
  settingsVisitorWriteRestricted:
    "Besucherrolle: Schreibvorgänge sind nicht erlaubt. Nur Lesezugriff ist erlaubt.",
  settingsVisitorWriteForbidden:
    "Besucherrolle: Schreibvorgänge sind nicht erlaubt.",
  settingsAuthRequired:
    "Authentifizierung erforderlich. Bitte melden Sie sich an, um auf diese Ressource zuzugreifen.",

  // Filename template
  filenameTemplate: "Dateibenennung",
  filenameTemplateDescription:
    "Wählen Sie, wie heruntergeladene Dateien benannt werden. Nicht-legacy Modi aktivieren mediencenterfreundliche Ordnerstrukturen.",
  filenamePresetLabel: "Benennungsmodus",
  filenamePresetLegacy: "Aktueller kompatibler Modus (Titel-Autor-Jahr)",
  filenamePresetMediaCenterDateIndex:
    "Mediencenter – Staffel/Folge nach Datum und Index",
  filenamePresetMediaCenterPlaylistSeason:
    "Mediencenter – Staffel pro Playlist, nach Datum",
  filenamePresetChannelYearDateIndex:
    "Kanal – Staffel/Folge nach Jahr und Datum",
  filenamePresetPlaylistStaticIndex:
    "Playlist – Staffel 1 / Folge nach Index",
  filenamePresetPlaylistStaticDate:
    "Playlist – Staffel 1 / Folge nach Datum",
  filenamePresetSourceDateFlat: "Quelle – Datum, dann Titel",
  filenamePresetSourceDateId: "Quelle - Datum, Titel, Quell-ID",
  filenamePresetCustom: "Benutzerdefinierte Vorlage",
  filenameCustomTemplateLabel: "Benutzerdefinierte Vorlage",
  filenameCustomTemplatePlaceholder: "{{ source_collection_name }}/{{ season_by_year__episode_by_date_and_index }} - {{ title }}.{{ ext }}",
  filenamePreviewTitle: "Vorschau",
  filenamePreviewVideo: "Video",
  filenamePreviewThumbnail: "Miniaturbild",
  filenamePreviewSubtitle: "Untertitel",
  filenamePreviewScenarioChannel: "Kanal",
  filenamePreviewScenarioPlaylist: "Playlist",
  filenamePreviewScenarioSingle: "Einzelnes Video",
  filenameWarningMediaPlaylistIndexUnavailable:
    "media_playlist_index ist für Nicht-Playlist-Quellen nicht verfügbar und fällt auf 00 zurück.",
  filenameWarningSourceCollectionMetadataMayBeEmpty:
    "source_collection_name/id kann bei Einzelvideo-Downloads leer sein.",
  filenameWarningIdSourceSemanticsV2:
    "id bedeutet jetzt durchgaengig die Video-ID der Quellplattform. Die Stapelumbenennung bestehender Mediathekseintraege verwendete zuvor die lokale MyTube-Zeilen-ID. Verwende local_video_id, wenn du den bisherigen Wert brauchst.",
  filenameValidating: "Wird geprüft…",
  filenameValidationError: "Vorlagenfehler",
  filenameBatchRenameButton:
    "Vorhandene Dateien umbenennen, damit sie dem aktuellen Muster entsprechen",
  filenameBatchRenameDescription:
    "Benennt alle lokalen Video-, Bild- und Untertiteldateien so um, dass sie dem oben angezeigten aktuellen Benennungsmuster entsprechen. Das Speichern ändert nur die Standardeinstellung für zukünftige Downloads. Während des Umbenennens werden Downloads pausiert.",
  filenameBatchRenameDisabledRunning:
    "Es läuft bereits ein Umbenennungsauftrag.",
  filenameBatchRenameDisabledInvalidTemplate:
    "Beheben Sie die benutzerdefinierte Vorlage, bevor Sie die Umbenennung starten.",
  filenameBatchRenameConfirmTitle: "Alle lokalen Dateien umbenennen?",
  filenameBatchRenameConfirmBody:
    "Dadurch werden alle lokalen Video-, Miniaturbild- und Untertiteldateien so umbenannt, dass sie dem oben angezeigten aktuellen Benennungsmuster entsprechen, auch wenn Sie die Einstellungen noch nicht gespeichert haben. Der Vorgang kann nicht automatisch rückgängig gemacht werden. Wenn er unterbrochen wird, behalten bereits umbenannte Dateien ihre neuen Namen.",
  filenameBatchRenameConfirm: "Umbenennung starten",
  filenameBatchRenameRunning: "Dateien werden umbenannt…",
  filenameBatchRenamePaused:
    "Downloads sind pausiert, während die Umbenennung läuft.",
  filenameBatchRenameComplete: "Umbenennung abgeschlossen",
  filenameBatchRenameSummary:
    "{succeeded} umbenannt, {skipped} übersprungen, {failed} fehlgeschlagen.",
  filenameBatchRenameError: "Umbenennung fehlgeschlagen",
  // Filename template reference (information panel)
  filenameRefInformationTitle: 'Information',
  filenameRefInfoLiquid:
    'Verwende Liquid-Syntax wie {{ title }} für MyTube-Benennungsaliase und einwortige yt-dlp-Metadatenfelder.',
  filenameRefInfoYtdlp:
    'Verwende yt-dlp-Syntax wie %(upload_date>%Y-%m-%d)s oder %(subtitles.en.-1.ext)s für formatierte Daten, Dauern und verschachtelte Roh-Metadatenpfade.',
  filenameRefInfoExtension: 'Das letzte Dateinamensegment muss mit .{{ ext }}, .%(ext)s oder .%(ext)S enden.',
  filenameRefInfoFallbacks:
    'source_collection_name/id kann bei Einzelvideo-Downloads leer sein; media_playlist_index fällt außerhalb von Wiedergabelisten-Quellen auf 00 zurück.',
  filenameRefSectionCoreTitle: 'Kernfelder',
  filenameRefSectionUploadTitle: 'upload_*-Namensraum',
  filenameRefSectionSourceTitle: 'source_*-Namensraum',
  filenameRefSectionPlaylistTitle: 'Wiedergabelisten-Namensraum',
  filenameRefSectionSeasonTitle: 'season_*-Aliase',
  filenameRefSectionStaticTitle: 'static_*-Aliase',
  filenameRefSectionRawMetadataTitle: 'Roh-yt-dlp-Metadaten',
  filenameRefSectionRawMetadataDescription: 'Diese Muster erschließen yt-dlp-Metadaten jenseits der eingebauten Aliase.',
  filenameRefItemTitleDesc: 'Videotitel.',
  filenameRefItemIdDesc: "Alias fuer die stabile Video-ID der Quellplattform.",
  filenameRefItemSourceVideoIdDesc: "Stabile Video-ID der Quellplattform.",
  filenameRefItemLocalVideoIdDesc: "Lokale MyTube-Zeilen-ID in der Mediathek.",
  filenameRefItemDownloadDatetimeDesc: "Download-Zeitpunkt in UTC als YYYY-MM-DD_HH-MM-SS.",
  filenameRefItemExtDesc: 'Endgültige Dateiendung ohne den Punkt.',
  filenameRefItemUploaderDesc: 'Name des Uploaders oder Autors.',
  filenameRefItemChannelDesc: 'Kanalname, mit Rückfall auf den Uploader.',
  filenameRefItemDurationStringDesc: 'Dauer im Format HH-MM-SS oder MM-SS.',
  filenameRefItemArtistNameDesc: 'Künstler-ähnliche Rückfallkette für Media-Center-Benennung.',
  filenameRefItemUploadDateDesc: 'Upload-Datum als JJJJMMTT.',
  filenameRefItemUploadYyyyMmDdDesc: 'Upload-Datum als JJJJ-MM-TT.',
  filenameRefItemUploadYearDesc: 'Upload-Jahr.',
  filenameRefItemUploadMonthDesc: 'Upload-Monat.',
  filenameRefItemUploadDayDesc: 'Upload-Tag des Monats.',
  filenameRefItemSourceCustomNameDesc:
    'Benutzerdefinierter Quell- oder Abonnementname. Direkte Downloads fallen auf Uploader oder Kanal zurück, wenn keine Überschreibung vorhanden ist.',
  filenameRefItemSourceCollectionNameDesc: 'Kanal-, Wiedergabelisten- oder Sammlungsname, falls verfügbar.',
  filenameRefItemSourceCollectionIdDesc: 'Kanal-, Wiedergabelisten- oder Sammlungs-ID, falls verfügbar.',
  filenameRefItemSourceCollectionTypeDesc: 'Eines von: channel, playlist, single oder unknown.',
  filenameRefItemMediaPlaylistIndexDesc: 'Wiedergabelisten-Index auf zwei Stellen aufgefüllt.',
  filenameRefItemSeasonFromDateDesc: 'Upload-Jahr.',
  filenameRefItemSeasonEpisodeFromDateDesc: 'Datumsbasierter Episodenschlüssel.',
  filenameRefItemSeasonEpisodeIndexFromDateDesc: 'Datumsbasierter Episodenschlüssel mit zweistelligem Tagesindex-Suffix.',
  filenameRefItemSeasonByYearEpisodeByDateDesc: 'Staffelordner plus datumsbasierter Episodenschlüssel.',
  filenameRefItemSeasonByPlaylistEpisodeByDateDesc:
    "Eine Staffel pro Playlist mit datumsbasierter Folgennummer. Videos außerhalb einer Playlist kommen in eine Staffel ihres Jahres. Direkt nach {{ source_custom_name }}/ verwenden.",
  filenameRefItemSeasonByYearEpisodeByDateAndIndexDesc: 'Staffelordner plus datumsbasierter Episodenschlüssel mit Tagesindex-Suffix.',
  filenameRefItemStaticSeasonEpisodeByIndexDesc:
    'Ordner Staffel 1 plus zweistellige Episodennummer aus der Wiedergabelisten-Reihenfolge.',
  filenameRefItemStaticSeasonEpisodeByDateDesc: 'Ordner Staffel 1 plus datumsbasierter Episodenschlüssel.',
  filenameRefItemGenericSingleWordDesc:
    'Jedes einwortige yt-dlp-Metadatenfeld kann mit Liquid-Syntax referenziert werden, wenn es in den Roh-Metadaten vorhanden ist.',
  filenameRefItemBasicYtdlpDesc:
    'yt-dlp-Platzhalter-Syntax wird für title, id, channel, uploader, upload_date und ext unterstützt.',
  filenameRefItemFormattedUploadDateDesc: 'Formatiert upload_date mit der yt-dlp-Datumsformatierung.',
  filenameRefItemFormattedDurationDesc: 'Formatiert die Dauer mit der yt-dlp-Zeitformatierung.',
  filenameRefItemNestedPathDesc:
    'Liest verschachtelte Roh-Metadatenpfade einschließlich Array-Indizes über die yt-dlp-Platzhalter-Syntax.',

  // Statistics
  statisticsTitle: "Statistiken",
  statisticsSection: "Statistiken",
  statisticsHelper: "Statistiken werden nur lokal in MyTube gespeichert.",
  statisticsEnableLabel: "Statistikerfassung aktivieren",
  statisticsRetentionLabel: "Detaillierte Ereignisdaten aufbewahren",
  statisticsRetention90: "90 Tage",
  statisticsRetention365: "365 Tage",
  statisticsRetentionForever: "Unbegrenzt",
  statisticsCaptureSearchTextLabel: "Rohsuchtext in Berichte aufnehmen",
  statisticsTrackVisitorLabel: "Besuchernutzung erfassen",
  statisticsKeepDataLabel: "Daten beim Deaktivieren behalten",
  statisticsClear: "Gesammelte Statistiken löschen",
  statisticsClearConfirm: "Alle gesammelten Statistikdaten löschen?",
  statisticsClearSuccess: "Statistikdaten gelöscht.",
  statisticsAdminOnly: "Statistiken sind nur für Admins verfügbar.",
  statisticsDisabledNotice:
    "Die Statistikerfassung ist deaktiviert. Aktiviere sie unter Einstellungen → Erweitert → Statistiken.",
  statisticsDisabledKeepVisibleNotice:
    "Die Statistikerfassung ist deaktiviert. Vorhandene Berichte bleiben sichtbar, bis du sie löschst.",
  statisticsDisabledOpenSettings: "In den Einstellungen ändern",
  statisticsHealth: "Statistikstatus",
  statisticsLastRunAt: "Letzter Lauf {date}",
  statisticsWorkerNotRunYet: "Worker wurde noch nicht ausgeführt",
  statisticsDirtyDays: "Geänderte Tage: {count}",
  statisticsSealedDays: "Versiegelte Tage: {count}",
  statisticsLastHourAccepted: "In letzter Stunde akzeptiert: {count}",
  statisticsDropped: "Verworfen: {count}",
  statisticsErrors: "Fehler: {count}",
  statisticsSealedDayDrops: "Verwerfungen an versiegelten Tagen: {count}",
  statisticsCompletedCount: "{count} abgeschlossen",
  statisticsFailedCount: "{count} fehlgeschlagen",
  statisticsNotEnoughHistoricalDataYet: "Noch nicht genügend Verlaufsdaten",
  statisticsNoData: "Keine Daten",
  statisticsItem: "Element",
  statisticsValue: "Wert",
  statisticsDaysRemaining: "{count} Tage",
  statisticsDiskRunwayUnavailable: "Für diesen Speichermodus nicht verfügbar",
  statisticsDiskRunwayInsufficientActivity: "Nicht genug aktuelle Aktivität",
  statisticsFailureBucket_auth_required: "Authentifizierung erforderlich",
  statisticsFailureBucket_source_unavailable: "Quelle nicht verfügbar",
  statisticsFailureBucket_geo_or_network_blocked: "Geo- oder Netzwerkblockierung",
  statisticsFailureBucket_extractor_changed: "Extractor geändert",
  statisticsFailureBucket_filesystem_error: "Dateisystemfehler",
  statisticsFailureBucket_cloud_upload_failed: "Cloud-Upload fehlgeschlagen",
  statisticsFailureBucket_unknown: "Unbekannt",
  totalVideos: "Videos insgesamt",
  totalStorage: "Gesamtspeicher",
  downloadSuccessRate: "Download-Erfolgsquote",
  netNewVideos: "Netto neue Videos",
  downloadVolume: "Download-Volumen",
  watchTime: "Wiedergabezeit",
  diskRunway: "Speicherreichweite",
  activeSubscriptions: "Aktive Abonnements",
  activeRssTokens: "Aktive RSS-Tokens",
  watchTimeByDay: "Wiedergabezeit pro Tag",
  completedVsFailedByDay: "Abgeschlossene vs. fehlgeschlagene Downloads",
  libraryAdditionsByDay: "Bibliothekszugänge pro Tag",
  topWatchedVideos: "Meistgesehene Videos",
  mostProductiveSubscriptions: "Produktivste Abonnements",
  mostAccessedRssFeeds: "Am häufigsten aufgerufene RSS-Feeds",
  mostCommonFailures: "Häufigste Fehlerkategorien",
  largestNeverWatched: "Größte nie angesehene Elemente",
  last7Days: "Letzte 7 Tage",
  last30Days: "Letzte 30 Tage",
  last90Days: "Letzte 90 Tage",
  last365Days: "Letzte 365 Tage",
  exportCsv: "CSV exportieren",
  exportJson: "JSON exportieren",
  recomputeStatistics: "Neu berechnen",
  favorite: "Favorit",
  favoritesEmptyTitle: "Noch keine Favoriten",
  favoritesEmptySubtitle: "Markiere Sammlungen und Autoren mit einem Stern, um sie hier zu speichern.",
  favoriteCollection: "Sammlung favorisieren",
  favoriteAuthor: "Autor favorisieren",
  unfavorite: "Aus Favoriten entfernen",
  favoriteCollections: "Favorisierte Sammlungen",
  favoriteAuthors: "Favorisierte Autoren",
  topRated: "Top bewertet",
  topRatedSubtitle: "Am besten bewertete Videos aus der Bibliothek",
  featured: "Hervorgehoben",
  continueWatching: "Weiterschauen",
  browseCollections: "Sammlungen durchsuchen",
  findAuthors: "Autoren suchen",
  favoritesUpdateFailed: "Favoriten konnten nicht aktualisiert werden",
  favoriteUnavailable: "Nicht verfügbar",
  favoritesLoadFailed: "Einige Favoriten konnten nicht geladen werden",
  stars: "Sterne",
  play: "Abspielen",
  openCollection: "Sammlung öffnen",

  // Gesture Login (admin only)
  or: "ODER",
  gestureLogin: "Gesten-Anmeldung",
  loginMethod: "Anmeldemethode",
  loginMethodGesture: "Geste",
  loginMethodPassword: "Passwort",
  gestureLoginHelper: "Zeichne ein 3x3-Muster, um dich als Administrator anzumelden. Die Passwortanmeldung bleibt nach drei falschen Gesten als Wiederherstellung verfügbar.",
  gestureLoginConvenienceWarning: "Eine Geste ist bequem, aber kein Ersatz für dein Passwort. Verwende nach Möglichkeit HTTPS.",
  gestureLoginPasswordRequired: "Aktiviere und speichere zuerst die Passwortanmeldung.",
  gestureLoginSavePrerequisitesFirst: "Speichere die Anmelde- und Passworteinstellungen, bevor du die Gesten-Anmeldung aktivierst.",
  gestureLoginDisablePasswordBlocked: "Deaktiviere die Gesten-Anmeldung, bevor du die Passwortanmeldung abschaltest.",
  gestureLoginSetUpTitle: "Gesten-Anmeldung einrichten",
  gestureLoginChange: "Geste ändern",
  gestureLoginChangeTitle: "Geste ändern",
  gestureLoginSetNew: "Neue Geste festlegen",
  gestureLoginRemoveTitle: "Gesten-Anmeldung deaktivieren",
  gestureLoginRemoveMessage: "Dadurch wird die gespeicherte Geste sofort gelöscht. Dies kann nicht rückgängig gemacht werden.",
  gestureLoginRemoveFailed: "Die Gesten-Anmeldung konnte nicht entfernt werden. Bitte erneut versuchen.",
  gestureLoginStep: "Schritt {current} von {total}",
  gestureLoginDrawInstruction: "Zeichne eine Geste, die mindestens 3 Punkte verbindet.",
  gestureLoginConfirmInstruction: "Zeichne dieselbe Geste erneut zur Bestätigung.",
  gestureLoginReleaseInstruction: "Gedrückt halten und zeichnen. Loslassen, um diesen Schritt zu bestätigen.",
  gestureLoginSignInInstruction: "Gedrückt halten und zeichnen; loslassen zum Anmelden.",
  gestureLoginStepTwoAnnouncement: "Zeichne dieselbe Geste erneut zur Bestätigung.",
  gestureLoginMinimumDots: "Zeichne eine Geste, die mindestens 3 Punkte verbindet.",
  gestureLoginMismatch: "Die Gesten stimmen nicht überein. Bitte neu beginnen.",
  gestureLoginSaveFailed: "Die Gesten-Anmeldung konnte nicht gespeichert werden. Bitte erneut versuchen.",
  gestureLoginLockedSettings: "Vorübergehend gesperrt. Melde dich ab und einmal mit dem Administratorpasswort an, um sie wiederherzustellen.",
  gestureLoginLockedPasswordRecovery: "Die Gesten-Anmeldung ist nach 3 falschen Versuchen gesperrt. Melde dich einmal mit deinem Administratorpasswort an, um sie wiederherzustellen.",
  gestureLoginIncorrectAttemptsRemaining: "Falsche Geste. Noch {count} Versuche.",
  gestureLoginStateUnavailable: "Der Status der Gesten-Anmeldung konnte nicht überprüft werden, daher lässt sich die Passwortanmeldung gerade nicht deaktivieren.",
  gestureLoginUnavailable: "Die Gesten-Anmeldung ist nicht verfügbar.",
  gestureLoginResetRequired: "Deine gespeicherte Geste kann auf diesem Server nicht mehr überprüft werden. Lege eine neue fest.",
  gestureLoginStatusFailed: "Der Status der Gesten-Anmeldung konnte nicht geladen werden.",
  gestureLoginRetryStatus: "Erneut versuchen",
  downloadBilibiliDanmaku: "Bilibili-Danmaku herunterladen",
  downloadBilibiliDanmakuDescription: "Nach dem Videodownload Kommentare des aktuellen Teils abrufen. Fehler beeinflussen den Videodownload nicht.",
  danmaku: "Danmaku",
  danmakuLoading: "Danmaku wird geladen…",
  danmakuReady: "Danmaku bereit",
  danmakuEmpty: "Keine unterstützten Kommentare",
  danmakuNone: "Keine Danmaku-Spur",
  danmakuLoadFailed: "Danmaku konnte nicht geladen werden",
  danmakuIgnored: "Ignorierte Kommentare",
  danmakuOperationFailed: "Danmaku konnte nicht aktualisiert werden. Die gespeicherte Spur bleibt verfügbar.",
  danmakuArea: "Anzeigebereich",
  danmakuAreaFull: "Ganz",
  danmakuOpacity: "Deckkraft",
  danmakuSize: "Textgröße",
  danmakuSpeed: "Geschwindigkeit",
  danmakuOffset: "Versatz (Sekunden; positiv verzögert)",
  danmakuExternalNotice: "Danmaku ist bei Bild-in-Bild, Casting und externen Playern nicht verfügbar.",
  danmakuImport: "Bilibili-XML importieren (bis 8 MiB)",
  danmakuInvalidFile: "Eine gültige UTF-8-Bilibili-XML-Datei bis 8 MiB wählen.",
  danmakuReplaceConfirm: "Aktuelle Danmaku-Spur ersetzen?",
  danmakuLoad: "Danmaku laden",
  danmakuRefresh: "Bilibili-Danmaku abrufen / erneut versuchen",
  danmakuDeleteConfirm: "Gespeicherte Danmaku-Spur löschen?",
  danmakuDelete: "Danmaku löschen",

  // Player quality (variants)
  quality: "Qualität",
  qualityOriginal: "Original",
  qualityGenerate: "Erstellen…",
  qualityGenerating: "Wird erstellt: {progress} %",
  qualityQueued: "In der Warteschlange",
  qualityGenerateFailed: "Fehlgeschlagen",
  qualityRetry: "Erneut versuchen",
  qualityCancelGeneration: "Erstellung abbrechen",
  qualityDeleteVariant: "Diese Datei löschen",
  qualityGenerateSection: "Niedrigere Qualität erstellen",
  qualityGenerateTitle: "{quality}-Version erstellen?",
  qualityGenerateDescription: "Die aktuelle {source}-Datei wird in {quality} (MP4) umgewandelt.",
  qualityGenerateEstimate: "Belegt etwa {size}; die Originaldatei bleibt unverändert",
  qualityGenerateBackground: "Die Umwandlung läuft im Hintergrund, du kannst weiterschauen",
  qualityGenerateDuration: "Das Video ist {duration} lang; die Umwandlung kann einige Minuten bis eine Viertelstunde dauern",
  qualityGenerateConfirm: "Erstellen",
  qualityInsufficientSpace: "Nicht genug freier Speicher (mindestens {required} nötig, {free} frei)",
  qualityGenerated: "{quality} ist fertig",
  qualitySwitch: "Wechseln",
  qualityStallSuggestion: "Die Wiedergabe stockt immer wieder. Zu {quality} wechseln?",
  qualityVariantUnavailable: "Die {quality}-Datei ist nicht verfügbar; zurück zum Original gewechselt",
  qualityUnavailableCloud: "Für Cloud-Videos noch nicht verfügbar",
  qualityUnavailableMount: "Für eingebundene Ordner noch nicht verfügbar",
  qualityUnavailableFfmpeg: "ffmpeg wurde nicht gefunden",
  qualityUnavailableSourceMissing: "Die Originaldatei fehlt",
  qualityUnavailableResolution: "Die Originalauflösung ist unbekannt",
  qualityUnavailableNotLocal: "Nur für Videos auf diesem Server",
  qualityBusyRenaming: "Dateien werden umbenannt; bitte gleich erneut versuchen",
  qualityGenerateRequestFailed: "{quality} konnte nicht gestartet werden",
  qualityDeleteFailed: "Die {quality}-Datei konnte nicht gelöscht werden",
  qualityCancelFailed: "Die Erstellung von {quality} konnte nicht abgebrochen werden",
  qualityAdded: "Hinzugefügt",
  qualityMayNotPlay: "Lässt sich in diesem Browser eventuell nicht abspielen",
  qualityAddedUnplayable: "Die hinzugefügte {quality}-Version konnte nicht abgespielt werden; zurück zum Original gewechselt",
  videoSourcesTitle: "Videoversionen",
  videoSourcesDescription: "Füge weitere Dateien dieses Videos hinzu, etwa mit anderer Auflösung oder anderem Codec. Im Qualitätsmenü des Players kann zu ihnen gewechselt werden. Beim erneuten Herunterladen bleiben sie erhalten; beim Löschen des Videos werden sie mitgelöscht.",
  videoSourcesEmpty: "Noch keine Versionen hinzugefügt",
  videoSourcesAdd: "Version hinzufügen",
  videoSourcesChecking: "Datei wird geprüft...",
  videoSourcesAdded: "Version hinzugefügt",
  videoSourcesRemove: "Version entfernen",
  videoSourcesRemoveConfirm: "\"{name}\" vom Server löschen? Das kann nicht rückgängig gemacht werden.",
  videoSourcesMissing: "Datei fehlt",
  videoSourcesDurationDiffers: "Die Länge weicht vom Original ab",
  videoSourcesInvalid: "Diese Datei ist kein unterstütztes Video",
  videoSourcesExists: "Diese Datei wurde bereits hinzugefügt",
  videoSourcesAddFailed: "Die Version konnte nicht hinzugefügt werden",
  videoSourcesRemoveFailed: "Die Version konnte nicht entfernt werden",

  // Multi-instance federation
  federationTitle: "Instanzübergreifende Mediathek",
  federationDescription: "Verbinde mehrere MyTube-Server: Gib anderen Instanzen Lesezugriff auf diese Mediathek und lies ihre Mediatheken von hier aus.",
  federationHelpToggle: "So funktioniert es",
  federationHelpStepsTitle: "Erste Schritte",
  federationHelpStep1: "Wähle auf der Instanz, deren Videos du teilen möchtest, unter „{section}“ die Option „{action}“ und kopiere den Schlüssel. Er wird nur einmal angezeigt.",
  federationHelpStep2: "Wähle auf der Instanz, auf der du schaust, unter „{section}“ die Option „{action}“ und gib die Adresse der anderen Instanz sowie den Schlüssel ein. Verwende eine Adresse, die dieser Server erreicht, etwa ihre Adresse im lokalen Netz.",
  federationHelpStep3: "Ihre Videos werden etwa einmal pro Minute hierher synchronisiert und erscheinen in deiner Mediathek, gekennzeichnet mit ihrer Herkunftsinstanz.",
  federationHelpNotesTitle: "Gut zu wissen",
  federationHelpNoteOwner: "Videos anderer Instanzen sehen nur Administratoren. Ist „{setting}“ aus, sieht sie jeder, der diese Instanz öffnen kann. Hier sind sie schreibgeschützt: Bearbeiten, Bewerten oder Löschen geschieht auf ihrer eigenen Instanz.",
  federationHelpNoteNetwork: "Beide Instanzen brauchen eine MyTube-Version mit dieser Funktion. Adressen im lokalen Netz dürfen http verwenden, Adressen im Internet müssen https verwenden.",
  federationHelpNoteBackup: "Sichere zusammen mit der Datenbank den Schlüssel, der gespeicherte Zugriffsschlüssel schützt: den Wert von MYTUBE_FEDERATION_KEY, falls gesetzt, sonst federation.key im Datenverzeichnis. Ohne ihn lassen sich die gespeicherten Schlüssel verbundener Instanzen nicht lesen.",
  federationHelpGuide: "Vollständige Anleitung lesen",
  federationThisInstance: "Diese Instanz",
  federationInstanceId: "Instanz-ID",
  federationCopy: "Kopieren",
  federationResetIdentity: "Identität zurücksetzen",
  federationResetIdentityTitle: "Identität dieser Instanz zurücksetzen?",
  federationResetIdentityMessage: "Nur für eine Kopie einer anderen, weiterlaufenden Installation. Diese Instanz erhält eine neue ID, und alle von ihr ausgegebenen Zugangsschlüssel werden widerrufen; andere Instanzen brauchen neue Schlüssel.",
  federationResetIdentityDone: "Identität zurückgesetzt; {count} Zugangsschlüssel widerrufen",
  federationTokensTitle: "Zugriff für andere Instanzen",
  federationTokensDescription: "Gib einem anderen MyTube-Server einen Zugangsschlüssel, damit er diese Mediathek lesen kann. Jeder Schlüssel gilt nur für eine Instanz.",
  federationCreateToken: "Zugangsschlüssel ausgeben",
  federationNoTokens: "Noch keine Zugangsschlüssel ausgegeben.",
  federationTokenLabel: "Bezeichnung",
  federationTokenScopes: "Berechtigungen",
  federationScopeLibrary: "Mediathek durchsuchen",
  federationScopeMedia: "Medien abspielen",
  federationVisibility: "Ausgeblendete Videos",
  federationVisibilityPublic: "Nur sichtbare Videos",
  federationVisibilityOwner: "Einschließlich ausgeblendeter Videos",
  federationExpiry: "Läuft ab",
  federationExpiryDays: "In {days} Tagen",
  federationTokenStatusActive: "Aktiv",
  federationTokenStatusSuspended: "Bestätigung ausstehend",
  federationTokenStatusExpired: "Abgelaufen",
  federationTokenStatusRevoked: "Widerrufen",
  federationTokenBoundTo: "Verwendet von Instanz {instanceId}",
  federationTokenUnused: "Noch nicht verwendet",
  federationTokenLastUsed: "zuletzt verwendet {time}",
  federationTokenSuspendedHint: "Dieser Schlüssel kam mit einer Datenbankwiederherstellung zurück. Setze ihn fort, wenn er weiter gelten soll, oder ersetze ihn.",
  federationRotate: "Schlüssel ersetzen",
  federationRotateConfirm: "Diesen Zugangsschlüssel ersetzen? Der aktuelle Schlüssel funktioniert sofort nicht mehr; gib den neuen an die andere Instanz weiter.",
  federationRevoke: "Widerrufen",
  federationRevokeConfirm: "Diesen Zugangsschlüssel widerrufen? Die andere Instanz verliert sofort den Zugriff.",
  federationDeleteTokenConfirm: "Diesen Zugangsschlüssel löschen? Er funktioniert sofort nicht mehr und kann nicht wiederhergestellt werden.",
  federationCredentialTitle: "Zugangsschlüssel jetzt kopieren",
  federationCredentialWarning: "Der Schlüssel wird nur dieses eine Mal angezeigt. Füge ihn in die Einstellungen der anderen Instanz ein.",
  federationCredentialCopied: "Zugangsschlüssel kopiert",
  federationCopyFailed: "Kopieren fehlgeschlagen. Markiere den Text und kopiere ihn manuell.",
  federationFromInstance: "Von {name}",
  federationItemStale: "{name} war bei der letzten Synchronisierung nicht erreichbar, daher ist dies möglicherweise veraltet.",
  federationItemOffline: "{name} antwortet gerade nicht, daher kann dieses Video nicht abgespielt werden.",
  federationPeersTitle: "Verbundene Instanzen",
  federationPeersDescription: "Verbinde dich mit einem anderen MyTube-Server über einen Zugangsschlüssel, den er ausgegeben hat. Seine Videos werden hierher synchronisiert und sind vorerst nur für dich sichtbar.",
  federationAddPeer: "Instanz verbinden",
  federationNoPeers: "Noch keine Instanzen verbunden.",
  federationPeerUrl: "Adresse",
  federationPeerUrlHint: "Eine Adresse, die dieser Server erreicht, zum Beispiel http://192.168.1.20:5556. Die Anfragen kommen von diesem Server, nicht von deinem Browser. Adressen im Internet müssen https verwenden.",
  federationPeerCredential: "Zugangsschlüssel",
  federationPeerAdded: "Instanz verbunden; wird synchronisiert",
  federationPeerStatusPending: "Wartet auf Synchronisierung",
  federationPeerStatusOk: "Synchronisiert",
  federationPeerStatusError: "Synchronisierung fehlgeschlagen; zuletzt synchronisierte Videos werden angezeigt",
  federationPeerStatusCredentialRejected: "Zugangsschlüssel abgelehnt",
  federationPeerStatusCredentialMissing: "Zugangsschlüssel nicht verfügbar",
  federationPeerStatusIdentityMismatch: "Andere Instanz unter dieser Adresse",
  federationPeerStatusIncompatible: "Aktualisierung nötig",
  federationPeerDisabled: "Deaktiviert",
  federationPeerLan: "Lokales Netzwerk",
  federationPeerEnabled: "Aktiviert",
  federationPeerLastSync: "zuletzt synchronisiert {time}",
  federationPeerNeverSynced: "nie synchronisiert",
  federationSyncNow: "Jetzt synchronisieren",
  federationSyncDone: "{name} synchronisiert",
  federationSyncFailed: "Synchronisierung von {name} fehlgeschlagen: {error}",
  federationReplaceCredential: "Zugangsschlüssel ersetzen",
  federationReplaceCredentialDone: "Zugangsschlüssel ersetzt; wird synchronisiert",
  federationRemovePeerConfirm: "{name} entfernen? Von dort synchronisierte Videos werden hier entfernt; auf {name} wird nichts gelöscht.",
  federationRemovePeerDone: "{name} und {count} synchronisierte Videos entfernt",
  federationActionFailed: "Aktion fehlgeschlagen: {error}",
  federationLoadError: "Die Einstellungen für mehrere Instanzen konnten nicht geladen werden.",

};
