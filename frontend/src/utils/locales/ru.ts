export const ru = {
  // Author avatar management
  authorAvatarSourceFetch: "Загрузить заново из источника",
  authorAvatarSourceChannel: "Канал источника",
  authorAvatarSourceUnavailable: "Адрес канала недоступен. Выберите локальное изображение.",
  authorAvatarSourceError: "Не удалось получить аватар. Текущий не изменён. Проверьте подключение, cookie или настройки платформы.",
  authorAvatarSourcePreview: "Предпросмотр нового изображения. Сохраните для замены аватара; восстановление использует исходный кеш.",
  authorAvatarSourceHint: "Получение создаёт предпросмотр. Аватар меняется только после сохранения.",
  authorAvatarTitle: "Аватар автора",
  authorAvatarChange: "Изменить аватар",
  authorAvatarSet: "Задать аватар",
  authorAvatarScope: "Обновить аватар «{author}» для {count} видео.",
  authorAvatarMultipleSources: "В этой группе несколько источников. Аватар применяется ко всем.",
  authorAvatarMove: "Перетащите изображение или используйте стрелки для обрезки.",
  authorAvatarZoom: "Масштаб",
  authorAvatarCenter: "По центру",
  authorAvatarSmall: "Маленькое изображение может выглядеть размытым.",
  authorAvatarCustom: "Свой аватар",
  authorAvatarAuto: "Автоматически загруженный аватар",
  authorAvatarNone: "Аватар не задан",
  authorAvatarRestoring: "Выбран аватар по умолчанию. Сохраните изменения.",
  authorAvatarRestore: "Вернуть аватар по умолчанию",
  authorAvatarSave: "Сохранить аватар",
  authorAvatarSaved: "Аватар автора сохранён",
  authorAvatarLoadError: "Не удалось загрузить данные автора.",
  authorAvatarSaveError: "Не удалось подтвердить сохранение. Текущее состояние загружено заново. Можно повторить попытку.",
  authorAvatarFormatHint: "JPEG, PNG или WebP · до 5 MiB · без анимации",
  authorAvatarFormatError: "Выберите корректное статичное изображение JPEG, PNG или WebP до 5 MiB.",
  authorAvatarDimensionsError: "Не более 8192 пикселей по стороне и 16 мегапикселей.",
  authorAvatarUploadHint: "Сохраняется отдельно для всех видео этого автора.",
  authorAvatarNewAuthor: "Новый автор",
  authorAvatarPending: "Предпросмотр — сохраните для применения",

  // Bulk video organization
  bulkInvalidVideos: "Теги повреждены у {count} выбранных видео. Видео не изменены. Исключите эти видео, чтобы продолжить, или исправьте теги.",
  bulkRemoveInvalid: "Исключить повреждённые видео",
  bulkRequestNotSent: "Не удалось отправить запрос. Видео не изменены. Повторите попытку.",
  bulkSelectVideos: "Выбрать видео",
  bulkExitSelection: "Завершить выбор",
  bulkSelectedCount: "Выбрано: {count}",
  bulkSelectPage: "Все",
  bulkSelectPageDescription: "Все видео на текущей странице",
  bulkSelectResults: "Выбрать результаты ({count})",
  bulkClearSelection: "Сбросить",
  bulkSelectionLimit: "Select up to 500 videos. Narrow the filter or select videos individually.",
  bulkTagsTitle: "Add tags to {count} videos",
  bulkTagsHint: "Existing tags are preserved. Only the selected tags will be added.",
  bulkTagsValidation: "Add 1–20 tags, up to 80 characters each. Press Enter to add a tag.",
  bulkCollectionTitle: "Add {count} videos to a collection",
  bulkCollectionHint: "Existing collection memberships and video file locations are preserved.",
  bulkExistingCollection: "Существующая коллекция",
  bulkNewCollection: "Новая коллекция",
  bulkCollectionNameHint: "1–200 characters; no filesystem-reserved characters.",
  bulkAddToCollection: "Добавить в коллекцию",
  bulkSelectVideo: "Выбрать {title}",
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
  autoDelete: "Автоудаление",
  autoDeleteDescription:
    "Автоматически удаляет загруженные видео после того, как они пробыли в вашей библиотеке заданное число дней. По умолчанию отключено. Заблокируйте отдельные видео, чтобы защитить их.",
  autoDeleteInterval: "Удалять через",
  autoDeleteIntervalHelp: "Видео старше этого срока удаляются безвозвратно.",
  autoDeleteIntervalError: "Введите целое число дней (1–3650).",
  autoDeleteHowItWorks: "Как работает автоудаление",
  autoDeleteHowItWorksScan:
    "Каждый день в 03:00 (по времени сервера) MyTube сканирует вашу библиотеку.",
  autoDeleteHowItWorksDelete:
    "Любое видео, добавленное в вашу библиотеку раньше, чем указанный выше интервал, удаляется безвозвратно — его файл, миниатюра и субтитры удаляются, а история и отслеживание загрузок помечаются как удалённые, точно так же, как при ручном удалении. («Добавлено» — это когда оно попало в MyTube, а не исходная дата загрузки видео.)",
  autoDeleteHowItWorksLock:
    "Заблокированное вами видео (кнопка блокировки в плеере и на карточках видео) никогда не удаляется автоматически никаким правилом, независимо от возраста. Новые загрузки изначально разблокированы.",
  autoDeleteHowItWorksDisable:
    "Отключение немедленно останавливает эту общебиблиотечную политику автоудаления, включая активное сканирование при следующей проверке безопасности по каждому видео. Отдельная политика хранения подписки по-прежнему может удалять разблокированные видео; заблокируйте видео, чтобы защитить его от любого автоматического правила.",
  autoDeleteHowItWorksDowntime:
    "Если сервер был выключен в 03:00, сканирование запустится вскоре после следующего запуска.",
  lockVideo: "Заблокировать (защитить от автоудаления)",
  unlockVideo: "Разблокировать (разрешить автоудаление)",
  videoLocked: "Видео заблокировано — защищено от автоудаления",
  videoUnlocked: "Видео разблокировано",
  manage: "Управление",
  settings: "Настройки",
  logout: "Выйти",
  pleaseEnterUrlOrSearchTerm:
    "Пожалуйста, введите URL видео или поисковый запрос",
  unexpectedErrorOccurred:
    "Произошла непредвиденная ошибка. Пожалуйста, попробуйте снова.",
  uploadVideo: "Загрузить видео",
  enterUrlOrSearchTerm: "Введите URL видео или поисковый запрос",
  enterSearchTerm: "Введите поисковый запрос",
  manageVideos: "Управление видео",
  instruction: "Инструкция",


  // Home
  pasteUrl: "Вставьте URL видео или коллекции",
  download: "Скачать",
  search: "Поиск",
  recentDownloads: "Недавние загрузки",
  noDownloads: "Загрузок пока нет",
  downloadStarted: "Загрузка началась",
  downloadFailed: "Ошибка загрузки",
  downloadSuccess: "Загрузка успешно началась",
  downloadAudioOnly: "Скачивать только звук",
  downloadAudioOnlyHint: "Сохраняет только звуковую дорожку (без видео).",
  audioFormat: "Формат загрузки только аудио",
  audioFormatM4a: "M4A",
  audioFormatMp3: "MP3",
  audioFormatOpus: "Opus",
  confirmDownloadAllPlaylists:
    "Скачать все плейлисты с этого канала? Для каждого плейлиста будет создана коллекция.",
  downloadAll: "Скачать все",
  loadingVideos: "Загрузка видео...",
  searchResultsFor: "Результаты поиска для",
  fromYourLibrary: "Из вашей библиотеки",
  noMatchingVideos: "В вашей библиотеке нет подходящих видео.",
  fromYouTube: "С YouTube",
  loadingYouTubeResults: "Загрузка результатов YouTube...",
  noYouTubeResults: "Результаты YouTube не найдены",
  fromBilibili: "С Bilibili",
  loadingBilibiliResults: "Загрузка результатов Bilibili...",
  noBilibiliResults: "Результаты Bilibili не найдены",
  bilibiliSearchFailed: "Поиск видео Bilibili не удался. Повторите попытку или проверьте сеть и настройки прокси. Остальные результаты остаются доступны.",
  bilibiliSearchRiskControlled: "Bilibili требует проверку безопасности, поэтому поиск видео временно недоступен. Попробуйте обновить cookie Bilibili в настройках и повторить поиск. Остальные результаты остаются доступны.",
  noVideosYet: "Видео пока нет. Отправьте URL видео, чтобы скачать первое!",
  views: "просмотров",


  // Settings
  general: "Общие",
  videoListAndSearch: "Списки видео и поиск",
  security: "Безопасность",
  videoDefaults: "Настройки плеера по умолчанию",
  downloadSettings: "Настройки загрузки",

  // Settings Categories
  interfaceDisplay: "Интерфейс и отображение",
  videoPlayback: "Воспроизведение видео",
  downloadsFiles: "Загрузки и файлы",
  libraryStorage: "Библиотека и хранилище",
  securityAccess: "Безопасность и доступ",
  integrationsAdvanced: "Интеграции и дополнительно",
  fileOrganization: "Организация файлов",
  language: "Язык",
  websiteName: "Название веб-сайта",
  websiteNameHelper: "{current}/{max} символов (По умолчанию: {default})",
  appIcon: "Значок приложения",
  appIconDescription: "Заменяет значок вкладки браузера, значок на главном экране и логотип в шапке. Используйте квадратное изображение 512 × 512 или больше; изображения другой формы обрезаются по центру.",
  appIconCustom: "Свой",
  appIconDefault: "По умолчанию",
  uploadAppIcon: "Загрузить изображение",
  restoreDefaultAppIcon: "Вернуть по умолчанию",
  confirmRestoreDefaultAppIcon: "Удалить загруженный значок и вернуть значок MyTube?",
  appIconInvalidFile: "Выберите изображение PNG, JPEG или WebP размером до 5 MiB.",
  theme: "Тема",
  themeLight: "Всегда светлая",
  themeDark: "Всегда темная",
  themeSystem: "Как в системе",
  showThemeButtonInHeader: "Показывать кнопку темы в заголовке",
  showAudioDownloadButton: "Показывать кнопку скачивания звука",
  tmdbApiKey: "Ключ API TMDB",
  tmdbApiKeyHelper:
    "Ключ API TheMovieDB для получения метаданных и постеров фильмов/сериалов. Получите свой ключ на https://www.themoviedb.org/settings/api",
  testTmdbCredential: "Проверить учетные данные",
  tmdbCredentialMissing: "Сначала введите учетные данные TMDB.",
  tmdbCredentialValid: "Учетные данные TMDB действительны.",
  tmdbCredentialTestFailed: "Не удалось проверить учетные данные TMDB.",
  tmdbCredentialValidApiKey: "Ключ API TMDB действителен.",
  tmdbCredentialValidReadAccessToken:
    "Read Access Token TMDB действителен.",
  tmdbCredentialInvalid:
    "Учетные данные TMDB недействительны. Проверьте, что это действительный API-ключ или Read Access Token.",
  tmdbCredentialRequestFailed:
    "Не удалось подключиться к TMDB. Повторите попытку.",
  mountDirectories: "Подключенные директории",
  mountDirectoriesPlaceholder:
    "Введите подключенные директории (по одной на строку)\nПример:\n/mnt/media1\n/mnt/media2",
  mountDirectoriesHelper:
    "Введите директории, где хранятся видеофайлы, по одной директории на строку",
  mountDirectoriesEmptyError:
    "Пожалуйста, введите хотя бы одну подключенную директорию",
  infiniteScroll: "Бесконечная прокрутка",
  infiniteScrollDisabled: "Отключено, когда включена бесконечная прокрутка",
  maxVideoColumns: "Максимальное количество колонок видео (Главная страница)",
  videoColumns: "Колонки видео (Главная страница)",
  columnsCount: "{count} колонок",
  enableLogin: "Включить защиту входа",
  loginSection: "Вход",
  allowPasswordLogin: "Разрешить вход по паролю",
  allowPasswordLoginHelper:
    "При отключении вход по паролю недоступен. Для отключения входа по паролю необходимо иметь хотя бы один ключ доступа.",
  allowPasswordLoginHttpsOnlyHelper:
    "Чтобы отключить вход по паролю, откройте эту страницу по HTTPS или на localhost. Вход только по ключу доступа требует безопасного источника.",
  allowResetPassword: "Разрешить сброс пароля",
  allowResetPasswordHelper:
    "При отключении кнопка сброса пароля не будет отображаться на странице входа, а API сброса пароля будет заблокирована.",
  enableApiKeyAuth: "Включить аутентификацию по API-ключу",
  apiKeyAuthHelper:
    "При включении API-запросы могут быть авторизованы с помощью X-API-Key без сеанса входа.",
  apiKey: "API-ключ",
  refreshApiKey: "Обновить",
  refreshApiKeyTitle: "Обновить API-ключ",
  refreshApiKeyConfirm: "Генерация нового API-ключа сделает текущий недействительным. Все клиенты, использующие старый ключ, должны быть обновлены после сохранения.",
  copyApiKey: "Копировать",
  apiKeySaveHint: "Сохраните настройки, чтобы активировать изменения API-ключа.",
  apiKeyCopied: "API-ключ скопирован в буфер обмена",
  apiKeyCopyFailed: "Не удалось скопировать API-ключ. Пожалуйста, скопируйте его вручную.",
  password: "Пароль",
  enterPassword: "Введите пароль",
  togglePasswordVisibility: "Показать/скрыть пароль",
  passwordHelper:
    "Оставьте пустым, чтобы сохранить текущий пароль, или введите новый для изменения",
  passwordSetHelper: "Установите пароль для доступа к приложению",
  adminPasswordRequiredForLogin: "Задайте пароль администратора, прежде чем включать вход.",
  adminPasswordRetiredDefault: "Старый пароль администратора по умолчанию 123 больше не работает. Задайте новый пароль администратора в настройках или, если не удаётся войти, с помощью скрипта reset-password.",
  adminPasswordRetiredDefaultNotAllowed: "123 был старым паролем администратора по умолчанию, его нельзя использовать.",
  autoPlay: "Автовоспроизведение видео при загрузке",
  autoLoop: "Автоповтор видео",
  maxConcurrent: "Макс. одновременных загрузок",
  maxConcurrentDescription:
    "Ограничивает количество одновременных загрузок, включая обычные загрузки и задачи непрерывной подписки.",
  autoRetry: "Автоповтор",
  autoRetryDescription:
    "Автоматически ставит неудачные загрузки на повтор через фиксированную задержку.",
  retryTimes: "Количество повторов",
  retryTimesDescription:
    "Выберите, сколько раз система будет повторно пытаться выполнить неудачную задачу.",
  retryInterval: "Интервал повтора",
  retryIntervalDescription:
    "Выберите, сколько времени система ждёт перед повторной попыткой неудачной задачи.",
  dontSkipDeletedVideo: "Не пропускать удаленные видео",
  dontSkipDeletedVideoDescription:
    "При включении видео со статусом удалено будут автоматически перезагружены вместо пропуска.",
  mediaServerExportMode: "Экспорт sidecar-файлов для медиасервера",
  mediaServerExportModeDescription:
    "Записывает NFO sidecar-файлы в стиле Kodi и псевдонимы изображений рядом с видео для Emby, Jellyfin и Plex. Лучший результат дает шаблон именования с папками сериала и сезона.",
  mediaServerExportModeOff: "Выключено",
  mediaServerExportModeNfo: "Записывать NFO sidecar-файлы",
  mediaServerExportModeNfoAndSourceJson:
    "Записывать NFO + JSON метаданных источника",
  mediaServerExportModeOffDescription:
    "Do not generate new sidecars for future downloads. You can still clean up files that MyTube generated earlier.",
  mediaServerExportCleanupHint:
    "Current mode only cleans up previously generated sidecar files and will not generate new ones.",
  mediaServerExportRecommendedLayoutWarning:
    "Текущий предпросмотр структуры имен еще не оптимален для ТВ-библиотеки. Emby, Jellyfin и Plex лучше всего работают с папками сериала и подпапками Season XX.",
  mediaServerExportRebuild:
    "Пересобрать sidecar-файлы медиасервера",
  mediaServerExportRebuildConfirmTitle:
    "Пересобрать sidecar-файлы медиасервера?",
  mediaServerExportRebuildConfirmBody:
    "Это перезапишет управляемые MyTube sidecar-файлы NFO, исходный JSON и изображения для существующих локальных видео. Ручные изменения в сгенерированных sidecar-файлах могут быть перезаписаны.",
  mediaServerExportRebuildError:
    "Не удалось пересобрать sidecar-файлы медиасервера.",
  mediaServerExportRebuildRunning:
    "Пересборка sidecar-файлов медиасервера",
  mediaServerExportRebuildComplete:
    "Пересборка sidecar-файлов медиасервера завершена",
  mediaServerExportRebuildSummary:
    "{succeeded} обновлено, {skipped} пропущено, {failed} с ошибкой.",
  mediaServerExportRebuildDisabledOff:
    "Выберите режим экспорта NFO перед пересборкой sidecar-файлов.",
  mediaServerExportRebuildDisabledRunning:
    "Пересборка sidecar-файлов медиасервера уже выполняется.",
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
    "Также удалено осиротевших вспомогательных файлов: {count}.",
  mediaServerExportActiveDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are active.",
  mediaServerExportQueuedDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are queued.",
  mediaServerExportUnsupportedModeError:
    "The selected media server export mode is not supported.",
  mediaServerExportCleanupUnsupportedModeError:
    "This server version does not support cleanup while media server sidecar export is off.",
  liveTranslation: "Живой перевод аудио",
  liveTranslationDescription: "Передаёт звук текущего видео в Gemini Live Translation и воспроизводит переведённую речь с живыми субтитрами. Во время работы звук видео отправляется в API Gemini от Google.",
  enableLiveTranslation: "Включить живой перевод аудио",
  liveTranslationOriginalAudioWithSubtitles: "Оригинальный звук и переведённые субтитры",
  liveTranslationOriginalAudioWithSubtitlesDescription:
    "Сохранять оригинальный звук видео и показывать переведённые субтитры без воспроизведения переведённой речи.",
  liveTranslationApiKey: "Ключ API Gemini",
  liveTranslationApiKeyConfigured: "Ключ API настроен",
  liveTranslationApiKeyReplaceHelper: "Ключ API настроен. Введите новый ключ, чтобы заменить его, или оставьте поле пустым, чтобы сохранить текущий ключ.",
  liveTranslationClearApiKey: "Очистить ключ",
  liveTranslationModel: "Модель живого перевода",
  liveTranslationSourceLanguage: "Исходный язык",
  liveTranslationTargetLanguage: "Целевой язык",
  liveTranslationSourceAuto: "Автоопределение",
  liveTranslationTargetRequired: "Требуется целевой язык.",
  liveTranslationSettingsSaved: "Настройки живого перевода сохранены.",
  liveTranslationDocumentation: "Документация Gemini Live Translation",
  liveTranslate: "Живой перевод",
  stopLiveTranslation: "Остановить живой перевод",
  liveTranslationConnecting: "Подключение…",
  liveTranslationTranslatingTo: "Перевод на {language}",
  liveTranslationPaused: "Приостановлено",
  liveTranslationRetry: "Повторить",
  liveTranslationUnavailable: "Живой перевод сейчас недоступен.",
  liveTranslationUnsupportedBrowser: "Этот браузер не поддерживает живой перевод.",
  liveTranslationInsecureContext: "Для живого перевода требуется защищённое соединение (HTTPS или localhost).",
  liveTranslationAudioCaptureBlocked: "Живой перевод недоступен для источника звука этого видео.",
  liveTranslationAdminRequiredPlayer: "Для живого перевода требуется учётная запись администратора.",
  liveTranslationApiKeyMissingPlayer: "Живой перевод не настроен. Добавьте ключ API Gemini в настройках.",
  liveTranslationErrorGeneric: "Ошибка живого перевода. Попробуйте ещё раз.",
  liveTranslationErrorRequiresNormalSpeed: "Для живого перевода требуется скорость воспроизведения 1x.",
  liveTranslationErrorTicket: "Не удалось запустить сеанс живого перевода. Попробуйте ещё раз.",
  liveTranslationErrorCaptureFailed: "Не удалось захватить звук этого видео.",
  liveTranslationErrorConnection: "Не удалось подключиться к службе перевода. Попробуйте ещё раз.",
  liveTranslationErrorWebSocket: "Не удалось установить соединение для живого перевода. Если сайт работает за обратным прокси, убедитесь, что он передаёт WebSocket-запросы (Upgrade) для /api/live-translation/ws.",
  liveTranslationErrorRateLimited: "Служба перевода занята. Повторите попытку чуть позже.",
  liveTranslationErrorSessionTimeout: "Сеанс живого перевода достиг ограничения по времени. Его можно перезапустить.",
  liveTranslationErrorTooManySessions: "Слишком много активных сеансов живого перевода. Повторите попытку чуть позже.",
  preferredAudioLanguage: "Предпочитаемый язык аудио",
  preferredAudioLanguageDescription:
    "При наличии мультиаудио на YouTube будет предпочитаться эта языковая дорожка.",
  preferredAudioLanguageDefault: "По умолчанию",
  preferredAudioLanguage_en: "Английский",
  preferredAudioLanguage_zh: "Китайский",
  preferredAudioLanguage_ja: "Японский",
  preferredAudioLanguage_ko: "Корейский",
  preferredAudioLanguage_es: "Испанский",
  preferredAudioLanguage_fr: "Французский",
  preferredAudioLanguage_de: "Немецкий",
  preferredAudioLanguage_pt: "Португальский",
  preferredAudioLanguage_ru: "Русский",
  preferredAudioLanguage_ar: "Арабский",
  preferredAudioLanguage_hi: "Хинди",
  preferredAudioLanguage_it: "Итальянский",
  preferredAudioLanguage_nl: "Голландский",
  preferredAudioLanguage_pl: "Польский",
  preferredAudioLanguage_tr: "Турецкий",
  preferredAudioLanguage_vi: "Вьетнамский",
  preferredVideoResolution: "Предпочитаемое разрешение видео",
  preferredVideoResolutionDescription: "Задаёт верхнюю границу разрешения при скачивании. yt-dlp выбирает лучший поток с этой высотой или ниже, благодаря чему серии в коллекции не скатываются вразнобой к низкому разрешению. Собственная конфигурация yt-dlp имеет приоритет.",
  preferredVideoResolutionAuto: "Автоматически (лучшее доступное)",
  preferredVideoResolutionStrict: "Строго соблюдать предел разрешения",
  preferredVideoResolutionStrictDescription: "Если включено, серия, для которой нет потока в пределах ограничения, завершается с ошибкой вместо скачивания в более высоком разрешении. Оставьте выключенным, чтобы считать разрешение мягким предпочтением.",
  defaultVideoCodec: "Предустановка формата загрузки",
  defaultVideoCodecDescription:
    "Выберите поведение формата по умолчанию для новых загрузок. Авто использует качественные настройки MyTube. Лучшая совместимость предпочитает видео H.264 с выводом MP4/M4A. Лучшее качество предпочитает VP9/WebM. Это предпочтение с резервными вариантами; пользовательские настройки формата yt-dlp его переопределяют.",
  defaultVideoCodecDefault: "Авто (по умолчанию MyTube)",
  defaultVideoCodec_h264: "Лучшая совместимость (H.264 / MP4)",
  defaultVideoCodec_h265: "Расширенный: H.265 (HEVC / MP4)",
  defaultVideoCodec_av1: "Расширенный: AV1 (MP4)",
  defaultVideoCodec_vp9: "Лучшее качество (VP9 / WebM)",
  preferredVideoContainer: "Итоговый контейнер",
  preferredVideoContainerDescription:
    "Выберите контейнер для сохранённого файла после объединения потоков yt-dlp. Авто сохраняет поведение предустановки и является самым безопасным. MP4/WebM должны соответствовать выбранной предустановке кодека; MKV лучше подходит для смешанных кодеков и медиасерверов, но может не воспроизводиться напрямую в браузерах. Пользовательский yt-dlp merge-output-format переопределяет эту настройку.",
  preferredVideoContainer_auto: "Авто (следовать предустановке)",
  preferredVideoContainer_mp4: "MP4",
  preferredVideoContainer_webm: "WebM",
  preferredVideoContainer_mkv: "MKV",
  saveSettings: "Сохранить настройки",
  saving: "Сохранение...",
  backToManage: "Назад к управлению",
  settingsSaved: "Настройки успешно сохранены",
  settingsLoadFailed:
    "Не удалось загрузить настройки. Проверьте подключение к серверу и повторите попытку.",
  unsavedChanges: "Есть несохранённые изменения",
  restoredUnsavedChanges:
    "Ваши предыдущие изменения не были сохранены и снова показаны здесь. Сохраните их или отмените, чтобы вернуться к сохранённым настройкам.",
  discardChanges: "Отменить изменения",
  settingsSaveBlocked:
    "Сохранение невозможно, пока не исправлены ошибки в разделе:",
  settingsFailed: "Не удалось сохранить настройки",
  debugMode: "Режим отладки",
  debugModeDescription:
    "Действует только в этом браузере и применяется сразу.",
  debugModeToggle: "Показывать отладочные сообщения в консоли браузера",
  telegramNotifications: "Функции Telegram",
  telegramNotificationsDescription:
    "Используйте Telegram Bot, чтобы добавлять ссылки в очередь загрузки или получать уведомления о завершении загрузок.",
  telegramEnabled: "Включить функции Telegram",
  telegramBotToken: "Токен бота",
  telegramBotTokenHelper: "Создайте бота через @BotFather в Telegram, чтобы получить токен.",
  telegramChatId: "ID чата",
  telegramChatIdHelper: "Отправьте сообщение @RawDataBot в Telegram, чтобы узнать ваш ID чата.",
  telegramDownloadEnabled: "Разрешить загрузку ссылок из Telegram",
  telegramNotifyOnSuccess: "Уведомлять при успехе",
  telegramNotifyOnFail: "Уведомлять при ошибке",
  telegramUseProxy: "Использовать прокси для бота",
  telegramUseProxyDescription:
    "Подключается к Telegram через прокси из конфигурации yt-dlp, даже если он применяется только к YouTube.",
  twitchSubscriptions: "Подписки Twitch",
  twitchSettingsDescription:
    "MyTube проверяет каналы Twitch, на которые вы подписаны, на наличие новых VOD и скачивает их после публикации в Twitch.",
  twitchClientId: "Идентификатор клиента Twitch",
  twitchClientSecret: "Секрет клиента Twitch",
  twitchSubscriptionCredentialsHelper:
    "Клиентские данные Twitch необязательны. Без них MyTube переключается на опрос через yt-dlp в best-effort режиме, но с ними определение канала работает надежнее.",
  twitchSubscriptionDescription:
    "MyTube будет проверять этот канал Twitch на наличие новых VOD и загружать их после публикации на Twitch.",
  twitchSubscriptionCredentialsMissing:
    "Не удалось оформить подписку Twitch. Клиентские данные необязательны, но рекомендуются для более надежных подписок на каналы.",
  twitchSubscriptionVodsOnly:
    "MyTube загружает VOD Twitch после их публикации. Захват прямых эфиров в этой версии не поддерживается.",
  twitchClientHelpLink: "Как получить Twitch Client ID и Secret",
  twitchClientHelpTitle: "Получить Twitch Client ID и Secret",
  twitchClientHelpIntro:
    "Сначала нужно создать приложение Twitch в консоли разработчика Twitch.",
  twitchClientHelpStep1:
    "Откройте консоль разработчика Twitch и войдите под своей учетной записью Twitch.",
  twitchClientHelpStep2: "Создайте новое приложение для MyTube.",
  twitchClientHelpStep3:
    "Укажите OAuth Redirect URL. Если вы используете только серверные подписки, достаточно значения вроде http://localhost.",
  twitchClientHelpStep4:
    "После создания приложения скопируйте Client ID со страницы сведений о приложении.",
  twitchClientHelpStep5:
    "Создайте или отобразите Client Secret, затем вставьте оба значения в настройки MyTube.",
  twitchClientHelpSecurity:
    "Храните Client Secret в секрете и не публикуйте его в скриншотах или на публичных страницах.",
  twitchDeveloperConsole: "Консоль разработчика Twitch",
  twitchDeveloperDocs: "Документация для разработчиков Twitch",
  telegramTestButton: "Отправить тестовое сообщение",
  telegramTestSuccess: "Тестовое сообщение успешно отправлено!",
  telegramTestFailed: "Тест не пройден: {error}",
  telegramTestMissingFields: "Пожалуйста, сначала введите токен бота и ID чата.",
  pauseOnFocusLoss: "Пауза при потере фокуса окном",
  // SponsorBlock (issue #555)
  sponsorBlockTitle: "SponsorBlock",
  sponsorBlockDescription: "Пропускает спонсорские вставки и похожие фрагменты в видео с YouTube во время воспроизведения по данным сообщества SponsorBlock. Сервер запрашивает фрагменты у sponsor.ajay.app, отправляя только первые 4 символа хеша ID видео, через прокси, который ваши настройки yt-dlp используют для YouTube. Скачанные файлы никогда не изменяются. Данные о фрагментах: SponsorBlock, CC BY-NC-SA 4.0.",
  sponsorBlockEnable: "Пропускать фрагменты SponsorBlock при воспроизведении (только YouTube)",
  sponsorBlockBilibiliDescription: "Для видео с Bilibili фрагменты берутся из BilibiliSponsorBlock — отдельного проекта сообщества, серверы которого используют и расширения вроде BiliFlashDrop. Сервер MyTube запрашивает их по адресу, указанному ниже, отправляя только первые 4 символа хеша BV ID, через прокси, который ваши настройки yt-dlp используют для Bilibili. Если у видео есть фрагменты, он также один раз спрашивает у Bilibili, какой части видео соответствует файл, чтобы никогда не использовать фрагменты другой части. Категории ниже общие с YouTube.",
  sponsorBlockBilibiliEnable: "Пропускать фрагменты BilibiliSponsorBlock при воспроизведении (только Bilibili)",
  sponsorBlockBilibiliServerUrl: "Сервер BilibiliSponsorBlock",
  sponsorBlockBilibiliServerUrlHelper: "Адрес сервера BilibiliSponsorBlock, например одного из перечисленных в настройках BiliFlashDrop. Пока поле пустое, запросы не выполняются. Что пропускать, решает сервер, поэтому указывайте только тот, которому доверяете.",
  sponsorBlockBilibiliServerUrlInvalid: "Введите адрес http:// или https:// без имени пользователя, пароля, параметров запроса и #.",
  sponsorBlockModeAuto: "Пропускать автоматически",
  sponsorBlockModeManual: "Показывать кнопку пропуска",
  sponsorBlockModeOff: "Выключено",
  sponsorBlockCategorySponsor: "Спонсор",
  sponsorBlockCategorySponsorDescription: "Платная реклама, платные рефералы и прямые объявления.",
  sponsorBlockCategorySelfpromo: "Самореклама / неоплаченная",
  sponsorBlockCategorySelfpromoDescription: "Мерч, пожертвования, Patreon или упоминания других каналов.",
  sponsorBlockCategoryInteraction: "Напоминание о взаимодействии",
  sponsorBlockCategoryInteractionDescription: "Просьбы поставить лайк, подписаться или следить.",
  sponsorBlockCategoryIntro: "Вступление",
  sponsorBlockCategoryIntroDescription: "Заставки, паузы или вступления без содержания.",
  sponsorBlockCategoryOutro: "Концовка / конечные заставки",
  sponsorBlockCategoryOutroDescription: "Титры, конечные заставки и завершающие фрагменты.",
  sponsorBlockCategoryPreview: "Превью / пересказ",
  sponsorBlockCategoryPreviewDescription: "Пересказ прошлых серий или анонс того, что будет дальше.",
  sponsorBlockCategoryHook: "Зацепка / приветствие",
  sponsorBlockCategoryHookDescription: "Озвученные анонсы дальнейшего, приветствия и прощания. Только для видео с YouTube.",
  sponsorBlockCategoryMusicOfftopic: "Немузыкальная часть",
  sponsorBlockCategoryMusicOfftopicDescription: "Части клипа, которые не являются песней.",
  sponsorBlockCategoryFiller: "Отступление / филлер",
  sponsorBlockCategoryFillerDescription: "Отступления и шутки, не нужные для понимания видео. Очень агрессивно: может пропустить то, что вы хотите посмотреть.",
  sponsorBlockSkipped: "Пропущено: {category}",
  sponsorBlockUndo: "Отменить",
  sponsorBlockSkip: "Пропустить: {category}",
  sponsorBlockAutoSkipOn: "Автопропуск SponsorBlock включён на этом устройстве",
  sponsorBlockAutoSkipOff: "Автопропуск SponsorBlock выключен на этом устройстве",
  sponsorBlockDurationMismatch: "Фрагменты не совпадают с длительностью этого файла (возможно, его обрезали при скачивании), поэтому ничего не пропускается.",
  sponsorBlockAttribution: "Данные о фрагментах: SponsorBlock",
  sponsorBlockBilibiliAttribution: "Данные о фрагментах: BilibiliSponsorBlock",
  playFromBeginning: "Всегда перезапускать видео с начала",
  seekControls: "Управление перемоткой",
  seekControlsDescription:
    "Настройте короткий, средний и длинный шаг перемотки. Клавиши со стрелками используют короткий интервал.",
  seekShortInterval: "Короткий интервал",
  seekMediumInterval: "Средний интервал",
  seekLongInterval: "Длинный интервал",
  seekDurationUnit: "Единица",
  seekUnitSeconds: "секунды",
  seekUnitMinutes: "минуты",
  seekUnitHours: "часы",
  seekIntervalRangeError:
    "Введите целую длительность от 1 секунды до 1 часа.",
  seekIntervalOrderError:
    "Короткий интервал должен быть меньше среднего, а средний — меньше длинного.",
  resetSeekIntervals: "Сбросить интервалы перемотки",
  seekBackwardBy: "Перемотать назад на {duration}",
  seekForwardBy: "Перемотать вперёд на {duration}",
  seekDurationSecond: "{count} секунда",
  seekDurationSeconds: "{count} секунд",
  seekDurationMinute: "{count} минута",
  seekDurationMinutes: "{count} минут",
  seekDurationHour: "{count} час",
  seekDurationHours: "{count} часов",
  tagsManagement: "Управление тегами",
  tagsSavedImmediately:
    "Изменения тегов и псевдонимов сохраняются сразу, кнопка «Сохранить» для них не нужна.",
  newTag: "Новый тег",
  selectTags: "Выбрать теги",
  tags: "Теги",
  noTagsAvailable: "Нет доступных тегов",
  addTag: "Добавить тег",
  addTags: "Добавить теги",
  failedToSaveTags: "Не удалось сохранить теги",
  renameTag: "Переименовать тег",
  confirmRenameTag: "Переименовать",
  tagRenamedSuccess: "Тег успешно переименован",
  tagRenameFailed: "Не удалось переименовать тег",
  tagConflictCaseInsensitive:
    "Тег с таким именем уже существует (регистр не учитывается).",
  renameTagDescription:
    "Переименование тега приведет к проверке и обновлению всех видео, которые в настоящее время используют этот тег.",
  enterNewTagName: "Введите новое имя для тега '{tag}'",
  autoTagsFromSource: "Получать теги из источника видео при загрузке",
  autoTagsFromSourceDescription:
    "Теги источника (YouTube, Bilibili и др.) показываются на странице видео бледными подсказками. В фильтры по тегам они попадают только после того, как вы нажмёте на тег, чтобы добавить его. Действует для видео, загруженных или перезагруженных после включения.",
  searchAutoTags: "Искать также по предложенным тегам",
  searchAutoTagsDescription:
    "Поиск по библиотеке учитывает и теги-подсказки источника, которые показываются на странице видео. Фильтры по тегам, RSS и рекомендации по-прежнему используют только ваши теги.",
  tagAliases: "Псевдонимы тегов",
  tagAliasesDescription:
    "Если тег источника совпадает с псевдонимом, вместо него предлагается связанный тег. При переименовании тега старое имя добавляется сюда автоматически.",
  tagAlias: "Псевдоним",
  tagAliasTarget: "Тег",
  noTagAliases: "Псевдонимов пока нет",
  tagAliasInvalid:
    "Этот псевдоним нельзя добавить: псевдоним не может указывать на своё же имя, а одно имя не может быть одновременно псевдонимом и целью.",
  autoTagPromoteHint: "Предложено источником видео. Нажмите, чтобы добавить как тег.",
  autoTagSourceHint: "Предложено источником видео",
  promoteAllAutoTags: "Добавить все как теги",

  // Database
  database: "База данных",
  migrateDataDescription:
    "Перенос данных из устаревших файлов JSON в новую базу данных SQLite. Это действие безопасно запускать несколько раз (дубликаты будут пропущены).",
  migrateDataButton: "Перенести данные из JSON",
  scanFiles: "Сканировать файлы",
  scanFilesSuccess: "Сканирование завершено. Добавлено {count} новых видео.",
  scanFilesDeleted: " Удалено {count} отсутствующих файлов.",
  scanFilesFailed: "Сканирование не удалось",
  scanAlreadyRunning:
    "Сканирование уже выполняется. Дождитесь его завершения.",
  scanMountDirectoriesSuccess:
    "Сканирование смонтированных директорий завершено. Добавлено {addedCount} новых видео. Удалено {deletedCount} отсутствующих видео.",
  subscribePlaylistsSuccess: "Успешно подписано на {count} плейлист{plural}.",
  subscribePlaylistsSkipped:
    "{count} плейлист{plural} {wasWere} уже подписаны.",
  subscribePlaylistsErrors: "Произошло {count} ошибок{plural}.",
  subscribePlaylistsNoNew: "Новые плейлисты не были подписаны.",
  playlistsWatcher: "Монитор плейлистов",
  scanFilesConfirmMessage:
    "Система просканирует корневую папку с видео. Новые файлы будут добавлены, а отсутствующие видеофайлы будут удалены из системы.",
  scanning: "Сканирование...",
  migrateConfirmation:
    "Вы уверены, что хотите перенести данные? Это может занять некоторое время.",
  migrationResults: "Результаты миграции",
  migrationReport: "Отчет о миграции",
  migrationSuccess: "Миграция завершена. Подробности см. в оповещении.",
  migrationNoData: "Миграция завершена, но данные не найдены.",
  migrationFailed: "Ошибка миграции",
  migrationWarnings: "ПРЕДУПРЕЖДЕНИЯ",
  migrationErrors: "ОШИБКИ",
  itemsMigrated: "элементов перенесено",
  fileNotFound: "Файл не найден в",
  noDataFilesFound:
    "Файлы данных для миграции не найдены. Пожалуйста, проверьте сопоставления томов.",
  removeLegacyData: "Удалить устаревшие данные",
  legacyDataTools: "Инструменты для старых данных JSON",
  removeLegacyDataDescription:
    "Удалите старые файлы JSON (videos.json, collections.json и т.д.), чтобы освободить место на диске. Делайте это только после проверки успешной миграции ваших данных.",
  removeLegacyDataConfirmTitle: "Удалить устаревшие данные?",
  removeLegacyDataConfirmMessage:
    "Вы уверены, что хотите удалить устаревшие файлы данных JSON? Это действие нельзя отменить.",
  legacyDataDeleted: "Устаревшие данные успешно удалены.",
  legacyDataDeleteFailed: "Не удалось удалить устаревшие данные",
  deleteLegacyDataButton: "Удалить устаревшие данные",
  cleanupTempFiles: "Очистить временные файлы",
  cleanupTempFilesDescription:
    "Удалить все временные файлы загрузки (.ytdl, .part) из каталога загрузок. Это помогает освободить место на диске от незавершенных или отмененных загрузок.",
  cleanupTempFilesConfirmTitle: "Очистить временные файлы?",
  cleanupTempFilesConfirmMessage:
    "Это навсегда удалит все файлы .ytdl и .part в каталоге загрузок. Убедитесь, что нет активных загрузок перед продолжением.",


  // Task Hooks
  taskHooks: "Хуки Задач",
  taskHooksDescription:
    "Выполняйте пользовательские shell-команды в определенные моменты жизненного цикла задачи. Доступные переменные окружения: MYTUBE_TASK_ID, MYTUBE_TASK_TITLE, MYTUBE_SOURCE_URL, MYTUBE_VIDEO_PATH.",
  taskHooksWarning:
    "Предупреждение: Команды выполняются с правами сервера. Используйте с осторожностью.",
  deploymentSecurityTitle: "Модель безопасности развертывания",
  deploymentSecurityLoading:
    "Политика безопасности развертывания загружается. Ограниченные функции останутся скрытыми, пока политика не станет доступна.",
  deploymentSecurityDetails: "Подробнее",
  deploymentSecurityDetailsTitle: "Подробности безопасности развертывания",
  deploymentSecurityCapabilityFeature: "Возможность / Функция",
  deploymentSecurityClose: "Закрыть",
  adminTrustLevelLabel: "Уровень доверия администратора",
  adminTrustLevelApplication: "Приложение",
  adminTrustLevelContainer: "Контейнер",
  adminTrustLevelHost: "Хост",
  adminTrustLevelApplicationDescription:
    "Администратор считается доверенным только на уровне приложения.",
  adminTrustLevelContainerDescription:
    "Администратор считается доверенным для действий на уровне backend или процесса контейнера.",
  adminTrustLevelHostDescription:
    "Администратор считается доверенным для административных действий на уровне хоста.",
  deploymentSecurityStandardAppManagement:
    "Стандартное управление приложением (видео, коллекции, теги, вход, резервные копии)",
  deploymentSecurityTaskHooksCapability:
    "Загрузка / удаление / выполнение хуков задач",
  deploymentSecurityRawYtDlpConfigTextArea:
    "Текстовое поле сырой конфигурации yt-dlp",
  deploymentSecurityFullRawYtDlpFlagPassthrough:
    "Полная передача сырых флагов yt-dlp",
  deploymentSecurityMountDirectorySettingsPersistence:
    "Сохранение настроек подключенных директорий",
  deploymentSecurityScanMountDirectories:
    "Сканирование файлов из настроенных подключенных директорий",
  deploymentSecurityFutureHostPathMaintenanceFeatures:
    "Будущие функции обслуживания путей хоста",
  deploymentSecurityConfigurationTitle: "Как настроить",
  deploymentSecurityConfigurationValuesNote:
    "Используйте MYTUBE_ADMIN_TRUST_LEVEL со значением application, container или host. При отсутствии или некорректном значении MyTube возвращается к container.",
  deploymentSecurityDockerConfigTitle: "Docker / Docker Compose",
  deploymentSecurityDockerConfigDescription:
    "Задайте MYTUBE_ADMIN_TRUST_LEVEL в environment сервиса. При необходимости замените application на container или host.",
  deploymentSecurityDockerPermissionsNote:
    "Если вы обновляете установку с bind mounts, созданную до версии 1.9.0, убедитесь, что каталоги uploads и data на хосте доступны на запись для uid/gid 1000 (`node`). Это также исправит каталоги uploads/images-small, принадлежащие root, из-за которых генерация миниатюр или сканирование могут завершаться с EACCES.",
  deploymentSecurityLocalConfigTitle: "Локальный запуск из исходников",
  deploymentSecurityLocalConfigDescription:
    "Экспортируйте MYTUBE_ADMIN_TRUST_LEVEL перед запуском MyTube или передайте переменную inline при запуске npm run dev.",
  deploymentSecurityLocalEnvFileNote:
    "Ту же строку можно добавить и в backend/.env.",
  taskHooksPolicyNotice:
    "Хуки задач отключены политикой безопасности развертывания в режиме доверия application.",
  hookTaskBeforeStart: "Перед Началом Задачи",
  hookTaskBeforeStartHelper: "Выполняется перед началом загрузки.",
  hookTaskSuccess: "Успех Задачи",
  hookTaskSuccessHelper:
    "Выполняется после успешной загрузки, перед облачной загрузкой/удалением (ожидает завершения).",
  hookTaskFail: "Сбой Задачи",
  hookTaskFailHelper: "Выполняется при сбое задачи.",
  hookTaskCancel: "Задача Отменена",
  hookTaskCancelHelper: "Выполняется при ручной отмене задачи.",
  found: "Найдено",
  notFound: "Не Задано",
  deleteHook: "Удалить Скрипт Хука",
  confirmDeleteHook: "Вы уверены, что хотите удалить этот скрипт хука?",
  uploadHook: "Загрузить .sh",
  enterPasswordToUploadHook:
    "Пожалуйста, введите пароль для загрузки этого Hook-скрипта.",
  riskCommandDetected:
    "Обнаружена опасная команда: {command}. Загрузка отклонена.",
  cleanupTempFilesActiveDownloads:
    "Невозможно очистить, пока активны загрузки. Пожалуйста, дождитесь завершения всех загрузок или сначала отмените их.",
  itemsPerPage: "Элементов на странице",
  itemsPerPageHelper: "Количество видео на странице (По умолчанию: 12)",
  showYoutubeSearch: "Показать результаты поиска YouTube",
  showBilibiliSearch: "Показать результаты поиска Bilibili",
  defaultSort: "Сортировка по умолчанию",
  showTagsOnThumbnail: "Показывать теги на миниатюре",
  playSoundOnTaskComplete: "Воспроизводить звук при завершении задачи",
  soundSuccess: "Звук успеха",
  visitorModeReadOnly: "Режим посетителя: Только чтение",
  visitorModeUrlRestricted: "Посетители не могут обрабатывать URL-адреса",
  visitorUser: "Посетитель",
  enableVisitorUser: "Включить пользователя-посетителя",
  visitorUserHelper:
    "Включите отдельную учетную запись посетителя с доступом только для чтения. Посетители могут просматривать контент, но не могут вносить изменения.",
  visitorPassword: "Пароль посетителя",
  visitorPasswordHelper: "Установите пароль для учетной записи посетителя.",
  visitorPasswordSetHelper:
    "Пароль установлен. Оставьте пустым, чтобы сохранить его.",
  visitorAccounts: "Учётные записи посетителей",
  addVisitorUser: "Добавить посетителя",
  editVisitorUser: "Изменить посетителя",
  username: "Имя пользователя",
  userStatus: "Статус",
  userEnabled: "Включён",
  userDisabled: "Отключён",
  userLastLogin: "Последний вход",
  userNeverLoggedIn: "Никогда",
  userActions: "Действия",
  enableUser: "Включить",
  disableUser: "Отключить",
  deleteUser: "Удалить",
  setNewPassword: "Задать новый пароль",
  generatePassword: "Сгенерировать",
  copyPassword: "Копировать",
  passwordCopied: "Пароль скопирован в буфер обмена",
  userCreated: "Пользователь-посетитель создан",
  userUpdated: "Пользователь-посетитель обновлён",
  userDeleted: "Пользователь-посетитель удалён",
  userDeleteConfirm: "Учётная запись будет удалена, и пользователь немедленно выйдет из системы. Это действие необратимо.",
  userDisableConfirm: "Отключение завершит все сеансы этого пользователя. Позже его можно включить снова.",
  userPasswordChangeWarning: "Смена пароля завершит все сеансы этого пользователя.",
  userUsernameInvalid: "Имя пользователя должно содержать 3-32 символа: буквы, цифры, точки, дефисы или подчёркивания.",
  userUsernameReserved: "Это имя пользователя зарезервировано.",
  userUsernameTaken: "Имя пользователя уже занято.",
  userPasswordInvalid: "Пароль должен содержать от 6 до 128 символов.",
  userEnabledInvalid: "Недопустимое значение включения.",
  userNotFound: "Пользователь не найден.",
  userEmptyPatch: "Нечего обновлять.",
  noVisitorUsers: "Учётных записей посетителей пока нет.",
  legacySharedUserTooltip: "Перенесено из общего пароля посетителя",
  visitorUsersImmediateHint: "Изменения учётных записей применяются сразу и не требуют сохранения настроек.",
  visitorLoginHint: 'Если вы использовали старый общий пароль, ваше имя пользователя — "visitor".',
  incorrectUsernameOrPassword: "Неверное имя пользователя или пароль",
  cleanupTempFilesSuccess: "Успешно удалено {count} временных файлов.",
  cleanupTempFilesFailed: "Не удалось очистить временные файлы",


  // Cookie Settings
  cookieSettings: "Настройки Cookie",
  cookieUploadDescription:
    'Загрузите cookies.txt, чтобы пройти проверку ботов YouTube и включить скачивание субтитров Bilibili. Файл будет автоматически переименован в cookies.txt. (Пример: используйте расширение "Get cookies.txt LOCALLY" для экспорта cookie)',
  uploadCookies: "Загрузить Cookie",
  onlyTxtFilesAllowed: "Разрешены только файлы .txt",
  cookiesUploadedSuccess: "Cookie успешно загружены",
  cookiesUploadFailed: "Не удалось загрузить cookie",
  cookiesFound: "cookies.txt найден",
  cookiesNotFound: "cookies.txt не найден",
  deleteCookies: "Удалить Cookie",
  confirmDeleteCookies:
    "Вы уверены, что хотите удалить файл cookie? Это повлияет на возможность скачивания видео с возрастными ограничениями или только для участников.",
  cookiesDeletedSuccess: "Cookie успешно удалены",
  cookiesDeleteFailed: "Не удалось удалить cookie",
  youtubeCookiesMayHaveExpired:
    "YouTube отказал в скачивании (HTTP 403). Сначала попробуйте обновить yt-dlp в настройках. Если это не поможет, возможно, срок действия ваших cookie YouTube истёк; загрузите их заново.",
  youtubeNoFormats:
    "YouTube не вернул ни одного формата для скачивания. Сначала попробуйте обновить yt-dlp в настройках, а затем скачайте видео ещё раз.",


  // Cloud Drive
  cloudDriveSettings: "Облачное хранилище (OpenList)",
  cloudDriveDescription:
    "Автоматически загружать видео в облачное хранилище (OpenList) и сканировать новые файлы в облаке. Локальные файлы будут удалены после успешной загрузки.",
  openListTokenHelper:
    "API-токен, с помощью которого MyTube подключается к вашему серверу OpenList",
  enableAutoSave: "Включить облачную синхронизацию",
  apiUrl: "URL API",
  apiUrlHelper: "напр. https://your-alist-instance.com/api/fs/put",
  token: "Токен",
  publicUrl: "Публичный URL",
  publicUrlHelper:
    "Публичный домен для доступа к файлам (напр. https://your-cloudflare-tunnel-domain.com). Если установлен, будет использоваться вместо URL API для доступа к файлам.",
  uploadPath: "Путь загрузки",
  cloudDrivePathHelper: "Путь к каталогу в облаке, напр. /mytube-uploads",
  scanPaths: "Пути сканирования",
  scanPathsHelper:
    "Один путь в строке. Видео будут сканироваться из этих путей. Если пусто, будет использоваться путь загрузки. Пример:\n/a/Фильмы\n/b/Документальные",
  cloudDriveNote:
    "После включения этой функции недавно загруженные видео будут автоматически загружены в облачное хранилище, а локальные файлы будут удалены. Видео будут воспроизводиться из облачного хранилища через прокси.",
  cloudScanAdded: "Добавлено из облака",
  testing: "Тестирование...",
  testConnection: "Тестировать соединение",
  sync: "Синхронизировать",
  syncToCloud: "Двусторонняя синхронизация",
  syncWarning:
    "Эта операция загрузит локальные видео в облако и просканирует облачное хранилище на наличие новых файлов. Локальные файлы будут удалены после загрузки.",
  syncing: "Синхронизация...",
  syncCompleted: "Синхронизация завершена",
  syncFailed: "Ошибка синхронизации",
  syncReport: "Всего: {total} | Загружено: {uploaded} | Ошибок: {failed}",
  syncErrors: "Ошибки:",
  fillApiUrlToken: "Пожалуйста, сначала заполните URL API и токен",
  connectionTestSuccess: "Тест соединения прошел успешно! Настройки верны.",
  connectionFailedStatus: "Ошибка соединения: Сервер вернул статус {status}",
  connectionFailedUrl:
    "Невозможно подключиться к серверу. Пожалуйста, проверьте URL API.",
  authFailed: "Ошибка аутентификации. Пожалуйста, проверьте ваш токен.",
  connectionTestFailed: "Тест соединения не удался: {error}",
  syncFailedMessage: "Ошибка синхронизации. Пожалуйста, попробуйте снова.",
  foundVideosToSync:
    "Найдено {count} видео с локальными файлами для синхронизации",
  uploadingVideo: "Загрузка: {title}",
  clearThumbnailCache: "Очистить локальный кэш миниатюр",
  clearing: "Очистка...",
  clearThumbnailCacheSuccess:
    "Кэш миниатюр успешно очищен. Миниатюры будут сгенерированы заново при следующем доступе.",
  clearThumbnailCacheError: "Не удалось очистить кэш миниатюр",
  clearThumbnailCacheConfirmMessage:
    "Это удалит все локально кэшированные миниатюры для облачных видео. Миниатюры будут сгенерированы заново из облачного хранилища при следующем доступе. Продолжить?",


  // Manage
  manageContent: "Управление контентом",
  videos: "Видео",
  collections: "Коллекции",
  allVideos: "Все видео",
  delete: "Удалить",
  backToHome: "Назад на главную",
  confirmDelete: "Вы уверены, что хотите удалить это?",
  deleteSuccess: "Успешно удалено",
  deleteFailed: "Не удалось удалить",
  noVideos: "Видео не найдено",
  noCollectionsFound: "Коллекции не найдены",
  noCollections: "Коллекции не найдены",
  searchVideos: "Поиск видео...",
  thumbnail: "Миниатюра",
  title: "Название",
  author: "Автор",
  authors: "Авторы",
  all: "Все",
  showAll: "Показать все",
  allAuthors: "Все авторы",
  allTags: "Все теги",
  showMoreTags: "Показать больше тегов",
  showLessTags: "Показать меньше тегов",
  filteredByTags: "Отфильтровано по {count} тегам",

  created: "Создано",
  name: "Имя",
  size: "Размер",
  actions: "Действия",
  deleteCollection: "Удалить коллекцию",
  cleanup: "Очистить",
  cleanupEmptyCollectionsTitle: "Очистить пустые коллекции?",
  cleanupEmptyCollectionsMessage:
    "Коллекций без видео: {count}. Они будут удалены. Видео в других коллекциях не затрагиваются.",
  cleanupEmptyCollectionsSuccess: "Удалено пустых коллекций: {count}.",
  cleanupEmptyCollectionsFailed: "Не удалось очистить пустые коллекции",
  deleteVideo: "Удалить видео",
  redownloadVideo: "Скачать видео заново",
  redownloadVideoConfirm:
    "Скачать это видео из источника заново? Когда загрузка завершится, новый файл заменит текущий, а его копии в более низком качестве будут удалены.",
  redownloadThumbnail: "Скачать миниатюру заново",
  noSourceUrlAvailable: "URL источника недоступен",
  downloadAlreadyInProgress: "Загрузка уже выполняется",
  refreshFileSizesSuccess: "Размеры файлов обновлены. Обновлено {count} видео.",
  refreshFileSizesFailed: " {count} не удалось.",
  refreshFileSizesSkipped: " {count} без изменений или недоступно.",
  refreshFileSizesError: "Не удалось обновить размеры файлов: {error}",
  noVideosFoundMatching: "Видео, соответствующие вашему поиску, не найдены.",
  refreshThumbnail: "Обновить миниатюру",
  confirmBulkDelete:
    "Вы уверены, что хотите удалить эти видео? Это действие нельзя отменить.",


  // Video Player
  playing: "Воспроизведение",
  paused: "Пауза",
  next: "Следующее",
  previous: "Предыдущее",
  loop: "Повтор",
  autoPlayOn: "Автовоспроизведение вкл.",
  autoPlayOff: "Автовоспроизведение выкл.",
  autoPlayNext: "Автовоспроизведение следующего",
  videoNotFound: "Видео не найдено",
  videoNotFoundOrLoaded: "Видео не найдено или не может быть загружено.",
  deleting: "Удаление...",
  addToCollection: "Добавить в коллекцию",
  originalLink: "Оригинальная ссылка",
  source: "Источник:",
  addedDate: "Дата добавления:",
  hideComments: "Скрыть комментарии",
  showComments: "Показать комментарии",
  latestComments: "Последние комментарии",
  noComments: "Комментарии недоступны.",
  upNext: "Далее",
  noOtherVideos: "Других видео нет",
  currentlyIn: "Сейчас в:",
  collectionWarning: "Добавление в другую коллекцию удалит его из текущей.",
  addToExistingCollection: "Добавить в существующую коллекцию:",
  selectCollection: "Выберите коллекцию",
  add: "Добавить",
  createNewCollection: "Создать новую коллекцию:",
  collectionName: "Название коллекции",
  selectOrCreateCollection: "Выберите или создайте коллекцию",
  createNewCollectionLabel: 'Создать «{name}»',
  create: "Создать",
  removeFromCollection: "Удалить из коллекции",
  confirmRemoveFromCollection:
    "Вы уверены, что хотите удалить это видео из коллекции?",
  remove: "Удалить",
  loadingVideo: "Загрузка видео...",

  // Compatibility mode (canvas + WebCodecs playback, no media element)
  compatibilityMode: "D Mode",
  compatibilityModeEnter: "D Mode (экран автомобиля)",
  compatibilityModeExit: "Вернуться к стандартному плееру",
  compatibilityModeFailed: "Не удалось воспроизвести в D Mode",
  compatibilityModeFallbackHint:
    "Отключите D Mode, чтобы использовать стандартный плеер.",
  compatibilityModeUnplayable: "Это видео нельзя воспроизвести на этом экране.",
  compatibilityModeUnavailable:
    "Этот браузер не поддерживает WebCodecs, поэтому D Mode недоступен.",
  current: "(Текущее)",
  rateThisVideo: "Оценить это видео",
  enterFullscreen: "На весь экран",
  exitFullscreen: "Выйти из полноэкранного режима",
  enterCinemaMode: "Кинорежим",
  exitCinemaMode: "Выйти из кинорежима",
  share: "Поделиться",
  editTitle: "Редактировать название",
  hideVideo: "Скрыть видео для режима посетителя",
  showVideo: "Сделать видео видимым для режима посетителя",
  toggleVisibility: "Переключить видимость",
  titleUpdated: "Название успешно обновлено",
  titleUpdateFailed: "Не удалось обновить название",
  thumbnailRefreshed: "Миниатюра успешно обновлена",
  thumbnailRefreshFailed: "Не удалось обновить миниатюру",
  videoUpdated: "Видео успешно обновлено",
  videoUpdateFailed: "Не удалось обновить видео",
  failedToLoadVideos:
    "Не удалось загрузить видео. Пожалуйста, попробуйте позже.",
  videoRemovedSuccessfully: "Видео успешно удалено",
  failedToDeleteVideo: "Не удалось удалить видео",
  pleaseEnterSearchTerm: "Пожалуйста, введите поисковый запрос",
  failedToSearch: "Поиск не удался. Пожалуйста, попробуйте снова.",
  searchCancelled: "Поиск отменен",
  openInExternalPlayer: "Открыть во внешнем плеере",
  playWith: "Воспроизвести с помощью...",
  systemPlayer: "Системный плеер",
  deleteAllFilteredVideos: "Удалить все отфильтрованные видео",
  confirmDeleteFilteredVideos:
    "Вы уверены, что хотите удалить {count} видео, отфильтрованных по выбранным тегам?",
  deleteFilteredVideosSuccess: "Успешно удалено {count} видео.",
  deletingVideos: "Удаление видео...",


  // Login
  signIn: "Войти",
  admin: "Администратор",
  visitorSignIn: "Вход для посетителей",
  orVisitor: "ИЛИ ГОСТЬ",
  verifying: "Проверка...",
  incorrectPassword: "Неверный пароль",
  loginFailed: "Ошибка проверки пароля",
  defaultPasswordHint: "Используйте пароль администратора, настроенный в разделе настроек.",
  checkingConnection: "Проверка соединения...",
  connectionError: "Ошибка соединения",
  backendConnectionFailed:
    "Не удалось подключиться к серверу. Убедитесь, что сервер запущен и порт открыт, затем повторите попытку.",
  retry: "Повторить",
  resetPassword: "Сбросить пароль",
  resetPasswordTitle: "Сбросить пароль",
  resetPasswordMessage:
    "Восстановление пароля должно выполняться из среды бэкенда. Используйте команду бэкенда, чтобы явно задать новый пароль.",
  resetPasswordConfirm: "Сбросить",
  resetPasswordSuccess:
    "Ниже показаны инструкции по восстановлению пароля. Используйте команду бэкенда, чтобы задать новый пароль.",
  resetPasswordRecoveryMessage:
    "Восстановление пароля должно выполняться из среды бэкенда. Задайте новый пароль явно, а не полагайтесь на сгенерированные учетные данные в логах.",
  resetPasswordRecoveryGuide:
    "Выберите команду, соответствующую вашей среде:\n\nОболочка бэкенда\n  node dist/scripts/reset-password.js <new-password>\n\nХост Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nИспользуйте каталог или контейнер бэкенда, у которого есть доступ к постоянным данным приложения.",
  resetPasswordDisabledInfo:
    "Сброс пароля отключён в веб-интерфейсе. Чтобы сбросить пароль, выполните одну из следующих команд из среды бэкенда:\n\nОболочка бэкенда\n  node dist/scripts/reset-password.js <new-password>\n\nХост Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nИспользуйте каталог или контейнер бэкенда, у которого есть доступ к постоянным данным приложения.",
  resetPasswordScriptGuide:
    "Чтобы вручную сбросить пароль, выполните одну из следующих команд и явно укажите новый пароль:\n\nОболочка бэкенда\n  node dist/scripts/reset-password.js <new-password>\n\nХост Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nСкрипт не генерирует и не показывает случайные пароли.",
  waitTimeMessage: "Пожалуйста, подождите {time} перед повторной попыткой.",
  tooManyAttempts: "Слишком много неудачных попыток.",

  // Passkeys
  createPasskey: "Создать ключ доступа",
  creatingPasskey: "Создание...",
  passkeyCreated: "Ключ доступа успешно создан",
  passkeyCreationFailed:
    "Не удалось создать ключ доступа. Пожалуйста, попробуйте снова.",
  passkeyWebAuthnNotSupported:
    "WebAuthn не поддерживается в этом браузере. Пожалуйста, используйте современный браузер с поддержкой WebAuthn.",
  passkeyRequiresHttps:
    "WebAuthn требует HTTPS или localhost. Пожалуйста, войдите в приложение через HTTPS или используйте localhost вместо IP-адреса.",
  removePasskeys: "Удалить все ключи доступа",
  removePasskeysTitle: "Удалить все ключи доступа",
  removePasskeysMessage:
    "Вы уверены, что хотите удалить все ключи доступа? Это действие нельзя отменить.",
  passkeysRemoved: "Все ключи доступа удалены",
  passkeysRemoveFailed:
    "Не удалось удалить ключи доступа. Пожалуйста, попробуйте снова.",
  loginWithPasskey: "Войти с помощью ключа доступа",
  authenticating: "Аутентификация...",
  passkeyLoginFailed:
    "Ошибка аутентификации с помощью ключа доступа. Пожалуйста, попробуйте снова.",
  passkeyErrorPermissionDenied:
    "Запрос не разрешен пользовательским агентом или платформой в текущем контексте, возможно, потому что пользователь отклонил разрешение.",
  passkeyErrorAlreadyRegistered: "Аутентификатор был ранее зарегистрирован.",
  linkCopied: "Ссылка скопирована в буфер обмена",
  copyFailed: "Не удалось скопировать ссылку",
  copyUrl: "Копировать URL",


  // Collection Page
  loadingCollection: "Загрузка коллекции...",
  collectionNotFound: "Коллекция не найдена",
  noVideosInCollection: "В этой коллекции нет видео.",
  back: "Назад",


  // Author Videos
  loadVideosError: "Не удалось загрузить видео. Пожалуйста, попробуйте позже.",
  unknownAuthor: "Неизвестно",
  noVideosForAuthor: "Видео этого автора не найдены.",
  deleteAuthor: "Удалить автора",
  deleteAuthorConfirmation:
    "Вы уверены, что хотите удалить автора {author}? Это удалит все видео, связанные с этим автором.",
  authorDeletedSuccessfully: "Автор успешно удален",
  failedToDeleteAuthor: "Не удалось удалить автора",
  createCollectionFromAuthor: "Создать коллекцию от автора",
  createCollectionFromAuthorTooltip:
    "Переместить все видео этого автора в коллекцию",
  creatingCollection: "Создание коллекции...",
  collectionCreatedFromAuthor:
    "Коллекция создана, все видео успешно перемещены",
  failedToCreateCollectionFromAuthor: "Не удалось создать коллекцию от автора",
  collectionAlreadyExists: "Коллекция с таким именем уже существует",
  createCollectionFromAuthorConfirmation:
    'Будет создана коллекция с именем "{author}", и все видео этого автора будут перемещены в нее. Продолжить?',
  createCollectionFromAuthorConfirmationWithMove:
    'Будет создана коллекция с именем "{author}", и все видео этого автора будут перемещены в нее. {count} видео, находящиеся в других коллекциях, будут перемещены в эту новую коллекцию. Продолжить?',
  addVideosToCollection: "Добавить видео в коллекцию",
  addVideosToExistingCollectionConfirmation:
    'Добавить {count} видео автора "{author}" в существующую коллекцию "{author}". Продолжить?',
  addVideosToExistingCollectionConfirmationWithMove:
    'Добавить {count} видео автора "{author}" в существующую коллекцию "{author}". {moveCount} видео, находящиеся в других коллекциях, будут перемещены в эту коллекцию. Продолжить?',


  // Delete Collection Modal
  deleteCollectionTitle: "Удалить коллекцию",
  deleteCollectionConfirmation: "Вы уверены, что хотите удалить коллекцию",
  collectionContains: "Эта коллекция содержит",
  deleteCollectionOnly: "Удалить только коллекцию",
  deleteCollectionAndVideos: "Удалить коллекцию и все видео",


  // Common
  loading: "Загрузка...",
  error: "Ошибка",
  success: "Успех",
  info: "Информация",
  cancel: "Отмена",
  close: "Закрыть",
  ok: "ОК",
  confirm: "Подтвердить",
  save: "Сохранить",
  note: "Примечание",
  on: "Вкл.",
  off: "Выкл",
  continue: "Продолжить",
  expand: "Развернуть",
  collapse: "Свернуть",
  toggleSidebar: "Показать или скрыть боковую панель",


  // Video Card
  unknownDate: "Неизвестная дата",
  part: "Часть",
  collection: "Коллекция",
  new: "НОВЫЙ",
  justNow: "Только что",
  hoursAgo: "{hours} ч назад",
  today: "Сегодня",
  thisWeek: "На этой неделе",
  weeksAgo: "{weeks} нед назад",


  // Upload Modal
  selectVideoFile: "Выберите видеофайл",
  selectVideoFolder: "Выберите папку",
  uploadFileLimitHint:
    "За один раз можно загрузить не более {count} файлов и {size} ГБ суммарно. При загрузке папки каждое видео и его размер учитываются в этих лимитах.",
  pleaseSelectVideo: "Пожалуйста, выберите видеофайл",
  noSupportedVideosFound:
    "В выбранном наборе не найдено поддерживаемых видеофайлов",
  tooManyFilesSelected:
    "За один раз можно загрузить не более {count} файлов. Уменьшите выбор и попробуйте снова.",
  totalUploadSizeExceeded:
    "Выбранные файлы превышают общий лимит загрузки в {size} ГБ. Уменьшите выбор и попробуйте снова.",
  uploadFailed: "Ошибка загрузки",
  failedToUpload: "Не удалось загрузить видео",
  uploading: "Загрузка...",
  upload: "Загрузить",
  uploadSummary:
    "Загружено {uploaded}, дубликатов {duplicates}, ошибок {failed}",
  unsupportedFilesSkipped:
    "Пропущено неподдерживаемых файлов: {count}",
  multipleUploadUsesFilename:
    "При множественной загрузке имя каждого файла используется как заголовок",
  uploadThumbnail: "Загрузить миниатюру",
  clickToSelectImage: "Нажмите, чтобы выбрать изображение",
  changeImage: "Изменить изображение",
  selectImage: "Выбрать изображение",
  thumbnailUploaded: "Миниатюра загружена",


  // Bilibili Modal
  bilibiliCollectionDetected: "Обнаружена коллекция Bilibili",
  bilibiliSeriesDetected: "Обнаружена серия Bilibili",
  multiPartVideoDetected: "Обнаружено многочастное видео",
  authorOrPlaylist: "Автор / Плейлист",
  playlistDetected: "Обнаружен плейлист",
  playlistHasVideos: "В этом плейлисте {count} видео.",
  downloadPlaylistAndCreateCollection:
    "Скачать видео из плейлиста и создать для него коллекцию?",
  playlistDownloadStarted: "Скачивание плейлиста началось",
  collectionHasVideos: "В этой коллекции Bilibili {count} видео.",
  seriesHasVideos: "В этой серии Bilibili {count} видео.",
  videoHasParts: "В этом видео Bilibili {count} частей.",
  downloadAllVideos: "Скачать все {count} видео",
  downloadAllParts: "Скачать все {count} частей",
  downloadThisVideoOnly: "Скачать только это видео",
  downloadCurrentPartOnly: "Скачать только текущую часть",
  processing: "Обработка...",
  wouldYouLikeToDownloadAllParts: "Хотите скачать все части?",
  wouldYouLikeToDownloadAllVideos: "Хотите скачать все видео?",
  allPartsAddedToCollection: "Все части будут добавлены в эту коллекцию",
  allVideosAddedToCollection: "Все видео будут добавлены в эту коллекцию",
  queued: "В очереди",
  waitingInQueue: "Ожидание в очереди",


  // Downloads
  downloads: "Загрузки",
  openMenu: "Открыть меню",
  activeDownloads: "Активные загрузки",
  manageDownloads: "Управление загрузками",
  queuedDownloads: "Загрузки в очереди",
  downloadHistory: "История загрузок",
  clearQueue: "Очистить очередь",
  clearHistory: "Очистить историю",
  noActiveDownloads: "Нет активных загрузок",
  noQueuedDownloads: "Нет загрузок в очереди",
  noDownloadHistory: "История загрузок пуста",
  downloadSourceCollection: "Исходная коллекция / плейлист",
  downloadMediaInfo: "Информация о медиа",
  downloadExistingFile: "Существующий файл",
  downloadEstimatedSize: "Расчётный общий размер",
  downloadMediaInfoUnknown: "Техническая информация недоступна",
  downloadCancelled: "Загрузка отменена",
  queueCleared: "Очередь очищена",
  historyCleared: "История очищена",
  removedFromQueue: "Удалено из очереди",
  removedFromHistory: "Удалено из истории",
  status: "Статус",
  progress: "Прогресс",
  speed: "Скорость",
  finishedAt: "Завершено в",
  failed: "Ошибка",
  partialDownload: "Не завершено",
  pendingRetry: "Ожидает повтора",
  cancelRetry: "Отменить повтор",
  retryScheduledFor: "Повтор запланирован на",
  retryAttemptProgress: "Повтор {current} из {total}",
  missingEpisodes: "Отсутствующие эпизоды",
  missingVideos: "Отсутствующие видео",
  incompleteDownloadVideoGap: "Видео: пропущено {seconds} с на {positions}",
  incompleteDownloadAudioGap: "Аудио: пропущено {seconds} с на {positions}",
  incompleteDownloadFragments: "Не загружено фрагментов: {count}. Скачайте снова, чтобы попытаться их восстановить.",


  // Snackbar Messages
  videoDownloading: "Видео скачивается",
  retryCancelled: "Повтор отменён",
  downloadStartedSuccessfully: "Загрузка успешно началась",
  collectionCreatedSuccessfully: "Коллекция успешно создана",
  videoAddedToCollection: "Видео добавлено в коллекцию",
  videosAddedToCollection: "Видео добавлены в коллекцию",
  videoRemovedFromCollection: "Видео удалено из коллекции",
  collectionDeletedSuccessfully: "Коллекция успешно удалена",
  failedToDeleteCollection: "Не удалось удалить коллекцию",

  collectionUpdatedSuccessfully: "Коллекция успешно обновлена",
  failedToUpdateCollection:
    "Не удалось обновить коллекцию, используйте другое имя",
  collectionNameRequired: "Требуется название коллекции",
  collectionNameTooLong:
    "Название коллекции должно содержать не более 200 символов",
  collectionNameInvalidChars:
    "Название коллекции содержит недопустимые символы",
  collectionNameReserved: "Название коллекции зарезервировано",
  updateCollectionFailed: "Не удалось обновить коллекцию",
  createCollectionFailed: "Не удалось создать коллекцию",
  collectionExistsVideoAdded:
    "Коллекция уже существует — видео добавлено в неё",
  uploadSubtitle: "Загрузить субтитры",
  subtitleUploaded: "Субтитры успешно загружены",
  confirmDeleteSubtitle: "Удалить этот субтитр?",
  subtitleDeleted: "Субтитр удалён",

  // Batch Download
  batchDownload: "Пакетная загрузка",
  batchDownloadDescription: "Вставьте несколько URL ниже, по одному в строке.",
  urls: "URL",
  addToQueue: "Добавить в очередь",
  batchTasksAdded: "Добавлено задач: {count}",
  addBatchTasks: "Добавить пакетные задачи",


  // Subscriptions
  subscribeToAuthor: "Подписаться на автора",
  subscribeToChannel: "Подписаться на канал",
  subscribeConfirmationMessage: "Вы хотите подписаться на {author}?",
  subscribeChannelChoiceMessage: "Как вы хотите подписаться на этот канал?",
  subscribeChannelChoiceDescription:
    "Выберите подписку на все видео или все плейлисты этого канала. Подписка на все плейлисты также подпишет вас на будущие плейлисты, созданные автором.",
  subscribeAllVideos: "Подписаться на все видео",
  subscribeAllPlaylists: "Подписаться на все плейлисты",
  subscribeAllPlaylistsDescription:
    "Это подпишет вас на все плейлисты на этом канале.",
  subscribeDescription:
    "Система будет автоматически проверять новые видео от этого автора и скачивать их.",
  checkIntervalMinutes: "Интервал проверки (минуты)",
  subscribe: "Подписаться",
  bilibiliAuthors: "Авторы Bilibili",
  authorSearchHint: "Ищите по имени или введите UID либо ссылку на профиль Bilibili для точного поиска автора. Результаты поиска видео не изменятся.",
  authorLookupLabel: "Имя автора, UID или ссылка на профиль",
  loadingAuthors: "Поиск авторов…",
  noAuthorsFound: "Подходящие авторы не найдены.",
  authorSearchFailed: "Поиск авторов недоступен. Повторите попытку или используйте UID либо ссылку на профиль. Результаты поиска видео остаются доступны.",
  authorSearchRiskControlled: "Bilibili требует проверку безопасности, поэтому поиск авторов временно недоступен. Попробуйте обновить cookie Bilibili в настройках или найти автора по UID либо ссылке на профиль.",
  authorSubscriptionStatusFailed: "Не удалось загрузить статус подписки. Повторите попытку перед подпиской.",
  authorAlreadySubscribed: "Подписка оформлена",
  authorSearchPage: "Страница {page}",
  subscriptions: "Подписки",
  allSubscriptions: "Все подписки",
  authorSubscriptions: "Подписки на авторов",
  playlistSubscriptions: "Подписки на плейлисты",
  subscriptionCategories: "Категории подписок",
  noSubscriptions: "Подписок пока нет.",
  noAuthorSubscriptions: "Подписок на авторов пока нет.",
  noPlaylistSubscriptions: "Подписок на плейлисты пока нет.",
  subscriptionTasksAllCategories: "Задачи ниже включают все категории подписок.",
  interval: "Интервал",
  lastCheck: "Последняя проверка",
  nextCheck: "Следующая проверка",
  editInterval: "Изменить интервал",
  platform: "Платформа",
  unsubscribe: "Отписаться",
  confirmUnsubscribe: "Вы уверены, что хотите отписаться от {author}?",
  subscribedSuccessfully: "Успешно подписаны",
  unsubscribedSuccessfully: "Успешно отписаны",
  subscriptionUpdated: "Подписка успешно обновлена",
  subscriptionUpdateFailed: "Не удалось обновить подписку",
  subscriptionAlreadyExists: "Вы уже подписаны на этого автора.",
  minuteShort: "мин",
  minutes: "минут",
  never: "Никогда",
  downloadAllPreviousVideos: "Скачать все предыдущие видео этого автора",
  downloadShorts: "Скачать Shorts",
  downloadOrder: "Порядок загрузки",
  downloadOrderDateDesc: "Дата (сначала новые)",
  downloadOrderDateAsc: "Дата (сначала старые)",
  downloadOrderViewsDesc: "Просмотры (сначала больше)",
  downloadOrderViewsAsc: "Просмотры (сначала меньше)",
  downloadOrderLargeChannelHint:
    "Для крупных каналов может потребоваться больше времени на получение метаданных перед началом загрузки.",
  downloadOrderShortsHint:
    "Будут созданы две задачи загрузки: одна для основных видео и одна для Shorts.",
  preparingOrderMetadata: "Подготовка метаданных порядка...",
  selectedDownloadOrder: "Порядок: {order}",
  retryOrderPreparation: "Повторить подготовку порядка",
  orderPreparationRetryStarted: "Повторная подготовка порядка запущена",
  orderPreparationRetryFailed: "Не удалось повторить подготовку порядка",
  downloadAllPreviousWarning:
    "Предупреждение: Это скачает все предыдущие видео этого автора. Это может потребовать значительного объема хранилища и может вызвать механизмы обнаружения ботов, что может привести к временным или постоянным запретам на платформе. Используйте на свой риск.",
  downloadAllPreviousVideosInPlaylists: "Скачать предыдущие видео в плейлистах",
  downloadAllPlaylistsWarning:
    "Предупреждение: Это скачает все видео из всех плейлистов на этом канале. Это может быть большое количество видео и потребовать значительного объема хранилища.",
  continuousDownloadTasks: "Задачи непрерывной загрузки",
  taskStatusActive: "Активна",
  taskStatusPaused: "Приостановлена",
  taskStatusCompleted: "Завершена",
  taskStatusCancelled: "Отменена",
  downloaded: "Скачано",
  cancelTask: "Отменить задачу",
  confirmCancelTask:
    "Вы уверены, что хотите отменить задачу загрузки для {author}?",
  taskCancelled: "Задача успешно отменена",
  deleteTask: "Удалить задачу",
  confirmDeleteTask:
    "Вы уверены, что хотите удалить запись задачи для {author}? Это действие нельзя отменить.",
  taskDeleted: "Задача успешно удалена",
  clearFinishedTasks: "Очистить завершенные задачи",
  tasksCleared: "Завершенные задачи успешно очищены",
  confirmClearFinishedTasks:
    "Вы уверены, что хотите очистить все завершенные задачи (завершенные, отмененные)? Это удалит их из списка, но не удалит загруженные файлы.",
  clear: "Очистить",

  // Subscription Retention
  retentionDays: "Автоудаление через",
  retentionDaysUnit: "дн.",
  downloadHistoryRetention: "Хранение истории загрузок",
  downloadHistoryRetentionDescription:
    "Автоматически удалять завершённые записи истории загрузок (успех, ошибка, пропуск) старше этого срока. Записи удалённых видео и запланированных повторов всегда сохраняются; записи, ещё нужные окну автоудаления подписки, не удаляются.",
  downloadHistoryRetentionKeepForever: "Хранить бессрочно",
  backfillIntervalMin: "Минимальная пауза между видео",
  backfillIntervalMax: "Максимальная пауза между видео",
  backfillIntervalDescription:
    "Задачи непрерывной загрузки делают случайную паузу в этом диапазоне после каждого видео, независимо от того, загрузилось оно или нет. Одинаковые значения задают постоянную паузу, 0 — стандартную паузу в одну секунду. Видео, которые уже есть в библиотеке, паузы не вызывают, а ручные загрузки не затрагиваются. Каждая задача отсчитывает паузу отдельно.",
  backfillPauseAfterFailures: "Приостанавливать задачи после ошибок подряд",
  backfillPauseAfterFailuresDescription:
    "Приостанавливает задачу непрерывной загрузки, когда подряд не загрузилось столько видео, и сразу же, если сайт ограничивает запросы (HTTP 429 или проверка на бота). Закрытые видео и видео для спонсоров не учитываются. «Выкл» отключает и то и другое.",
  retentionDaysDisabled: "Выкл.",
  editRetention: "Изменить автоудаление",
  retentionDaysHelpTitle: "Об автоудалении",
  retentionDaysHelpMessage:
    "Если задано, MyTube автоматически удаляет видео, загруженные этой подпиской, после указанного числа дней. Оставьте выключенным, чтобы хранить видео. Видео, на которые еще ссылается другая подписка или ручная загрузка, пропускаются.",
  retentionDaysUpdated: "Политика хранения обновлена",
  retentionDaysUpdateFailed: "Не удалось обновить политику хранения",

  // Per-subscription yt-dlp config override (issue #345)
  editYtdlpConfigOverride: "Изменить переопределение конфигурации yt-dlp",
  ytdlpConfigOverrideHelp:
    "Произвольные параметры yt-dlp, применяемые только к этой подписке (например, --format bestaudio для аудиоканала). Оставьте пустым, чтобы использовать глобальную конфигурацию yt-dlp. Указанные здесь параметры переопределяют глобальные; пропущенные (прокси, ограничения скорости) наследуются из неё.",
  ytdlpConfigOverridePlaceholder: "--format bestaudio",
  ytdlpConfigOverrideUpdated: "Переопределение yt-dlp обновлено",
  ytdlpConfigOverrideUpdateFailed: "Не удалось обновить переопределение yt-dlp",

  // Per-subscription filename-template override (issue #368)
  subscriptionFilenameTemplate: "Переопределение шаблона имени файла",
  subscriptionFilenameTemplateHelp:
    "Шаблон имени файла, применяемый только к загрузкам из этой подписки. Использует тот же синтаксис и переменные, что и Настройки → Именование файлов. Оставьте пустым, чтобы использовать глобальный параметр именования файлов.",
  subscriptionFilenameTemplateInherit:
    "Оставьте пустым, чтобы наследовать глобальный параметр именования файлов.",
  subscriptionFilenameTemplatePlaceholder:
    "{{ source_custom_name }}/{{ title }}.{{ ext }}",
  subscriptionFilenameTemplatePreview: "Предпросмотр",
  subscriptionFilenameTemplateFutureOnly:
    "Изменения влияют только на будущие загрузки. Существующие файлы не переименовываются.",
  editSubscriptionFilenameTemplate: "Изменить переопределение шаблона имени файла",
  subscriptionFilenameTemplateCustom: "Пользовательский шаблон имени файла",
  subscriptionFilenameTemplateUpdated: "Переопределение шаблона имени файла обновлено",
  subscriptionFilenameTemplateUpdateFailed:
    "Не удалось обновить переопределение шаблона имени файла",

  // Subscription Pause/Resume
  pause: "Пауза",
  resume: "Возобновить",
  pauseSubscription: "Приостановить подписку",
  resumeSubscription: "Возобновить подписку",
  pauseTask: "Приостановить задачу",
  resumeTask: "Возобновить задачу",
  subscriptionPaused: "Подписка приостановлена",
  subscriptionResumed: "Подписка возобновлена",
  taskPaused: "Задача приостановлена",
  taskResumed: "Задача возобновлена",
  taskPausedRateLimited:
    "Приостановлена автоматически: сайт ограничивает запросы. Подождите, прежде чем возобновлять; на YouTube ограничение может длиться час.",
  taskPausedConsecutiveFailures:
    "Приостановлена автоматически. Ошибок подряд: {count}. Причины указаны в истории загрузок.",
  taskPausedListingFailed:
    "Приостановлена автоматически: следующая часть списка видео оказалась пустой.",
  taskPausedStalled:
    "Приостановлена при запуске: больше недели нет прогресса. Возобновите задачу, чтобы продолжить.",
  viaSubscription: "через подписку",
  viaContinuousDownload: "через непрерывную загрузку",


  // Playlist Subscription
  subscribeToPlaylist: "Подписаться на этот плейлист",
  subscribePlaylistDescription:
    "Автоматически проверять новые видео, добавленные в этот плейлист",
  playlistSubscribedSuccessfully: "Успешная подписка на плейлист",
  downloadAndSubscribe: "Скачать все и подписаться",
  playlistSubscription: "Плейлист",
  // Issue #368.2 — Подписка только на новый контент / опция загрузки истории
  subscribeOnlyNewPlaylistVideos:
    "Подписаться только на новые видео",
  subscribeOnlyNewPlaylistVideosHelp:
    "Существующие видео плейлиста не будут добавлены в очередь. MyTube будет загружать новые обнаруженные видео после создания этой подписки.",
  downloadExistingPlaylistVideos:
    "Загрузить существующие видео сейчас",
  playlistSubscribedNewOnly:
    "Подписка только на новые видео. Существующие видео не были добавлены в очередь.",
  playlistDownloadAndSubscriptionStarted:
    "Загрузка начата, плейлист подписан.",
  playlistBaselineFailed:
    "Подписка на плейлист оформлена, но не удалось начать загрузку существующих видео. Новые видео по-прежнему будут загружаться автоматически.",


  // Instruction Page
  instructionSection1Title: "1. Загрузка и управление задачами",
  instructionSection1Desc:
    "Этот модуль включает функции получения видео, пакетных задач и импорта файлов.",
  instructionSection1Sub1: "Загрузка по ссылке:",
  instructionSection1Item1Label: "Базовая загрузка:",
  instructionSection1Item1Text:
    "Вставьте ссылки с различных видеосайтов в поле ввода для прямой загрузки.",
  instructionSection1Item2Label: "Разрешения:",
  instructionSection1Item2Text:
    "Для сайтов, требующих членства или входа в систему, пожалуйста, сначала войдите в соответствующую учетную запись на новой вкладке браузера, чтобы получить разрешения на загрузку.",
  instructionSection1Sub2: "Умное распознавание:",
  instructionSection1Item3Label: "Подписка на автора YouTube:",
  instructionSection1Item3Text:
    "Когда вставленная ссылка является каналом автора, система спросит, хотите ли вы подписаться. После подписки система может автоматически сканировать и загружать обновления автора через заданные интервалы.",
  instructionSection1Item4Label: "Загрузка коллекции Bilibili:",
  instructionSection1Item4Text:
    "Когда вставленная ссылка является избранным/коллекцией Bilibili, система спросит, хотите ли вы загрузить все содержимое коллекции.",
  instructionSection1Sub3:
    "Расширенные инструменты (Страница управления загрузками):",
  instructionSection1Item5Label: "Пакетное добавление задач:",
  instructionSection1Item5Text:
    "Поддерживает вставку нескольких ссылок для загрузки одновременно (по одной в строке) для пакетного добавления.",
  instructionSection1Item6Label: "Сканировать файлы:",
  instructionSection1Item6Text:
    "Автоматически ищет все файлы в корневом каталоге хранения видео и папках первого уровня. Эта функция подходит для синхронизации файлов с системой после того, как администраторы вручную поместили их на сервер.",
  instructionSection1Item7Label: "Загрузить видео:",
  instructionSection1Item7Text:
    "Поддерживает загрузку локальных видеофайлов непосредственно с клиента на сервер.",

  instructionSection2Title: "2. Управление видеотекой",
  instructionSection2Desc:
    "Обслуживание и редактирование загруженных или импортированных видеоресурсов.",
  instructionSection2Sub1: "Удаление коллекции/видео:",
  instructionSection2Text1:
    "При удалении коллекции на странице управления система предлагает два варианта: удалить только элемент списка коллекции (сохранить файлы) или полностью удалить физические файлы внутри коллекции.",
  instructionSection2Sub2: "Восстановление миниатюры:",
  instructionSection2Text2:
    "Если у видео нет обложки после загрузки, нажмите кнопку обновления на миниатюре видео, и система повторно захватит первый кадр видео в качестве новой миниатюры.",

  instructionSection3Title: "3. Настройки системы",
  instructionSection3Desc:
    "Настройка параметров системы, обслуживание данных и расширение функций.",
  instructionSection3Sub1: "Настройки безопасности:",
  instructionSection3Text1:
    "Задайте пароль входа в систему до включения авторизации. Если доступ потерян, сбросьте его через backend-скрипт reset-password.",
  instructionSection3Sub2: "Управление тегами:",
  instructionSection3Text2:
    "Поддерживает добавление или удаление тегов классификации видео. Примечание: изменения тегов и псевдонимов сохраняются сразу; кнопка «Сохранить» для них не нужна.",
  instructionSection3Sub3: "Обслуживание системы:",
  instructionSection3Item1Label: "Очистить временные файлы:",
  instructionSection3Item1Text:
    "Используется для очистки остаточных временных файлов загрузки, вызванных случайными сбоями бэкенда, для освобождения места.",
  instructionSection3Item2Label: "Миграция базы данных:",
  instructionSection3Item2Text:
    "Предназначено для пользователей ранних версий. Используйте эту функцию для миграции данных из JSON в новую базу данных SQLite. После успешной миграции нажмите кнопку удаления, чтобы очистить старые исторические данные.",
  instructionSection3Sub4: "Расширенные сервисы:",
  instructionSection3Item3Label: "Облачный диск OpenList:",
  instructionSection3Item3Text:
    "(В разработке) Поддерживает подключение к развернутым пользователем сервисам OpenList. Добавьте конфигурацию здесь, чтобы включить интеграцию с облачным диском.",


  // Disclaimer
  disclaimerTitle: "Отказ от ответственности",
  disclaimerText:
    "1. Цель и Ограничения\nЭто программное обеспечение (включая код и документацию) предназначено исключительно для личного обучения, исследований и технического обмена. Строго запрещено использовать это программное обеспечение в коммерческих целях или для любой незаконной деятельности, нарушающей местные законы и правила.\n\n2. Ответственность\nРазработчик не знает и не контролирует, как пользователи используют это программное обеспечение. Любая юридическая ответственность, споры или ущерб, возникающие в результате незаконного или ненадлежащего использования этого программного обеспечения (включая, помимо прочего, нарушение авторских прав), возлагаются исключительно на пользователя. Разработчик не несет никакой прямой, косвенной или солидарной ответственности.\n\n3. Модификации и Распространение\nЭтот проект с открытым исходным кодом. Любое физическое лицо или организация, изменяющая или создающая форк этого кода, должна соблюдать лицензию с открытым исходным кодом. Важно: Если третья сторона изменяет код для обхода или удаления оригинальных механизмов аутентификации/безопасности пользователей и распространяет такие версии, модификатор/распространитель несет полную ответственность за любые последствия. Мы настоятельно не рекомендуем обходить или вмешиваться в любые механизмы проверки безопасности.\n\n4. Некоммерческое Заявление\nЭто полностью бесплатный проект с открытым исходным кодом. Разработчик не принимает пожертвования и никогда не публиковал страницы для пожертвований. Сама программа не предусматривает взимания платы и не предлагает платных услуг. Пожалуйста, будьте бдительны и остерегайтесь мошенничества или вводящей в заблуждение информации, утверждающей о сборе средств от имени этого проекта.",
  history: "История",


  // Existing Video Detection
  existingVideoDetected: "Обнаружено существующее видео",
  videoAlreadyDownloaded: "Это видео уже загружено.",
  viewVideo: "Посмотреть видео",
  previouslyDeletedVideo: "Ранее удаленное видео",
  previouslyDeleted: "Ранее удалено",
  videoWasDeleted: "Это видео было ранее загружено, но удалено.",
  downloadAgain: "Скачать снова",
  downloadedOn: "Скачано",
  editDownloadTime: "Изменить дату добавления",
  downloadTimeOffset: "Смещение UTC",
  downloadTimeAutoDeleteWarning: "Включено автоматическое удаление через {days} дней. Это видео не заблокировано; сохранение более ранней даты добавления может привести к безвозвратному удалению видео и его файлов при плановой очистке.",
  addedTime: "Дата добавления",
  publishDate: "Дата публикации",
  editPublishDate: "Изменить дату публикации",
  publishDateUploadHelper: "Применяется ко всем файлам этой загрузки. Оставьте пустым, чтобы использовать сегодняшнюю дату.",
  publishedOnDate: "Опубликовано {date}",
  addedOnDate: "Добавлено {date}",
  deletedOn: "Удалено",
  existingVideo: "Существующее видео",
  skipped: "Пропущено",
  videoSkippedExists: "Видео уже существует, загрузка пропущена",
  videoSkippedDeleted: "Видео было ранее удалено, загрузка пропущена",
  downloading: "Скачивание...",
  poweredBy: "Работает на MyTube",
  changeSettings: "Изменить настройки",


  // Sorting
  select: "Выбрать",
  sort: "Сортировка",
  sortBy: "Сортировать по",
  dateDesc: "Дата добавления (Сначала новые)",
  dateAsc: "Дата добавления (Сначала старые)",
  viewsDesc: "Просмотры (По убыванию)",
  viewsAsc: "Просмотры (По возрастанию)",
  nameAsc: "Название (А-Я)",
  videoDateDesc: "Дата публикации (Сначала новые)",
  videoDateAsc: "Дата публикации (Сначала старые)",
  random: "Случайно",


  // yt-dlp Configuration
  ytDlpConfiguration: "Конфигурация yt-dlp",
  ytDlpConfigurationDescription: "Настройте параметры загрузки yt-dlp. См. ",
  ytDlpConfigurationDocs: "документацию",
  ytDlpConfigurationDescriptionEnd: " для получения дополнительной информации.",
  ytDlpConfigurationPolicyNotice:
    "Сырая конфигурация yt-dlp отключена политикой безопасности развертывания в режиме доверия application.",
  ytDlpVersion: "Версия yt-dlp:",
  ytDlpVersionUnknown: "неизвестно",
  ytDlpVersionUnavailable: "yt-dlp недоступен",
  ytDlpVersionCheckFailed: "Не удалось получить версию yt-dlp.",
  ytDlpBinaryPath: "Исполняемый файл: {path}",
  ytDlpCheckUpdate: "Проверить обновления",
  ytDlpUpdate: "Обновить yt-dlp",
  ytDlpUpdateAvailable: "Доступно обновление: {version}",
  ytDlpUpToDate: "Актуальная версия",
  ytDlpUpdateInProgress: "Идет обновление yt-dlp. Это может занять несколько минут.",
  ytDlpUpdateSuccess: "yt-dlp обновлен до {version}.",
  ytDlpUpdateNoChange: "yt-dlp уже обновлен до последней доступной версии.",
  ytDlpUpdateFailed: "Не удалось обновить yt-dlp.",
  ytDlpUpdateCustomPathNotice:
    "YT_DLP_PATH закрепляет конкретный исполняемый файл, поэтому MyTube не может его обновить. Обновите его самостоятельно или уберите YT_DLP_PATH.",
  ytDlpUpdatePolicyNotice:
    "В режиме доверия application обновление yt-dlp отключено политикой безопасности развертывания.",
  mountDirectoriesPolicyNotice:
    "Подключенные директории требуют доверия администратора на уровне хоста.",
  customize: "Настроить",
  hide: "Скрыть",
  reset: "Сбросить",
  more: "Ещё",
  proxyOnlyApplyToYoutube: "Прокси применяется только к Youtube",
  proxyBypassHosts: "Обходить прокси для узлов",
  proxyBypassHostsHelp:
    "Имена хостов через запятую, к которым yt-dlp подключается напрямую, минуя HTTP_PROXY контейнера. Поддомены включаются автоматически (surrit.com покрывает и cdn.surrit.com). Действует только на загрузки yt-dlp; чтобы хост обходили все запросы MyTube, задайте NO_PROXY самого контейнера. Не действует, если ниже задан --proxy: он полностью заменяет прокси из переменных окружения.",
  moveSubtitlesToVideoFolder: "Расположение субтитров",
  moveSubtitlesToVideoFolderOn: "Хранить субтитры в папке видео",
  moveSubtitlesToVideoFolderDescription:
    "Если включено, файлы субтитров будут перемещены в ту же папку, что и видеофайл. Если отключено, они будут перемещены в изолированную папку субтитров.",
  moveThumbnailsToVideoFolder: "Расположение миниатюр",
  moveThumbnailsToVideoFolderOn: "Хранить миниатюры в папке видео",
  moveThumbnailsToVideoFolderDescription:
    "Если включено, полноразмерные файлы миниатюр будут перемещены в ту же папку, что и видеофайл. Если выключено, они будут перемещены в отдельную папку изображений. MyTube также хранит небольшой внутренний кэш предпросмотра в `images-small/`, который повторяет структуру папок миниатюр; его можно игнорировать или исключить из библиотек медиасервера.",
  uploadFilenameMode: "Имена загружаемых файлов",
  uploadFilenameModeOriginal: "Сохранять исходное имя файла",
  uploadFilenameModeDescription:
    "Если включено, загруженные видео сохраняют исходное имя файла. Если файл с таким именем уже существует, добавляется короткий ID, например \"My Video [3f9a2c1b].mp4\". Влияет только на новые загрузки; существующие файлы не переименовываются.",

  saveAuthorFilesToCollection: "Сохранять файлы автора в коллекцию",
  saveAuthorFilesToCollectionOn: "Вкл",
  saveAuthorFilesToCollectionOff: "Выкл",
  saveAuthorFilesToCollectionDescription:
    "Автоматически сохранять файлы автора в отдельную коллекцию.",
  authorOrganizationMode: "Организация по автору",
  authorOrganizationModeDescription:
    "Выберите, влияет ли имя автора на физические папки, логические коллекции или ни на то, ни на другое.",
  authorOrganizationModeRoot: "Оставлять в корневых папках",
  authorOrganizationModeRootDescription:
    "Не создавать папки автора и коллекции автора. Используются только плейлистные и ручные коллекции.",
  authorOrganizationModeAuthorFolderOnly: "Только папки автора",
  authorOrganizationModeAuthorFolderOnlyDescription:
    "В режиме legacy-файлов переносит файлы в папки с именем автора без привязки коллекции автора.",
  authorOrganizationModeAuthorCollectionLinked: "Коллекция автора + папка",
  authorOrganizationModeAuthorCollectionLinkedDescription:
    "Привязывает видео к коллекции автора. В режиме legacy-файлов файлы также переносятся в папку автора.",
  authorOrganizationModeRecommendation:
    "Если вам нужны папки по авторам без дублирующих коллекций автора в MyTube, используйте Только папки автора.",
  authorOrganizationModeTemplateNote:
    "Папки авторов теперь применяются к legacy- и non-legacy-пресетам имен файлов. Подпапки шаблона создаются внутри папки автора, когда включен режим папок автора.",
  authorOrganizationModeExistingFiles:
    "Это действует только для новых загрузок. Чтобы переместить уже имеющиеся файлы, сначала сохраните настройки, затем запустите переименование. Оно может переместить и файлы из папок плейлистов и коллекций.",
  cleanupAuthorCollections: "Очистить существующие коллекции автора",
  cleanupAuthorCollectionsDescription:
    "После переключения на Только папки автора удаляет лишние связи коллекций автора у видео, которые уже входят в другую коллекцию. Файлы на диске не перемещаются.",
  cleanupAuthorCollectionsButton: "Удалить лишние связи",
  cleanupAuthorCollectionsConfirmTitle: "Удалить лишние связи коллекций автора",
  cleanupAuthorCollectionsConfirmMessage:
    "Это отвяжет коллекции автора от видео, которые уже входят в другую коллекцию. Пустые коллекции автора будут удалены. Файлы на диске останутся на месте.",
  cleanupAuthorCollectionsSuccess:
    "Удалено {links} связей у {videos} видео. Удалено {collections} пустых коллекций автора.",
  cleanupAuthorCollectionsNothingToDo:
    "Лишних связей коллекций автора для очистки не найдено.",
  cleanupAuthorCollectionsFailed:
    "Не удалось очистить коллекции автора",

  // Cloudflare Tunnel
  cloudflaredTunnel: "Туннель Cloudflare",
  enableCloudflaredTunnel: "Включить Cloudflare Tunnel",
  cloudflaredToken: "Токен туннеля (Необязательно)",
  cloudflaredTokenHelper:
    "Вставьте сюда токен туннеля или оставьте пустым, чтобы использовать случайный быстрый туннель.",
  allowedHosts: "Опубликованные маршруты приложения",
  allowedHostsHelper:
    "Список разрешенных хостов для сервера разработки Vite (разделенные запятыми). Белый список доменов для Cloudflare Tunnel.",
  allowedHostsRequired:
    "Опубликованные маршруты приложения обязательны при предоставлении токена туннеля.",
  waitingForUrl: "Ожидание URL быстрого туннеля...",
  running: "Запущен",
  stopped: "Остановлен",
  tunnelId: "ID туннеля",
  accountTag: "Тег учетной записи",
  copied: "Скопировано!",
  clickToCopy: "Нажмите, чтобы скопировать",
  quickTunnelWarning:
    "URL быстрых туннелей меняются при каждом перезапуске туннеля.",
  managedInDashboard:
    "Публичное имя хоста управляется в панели управления Cloudflare Zero Trust.",


  // Database Export/Import
  exportImportDatabase: "Экспорт/Импорт Базы Данных",
  exportImportDatabaseDescription:
    "Экспортируйте базу данных как файл резервной копии или импортируйте ранее экспортированную резервную копию. Импорт перезапишет существующие данные данными из резервной копии.",
  exportDatabase: "Экспортировать Базу Данных",
  importDatabase: "Импортировать Базу Данных",
  mergeDatabase: "Объединить Базу Данных",
  onlyDbFilesAllowed: "Разрешены только файлы .db",
  importDatabaseWarning:
    "Предупреждение: Импорт базы данных перезапишет все существующие данные. Убедитесь, что вы сначала экспортировали текущую базу данных в качестве резервной копии.",
  mergeDatabaseWarning:
    "Объедините другую резервную копию MyTube с этим экземпляром. Существующие записи сохраняются, а из загруженной базы добавляются только отсутствующие записи.",
  mergeDatabaseContentsVideos:
    "Видео сопоставляются по исходному URL, существующие видео сохраняются.",
  mergeDatabaseContentsCollections:
    "Коллекции и связи видео в них объединяются с коллекциями с таким же именем.",
  mergeDatabaseContentsSubscriptions:
    "Подписки объединяются по URL подписки, существующие подписки сохраняются.",
  mergeDatabaseContentsHistory:
    "История загрузок и отслеживание загрузок добавляются, если совпадающей записи ещё нет.",
  mergeDatabaseContentsTags:
    "Настройки тегов тоже объединяются, чтобы импортированные теги оставались доступными в интерфейсе.",
  mergeDatabaseKeepsCurrentData:
    "Текущие настройки, пароли, активные загрузки и состояние выполнения задач не заменяются.",
  mergeDatabaseStatisticsNotice:
    "Статистика, собранная этим экземпляром, остается локальной и не объединяется из загруженной базы данных.",
  mergeDatabasePreviewScanning: "Сканирование загруженной базы данных...",
  mergeDatabasePreviewResults: "Предпросмотр объединения",
  mergeDatabasePreviewConfirmHint: "Продолжайте, только если эти значения соответствуют ожидаемым.",
  mergeDatabasePreviewFailed: "Не удалось просканировать загруженную базу данных: {error}",
  mergeDatabasePreviewErrorDefault: "Не удалось просканировать загруженную базу данных.",
  mergeDatabaseMergedCount: "Будет объединено: {count}",
  mergeDatabaseSkippedCount: "Пропущено: {count}",
  mergeDatabasePreviewVideos: "Видео",
  mergeDatabasePreviewCollections: "Коллекции",
  mergeDatabasePreviewCollectionLinks: "Связи коллекций",
  mergeDatabasePreviewSubscriptions: "Подписки",
  mergeDatabasePreviewDownloadHistory: "История загрузок",
  mergeDatabasePreviewVideoDownloads: "Отслеживание загрузок",
  mergeDatabasePreviewTags: "Теги",
  mergeDatabasePreviewFavoriteCollections: "Избранные коллекции",
  mergeDatabasePreviewFavoriteAuthors: "Избранные авторы",
  selectDatabaseFile: "Выбрать Файл Базы Данных",
  databaseExportedSuccess: "База данных успешно экспортирована",
  databaseExportFailed: "Не удалось экспортировать базу данных",
  databaseImportedSuccess:
    "База данных успешно импортирована. Существующие данные были перезаписаны данными из резервной копии.",
  databaseImportFailed: "Не удалось импортировать базу данных",
  databaseMergedSuccess:
    "База данных успешно объединена. Текущие данные сохранены, а недостающие данные из резервной копии добавлены.",
  databaseMergeFailed: "Не удалось объединить базу данных",
  cleanupBackupDatabases: "Очистить Резервные Копии Базы Данных",
  cleanupBackupDatabasesWarning:
    "Предупреждение: Это навсегда удалит все файлы резервных копий базы данных (mytube-backup-*.db.backup), которые были созданы во время предыдущих импортов. Это действие нельзя отменить. Вы уверены, что хотите продолжить?",
  backupDatabasesCleanedUp: "Резервные копии базы данных успешно очищены",

  // Media Integrity Audit
  mediaIntegrityAudit: "Проверка целостности медиафайлов",
  mediaIntegrityAuditDescription:
    "Проверяет видео, уже находящиеся в вашей библиотеке, на отсутствующие, обрезанные или нечитаемые файлы. Ничего не изменяется; для каждой проблемы предлагается рекомендуемое действие, а решение принимаете вы.",
  mediaIntegrityAuditCheckTimeline:
    "Также искать пропущенный контент в середине файла (медленнее; в большой библиотеке может занять несколько минут)",
  mediaIntegrityAuditRun: "Запустить проверку",
  mediaIntegrityAuditRunning:
    "Проверка библиотеки. Это может занять несколько минут; во время проверки можно переключиться на другую вкладку.",
  mediaIntegrityAuditTimeout:
    "Проверка заняла больше времени, чем сервер допускает для одного запроса. Она продолжается в фоновом режиме и запоминает уже проверенные файлы, поэтому запустите её снова через несколько минут, чтобы продолжить с того же места.",
  mediaIntegrityAuditFailed: "Не удалось выполнить проверку целостности.",
  mediaIntegrityAuditSummaryClean:
    "Проверено видео: {checked}; проблем не найдено.",
  mediaIntegrityAuditSummaryProblems:
    "Проверено видео: {checked}; требуют внимания: {count}.",
  mediaIntegrityAuditTimelineNotChecked:
    "Пропущенный контент в середине файлов не проверялся. Отметьте параметр выше, чтобы включить эту проверку.",
  mediaIntegrityAuditTimelineIncomplete:
    "Проверка содержимого в середине файла не дала результата для {count} файла(ов). Проверьте их вручную или повторите прерванное сканирование.",
  mediaIntegrityAuditActionRedownload:
    "Рекомендуется: скачать это видео заново.",
  mediaIntegrityAuditActionRefreshDuration:
    "Рекомендуется: обновить сохранённую длительность. Сам файл выглядит целым.",
  mediaIntegrityAuditActionManualReview:
    "Рекомендуется: проверить этот файл вручную.",

  // History Filter
  filterAll: "Все",
  backupDatabasesCleanupFailed:
    "Не удалось очистить резервные копии базы данных",
  restoreFromLastBackup: "Восстановить из Последней Резервной Копии",
  restoreFromLastBackupWarning:
    "Предупреждение: Это восстановит базу данных из последнего файла автоматической резервной копии. Все текущие данные будут перезаписаны данными из резервной копии. Это действие нельзя отменить. Вы уверены, что хотите продолжить?",
  restoreFromLastBackupSuccess:
    "База данных успешно восстановлена из резервной копии",
  restoreFromLastBackupFailed: "Не удалось восстановить из резервной копии",
  lastBackupDate: "Дата последней резервной копии",
  noBackupAvailable: "Резервная копия недоступна",
  failedToDownloadVideo:
    "Не удалось скачать видео. Пожалуйста, попробуйте снова.",
  failedToDownload: "Не удалось скачать. Пожалуйста, попробуйте снова.",
  openFolder: "Открыть папку",
  openInNewTab: "Открыть в новой вкладке",
  copyLink: "Копировать ссылку",
  refresh: "Обновить",
  showSensitiveContent: "Показать чувствительный контент",
  hideSensitiveContent: "Скрыть чувствительный контент",
  sensitiveContentWarning:
    "Это видео может содержать чувствительный контент. Нажмите для просмотра.",
  soundNone: "Нет",
  soundBell: "Звонок колокольчика",
  soundMessage: "Входящее сообщение",
  soundMicrowave: "Звонок микроволновки",
  soundNotification: "Новое уведомление",
  soundDrop: "Предмет падает в воду",
  soundWater: "Капля воды на металл",
  videoLoadTimeout:
    "Видео загружается слишком долго. Пожалуйста, попробуйте еще раз или проверьте подключение.",
  failedToLoadVideo: "Не удалось загрузить видео.",
  videoLoadingAborted: "Загрузка видео была прервана.",
  videoLoadNetworkError:
    "Сетевая ошибка при загрузке видео. Пожалуйста, проверьте подключение.",
  safariWebmLimitedSupportError:
    "Safari ограниченно поддерживает кодек WebM/VP9, особенно для видео 4K. Пожалуйста, заново загрузите видео в формате H.264/MP4 для лучшей совместимости с Safari.",
  safariVideoDecodeError:
    "Ошибка декодирования видео. Возможно, Safari не поддерживает этот видеокодек. Попробуйте заново загрузить видео в формате H.264/MP4.",
  videoDecodeError:
    "Ошибка декодирования видео. Файл может быть поврежден или использовать неподдерживаемый кодек.",
  safariVideoFormatNotSupported:
    "Формат видео не поддерживается Safari. Safari лучше всего работает с видео H.264/MP4. Пожалуйста, заново загрузите видео с кодеком H.264 или попробуйте другой браузер, например Chrome.",
  browserVideoFormatNotSupported:
    "Формат видео не поддерживается вашим браузером.",

  // Ошибки промежуточного ПО настроек на основе ролей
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
  rssRoleDescription: "visitor показывает только публичные видео; admin также включает скрытые видео. Роль нельзя изменить после создания.",
  rssFilters: "Filters",
  rssChannelsSelectedAuthorDisabled: "Channel selected - author filter disabled",
  rssDays: "{days} days",

  settingsApiKeyForbidden:
    "Аутентификация по API-ключу не может получить доступ к конечным точкам настроек.",
  settingsVisitorAccessRestricted:
    "Роль посетителя: Доступ к этому ресурсу ограничен.",
  settingsVisitorWriteRestricted:
    "Роль посетителя: Операции записи запрещены. Доступ только для чтения.",
  settingsVisitorWriteForbidden:
    "Роль посетителя: Операции записи не разрешены.",
  settingsAuthRequired:
    "Требуется аутентификация. Пожалуйста, войдите в систему для доступа к этому ресурсу.",

  // Filename template
  filenameTemplate: "Именование файлов",
  filenameTemplateDescription:
    "Выберите, как будут называться загруженные файлы. Ненаследуемые режимы включают структуру папок, удобную для медиацентров.",
  filenamePresetLabel: "Режим именования",
  filenamePresetLegacy: "Текущий совместимый режим (Название-Автор-Год)",
  filenamePresetMediaCenterDateIndex:
    "Медиацентр — сезон/эпизод по дате и индексу",
  filenamePresetMediaCenterPlaylistSeason:
    "Медиацентр — сезон на плейлист, по дате",
  filenamePresetChannelYearDateIndex:
    "Канал – сезон/эпизод по году и дате",
  filenamePresetPlaylistStaticIndex:
    "Плейлист – сезон 1 / эпизод по индексу",
  filenamePresetPlaylistStaticDate:
    "Плейлист – сезон 1 / эпизод по дате",
  filenamePresetSourceDateFlat: "Источник — дата, затем название",
  filenamePresetSourceDateId: "Источник - дата, название и ID источника",
  filenamePresetCustom: "Пользовательский шаблон",
  filenameCustomTemplateLabel: "Пользовательский шаблон",
  filenameCustomTemplatePlaceholder: "{{ source_collection_name }}/{{ season_by_year__episode_by_date_and_index }} - {{ title }}.{{ ext }}",
  filenamePreviewTitle: "Предпросмотр",
  filenamePreviewVideo: "Видео",
  filenamePreviewThumbnail: "Миниатюра",
  filenamePreviewSubtitle: "Субтитры",
  filenamePreviewScenarioChannel: "Канал",
  filenamePreviewScenarioPlaylist: "Плейлист",
  filenamePreviewScenarioSingle: "Одиночное видео",
  filenameWarningMediaPlaylistIndexUnavailable:
    "media_playlist_index недоступен для источников без плейлиста и будет заменён на 00.",
  filenameWarningSourceCollectionMetadataMayBeEmpty:
    "source_collection_name/id может быть пустым для загрузок одиночного видео.",
  filenameWarningIdSourceSemanticsV2:
    "id теперь всегда означает ID видео на исходной платформе. Раньше пакетное переименование существующей библиотеки использовало локальный ID строки MyTube. Используйте local_video_id, если нужно прежнее значение.",
  filenameValidating: "Проверка…",
  filenameValidationError: "Ошибка шаблона",
  filenameBatchRenameButton:
    "Переименовать существующие файлы по текущему шаблону",
  filenameBatchRenameDescription:
    "Переименовывает все локальные видео, изображения и файлы субтитров в соответствии с текущим шаблоном именования, показанным выше. Сохранение меняет только значение по умолчанию для будущих загрузок. Во время переименования загрузки приостанавливаются.",
  filenameBatchRenameDisabledRunning:
    "Задача переименования уже выполняется.",
  filenameBatchRenameDisabledInvalidTemplate:
    "Исправьте пользовательский шаблон перед запуском переименования.",
  filenameBatchRenameConfirmTitle: "Переименовать все локальные файлы?",
  filenameBatchRenameConfirmBody:
    "Это переименует все локальные видео, миниатюры и файлы субтитров в соответствии с текущим шаблоном именования, показанным выше, даже если вы еще не сохранили настройки. Операцию нельзя автоматически отменить. Если она будет прервана, уже переименованные файлы сохранят свои новые имена.",
  filenameBatchRenameConfirm: "Начать переименование",
  filenameBatchRenameRunning: "Переименование файлов…",
  filenameBatchRenamePaused:
    "Загрузки приостановлены, пока выполняется переименование.",
  filenameBatchRenameComplete: "Переименование завершено",
  filenameBatchRenameSummary:
    "{succeeded} переименовано, {skipped} пропущено, {failed} с ошибкой.",
  filenameBatchRenameError: "Не удалось переименовать",
  // Filename template reference (information panel)
  filenameRefInformationTitle: 'Справка',
  filenameRefInfoLiquid:
    'Используйте синтаксис Liquid, например {{ title }}, для псевдонимов именования MyTube и однословных полей метаданных yt-dlp.',
  filenameRefInfoYtdlp:
    'Используйте синтаксис yt-dlp, например %(upload_date>%Y-%m-%d)s или %(subtitles.en.-1.ext)s, для форматированных дат, длительностей и вложенных путей к сырым метаданным.',
  filenameRefInfoExtension:
    'Последний сегмент имени файла должен заканчиваться на .{{ ext }}, .%(ext)s или .%(ext)S.',
  filenameRefInfoFallbacks:
    'source_collection_name/id может быть пустым при загрузке одного видео; media_playlist_index заменяется на 00 вне источников-плейлистов.',
  filenameRefSectionCoreTitle: 'Основные поля',
  filenameRefSectionUploadTitle: 'Пространство имён upload_*',
  filenameRefSectionSourceTitle: 'Пространство имён source_*',
  filenameRefSectionPlaylistTitle: 'Пространство имён плейлистов',
  filenameRefSectionSeasonTitle: 'Псевдонимы season_*',
  filenameRefSectionStaticTitle: 'Псевдонимы static_*',
  filenameRefSectionRawMetadataTitle: 'Сырые метаданные yt-dlp',
  filenameRefSectionRawMetadataDescription:
    'Эти шаблоны предоставляют доступ к метаданным yt-dlp помимо встроенных псевдонимов.',
  filenameRefItemTitleDesc: 'Название видео.',
  filenameRefItemIdDesc: "Псевдоним стабильного ID видео на исходной платформе.",
  filenameRefItemSourceVideoIdDesc: "Стабильный ID видео на исходной платформе.",
  filenameRefItemLocalVideoIdDesc: "Локальный ID строки MyTube в библиотеке.",
  filenameRefItemDownloadDatetimeDesc: "Момент загрузки в UTC в формате YYYY-MM-DD_HH-MM-SS.",
  filenameRefItemExtDesc: 'Конечное расширение файла без точки.',
  filenameRefItemUploaderDesc: 'Имя загрузчика или автора.',
  filenameRefItemChannelDesc: 'Название канала; при отсутствии используется имя загрузчика.',
  filenameRefItemDurationStringDesc: 'Длительность в формате HH-MM-SS или MM-SS.',
  filenameRefItemArtistNameDesc: 'Цепочка резервных значений в стиле исполнителя для именования в медиацентре.',
  filenameRefItemUploadDateDesc: 'Дата загрузки в формате ГГГГММДД.',
  filenameRefItemUploadYyyyMmDdDesc: 'Дата загрузки в формате ГГГГ-ММ-ДД.',
  filenameRefItemUploadYearDesc: 'Год загрузки.',
  filenameRefItemUploadMonthDesc: 'Месяц загрузки.',
  filenameRefItemUploadDayDesc: 'День месяца загрузки.',
  filenameRefItemSourceCustomNameDesc:
    'Имя источника или подписки, заданное пользователем. При прямой загрузке используется имя загрузчика или канала, если пользовательское значение не задано.',
  filenameRefItemSourceCollectionNameDesc: 'Название канала, плейлиста или коллекции при наличии.',
  filenameRefItemSourceCollectionIdDesc: 'ID канала, плейлиста или коллекции при наличии.',
  filenameRefItemSourceCollectionTypeDesc: 'Одно из: channel, playlist, single или unknown.',
  filenameRefItemMediaPlaylistIndexDesc: 'Индекс плейлиста, дополненный до двух цифр.',
  filenameRefItemSeasonFromDateDesc: 'Год загрузки.',
  filenameRefItemSeasonEpisodeFromDateDesc: 'Ключ эпизода на основе даты.',
  filenameRefItemSeasonEpisodeIndexFromDateDesc: 'Ключ эпизода на основе даты с двузначным суффиксом дневного индекса.',
  filenameRefItemSeasonByYearEpisodeByDateDesc: 'Папка сезона плюс ключ эпизода на основе даты.',
  filenameRefItemSeasonByPlaylistEpisodeByDateDesc:
    "Один сезон на плейлист, номер эпизода на основе даты. Видео вне плейлиста попадают в сезон своего года. Размещайте сразу после {{ source_custom_name }}/.",
  filenameRefItemSeasonByYearEpisodeByDateAndIndexDesc: 'Папка сезона плюс ключ эпизода на основе даты с суффиксом дневного индекса.',
  filenameRefItemStaticSeasonEpisodeByIndexDesc: 'Папка «Сезон 1» плюс двузначный номер эпизода по порядку плейлиста.',
  filenameRefItemStaticSeasonEpisodeByDateDesc: 'Папка «Сезон 1» плюс ключ эпизода на основе даты.',
  filenameRefItemGenericSingleWordDesc:
    'Любое однословное поле метаданных yt-dlp можно использовать с синтаксисом Liquid, если оно присутствует в сырых метаданных.',
  filenameRefItemBasicYtdlpDesc:
    'Синтаксис заполнителей yt-dlp поддерживается для полей title, id, channel, uploader, upload_date и ext.',
  filenameRefItemFormattedUploadDateDesc: 'Форматирует upload_date с использованием форматирования дат yt-dlp.',
  filenameRefItemFormattedDurationDesc: 'Форматирует длительность с использованием форматирования времени yt-dlp.',
  filenameRefItemNestedPathDesc:
    'Читает вложенные пути к сырым метаданным, включая индексы массивов, через синтаксис заполнителей yt-dlp.',

  // Statistics
  statisticsTitle: "Статистика",
  statisticsSection: "Статистика",
  statisticsHelper: "Статистика хранится только локально в MyTube.",
  statisticsEnableLabel: "Включить сбор статистики",
  statisticsRetentionLabel: "Хранить подробные данные событий",
  statisticsRetention90: "90 дней",
  statisticsRetention365: "365 дней",
  statisticsRetentionForever: "Бессрочно",
  statisticsCaptureSearchTextLabel:
    "Включать исходный текст поиска в отчёты",
  statisticsTrackVisitorLabel: "Отслеживать активность посетителей",
  statisticsKeepDataLabel: "Сохранять данные при отключении сбора",
  statisticsClear: "Очистить собранную статистику",
  statisticsClearConfirm: "Очистить все собранные статистические данные?",
  statisticsClearSuccess: "Статистические данные очищены.",
  statisticsAdminOnly: "Статистика доступна только администраторам.",
  statisticsDisabledNotice:
    "Сбор статистики отключён. Включите его в Настройки → Дополнительно → Статистика.",
  statisticsDisabledKeepVisibleNotice:
    "Сбор статистики отключён. Существующие отчёты останутся доступными, пока вы их не очистите.",
  statisticsDisabledOpenSettings: "Изменить в настройках",
  statisticsHealth: "Состояние статистики",
  statisticsLastRunAt: "Последний запуск {date}",
  statisticsWorkerNotRunYet: "Воркер еще не запускался",
  statisticsDirtyDays: "Дней с изменениями: {count}",
  statisticsSealedDays: "Запечатанных дней: {count}",
  statisticsLastHourAccepted: "Принято за последний час: {count}",
  statisticsDropped: "Отброшено: {count}",
  statisticsErrors: "Ошибки: {count}",
  statisticsSealedDayDrops: "Отброшено в запечатанных днях: {count}",
  statisticsCompletedCount: "{count} завершено",
  statisticsFailedCount: "{count} с ошибкой",
  statisticsNotEnoughHistoricalDataYet:
    "Исторических данных пока недостаточно",
  statisticsNoData: "Нет данных",
  statisticsItem: "Элемент",
  statisticsValue: "Значение",
  statisticsDaysRemaining: "{count} дн.",
  statisticsDiskRunwayUnavailable: "Недоступно для этого режима хранения",
  statisticsDiskRunwayInsufficientActivity: "Недостаточно недавней активности",
  statisticsFailureBucket_auth_required: "Требуется аутентификация",
  statisticsFailureBucket_source_unavailable: "Источник недоступен",
  statisticsFailureBucket_geo_or_network_blocked: "Гео- или сетевой блок",
  statisticsFailureBucket_extractor_changed: "Изменился экстрактор",
  statisticsFailureBucket_filesystem_error: "Ошибка файловой системы",
  statisticsFailureBucket_cloud_upload_failed: "Сбой загрузки в облако",
  statisticsFailureBucket_unknown: "Неизвестно",
  totalVideos: "Всего видео",
  totalStorage: "Общий объём хранения",
  downloadSuccessRate: "Успешность загрузок",
  netNewVideos: "Чистый прирост видео",
  downloadVolume: "Объём загрузок",
  watchTime: "Время просмотра",
  diskRunway: "Запас диска",
  activeSubscriptions: "Активные подписки",
  activeRssTokens: "Активные RSS-токены",
  watchTimeByDay: "Время просмотра по дням",
  completedVsFailedByDay: "Успешные и неудачные загрузки по дням",
  libraryAdditionsByDay: "Пополнения библиотеки по дням",
  topWatchedVideos: "Самые просматриваемые видео",
  mostProductiveSubscriptions: "Самые продуктивные подписки",
  mostAccessedRssFeeds: "Самые посещаемые RSS-ленты",
  mostCommonFailures: "Самые частые категории ошибок",
  largestNeverWatched: "Самые большие непросмотренные элементы",
  last7Days: "Последние 7 дней",
  last30Days: "Последние 30 дней",
  last90Days: "Последние 90 дней",
  last365Days: "Последние 365 дней",
  exportCsv: "Экспорт CSV",
  exportJson: "Экспорт JSON",
  recomputeStatistics: "Пересчитать",
  favorite: "Избранное",
  favoritesEmptyTitle: "Избранного пока нет",
  favoritesEmptySubtitle: "Поставьте звезду коллекциям и авторам, чтобы закрепить их здесь.",
  favoriteCollection: "Добавить коллекцию в избранное",
  favoriteAuthor: "Добавить автора в избранное",
  unfavorite: "Удалить из избранного",
  favoriteCollections: "Избранные коллекции",
  favoriteAuthors: "Избранные авторы",
  topRated: "Лучшие оценки",
  topRatedSubtitle: "Видео с лучшими оценками в библиотеке",
  featured: "Рекомендуемое",
  continueWatching: "Продолжить просмотр",
  browseCollections: "Просмотреть коллекции",
  findAuthors: "Найти авторов",
  favoritesUpdateFailed: "Не удалось обновить избранное",
  favoriteUnavailable: "Недоступно",
  favoritesLoadFailed: "Не удалось загрузить некоторые избранные элементы",
  stars: "звёзд",
  play: "Воспроизвести",
  openCollection: "Открыть коллекцию",

  // Gesture Login (admin only)
  or: "ИЛИ",
  gestureLogin: "Вход жестом",
  loginMethod: "Способ входа",
  loginMethodGesture: "Жест",
  loginMethodPassword: "Пароль",
  gestureLoginHelper: "Нарисуйте узор 3x3, чтобы войти как администратор. Вход по паролю остаётся доступным для восстановления после трёх неверных жестов.",
  gestureLoginConvenienceWarning: "Жест — это удобство, а не замена пароля. По возможности используйте HTTPS.",
  gestureLoginPasswordRequired: "Сначала включите и сохраните вход по паролю.",
  gestureLoginSavePrerequisitesFirst: "Сохраните настройки входа и пароля, прежде чем включать вход жестом.",
  gestureLoginDisablePasswordBlocked: "Отключите вход жестом, прежде чем отключать вход по паролю.",
  gestureLoginSetUpTitle: "Настроить вход жестом",
  gestureLoginChange: "Изменить жест",
  gestureLoginChangeTitle: "Изменить жест",
  gestureLoginSetNew: "Задать новый жест",
  gestureLoginRemoveTitle: "Отключить вход жестом",
  gestureLoginRemoveMessage: "Сохранённый жест будет удалён немедленно. Это действие нельзя отменить.",
  gestureLoginRemoveFailed: "Не удалось удалить вход жестом. Попробуйте ещё раз.",
  gestureLoginStep: "Шаг {current} из {total}",
  gestureLoginDrawInstruction: "Нарисуйте жест, соединяющий не менее 3 точек.",
  gestureLoginConfirmInstruction: "Нарисуйте тот же жест ещё раз для подтверждения.",
  gestureLoginReleaseInstruction: "Удерживайте и рисуйте. Отпустите, чтобы подтвердить этот шаг.",
  gestureLoginSignInInstruction: "Удерживайте и рисуйте; отпустите, чтобы войти.",
  gestureLoginStepTwoAnnouncement: "Нарисуйте тот же жест ещё раз для подтверждения.",
  gestureLoginMinimumDots: "Нарисуйте жест, соединяющий не менее 3 точек.",
  gestureLoginMismatch: "Жесты не совпадают. Начните заново.",
  gestureLoginSaveFailed: "Не удалось сохранить вход жестом. Попробуйте ещё раз.",
  gestureLoginLockedSettings: "Временно заблокировано. Выйдите и один раз войдите с паролем администратора, чтобы восстановить.",
  gestureLoginLockedPasswordRecovery: "Вход жестом заблокирован после 3 неверных попыток. Войдите один раз с паролем администратора, чтобы восстановить.",
  gestureLoginIncorrectAttemptsRemaining: "Неверный жест. Осталось попыток: {count}.",
  gestureLoginStateUnavailable: "Не удалось проверить состояние входа жестом, поэтому вход по паролю сейчас отключить нельзя.",
  gestureLoginUnavailable: "Вход жестом недоступен.",
  gestureLoginResetRequired: "Сохранённый жест больше нельзя проверить на этом сервере. Задайте новый.",
  gestureLoginStatusFailed: "Не удалось загрузить состояние входа жестом.",
  gestureLoginRetryStatus: "Повторить",
  downloadBilibiliDanmaku: "Загружать данмаку Bilibili",
  downloadBilibiliDanmakuDescription: "Получать комментарии текущей части после загрузки видео. Ошибка данмаку не влияет на загрузку видео.",
  danmaku: "Данмаку",
  danmakuLoading: "Загрузка данмаку…",
  danmakuReady: "Данмаку готовы",
  danmakuEmpty: "Нет поддерживаемых комментариев",
  danmakuNone: "Нет дорожки данмаку",
  danmakuLoadFailed: "Не удалось загрузить данмаку",
  danmakuIgnored: "Пропущено комментариев",
  danmakuOperationFailed: "Не удалось обновить данмаку. Сохранённая дорожка доступна.",
  danmakuArea: "Область показа",
  danmakuAreaFull: "Вся",
  danmakuOpacity: "Непрозрачность",
  danmakuSize: "Размер текста",
  danmakuSpeed: "Скорость",
  danmakuOffset: "Смещение (секунды; плюс задерживает)",
  danmakuExternalNotice: "Данмаку не отображаются в режиме картинка в картинке, при трансляции и во внешних плеерах.",
  danmakuImport: "Импорт XML Bilibili (до 8 МиБ)",
  danmakuInvalidFile: "Выберите корректный XML Bilibili в UTF-8 размером до 8 МиБ.",
  danmakuReplaceConfirm: "Заменить текущую дорожку?",
  danmakuLoad: "Загрузить данмаку",
  danmakuRefresh: "Получить / повторить загрузку данмаку Bilibili",
  danmakuDeleteConfirm: "Удалить сохранённую дорожку?",
  danmakuDelete: "Удалить данмаку",

  // Player quality (variants)
  quality: "Качество",
  qualityOriginal: "Оригинал",
  qualityGenerate: "Создать…",
  qualityGenerating: "Создаётся {progress}%",
  qualityQueued: "В очереди",
  qualityGenerateFailed: "Ошибка",
  qualityRetry: "Повторить",
  qualityCancelGeneration: "Отменить создание",
  qualityDeleteVariant: "Удалить этот файл",
  qualityGenerateSection: "Создать более низкое качество",
  qualityGenerateTitle: "Создать версию {quality}?",
  qualityGenerateDescription: "Текущий файл {source} будет перекодирован в {quality} (MP4).",
  qualityGenerateEstimate: "Займёт около {size}; исходный файл не изменится",
  qualityGenerateBackground: "Перекодирование идёт в фоне, можно продолжать смотреть",
  qualityGenerateDuration: "Длительность видео {duration}; перекодирование может занять от нескольких минут до четверти часа",
  qualityGenerateConfirm: "Создать",
  qualityInsufficientSpace: "Недостаточно свободного места (нужно не меньше {required}, осталось {free})",
  qualityGenerated: "{quality} готово",
  qualitySwitch: "Переключить",
  qualityStallSuggestion: "Воспроизведение постоянно прерывается. Переключить на {quality}?",
  qualityVariantUnavailable: "Файл {quality} недоступен; включено исходное качество",
  qualityUnavailableCloud: "Пока недоступно для видео в облаке",
  qualityUnavailableMount: "Пока недоступно для подключённых папок",
  qualityUnavailableFfmpeg: "ffmpeg не найден",
  qualityUnavailableSourceMissing: "Исходный файл отсутствует",
  qualityUnavailableResolution: "Исходное разрешение неизвестно",
  qualityUnavailableNotLocal: "Только для видео, хранящихся на этом сервере",
  qualityBusyRenaming: "Файлы переименовываются; повторите чуть позже",
  qualityGenerateRequestFailed: "Не удалось начать создание {quality}",
  qualityDeleteFailed: "Не удалось удалить файл {quality}",
  qualityCancelFailed: "Не удалось отменить создание {quality}",
  qualityAdded: "Добавлено",
  qualityMayNotPlay: "Может не воспроизводиться в этом браузере",
  qualityAddedUnplayable: "Не удалось воспроизвести добавленную версию {quality}; включён оригинал",
  videoSourcesTitle: "Версии видео",
  videoSourcesDescription: "Добавьте другие файлы этого видео, например с другим разрешением или кодеком. На них можно переключиться в меню качества плеера. При повторном скачивании видео они сохраняются, при удалении видео удаляются вместе с ним.",
  videoSourcesEmpty: "Версии ещё не добавлены",
  videoSourcesAdd: "Добавить версию",
  videoSourcesChecking: "Проверка файла...",
  videoSourcesAdded: "Версия добавлена",
  videoSourcesRemove: "Убрать версию",
  videoSourcesRemoveConfirm: "Удалить «{name}» с сервера? Это действие нельзя отменить.",
  videoSourcesMissing: "Файл отсутствует",
  videoSourcesDurationDiffers: "Длительность отличается от оригинала",
  videoSourcesInvalid: "Этот файл не является поддерживаемым видео",
  videoSourcesExists: "Этот файл уже добавлен",
  videoSourcesAddFailed: "Не удалось добавить версию",
  videoSourcesRemoveFailed: "Не удалось убрать версию",

  // Multi-instance federation
  federationTitle: "Библиотека нескольких экземпляров",
  federationDescription: "Подключите несколько серверов MyTube: разрешите другим экземплярам читать эту библиотеку и просматривайте их библиотеки отсюда.",
  federationHelpToggle: "Как это работает",
  federationHelpStepsTitle: "С чего начать",
  federationHelpStep1: "На экземпляре, видео которого вы хотите открыть, выберите «{action}» в разделе «{section}» и скопируйте ключ. Он показывается только один раз.",
  federationHelpStep2: "На экземпляре, с которого вы смотрите, выберите «{action}» в разделе «{section}» и введите адрес другого экземпляра и ключ. Используйте адрес, доступный с этого сервера, например его адрес в локальной сети.",
  federationHelpStep3: "Его видео синхронизируются сюда примерно раз в минуту и появляются в вашей медиатеке с пометкой, с какого экземпляра они пришли.",
  federationHelpNotesTitle: "Полезно знать",
  federationHelpNoteOwner: "Видео других экземпляров видны только администраторам. Если «{setting}» выключено, их видит любой, кто может открыть этот экземпляр. Здесь они доступны только для просмотра: редактируйте, оценивайте и удаляйте их на их собственном экземпляре.",
  federationHelpNoteNetwork: "Обоим экземплярам нужна версия MyTube с этой функцией. Адреса локальной сети могут использовать http, адреса в интернете — только https.",
  federationHelpNoteBackup: "Сохраняйте вместе с базой данных ключ, которым защищены сохранённые ключи доступа: значение MYTUBE_FEDERATION_KEY, если вы его задали, иначе файл federation.key в каталоге данных. Без него сохранённые ключи подключённых экземпляров нельзя прочитать.",
  federationHelpGuide: "Открыть полное руководство",
  federationThisInstance: "Этот экземпляр",
  federationInstanceId: "ID экземпляра",
  federationCopy: "Копировать",
  federationResetIdentity: "Сбросить идентификатор",
  federationResetIdentityTitle: "Сбросить идентификатор этого экземпляра?",
  federationResetIdentityMessage: "Только для копии другой установки, которая продолжает работать. Этот экземпляр получит новый ID, а все выданные им ключи доступа будут отозваны; другим экземплярам понадобятся новые ключи.",
  federationResetIdentityDone: "Идентификатор сброшен; отозвано ключей доступа: {count}",
  federationTokensTitle: "Доступ для других экземпляров",
  federationTokensDescription: "Выдайте ключ доступа другому серверу MyTube, чтобы он мог читать эту библиотеку. Каждый ключ работает только для одного экземпляра.",
  federationCreateToken: "Выдать ключ доступа",
  federationNoTokens: "Ключи доступа ещё не выданы.",
  federationTokenLabel: "Метка",
  federationTokenScopes: "Разрешения",
  federationScopeLibrary: "Просмотр библиотеки",
  federationScopeMedia: "Воспроизведение медиа",
  federationVisibility: "Скрытые видео",
  federationVisibilityPublic: "Только видимые видео",
  federationVisibilityOwner: "Включая скрытые видео",
  federationExpiry: "Срок действия",
  federationExpiryDays: "Через {days} дн.",
  federationTokenStatusActive: "Активен",
  federationTokenStatusSuspended: "Ожидает подтверждения",
  federationTokenStatusExpired: "Истёк",
  federationTokenStatusRevoked: "Отозван",
  federationTokenBoundTo: "Используется экземпляром {instanceId}",
  federationTokenUnused: "Ещё не использовался",
  federationTokenLastUsed: "последнее использование {time}",
  federationTokenSuspendedHint: "Этот ключ вернулся вместе с восстановлением базы данных. Возобновите его, если он должен работать, или замените.",
  federationRotate: "Заменить ключ",
  federationRotateConfirm: "Заменить этот ключ доступа? Текущий ключ сразу перестанет работать; передайте новый другому экземпляру.",
  federationRevoke: "Отозвать",
  federationRevokeConfirm: "Отозвать этот ключ доступа? Другой экземпляр сразу потеряет доступ.",
  federationDeleteTokenConfirm: "Удалить этот ключ доступа? Он сразу перестанет работать, и его нельзя будет восстановить.",
  federationCredentialTitle: "Скопируйте ключ доступа сейчас",
  federationCredentialWarning: "Ключ показывается только один раз. Вставьте его в настройки другого экземпляра.",
  federationCredentialCopied: "Ключ доступа скопирован",
  federationCopyFailed: "Не удалось скопировать. Выделите текст и скопируйте его вручную.",
  federationFromInstance: "С {name}",
  federationItemStale: "При последней синхронизации {name} был недоступен, поэтому данные могут быть устаревшими.",
  federationItemOffline: "{name} сейчас не отвечает, поэтому это видео нельзя воспроизвести.",
  federationPeersTitle: "Подключённые экземпляры",
  federationPeersDescription: "Подключитесь к другому серверу MyTube с помощью выданного им ключа доступа. Его видео синхронизируются сюда, и пока их видите только вы.",
  federationAddPeer: "Подключить экземпляр",
  federationNoPeers: "Подключённых экземпляров пока нет.",
  federationPeerUrl: "Адрес",
  federationPeerUrlHint: "Адрес, доступный с этого сервера, например http://192.168.1.20:5556. Запросы отправляет этот сервер, а не ваш браузер. Адреса в интернете должны использовать https.",
  federationPeerCredential: "Ключ доступа",
  federationPeerAdded: "Экземпляр подключён; идёт синхронизация",
  federationPeerStatusPending: "Ожидает синхронизации",
  federationPeerStatusOk: "Синхронизирован",
  federationPeerStatusError: "Синхронизация не удалась; показаны последние синхронизированные видео",
  federationPeerStatusCredentialRejected: "Ключ доступа отклонён",
  federationPeerStatusCredentialMissing: "Ключ доступа недоступен",
  federationPeerStatusIdentityMismatch: "По этому адресу другой экземпляр",
  federationPeerStatusIncompatible: "Требуется обновление",
  federationPeerDisabled: "Отключён",
  federationPeerLan: "Локальная сеть",
  federationPeerEnabled: "Включён",
  federationPeerLastSync: "последняя синхронизация {time}",
  federationPeerNeverSynced: "ни разу не синхронизировался",
  federationSyncNow: "Синхронизировать сейчас",
  federationSyncDone: "{name} синхронизирован",
  federationSyncFailed: "Не удалось синхронизировать {name}: {error}",
  federationReplaceCredential: "Заменить ключ доступа",
  federationReplaceCredentialDone: "Ключ доступа заменён; идёт синхронизация",
  federationRemovePeerConfirm: "Удалить {name}? Видео, синхронизированные с {name}, будут удалены здесь; на {name} ничего не удаляется.",
  federationRemovePeerDone: "Удалён {name} и синхронизированные видео: {count}",
  federationActionFailed: "Действие не выполнено: {error}",
  federationLoadError: "Не удалось загрузить настройки нескольких экземпляров.",

};
