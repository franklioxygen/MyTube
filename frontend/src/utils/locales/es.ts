export const es = {
  // Author avatar management
  authorAvatarSourceFetch: "Obtener desde la fuente",
  authorAvatarSourceChannel: "Canal de origen",
  authorAvatarSourceUnavailable: "No hay dirección de canal disponible. Elige una imagen local.",
  authorAvatarSourceError: "No se pudo obtener el avatar. El actual no ha cambiado. Revisa la conexión, las cookies o los ajustes de la plataforma.",
  authorAvatarSourcePreview: "Vista previa de la nueva imagen. Guarda para sustituir el avatar; restaurar seguirá usando la caché original.",
  authorAvatarSourceHint: "Obtener solo crea una vista previa. El avatar cambia al guardar.",
  authorAvatarTitle: "Avatar del autor",
  authorAvatarChange: "Cambiar avatar",
  authorAvatarSet: "Establecer avatar",
  authorAvatarScope: "Actualizar el avatar de «{author}» en {count} vídeos.",
  authorAvatarMultipleSources: "Este grupo contiene varias fuentes. El avatar se aplicará a todas.",
  authorAvatarMove: "Arrastra o usa las flechas para mover el recorte.",
  authorAvatarZoom: "Zoom",
  authorAvatarCenter: "Centrar",
  authorAvatarSmall: "Esta imagen es pequeña y puede verse borrosa.",
  authorAvatarCustom: "Avatar personalizado",
  authorAvatarAuto: "Avatar descargado automáticamente",
  authorAvatarNone: "Sin avatar",
  authorAvatarRestoring: "Avatar predeterminado seleccionado. Guarda para aplicar.",
  authorAvatarRestore: "Restaurar avatar predeterminado",
  authorAvatarSave: "Guardar avatar",
  authorAvatarSaved: "Avatar del autor guardado",
  authorAvatarLoadError: "No se pudieron cargar los datos del autor.",
  authorAvatarSaveError: "No se pudo confirmar el guardado. Se ha recargado el estado actual. Puedes reintentarlo.",
  authorAvatarFormatHint: "JPEG, PNG o WebP · hasta 5 MiB · solo imágenes estáticas",
  authorAvatarFormatError: "Selecciona una imagen estática JPEG, PNG o WebP válida de hasta 5 MiB.",
  authorAvatarDimensionsError: "Máximo 8192 píxeles por lado y 16 megapíxeles.",
  authorAvatarUploadHint: "Se guarda por separado y se aplica a todos los vídeos de este autor.",
  authorAvatarNewAuthor: "Autor nuevo",
  authorAvatarPending: "Vista previa: guarda para aplicar",

  // Bulk video organization
  bulkInvalidVideos: "Las etiquetas de {count} vídeos seleccionados están dañadas. No se modificó ningún vídeo. Exclúyelos para continuar o repara las etiquetas.",
  bulkRemoveInvalid: "Excluir vídeos dañados",
  bulkRequestNotSent: "No se pudo enviar la solicitud. No se modificó ningún vídeo. Inténtalo de nuevo.",
  bulkSelectVideos: "Seleccionar vídeos",
  bulkExitSelection: "Salir de la selección",
  bulkSelectedCount: "{count} seleccionados",
  bulkSelectPage: "Todos",
  bulkSelectPageDescription: "Todos los vídeos de esta página",
  bulkSelectResults: "Seleccionar resultados ({count})",
  bulkClearSelection: "Limpiar",
  bulkSelectionLimit: "Select up to 500 videos. Narrow the filter or select videos individually.",
  bulkTagsTitle: "Add tags to {count} videos",
  bulkTagsHint: "Existing tags are preserved. Only the selected tags will be added.",
  bulkTagsValidation: "Add 1–20 tags, up to 80 characters each. Press Enter to add a tag.",
  bulkCollectionTitle: "Add {count} videos to a collection",
  bulkCollectionHint: "Existing collection memberships and video file locations are preserved.",
  bulkExistingCollection: "Colección existente",
  bulkNewCollection: "Nueva colección",
  bulkCollectionNameHint: "1–200 characters; no filesystem-reserved characters.",
  bulkAddToCollection: "Añadir a colección",
  bulkSelectVideo: "Seleccionar {title}",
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
  autoDelete: "Eliminación automática",
  autoDeleteDescription:
    "Elimina automáticamente los vídeos descargados después de que hayan estado en tu biblioteca durante un número determinado de días. Desactivado de forma predeterminada. Bloquea vídeos concretos para protegerlos.",
  autoDeleteInterval: "Eliminar después de",
  autoDeleteIntervalHelp: "Los vídeos más antiguos que esto se eliminan permanentemente.",
  autoDeleteIntervalError: "Introduce un número entero de días (1–3650).",
  autoDeleteHowItWorks: "Cómo funciona la eliminación automática",
  autoDeleteHowItWorksScan:
    "Cada día a las 03:00 (hora del servidor), MyTube analiza tu biblioteca.",
  autoDeleteHowItWorksDelete:
    "Cualquier vídeo añadido a tu biblioteca hace más tiempo que el intervalo anterior se elimina permanentemente: se eliminan su archivo, miniatura y subtítulos, mientras que el historial y el seguimiento de descargas se marcan como eliminados, exactamente igual que si lo eliminaras a mano. («Añadido» es cuando entró en MyTube, no la fecha de subida original del vídeo.)",
  autoDeleteHowItWorksLock:
    "Un vídeo que bloquees (el botón de candado en el reproductor y en las tarjetas de vídeo) nunca se elimina automáticamente por ninguna regla, sin importar su antigüedad. Las descargas nuevas empiezan desbloqueadas.",
  autoDeleteHowItWorksDisable:
    "Desactivar esto detiene de inmediato esta política de eliminación automática de toda la biblioteca, incluida una limpieza activa en su siguiente comprobación de seguridad por vídeo. La política de retención independiente de una suscripción aún puede eliminar vídeos desbloqueados; bloquea un vídeo para protegerlo de cualquier regla automática.",
  autoDeleteHowItWorksDowntime:
    "Si el servidor estaba apagado a las 03:00, el análisis se ejecuta poco después del siguiente arranque.",
  lockVideo: "Bloquear (proteger de la eliminación automática)",
  unlockVideo: "Desbloquear (permitir la eliminación automática)",
  videoLocked: "Vídeo bloqueado: protegido de la eliminación automática",
  videoUnlocked: "Vídeo desbloqueado",
  manage: "Gestionar",
  settings: "Configuración",
  logout: "Cerrar sesión",
  pleaseEnterUrlOrSearchTerm:
    "Por favor ingrese una URL de video o término de búsqueda",
  unexpectedErrorOccurred:
    "Ocurrió un error inesperado. Por favor, inténtelo de nuevo.",
  uploadVideo: "Subir Video",
  enterUrlOrSearchTerm: "Introducir URL de video o término de búsqueda",
  enterSearchTerm: "Introducir término de búsqueda",
  manageVideos: "Gestionar Videos",
  instruction: "Instrucciones",


  // Home
  pasteUrl: "Pegar URL de video o colección",
  download: "Descargar",
  search: "Buscar",
  recentDownloads: "Descargas Recientes",
  noDownloads: "Sin descargas aún",
  downloadStarted: "Descarga iniciada",
  downloadFailed: "Descarga fallida",
  downloadSuccess: "La descarga comenzó exitosamente",
  downloadAudioOnly: "Descargar solo el audio",
  downloadAudioOnlyHint: "Guarda únicamente la pista de audio (sin vídeo).",
  audioFormat: "Formato de descarga solo de audio",
  audioFormatM4a: "M4A",
  audioFormatMp3: "MP3",
  audioFormatOpus: "Opus",
  confirmDownloadAllPlaylists:
    "¿Descargar todas las listas de reproducción de este canal? Esto creará una colección para cada lista de reproducción.",
  downloadAll: "Descargar todo",
  loadingVideos: "Cargando videos...",
  searchResultsFor: "Resultados de búsqueda para",
  fromYourLibrary: "De tu Biblioteca",
  noMatchingVideos: "No hay videos coincidentes en tu biblioteca.",
  fromYouTube: "De YouTube",
  loadingYouTubeResults: "Cargando resultados de YouTube...",
  noYouTubeResults: "No se encontraron resultados de YouTube",
  fromBilibili: "De Bilibili",
  loadingBilibiliResults: "Cargando resultados de Bilibili...",
  noBilibiliResults: "No se encontraron resultados de Bilibili",
  bilibiliSearchFailed: "La búsqueda de vídeos de Bilibili falló. Reintenta o comprueba la red y la configuración del proxy. Los demás resultados siguen disponibles.",
  bilibiliSearchRiskControlled: "Bilibili requiere una comprobación de seguridad y la búsqueda de vídeos no está disponible temporalmente. Prueba a actualizar la cookie de Bilibili en Configuración y reintenta. Los demás resultados siguen disponibles.",
  noVideosYet:
    "Aún no hay videos. ¡Envía una URL de video para descargar el primero!",
  views: "vistas",


  // Settings
  general: "General",
  videoListAndSearch: "Listas de vídeos y búsqueda",
  security: "Seguridad",
  videoDefaults: "Predeterminados del Reproductor",
  downloadSettings: "Configuración de Descarga",

  // Settings Categories
  interfaceDisplay: "Interfaz y Visualización",
  videoPlayback: "Reproducción de Video",
  downloadsFiles: "Descargas y Archivos",
  libraryStorage: "Biblioteca y Almacenamiento",
  securityAccess: "Seguridad y Acceso",
  integrationsAdvanced: "Integraciones y Avanzado",
  fileOrganization: "Organización de Archivos",
  language: "Idioma",
  websiteName: "Nombre del sitio web",
  websiteNameHelper: "{current}/{max} caracteres (Predeterminado: {default})",
  appIcon: "Icono de la aplicación",
  appIconDescription: "Sustituye el icono de la pestaña del navegador, el de la pantalla de inicio y el logotipo de la cabecera. Usa una imagen cuadrada de 512 × 512 o más; las demás formas se recortan por el centro.",
  appIconCustom: "Personalizado",
  appIconDefault: "Predeterminado",
  uploadAppIcon: "Subir imagen",
  restoreDefaultAppIcon: "Restaurar predeterminado",
  confirmRestoreDefaultAppIcon: "¿Eliminar el icono subido y volver al icono de MyTube?",
  appIconInvalidFile: "Elige una imagen PNG, JPEG o WebP de hasta 5 MiB.",
  theme: "Tema",
  themeLight: "Siempre Claro",
  themeDark: "Siempre Oscuro",
  themeSystem: "Sistema",
  showThemeButtonInHeader: "Mostrar botón de tema en el encabezado",
  showAudioDownloadButton: "Mostrar el botón de descarga de audio",
  tmdbApiKey: "Clave API de TMDB",
  tmdbApiKeyHelper:
    "Clave API de TheMovieDB para obtener metadatos y pósters de películas/series. Obtenga su clave en https://www.themoviedb.org/settings/api",
  testTmdbCredential: "Probar credencial",
  tmdbCredentialMissing: "Primero ingrese una credencial de TMDB.",
  tmdbCredentialValid: "La credencial de TMDB es válida.",
  tmdbCredentialTestFailed: "No se pudo probar la credencial de TMDB.",
  tmdbCredentialValidApiKey: "La API Key de TMDB es válida.",
  tmdbCredentialValidReadAccessToken:
    "El Read Access Token de TMDB es válido.",
  tmdbCredentialInvalid:
    "La credencial de TMDB no es válida. Verifique si es una API Key o un Read Access Token válidos.",
  tmdbCredentialRequestFailed:
    "No se pudo conectar con TMDB. Inténtelo de nuevo.",
  mountDirectories: "Directorios de montaje",
  mountDirectoriesPlaceholder:
    "Ingrese los directorios de montaje (uno por línea)\nEjemplo:\n/mnt/media1\n/mnt/media2",
  mountDirectoriesHelper:
    "Ingrese los directorios de montaje donde se almacenan los archivos de video, un directorio por línea",
  mountDirectoriesEmptyError:
    "Por favor, ingrese al menos un directorio de montaje",
  infiniteScroll: "Desplazamiento infinito",
  infiniteScrollDisabled:
    "Desactivado cuando el desplazamiento infinito está habilitado",
  maxVideoColumns: "Columnas de video máximas (Página de inicio)",
  videoColumns: "Columnas de video (Página de inicio)",
  columnsCount: "{count} Columnas",
  enableLogin: "Habilitar Protección de Inicio de Sesión",
  loginSection: "Inicio de sesión",
  allowPasswordLogin: "Permitir Inicio de Sesión con Contraseña",
  allowPasswordLoginHelper:
    "Cuando está deshabilitado, el inicio de sesión con contraseña no está disponible. Debe tener al menos una clave de acceso para deshabilitar el inicio de sesión con contraseña.",
  allowPasswordLoginHttpsOnlyHelper:
    "Para deshabilitar el inicio de sesión con contraseña, abra esta página mediante HTTPS o localhost. El acceso solo con clave de acceso requiere un origen seguro.",
  allowResetPassword: "Permitir Restablecer Contraseña",
  allowResetPasswordHelper:
    "Cuando está deshabilitado, el botón de restablecer contraseña no se mostrará en la página de inicio de sesión y la API de restablecer contraseña será bloqueada.",
  enableApiKeyAuth: "Habilitar autenticación con clave API",
  apiKeyAuthHelper:
    "Cuando se habilita, las solicitudes a la API se pueden autorizar con X-API-Key sin iniciar sesión.",
  apiKey: "Clave API",
  refreshApiKey: "Actualizar",
  refreshApiKeyTitle: "Actualizar clave API",
  refreshApiKeyConfirm: "Generar una nueva clave API invalidará la actual. Todos los clientes que usen la clave antigua deberán actualizarse después de guardar.",
  copyApiKey: "Copiar",
  apiKeySaveHint: "Guarde la configuración para aplicar los cambios a la clave API.",
  apiKeyCopied: "Clave API copiada al portapapeles",
  apiKeyCopyFailed: "Error al copiar la clave API. Cópiela manualmente.",
  password: "Contraseña",
  enterPassword: "Introducir contraseña",
  togglePasswordVisibility: "Alternar visibilidad de contraseña",
  passwordHelper:
    "Dejar vacío para mantener la contraseña actual, o escribir para cambiar",
  passwordSetHelper: "Establecer una contraseña para acceder a la aplicación",
  adminPasswordRequiredForLogin: "Establece una contraseña de administrador antes de activar el inicio de sesión.",
  adminPasswordRetiredDefault: "La antigua contraseña de administrador predeterminada 123 ya no funciona. Establece una nueva contraseña de administrador en Ajustes o, si no puedes iniciar sesión, con el script reset-password.",
  adminPasswordRetiredDefaultNotAllowed: "123 era la antigua contraseña de administrador predeterminada y no se puede usar.",
  autoPlay: "Reproducir videos automáticamente al cargar",
  autoLoop: "Repetición Automática",
  maxConcurrent: "Descargas Simultáneas Máximas",
  maxConcurrentDescription:
    "Limita el número de descargas simultáneas, incluidas las descargas regulares y las tareas de suscripción continua.",
  autoRetry: "Reintento automático",
  autoRetryDescription:
    "Reprograma automáticamente las descargas fallidas después de un retraso fijo.",
  retryTimes: "Número de reintentos",
  retryTimesDescription:
    "Selecciona cuántas veces el sistema reintentará una tarea fallida.",
  retryInterval: "Intervalo de reintento",
  retryIntervalDescription:
    "Selecciona cuánto tiempo espera el sistema antes de reintentar una tarea fallida.",
  dontSkipDeletedVideo: "No omitir videos eliminados",
  dontSkipDeletedVideoDescription:
    "Cuando está habilitado, los videos con estado eliminado se volverán a descargar automáticamente en lugar de omitirse.",
  mediaServerExportMode: "Exportación de sidecars para servidor multimedia",
  mediaServerExportModeDescription:
    "Escribe sidecars NFO estilo Kodi y alias de ilustraciones junto a los videos para Emby, Jellyfin y Plex. Los mejores resultados usan un preset de nombre con serie y temporada.",
  mediaServerExportModeOff: "Desactivado",
  mediaServerExportModeNfo: "Escribir sidecars NFO",
  mediaServerExportModeNfoAndSourceJson: "Escribir NFO + JSON de metadatos de origen",
  mediaServerExportModeOffDescription:
    "Do not generate new sidecars for future downloads. You can still clean up files that MyTube generated earlier.",
  mediaServerExportCleanupHint:
    "Current mode only cleans up previously generated sidecar files and will not generate new ones.",
  mediaServerExportRecommendedLayoutWarning:
    "La vista previa actual del formato de nombre aún no es ideal para bibliotecas de TV. Emby, Jellyfin y Plex funcionan mejor con carpetas de serie y subcarpetas Season XX.",
  mediaServerExportRebuild: "Reconstruir sidecars del servidor multimedia",
  mediaServerExportRebuildConfirmTitle:
    "¿Reconstruir los sidecars del servidor multimedia?",
  mediaServerExportRebuildConfirmBody:
    "Esto reescribirá los archivos sidecar NFO, JSON de origen e ilustraciones administrados por MyTube para los videos locales existentes. Las ediciones manuales de los sidecars generados pueden sobrescribirse.",
  mediaServerExportRebuildError:
    "No se pudieron reconstruir los sidecars del servidor multimedia.",
  mediaServerExportRebuildRunning:
    "Reconstruyendo sidecars del servidor multimedia",
  mediaServerExportRebuildComplete:
    "Reconstrucción de sidecars del servidor multimedia completada",
  mediaServerExportRebuildSummary:
    "{succeeded} actualizados, {skipped} omitidos, {failed} fallidos.",
  mediaServerExportRebuildDisabledOff:
    "Elija un modo de exportación NFO antes de reconstruir los sidecars.",
  mediaServerExportRebuildDisabledRunning:
    "Ya hay una reconstrucción de sidecars del servidor multimedia en curso.",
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
    "También se eliminaron {count} archivos complementarios huérfanos.",
  mediaServerExportActiveDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are active.",
  mediaServerExportQueuedDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are queued.",
  mediaServerExportUnsupportedModeError:
    "The selected media server export mode is not supported.",
  mediaServerExportCleanupUnsupportedModeError:
    "This server version does not support cleanup while media server sidecar export is off.",
  liveTranslation: "Traducción de audio en vivo",
  liveTranslationDescription: "Transmite el audio del video actual a Gemini Live Translation y reproduce el habla traducida con subtítulos en vivo. Mientras está activo, el audio del video se envía a la API de Gemini de Google.",
  enableLiveTranslation: "Activar traducción de audio en vivo",
  liveTranslationOriginalAudioWithSubtitles: "Audio original y subtítulo traducido",
  liveTranslationOriginalAudioWithSubtitlesDescription:
    "Mantener el audio original del video y mostrar subtítulos traducidos sin reproducir el habla traducida.",
  liveTranslationApiKey: "Clave de API de Gemini",
  liveTranslationApiKeyConfigured: "La clave de API está configurada",
  liveTranslationApiKeyReplaceHelper: "Hay una clave de API configurada. Introduce una nueva clave para reemplazarla o déjalo en blanco para mantener la actual.",
  liveTranslationClearApiKey: "Borrar clave",
  liveTranslationModel: "Modelo de traducción en vivo",
  liveTranslationSourceLanguage: "Idioma de origen",
  liveTranslationTargetLanguage: "Idioma de destino",
  liveTranslationSourceAuto: "Detección automática",
  liveTranslationTargetRequired: "Se requiere un idioma de destino.",
  liveTranslationSettingsSaved: "Configuración de traducción en vivo guardada.",
  liveTranslationDocumentation: "Documentación de Gemini Live Translation",
  liveTranslate: "Traducir en vivo",
  stopLiveTranslation: "Detener traducción en vivo",
  liveTranslationConnecting: "Conectando…",
  liveTranslationTranslatingTo: "Traduciendo a {language}",
  liveTranslationPaused: "En pausa",
  liveTranslationRetry: "Reintentar",
  liveTranslationUnavailable: "La traducción en vivo no está disponible por ahora.",
  liveTranslationUnsupportedBrowser: "Este navegador no admite la traducción en vivo.",
  liveTranslationInsecureContext: "La traducción en vivo requiere una conexión segura (HTTPS o localhost).",
  liveTranslationAudioCaptureBlocked: "La traducción en vivo no está disponible para la fuente de audio de este video.",
  liveTranslationAdminRequiredPlayer: "La traducción en vivo requiere una cuenta de administrador.",
  liveTranslationApiKeyMissingPlayer: "La traducción en vivo no está configurada. Añade una clave de API de Gemini en Ajustes.",
  liveTranslationErrorGeneric: "Error de traducción en vivo. Inténtalo de nuevo.",
  liveTranslationErrorRequiresNormalSpeed: "La traducción en vivo requiere velocidad de reproducción 1x.",
  liveTranslationErrorTicket: "No se pudo iniciar la sesión de traducción en vivo. Inténtalo de nuevo.",
  liveTranslationErrorCaptureFailed: "No se pudo capturar el audio de este video.",
  liveTranslationErrorConnection: "No se pudo conectar con el servicio de traducción. Inténtalo de nuevo.",
  liveTranslationErrorWebSocket: "No se pudo abrir la conexión de traducción en vivo. Si este sitio está detrás de un proxy inverso, asegúrate de que reenvíe las solicitudes WebSocket (Upgrade) para /api/live-translation/ws.",
  liveTranslationErrorRateLimited: "El servicio de traducción está ocupado. Inténtalo de nuevo en un momento.",
  liveTranslationErrorSessionTimeout: "La sesión de traducción en vivo alcanzó su límite de tiempo. Puedes reiniciarla.",
  liveTranslationErrorTooManySessions: "Demasiadas sesiones de traducción en vivo activas. Inténtalo de nuevo en un momento.",
  preferredAudioLanguage: "Idioma de audio preferido",
  preferredAudioLanguageDescription:
    "Cuando esté disponible, se preferirá el audio multistream de YouTube en este idioma para las descargas.",
  preferredAudioLanguageDefault: "Predeterminado",
  preferredAudioLanguage_en: "Inglés",
  preferredAudioLanguage_zh: "Chino",
  preferredAudioLanguage_ja: "Japonés",
  preferredAudioLanguage_ko: "Coreano",
  preferredAudioLanguage_es: "Español",
  preferredAudioLanguage_fr: "Francés",
  preferredAudioLanguage_de: "Alemán",
  preferredAudioLanguage_pt: "Portugués",
  preferredAudioLanguage_ru: "Ruso",
  preferredAudioLanguage_ar: "Árabe",
  preferredAudioLanguage_hi: "Hindi",
  preferredAudioLanguage_it: "Italiano",
  preferredAudioLanguage_nl: "Neerlandés",
  preferredAudioLanguage_pl: "Polaco",
  preferredAudioLanguage_tr: "Turco",
  preferredAudioLanguage_vi: "Vietnamita",
  preferredVideoResolution: "Resolución de vídeo preferida",
  preferredVideoResolutionDescription: "Prefiere una resolución máxima al descargar. yt-dlp elige el mejor flujo con esa altura o menor, lo que evita que los episodios de una colección recurran de forma inconsistente a una resolución baja. La configuración personalizada de yt-dlp tiene prioridad.",
  preferredVideoResolutionAuto: "Automática (la mejor disponible)",
  preferredVideoResolutionStrict: "Aplicar estrictamente el límite de resolución",
  preferredVideoResolutionStrictDescription: "Si está activado, un episodio sin ningún flujo dentro del límite falla en lugar de descargarse con una resolución superior. Déjalo desactivado para tratar la resolución como una preferencia flexible.",
  defaultVideoCodec: "Preajuste de formato de descarga",
  defaultVideoCodecDescription:
    "Elige el comportamiento de formato predeterminado para nuevas descargas. Auto usa los valores predeterminados de alta calidad de MyTube. Mejor compatibilidad prefiere vídeo H.264 con salida MP4/M4A. Mejor calidad prefiere VP9/WebM. Es una preferencia con alternativas; la configuración de formato personalizada de yt-dlp la anula.",
  defaultVideoCodecDefault: "Auto (predeterminado de MyTube)",
  defaultVideoCodec_h264: "Mejor compatibilidad (H.264 / MP4)",
  defaultVideoCodec_h265: "Avanzado: H.265 (HEVC / MP4)",
  defaultVideoCodec_av1: "Avanzado: AV1 (MP4)",
  defaultVideoCodec_vp9: "Mejor calidad (VP9 / WebM)",
  preferredVideoContainer: "Contenedor final",
  preferredVideoContainerDescription:
    "Elige el contenedor usado para el archivo guardado después de que yt-dlp combine los flujos. Auto conserva el comportamiento del preajuste y es lo más seguro. MP4/WebM deberían coincidir con el preajuste de códec elegido; MKV es mejor para códecs mixtos y servidores multimedia, pero puede no reproducirse directamente en navegadores. merge-output-format personalizado de yt-dlp anula esta opción.",
  preferredVideoContainer_auto: "Auto (seguir preajuste)",
  preferredVideoContainer_mp4: "MP4",
  preferredVideoContainer_webm: "WebM",
  preferredVideoContainer_mkv: "MKV",
  saveSettings: "Guardar Configuración",
  saving: "Guardando...",
  backToManage: "Volver a Gestionar",
  settingsSaved: "Configuración guardada exitosamente",
  settingsLoadFailed:
    "No se pudo cargar la configuración. Comprueba la conexión con el servidor e inténtalo de nuevo.",
  unsavedChanges: "Cambios sin guardar",
  restoredUnsavedChanges:
    "Tus cambios anteriores no se guardaron y se muestran de nuevo aquí. Guárdalos o descártalos para volver a la configuración guardada.",
  discardChanges: "Descartar cambios",
  settingsSaveBlocked: "No se puede guardar hasta corregir los errores en:",
  settingsFailed: "Error al guardar la configuración",
  debugMode: "Modo de Depuración",
  debugModeDescription:
    "Solo se aplica a este navegador y surte efecto al instante.",
  debugModeToggle: "Mostrar mensajes de depuración en la consola del navegador",
  telegramNotifications: "Funciones de Telegram",
  telegramNotificationsDescription:
    "Use un bot de Telegram para añadir enlaces a la cola de descarga o recibir notificaciones cuando las descargas se completen.",
  telegramEnabled: "Activar funciones de Telegram",
  telegramBotToken: "Token del bot",
  telegramBotTokenHelper: "Cree un bot a través de @BotFather en Telegram para obtener su token.",
  telegramChatId: "ID de chat",
  telegramChatIdHelper: "Envíe un mensaje a @RawDataBot en Telegram para obtener su ID de chat.",
  telegramDownloadEnabled: "Permitir descargas de enlaces de Telegram",
  telegramNotifyOnSuccess: "Notificar en caso de éxito",
  telegramNotifyOnFail: "Notificar en caso de fallo",
  telegramUseProxy: "Usar proxy para el bot",
  telegramUseProxyDescription:
    "Se conecta a Telegram a través del proxy de la configuración de yt-dlp, aunque solo se aplique a YouTube.",
  twitchSubscriptions: "Suscripciones de Twitch",
  twitchSettingsDescription:
    "MyTube revisa los canales de Twitch a los que te suscribes en busca de nuevos VOD y los descarga cuando Twitch los publica.",
  twitchClientId: "ID de cliente de Twitch",
  twitchClientSecret: "Secreto del cliente de Twitch",
  twitchSubscriptionCredentialsHelper:
    "Las credenciales de cliente de Twitch son opcionales. Sin ellas, MyTube usa un sondeo con yt-dlp en modo best-effort, pero añadirlas hace más fiable la detección del canal.",
  twitchSubscriptionDescription:
    "MyTube comprobará este canal de Twitch en busca de nuevos VOD y los descargará después de que Twitch los publique.",
  twitchSubscriptionCredentialsMissing:
    "La suscripción de Twitch falló. Las credenciales de cliente son opcionales, pero se recomiendan para una suscripción de canal más fiable.",
  twitchSubscriptionVodsOnly:
    "MyTube descarga los VOD de Twitch después de que se publican. La captura de transmisiones en vivo no está incluida en esta versión.",
  twitchClientHelpLink: "Cómo obtener el ID y el secreto de cliente de Twitch",
  twitchClientHelpTitle: "Obtener el ID y el secreto de cliente de Twitch",
  twitchClientHelpIntro:
    "Primero debes crear una aplicación de Twitch en la consola para desarrolladores de Twitch.",
  twitchClientHelpStep1:
    "Abre la consola para desarrolladores de Twitch e inicia sesión con tu cuenta de Twitch.",
  twitchClientHelpStep2: "Crea una nueva aplicación para MyTube.",
  twitchClientHelpStep3:
    "Configura una URL de redirección OAuth. Si solo usas suscripciones del lado del servidor, un valor como http://localhost es suficiente.",
  twitchClientHelpStep4:
    "Cuando la aplicación esté creada, copia el Client ID desde la página de detalles de la aplicación.",
  twitchClientHelpStep5:
    "Genera o muestra un Client Secret y luego pega ambos valores en la configuración de MyTube.",
  twitchClientHelpSecurity:
    "Mantén el Client Secret en privado y no lo compartas en capturas de pantalla ni en páginas públicas.",
  twitchDeveloperConsole: "Consola para desarrolladores de Twitch",
  twitchDeveloperDocs: "Documentación para desarrolladores de Twitch",
  telegramTestButton: "Enviar mensaje de prueba",
  telegramTestSuccess: "¡Mensaje de prueba enviado con éxito!",
  telegramTestFailed: "Prueba fallida: {error}",
  telegramTestMissingFields: "Por favor, introduzca primero el token del bot y el ID de chat.",
  pauseOnFocusLoss: "Pausar video cuando la ventana pierde el foco",
  // SponsorBlock (issue #555)
  sponsorBlockTitle: "SponsorBlock",
  sponsorBlockDescription: "Salta los patrocinios y segmentos similares de los vídeos de YouTube durante la reproducción, con los datos de la comunidad de SponsorBlock. El servidor consulta los segmentos en sponsor.ajay.app, enviando solo los primeros 4 caracteres de un hash del ID del vídeo, a través del proxy que tu configuración de yt-dlp usa para YouTube. Los archivos descargados nunca se modifican. Datos de segmentos: SponsorBlock, CC BY-NC-SA 4.0.",
  sponsorBlockEnable: "Saltar segmentos de SponsorBlock durante la reproducción (solo YouTube)",
  sponsorBlockBilibiliDescription: "Los vídeos de Bilibili obtienen sus segmentos de BilibiliSponsorBlock, un proyecto comunitario independiente cuyos servidores también usan extensiones como BiliFlashDrop. El servidor de MyTube los consulta en la dirección que indiques abajo, enviando solo los primeros 4 caracteres de un hash del ID BV, a través del proxy que tu configuración de yt-dlp usa para Bilibili. Cuando un vídeo tiene segmentos, también pregunta una vez a Bilibili qué parte del vídeo es el archivo, para no usar nunca segmentos de otra parte. Las categorías de abajo se comparten con YouTube.",
  sponsorBlockBilibiliEnable: "Saltar segmentos de BilibiliSponsorBlock durante la reproducción (solo Bilibili)",
  sponsorBlockBilibiliServerUrl: "Servidor de BilibiliSponsorBlock",
  sponsorBlockBilibiliServerUrlHelper: "Dirección de un servidor de BilibiliSponsorBlock, como uno de los que aparecen en las opciones de BiliFlashDrop. Mientras esté vacío no se consulta nada. El servidor decide qué se salta, así que indica solo uno en el que confíes.",
  sponsorBlockBilibiliServerUrlInvalid: "Introduce una dirección http:// o https:// sin usuario, contraseña, consulta ni #.",
  sponsorBlockModeAuto: "Saltar automáticamente",
  sponsorBlockModeManual: "Mostrar un botón para saltar",
  sponsorBlockModeOff: "Desactivado",
  sponsorBlockCategorySponsor: "Patrocinio",
  sponsorBlockCategorySponsorDescription: "Promoción pagada, referidos pagados y anuncios directos.",
  sponsorBlockCategorySelfpromo: "Autopromoción / no pagada",
  sponsorBlockCategorySelfpromoDescription: "Productos, donaciones, Patreon o menciones a otros canales.",
  sponsorBlockCategoryInteraction: "Recordatorio de interacción",
  sponsorBlockCategoryInteractionDescription: "Recordatorios para dar me gusta, suscribirse o seguir.",
  sponsorBlockCategoryIntro: "Introducción",
  sponsorBlockCategoryIntroDescription: "Animaciones de entrada, pausas o aperturas sin contenido real.",
  sponsorBlockCategoryOutro: "Cierre / pantallas finales",
  sponsorBlockCategoryOutroDescription: "Créditos, pantallas finales y secuencias de cierre.",
  sponsorBlockCategoryPreview: "Avance / resumen",
  sponsorBlockCategoryPreviewDescription: "Resúmenes de episodios anteriores o avances de lo que viene.",
  sponsorBlockCategoryHook: "Gancho / saludos",
  sponsorBlockCategoryHookDescription: "Avances narrados de lo que viene, saludos y despedidas. Solo en vídeos de YouTube.",
  sponsorBlockCategoryMusicOfftopic: "Sección sin música",
  sponsorBlockCategoryMusicOfftopicDescription: "Partes de un videoclip que no son la canción.",
  sponsorBlockCategoryFiller: "Relleno / digresión",
  sponsorBlockCategoryFillerDescription: "Digresiones y bromas que no hacen falta para seguir el vídeo. Muy agresivo: puede saltar partes que quieres ver.",
  sponsorBlockSkipped: "Saltado: {category}",
  sponsorBlockUndo: "Deshacer",
  sponsorBlockSkip: "Saltar {category}",
  sponsorBlockAutoSkipOn: "El salto automático de SponsorBlock está activado en este dispositivo",
  sponsorBlockAutoSkipOff: "El salto automático de SponsorBlock está desactivado en este dispositivo",
  sponsorBlockDurationMismatch: "Los segmentos no coinciden con la duración de este archivo (puede que se recortara al descargarlo), así que no se salta nada.",
  sponsorBlockAttribution: "Datos de segmentos de SponsorBlock",
  sponsorBlockBilibiliAttribution: "Datos de segmentos de BilibiliSponsorBlock",
  playFromBeginning: "Reiniciar siempre los videos desde el principio",
  seekControls: "Controles de salto",
  seekControlsDescription:
    "Elige cuánto avanzan los botones de salto corto, medio y largo. Las flechas izquierda y derecha usan el intervalo corto.",
  seekShortInterval: "Intervalo corto",
  seekMediumInterval: "Intervalo medio",
  seekLongInterval: "Intervalo largo",
  seekDurationUnit: "Unidad",
  seekUnitSeconds: "segundos",
  seekUnitMinutes: "minutos",
  seekUnitHours: "horas",
  seekIntervalRangeError:
    "Introduce una duración entera de 1 segundo a 1 hora.",
  seekIntervalOrderError:
    "El intervalo corto debe ser menor que el medio, y el medio menor que el largo.",
  resetSeekIntervals: "Restablecer intervalos de salto",
  seekBackwardBy: "Retroceder {duration}",
  seekForwardBy: "Avanzar {duration}",
  seekDurationSecond: "{count} segundo",
  seekDurationSeconds: "{count} segundos",
  seekDurationMinute: "{count} minuto",
  seekDurationMinutes: "{count} minutos",
  seekDurationHour: "{count} hora",
  seekDurationHours: "{count} horas",
  tagsManagement: "Gestión de Etiquetas",
  tagsSavedImmediately:
    "Los cambios en etiquetas y alias se guardan al instante; no hace falta el botón Guardar.",
  newTag: "Nueva Etiqueta",
  selectTags: "Seleccionar Etiquetas",
  tags: "Etiquetas",
  noTagsAvailable: "No hay etiquetas disponibles",
  addTag: "Añadir Etiqueta",
  addTags: "Añadir Etiquetas",
  failedToSaveTags: "Error al guardar etiquetas",
  renameTag: "Renombrar etiqueta",
  confirmRenameTag: "Renombrar",
  tagRenamedSuccess: "Etiqueta renombrada con éxito",
  tagRenameFailed: "Error al renombrar etiqueta",
  tagConflictCaseInsensitive:
    "Ya existe una etiqueta con el mismo nombre (las etiquetas no distinguen mayúsculas de minúsculas).",
  renameTagDescription:
    "Renombrar una etiqueta verificará y actualizará todos los videos que usan actualmente esta etiqueta.",
  enterNewTagName: "Ingrese el nuevo nombre para la etiqueta '{tag}'",
  autoTagsFromSource: "Obtener etiquetas de la fuente del vídeo al descargar",
  autoTagsFromSourceDescription:
    "Las etiquetas de la fuente (YouTube, Bilibili, etc.) se muestran atenuadas en la página del vídeo como sugerencias. No aparecen en los filtros hasta que haces clic en una para añadirla. Se aplica a los vídeos descargados o vueltos a descargar después de activarlo.",
  searchAutoTags: "Buscar también en las etiquetas sugeridas",
  searchAutoTagsDescription:
    "La búsqueda en la biblioteca también encuentra las etiquetas sugeridas por la fuente que se muestran en la página del vídeo. Los filtros de etiquetas, RSS y las recomendaciones siguen usando solo tus etiquetas.",
  tagAliases: "Alias de etiquetas",
  tagAliasesDescription:
    "Si una etiqueta de la fuente coincide con un alias, se sugiere su etiqueta en su lugar. Al renombrar una etiqueta, su nombre anterior se añade aquí automáticamente.",
  tagAlias: "Alias",
  tagAliasTarget: "Etiqueta",
  noTagAliases: "Aún no hay alias",
  tagAliasInvalid:
    "No se puede añadir este alias: un alias no puede apuntar a su propio nombre, y un nombre no puede ser a la vez alias y destino.",
  autoTagPromoteHint: "Sugerida por la fuente del vídeo. Haz clic para añadirla como etiqueta.",
  autoTagSourceHint: "Sugerida por la fuente del vídeo",
  promoteAllAutoTags: "Añadir todas como etiquetas",

  // Database
  database: "Base de Datos",
  migrateDataDescription:
    "Migrar datos de archivos JSON heredados a la nueva base de datos SQLite. Esta acción es segura para ejecutar varias veces (se omitirán duplicados).",
  migrateDataButton: "Migrar Datos desde JSON",
  scanFiles: "Escanear Archivos",
  scanFilesSuccess: "Escaneo completo. Se añadieron {count} videos nuevos.",
  scanFilesDeleted: " Se eliminaron {count} archivos faltantes.",
  scanFilesFailed: "Escaneo fallido",
  scanAlreadyRunning:
    "Ya hay un escaneo en curso. Espera a que termine.",
  scanMountDirectoriesSuccess:
    "Escaneo de directorios montados completado. Se añadieron {addedCount} videos nuevos. Se eliminaron {deletedCount} videos faltantes.",
  subscribePlaylistsSuccess:
    "Suscripción exitosa a {count} lista{plural} de reproducción.",
  subscribePlaylistsSkipped:
    "{count} lista{plural} de reproducción {wasWere} ya suscrita{plural}.",
  subscribePlaylistsErrors: "Ocurrió {count} error{plural}.",
  subscribePlaylistsNoNew: "No se suscribieron nuevas listas de reproducción.",
  playlistsWatcher: "Monitor de listas de reproducción",
  scanFilesConfirmMessage:
    "El sistema escaneará la carpeta raíz de la ruta de video. Se añadirán los archivos nuevos y se eliminarán del sistema los archivos de video que falten.",
  scanning: "Escaneando...",
  migrateConfirmation:
    "¿Está seguro de que desea migrar los datos? Esto puede tardar unos momentos.",
  migrationResults: "Resultados de Migración",
  migrationReport: "Informe de Migración",
  migrationSuccess: "Migración completada. Ver detalles en la alerta.",
  migrationNoData: "Migración finalizada pero no se encontraron datos.",
  migrationFailed: "Migración fallida",
  migrationWarnings: "ADVERTENCIAS",
  migrationErrors: "ERRORES",
  itemsMigrated: "elementos migrados",
  fileNotFound: "Archivo no encontrado en",
  noDataFilesFound:
    "No se encontraron archivos de datos para migrar. Por favor, verifique sus asignaciones de volumen.",
  removeLegacyData: "Eliminar Datos Heredados",
  legacyDataTools: "Herramientas para datos JSON heredados",
  removeLegacyDataDescription:
    "Eliminar los archivos JSON antiguos para liberar espacio en disco. Solo haga esto después de verificar que sus datos se hayan migrado exitosamente.",
  removeLegacyDataConfirmTitle: "¿Eliminar Datos Heredados?",
  removeLegacyDataConfirmMessage:
    "¿Está seguro de que desea eliminar los archivos de datos JSON heredados? Esta acción no se puede deshacer.",
  legacyDataDeleted: "Datos heredados eliminados exitosamente.",
  legacyDataDeleteFailed: "No se pudieron eliminar los datos heredados",
  deleteLegacyDataButton: "Eliminar Datos Legados",
  cleanupTempFiles: "Limpiar Archivos Temporales",
  cleanupTempFilesDescription:
    "Eliminar todos los archivos temporales de descarga (.ytdl, .part) del directorio de cargas. Esto ayuda a liberar espacio en disco de descargas incompletas o canceladas.",
  cleanupTempFilesConfirmTitle: "¿Limpiar Archivos Temporales?",
  cleanupTempFilesConfirmMessage:
    "Esto eliminará permanentemente todos los archivos .ytdl y .part en el directorio de cargas. Asegúrate de que no haya descargas activas antes de continuar.",


  // Task Hooks
  taskHooks: "Ganchos de Tarea",
  taskHooksDescription:
    "Ejecute comandos de shell personalizados en puntos específicos del ciclo de vida de la tarea. Variables de entorno disponibles: MYTUBE_TASK_ID, MYTUBE_TASK_TITLE, MYTUBE_SOURCE_URL, MYTUBE_VIDEO_PATH.",
  taskHooksWarning:
    "Advertencia: Los comandos se ejecutan con los permisos del servidor. Úselo con precaución.",
  deploymentSecurityTitle: "Modelo de seguridad del despliegue",
  deploymentSecurityLoading:
    "La política de seguridad del despliegue se está cargando. Las funciones restringidas permanecerán ocultas hasta que la política esté disponible.",
  deploymentSecurityDetails: "Detalles",
  deploymentSecurityDetailsTitle: "Detalles de seguridad del despliegue",
  deploymentSecurityCapabilityFeature: "Capacidad / Función",
  deploymentSecurityClose: "Cerrar",
  adminTrustLevelLabel: "Nivel de confianza del administrador",
  adminTrustLevelApplication: "Aplicación",
  adminTrustLevelContainer: "Contenedor",
  adminTrustLevelHost: "Host",
  adminTrustLevelApplicationDescription:
    "Se confía en el administrador solo a nivel de la aplicación.",
  adminTrustLevelContainerDescription:
    "Se confía en el administrador para acciones del backend o del proceso del contenedor.",
  adminTrustLevelHostDescription:
    "Se confía en el administrador para acciones administrativas con alcance de host.",
  deploymentSecurityStandardAppManagement:
    "Gestión estándar de la app (videos, colecciones, etiquetas, inicio de sesión, copias de seguridad)",
  deploymentSecurityTaskHooksCapability:
    "Carga/eliminación/ejecución de hooks de tarea",
  deploymentSecurityRawYtDlpConfigTextArea:
    "Área de texto de configuración sin procesar de yt-dlp",
  deploymentSecurityFullRawYtDlpFlagPassthrough:
    "Paso completo de flags sin procesar de yt-dlp",
  deploymentSecurityMountDirectorySettingsPersistence:
    "Persistencia de configuración de directorios montados",
  deploymentSecurityScanMountDirectories:
    "Escanear archivos de los directorios montados configurados",
  deploymentSecurityFutureHostPathMaintenanceFeatures:
    "Futuras funciones de mantenimiento de rutas del host",
  deploymentSecurityConfigurationTitle: "Cómo configurarlo",
  deploymentSecurityConfigurationValuesNote:
    "Use MYTUBE_ADMIN_TRUST_LEVEL con application, container o host. Si falta o el valor es inválido, se usará container.",
  deploymentSecurityDockerConfigTitle: "Docker / Docker Compose",
  deploymentSecurityDockerConfigDescription:
    "Configure MYTUBE_ADMIN_TRUST_LEVEL en el entorno del servicio. Sustituya application por container o host según sea necesario.",
  deploymentSecurityDockerPermissionsNote:
    "Si está actualizando una instalación con bind mounts creada antes de la versión 1.9.0, asegúrese de que las carpetas uploads y data del host sean escribibles por uid/gid 1000 (`node`). Esto también corrige directorios uploads/images-small propiedad de root que pueden hacer fallar la generación de miniaturas o los escaneos con EACCES.",
  deploymentSecurityLocalConfigTitle: "Ejecución local desde código fuente",
  deploymentSecurityLocalConfigDescription:
    "Exporte MYTUBE_ADMIN_TRUST_LEVEL antes de iniciar MyTube o páselo en línea al ejecutar npm run dev.",
  deploymentSecurityLocalEnvFileNote:
    "También puede colocar la misma línea en backend/.env.",
  taskHooksPolicyNotice:
    "Los hooks de tarea están deshabilitados por la política de seguridad del despliegue en el modo de confianza application.",
  hookTaskBeforeStart: "Antes del Inicio de la Tarea",
  hookTaskBeforeStartHelper: "Se ejecuta antes de que comience la descarga.",
  hookTaskSuccess: "Tarea Exitosa",
  hookTaskSuccessHelper:
    "Se ejecuta después de una descarga exitosa, antes de la carga/eliminación en la nube (espera finalización).",
  hookTaskFail: "Tarea Fallida",
  hookTaskFailHelper: "Se ejecuta cuando falla una tarea.",
  hookTaskCancel: "Tarea Cancelada",
  hookTaskCancelHelper: "Se ejecuta cuando una tarea se cancela manualmente.",
  found: "Encontrado",
  notFound: "No Establecido",
  deleteHook: "Eliminar Script de Gancho",
  confirmDeleteHook:
    "¿Está seguro de que desea eliminar este script de gancho?",
  uploadHook: "Subir .sh",
  enterPasswordToUploadHook:
    "Por favor ingrese su contraseña para subir este script de gancho.",
  riskCommandDetected:
    "Comando de riesgo detectado: {command}. Carga rechazada.",
  cleanupTempFilesActiveDownloads:
    "No se puede limpiar mientras hay descargas activas. Espera a que todas las descargas terminen o cancélalas primero.",
  itemsPerPage: "Elementos por página",
  itemsPerPageHelper:
    "Número de videos para mostrar por página (Predeterminado: 12)",
  showYoutubeSearch: "Mostrar resultados de búsqueda de YouTube",
  showBilibiliSearch: "Mostrar resultados de búsqueda de Bilibili",
  defaultSort: "Orden por defecto",
  showTagsOnThumbnail: "Mostrar etiquetas en la miniatura",
  playSoundOnTaskComplete: "Reproducir sonido al completar tarea",
  soundSuccess: "Sonido de éxito",
  visitorModeReadOnly: "Modo visitante: Solo lectura",
  visitorModeUrlRestricted: "Los visitantes no pueden procesar URLs",
  visitorUser: "Usuario Visitante",
  enableVisitorUser: "Habilitar Usuario Visitante",
  visitorUserHelper:
    "Habilite una cuenta de visitante separada con acceso de solo lectura. Los visitantes pueden ver el contenido pero no pueden realizar cambios.",
  visitorPassword: "Contraseña de Visitante",
  visitorPasswordHelper:
    "Establezca la contraseña para la cuenta de visitante.",
  visitorPasswordSetHelper:
    "La contraseña está establecida. Déjelo en blanco para mantenerla.",
  visitorAccounts: "Cuentas de visitante",
  addVisitorUser: "Añadir usuario visitante",
  editVisitorUser: "Editar usuario visitante",
  username: "Nombre de usuario",
  userStatus: "Estado",
  userEnabled: "Habilitado",
  userDisabled: "Deshabilitado",
  userLastLogin: "Último inicio de sesión",
  userNeverLoggedIn: "Nunca",
  userActions: "Acciones",
  enableUser: "Habilitar",
  disableUser: "Deshabilitar",
  deleteUser: "Eliminar",
  setNewPassword: "Establecer nueva contraseña",
  generatePassword: "Generar",
  copyPassword: "Copiar",
  passwordCopied: "Contraseña copiada al portapapeles",
  userCreated: "Usuario visitante creado",
  userUpdated: "Usuario visitante actualizado",
  userDeleted: "Usuario visitante eliminado",
  userDeleteConfirm: "Esto elimina la cuenta y cierra la sesión del usuario inmediatamente. No se puede deshacer.",
  userDisableConfirm: "Al deshabilitarlo, se cerrará la sesión de este usuario en todas partes. Puede volver a habilitarlo más tarde.",
  userPasswordChangeWarning: "Cambiar la contraseña cierra la sesión de este usuario en todas partes.",
  userUsernameInvalid: "El nombre de usuario debe tener entre 3 y 32 caracteres: letras, números, puntos, guiones o guiones bajos.",
  userUsernameReserved: "Este nombre de usuario está reservado.",
  userUsernameTaken: "El nombre de usuario ya está en uso.",
  userPasswordInvalid: "La contraseña debe tener entre 6 y 128 caracteres.",
  userEnabledInvalid: "Valor de habilitación no válido.",
  userNotFound: "Usuario no encontrado.",
  userEmptyPatch: "Nada que actualizar.",
  noVisitorUsers: "Aún no hay cuentas de visitante.",
  legacySharedUserTooltip: "Migrado desde la contraseña de visitante compartida",
  visitorUsersImmediateHint: "Los cambios de cuenta se aplican de inmediato y no requieren guardar la configuración.",
  visitorLoginHint: 'Si usaba la antigua contraseña compartida, su nombre de usuario es "visitor".',
  incorrectUsernameOrPassword: "Nombre de usuario o contraseña incorrectos",
  cleanupTempFilesSuccess:
    "Se eliminaron exitosamente {count} archivo(s) temporal(es).",
  cleanupTempFilesFailed: "Error al limpiar archivos temporales",


  // Cookie Settings
  cookieSettings: "Configuración de Cookies",
  cookieUploadDescription:
    'Sube cookies.txt para pasar las comprobaciones de bots de YouTube y habilitar la descarga de subtítulos de Bilibili. El archivo se renombrará automáticamente a cookies.txt. (Ejemplo: use la extensión "Get cookies.txt LOCALLY" para exportar cookies)',
  uploadCookies: "Subir Cookies",
  onlyTxtFilesAllowed: "Solo se permiten archivos .txt",
  cookiesUploadedSuccess: "Cookies subidas con éxito",
  cookiesUploadFailed: "Error al cargar cookies",
  cookiesFound: "cookies.txt encontrado",
  cookiesNotFound: "cookies.txt no encontrado",
  deleteCookies: "Eliminar Cookies",
  confirmDeleteCookies:
    "¿Estás seguro de que deseas eliminar el archivo de cookies? Esto afectará tu capacidad para descargar videos con restricción de edad o solo para miembros.",
  cookiesDeletedSuccess: "Cookies eliminadas con éxito",
  cookiesDeleteFailed: "Error al eliminar cookies",
  youtubeCookiesMayHaveExpired:
    "YouTube rechazó la descarga (HTTP 403). Primero intenta actualizar yt-dlp en Configuración. Si no funciona, es posible que tus cookies de YouTube hayan caducado; vuelve a subirlas.",
  youtubeNoFormats:
    "YouTube no devolvió ningún formato descargable. Primero intenta actualizar yt-dlp en Configuración y luego vuelve a descargar el video.",


  // Cloud Drive
  cloudDriveSettings: "Almacenamiento en la Nube (OpenList)",
  cloudDriveDescription:
    "Sube automáticamente videos al almacenamiento en la nube (OpenList) y busca nuevos archivos en la nube. Los archivos locales se eliminarán después de una carga exitosa.",
  openListTokenHelper:
    "Token de API que MyTube usa para conectarse a tu servidor OpenList",
  enableAutoSave: "Habilitar sincronización en la nube",
  apiUrl: "URL de la API",
  apiUrlHelper: "ej. https://your-alist-instance.com/api/fs/put",
  token: "Token",
  publicUrl: "URL Público",
  publicUrlHelper:
    "Dominio público para acceder a archivos (ej. https://your-cloudflare-tunnel-domain.com). Si se establece, se usará en lugar de la URL de la API para acceder a archivos.",
  uploadPath: "Ruta de carga",
  cloudDrivePathHelper: "Ruta del directorio en la nube, ej. /mytube-uploads",
  scanPaths: "Rutas de escaneo",
  scanPathsHelper:
    "Una ruta por línea. Se escanearán videos de estas rutas. Si está vacío, se usará la ruta de carga. Ejemplo:\n/a/Peliculas\n/b/Documentales",
  cloudDriveNote:
    "Después de habilitar esta función, los videos recién descargados se subirán automáticamente al almacenamiento en la nube y se eliminarán los archivos locales. Los videos se reproducirán desde el almacenamiento en la nube a través de un proxy.",
  cloudScanAdded: "Añadido desde la nube",
  testing: "Probando...",
  testConnection: "Probar Conexión",
  sync: "Sincronizar",
  syncToCloud: "Sincronización bidireccional",
  syncWarning:
    "Esta operación subirá videos locales a la nube y buscará nuevos archivos en el almacenamiento en la nube. Los archivos locales se eliminarán después de la carga.",
  syncing: "Sincronizando...",
  syncCompleted: "Sincronización Completada",
  syncFailed: "Sincronización Fallida",
  syncReport: "Total: {total} | Cargados: {uploaded} | Fallidos: {failed}",
  syncErrors: "Errores:",
  fillApiUrlToken: "Por favor complete primero la URL de la API y el Token",
  connectionTestSuccess:
    "¡Prueba de conexión exitosa! La configuración es válida.",
  connectionFailedStatus:
    "Conexión fallida: El servidor devolvió el estado {status}",
  connectionFailedUrl:
    "No se puede conectar al servidor. Por favor verifique la URL de la API.",
  authFailed: "Autentiación fallida. Por favor verifique su token.",
  connectionTestFailed: "Prueba de conexión fallida: {error}",
  syncFailedMessage: "Sincronización fallida. Por favor intente de nuevo.",
  foundVideosToSync:
    "Se encontraron {count} videos con archivos locales para sincronizar",
  uploadingVideo: "Subiendo: {title}",
  clearThumbnailCache: "Borrar caché local de miniaturas",
  clearing: "Borrando...",
  clearThumbnailCacheSuccess:
    "Caché de miniaturas borrado con éxito. Las miniaturas se regenerarán la próxima vez que se acceda a ellas.",
  clearThumbnailCacheError: "Error al borrar el caché de miniaturas",
  clearThumbnailCacheConfirmMessage:
    "Esto borrará todas las miniaturas almacenadas en caché localmente para videos en la nube. Las miniaturas se regenerarán desde el almacenamiento en la nube la próxima vez que se acceda a ellas. ¿Continuar?",


  // Manage
  manageContent: "Gestionar Contenido",
  videos: "Videos",
  collections: "Colecciones",
  allVideos: "Todos los Videos",
  delete: "Eliminar",
  backToHome: "Volver a Inicio",
  confirmDelete: "¿Está seguro de que desea eliminar esto?",
  deleteSuccess: "Eliminado exitosamente",
  deleteFailed: "Error al eliminar",
  noVideos: "No se encontraron videos",
  noCollectionsFound: "No se encontraron colecciones",
  noCollections: "No se encontraron colecciones",
  searchVideos: "Buscar videos...",
  thumbnail: "Miniatura",
  title: "Título",
  author: "Autor",
  authors: "Autores",
  all: "Todos",
  showAll: "Ver todos",
  allAuthors: "Todos los autores",
  allTags: "Todas las etiquetas",
  showMoreTags: "Mostrar más etiquetas",
  showLessTags: "Mostrar menos etiquetas",
  filteredByTags: "Filtrado por {count} etiquetas",

  created: "Creado",
  name: "Nombre",
  size: "Tamaño",
  actions: "Acciones",
  deleteCollection: "Eliminar Colección",
  cleanup: "Limpiar",
  cleanupEmptyCollectionsTitle: "¿Limpiar colecciones vacías?",
  cleanupEmptyCollectionsMessage:
    "{count} colección(es) no contienen vídeos y se eliminarán. Los vídeos de otras colecciones no se ven afectados.",
  cleanupEmptyCollectionsSuccess: "Se eliminaron {count} colección(es) vacía(s).",
  cleanupEmptyCollectionsFailed: "No se pudieron limpiar las colecciones vacías",
  deleteVideo: "Eliminar Video",
  redownloadVideo: "Volver a descargar video",
  redownloadVideoConfirm:
    "¿Volver a descargar este video desde su origen? El archivo nuevo sustituye al actual cuando termina la descarga, y se eliminan sus copias de menor calidad.",
  redownloadThumbnail: "Volver a descargar miniatura",
  noSourceUrlAvailable: "No hay URL de origen disponible",
  downloadAlreadyInProgress: "La descarga ya está en progreso",
  refreshFileSizesSuccess: "Tamaños de archivo actualizados. {count} videos actualizados.",
  refreshFileSizesFailed: " {count} fallidos.",
  refreshFileSizesSkipped: " {count} sin cambios o no disponibles.",
  refreshFileSizesError: "Error al actualizar los tamaños de archivo: {error}",
  noVideosFoundMatching:
    "No se encontraron videos que coincidan con su búsqueda.",
  refreshThumbnail: "Actualizar miniatura",
  confirmBulkDelete:
    "¿Está seguro de que desea eliminar estos videos? Esta acción no se puede deshacer.",


  // Video Player
  playing: "Reproducir",
  paused: "Pausar",
  next: "Siguiente",
  previous: "Anterior",
  loop: "Repetir",
  autoPlayOn: "Reproducción Automática Activada",
  autoPlayOff: "Reproducción Automática Desactivada",
  autoPlayNext: "Reproducción Automática Siguiente",
  videoNotFound: "Video no encontrado",
  videoNotFoundOrLoaded: "Video no encontrado o no se pudo cargar.",
  deleting: "Eliminando...",
  addToCollection: "Agregar a Colección",
  originalLink: "Enlace Original",
  source: "Fuente:",
  addedDate: "Fecha de Agregado:",
  hideComments: "Ocultar comentarios",
  showComments: "Mostrar comentarios",
  latestComments: "Últimos Comentarios",
  noComments: "No hay comentarios disponibles.",
  upNext: "A Continuación",
  noOtherVideos: "No hay otros videos disponibles",
  currentlyIn: "Actualmente en:",
  collectionWarning:
    "Agregar a una colección diferente lo eliminará de la actual.",
  addToExistingCollection: "Agregar a colección existente:",
  selectCollection: "Seleccionar una colección",
  add: "Agregar",
  createNewCollection: "Crear nueva colección:",
  collectionName: "Nombre de la colección",
  selectOrCreateCollection: "Seleccionar o crear una colección",
  createNewCollectionLabel: 'Crear "{name}"',
  create: "Crear",
  removeFromCollection: "Eliminar de la Colección",
  confirmRemoveFromCollection:
    "¿Está seguro de que desea eliminar este video de la colección?",
  remove: "Eliminar",
  loadingVideo: "Cargando video...",

  // Compatibility mode (canvas + WebCodecs playback, no media element)
  compatibilityMode: "D Mode",
  compatibilityModeEnter: "D Mode (pantalla del coche)",
  compatibilityModeExit: "Volver al reproductor estándar",
  compatibilityModeFailed: "Error de reproducción de D Mode",
  compatibilityModeFallbackHint:
    "Desactiva D Mode para usar el reproductor estándar.",
  compatibilityModeUnplayable:
    "Este video no se puede reproducir en esta pantalla.",
  compatibilityModeUnavailable:
    "Este navegador no admite WebCodecs, por lo que D Mode no está disponible.",
  current: "(Actual)",
  rateThisVideo: "Calificar este video",
  enterFullscreen: "Pantalla Completa",
  exitFullscreen: "Salir de Pantalla Completa",
  enterCinemaMode: "Modo Cine",
  exitCinemaMode: "Salir del Modo Cine",
  share: "Compartir",
  editTitle: "Editar Título",
  hideVideo: "Hacer Video Oculto para Modo Visitante",
  showVideo: "Hacer Video Visible para Modo Visitante",
  toggleVisibility: "Alternar Visibilidad",
  titleUpdated: "Título actualizado exitosamente",
  titleUpdateFailed: "Error al actualizar el título",
  thumbnailRefreshed: "Miniatura actualizada con éxito",
  thumbnailRefreshFailed: "Error al actualizar la miniatura",
  videoUpdated: "Video actualizado con éxito",
  videoUpdateFailed: "Error al actualizar el video",
  failedToLoadVideos:
    "Error al cargar videos. Por favor, inténtelo de nuevo más tarde.",
  videoRemovedSuccessfully: "Video eliminado correctamente",
  failedToDeleteVideo: "Error al eliminar el video",
  pleaseEnterSearchTerm: "Por favor, introduzca un término de búsqueda",
  failedToSearch: "Error en la búsqueda. Por favor, inténtelo de nuevo.",
  searchCancelled: "Búsqueda cancelada",
  openInExternalPlayer: "Abrir en reproductor externo",
  playWith: "Reproducir con...",
  systemPlayer: "Reproductor del sistema",
  deleteAllFilteredVideos: "Eliminar todos los videos filtrados",
  confirmDeleteFilteredVideos:
    "¿Está seguro de que desea eliminar {count} videos filtrados por las etiquetas seleccionadas?",
  deleteFilteredVideosSuccess: "Se han eliminado {count} videos con éxito.",
  deletingVideos: "Eliminando videos...",


  // Login
  signIn: "Iniciar Sesión",
  admin: "Administrador",
  visitorSignIn: "Inicio de Sesión de Visitante",
  orVisitor: "O VISITANTE",
  verifying: "Verificando...",
  incorrectPassword: "Contraseña incorrecta",
  loginFailed: "Error al verificar la contraseña",
  defaultPasswordHint: "Usa la contraseña de administrador configurada en Ajustes.",
  checkingConnection: "Comprobando conexión...",
  connectionError: "Error de Conexión",
  backendConnectionFailed:
    "No se puede conectar al servidor. Por favor, verifique si el backend está en ejecución y el puerto está abierto, luego intente nuevamente.",
  retry: "Reintentar",
  resetPassword: "Restablecer Contraseña",
  resetPasswordTitle: "Restablecer Contraseña",
  resetPasswordMessage:
    "La recuperación de la contraseña debe realizarse desde el entorno del backend. Utilice un comando del backend para establecer explícitamente una nueva contraseña.",
  resetPasswordConfirm: "Restablecer",
  resetPasswordSuccess:
    "A continuación se muestran las instrucciones de recuperación de contraseña. Utilice un comando del backend para establecer la nueva contraseña.",
  resetPasswordRecoveryMessage:
    "La recuperación de la contraseña debe realizarse desde el entorno del backend. Establezca una nueva contraseña explícitamente en lugar de depender de credenciales generadas en los registros.",
  resetPasswordRecoveryGuide:
    "Elija el comando que corresponda a su entorno:\n\nShell del backend\n  node dist/scripts/reset-password.js <new-password>\n\nHost de Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nUtilice el directorio o contenedor del backend que tenga acceso a los datos persistentes de la aplicación.",
  resetPasswordDisabledInfo:
    "El restablecimiento de contraseña está deshabilitado en la interfaz web. Para restablecer su contraseña, ejecute uno de los siguientes comandos desde el entorno del backend:\n\nShell del backend\n  node dist/scripts/reset-password.js <new-password>\n\nHost de Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nUtilice el directorio o contenedor del backend que tenga acceso a los datos persistentes de la aplicación.",
  resetPasswordScriptGuide:
    "Para restablecer la contraseña manualmente, ejecute uno de los siguientes comandos y proporcione explícitamente la nueva contraseña:\n\nShell del backend\n  node dist/scripts/reset-password.js <new-password>\n\nHost de Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nEl script no genera ni muestra contraseñas aleatorias.",
  waitTimeMessage: "Por favor espere {time} antes de intentar nuevamente.",
  tooManyAttempts: "Demasiados intentos fallidos.",

  // Passkeys
  createPasskey: "Crear clave de acceso",
  creatingPasskey: "Creando...",
  passkeyCreated: "Clave de acceso creada exitosamente",
  passkeyCreationFailed:
    "Error al crear la clave de acceso. Por favor, inténtelo de nuevo.",
  passkeyWebAuthnNotSupported:
    "WebAuthn no es compatible con este navegador. Por favor, utilice un navegador moderno que sea compatible con WebAuthn.",
  passkeyRequiresHttps:
    "WebAuthn requiere HTTPS o localhost. Por favor, acceda a la aplicación a través de HTTPS o utilice localhost en lugar de una dirección IP.",
  removePasskeys: "Eliminar todas las claves de acceso",
  removePasskeysTitle: "Eliminar todas las claves de acceso",
  removePasskeysMessage:
    "¿Está seguro de que desea eliminar todas las claves de acceso? Esta acción no se puede deshacer.",
  passkeysRemoved: "Todas las claves de acceso han sido eliminadas",
  passkeysRemoveFailed:
    "Error al eliminar las claves de acceso. Por favor, inténtelo de nuevo.",
  loginWithPasskey: "Iniciar sesión con clave de acceso",
  authenticating: "Autenticando...",
  passkeyLoginFailed:
    "Error en la autenticación con clave de acceso. Por favor, inténtelo de nuevo.",
  passkeyErrorPermissionDenied:
    "La solicitud no está permitida por el agente de usuario o la plataforma en el contexto actual, posiblemente porque el usuario denegó el permiso.",
  passkeyErrorAlreadyRegistered:
    "El autenticador ya estaba registrado previamente.",
  linkCopied: "Enlace copiado al portapapeles",
  copyFailed: "Error al copiar enlace",
  copyUrl: "Copiar URL",


  // Collection Page
  loadingCollection: "Cargando colección...",
  collectionNotFound: "Colección no encontrada",
  noVideosInCollection: "No hay videos en esta colección.",
  back: "Volver",


  // Author Videos
  loadVideosError:
    "Error al cargar los videos. Por favor, inténtelo más tarde.",
  unknownAuthor: "Desconocido",
  noVideosForAuthor: "No se encontraron videos para este autor.",
  deleteAuthor: "Eliminar Autor",
  deleteAuthorConfirmation:
    "¿Está seguro de que desea eliminar al autor {author}? Esto eliminará todos los videos asociados con este autor.",
  authorDeletedSuccessfully: "Autor eliminado con éxito",
  failedToDeleteAuthor: "Error al eliminar autor",
  createCollectionFromAuthor: "Crear colección del autor",
  createCollectionFromAuthorTooltip:
    "Mover todos los videos de este autor a una colección",
  creatingCollection: "Creando colección...",
  collectionCreatedFromAuthor:
    "Colección creada y todos los videos movidos con éxito",
  failedToCreateCollectionFromAuthor:
    "Error al crear la colección desde el autor",
  collectionAlreadyExists: "Ya existe una colección con este nombre",
  createCollectionFromAuthorConfirmation:
    'Se creará una colección llamada "{author}" y todos los videos de este autor se moverán a ella. ¿Continuar?',
  createCollectionFromAuthorConfirmationWithMove:
    'Se creará una colección llamada "{author}" y todos los videos de este autor se moverán a ella. {count} video(s) que actualmente están en otras colecciones se moverán a esta nueva colección. ¿Continuar?',
  addVideosToCollection: "Añadir videos a la colección",
  addVideosToExistingCollectionConfirmation:
    'Añadir {count} video(s) del autor "{author}" a la colección existente "{author}". ¿Continuar?',
  addVideosToExistingCollectionConfirmationWithMove:
    'Añadir {count} video(s) del autor "{author}" a la colección existente "{author}". {moveCount} video(s) que actualmente están en otras colecciones se moverán a esta colección. ¿Continuar?',


  // Delete Collection Modal
  deleteCollectionTitle: "Eliminar Colección",
  deleteCollectionConfirmation:
    "¿Está seguro de que desea eliminar la colección",
  collectionContains: "Esta colección contiene",
  deleteCollectionOnly: "Eliminar Solo Colección",
  deleteCollectionAndVideos: "Eliminar Colección y Todos los Videos",


  // Common
  loading: "Cargando...",
  error: "Error",
  success: "Éxito",
  info: "Información",
  cancel: "Cancelar",
  close: "Cerrar",
  ok: "OK",
  confirm: "Confirmar",
  save: "Guardar",
  note: "Nota",
  on: "Activado",
  off: "Desactivado",
  continue: "Continuar",
  expand: "Expandir",
  collapse: "Contraer",
  toggleSidebar: "Mostrar u ocultar la barra lateral",


  // Video Card
  unknownDate: "Fecha desconocida",
  part: "Parte",
  collection: "Colección",
  new: "NUEVO",
  justNow: "Ahora mismo",
  hoursAgo: "Hace {hours} h",
  today: "Hoy",
  thisWeek: "Esta semana",
  weeksAgo: "Hace {weeks} sem",


  // Upload Modal
  selectVideoFile: "Seleccionar Archivo de Video",
  selectVideoFolder: "Seleccionar Carpeta",
  uploadFileLimitHint:
    "Puedes subir hasta {count} archivos y {size} GB en total por vez. En las subidas de carpetas, cada video y su tamaño cuentan para estos límites.",
  pleaseSelectVideo: "Por favor seleccione un archivo de video",
  noSupportedVideosFound:
    "No se encontraron archivos de video compatibles en tu selección",
  tooManyFilesSelected:
    "Puedes subir hasta {count} archivos por vez. Reduce tu selección e inténtalo de nuevo.",
  totalUploadSizeExceeded:
    "Los archivos seleccionados superan el límite total de carga de {size} GB. Reduce tu selección e inténtalo de nuevo.",
  uploadFailed: "Carga fallida",
  failedToUpload: "Error al cargar el video",
  uploading: "Cargando...",
  upload: "Subir",
  uploadSummary:
    "Subidos {uploaded}, duplicados {duplicates}, fallidos {failed}",
  unsupportedFilesSkipped: "Se omitieron {count} archivos no compatibles",
  multipleUploadUsesFilename:
    "Las cargas múltiples usan cada nombre de archivo como título",
  uploadThumbnail: "Subir miniatura",
  clickToSelectImage: "Haz clic para seleccionar una imagen",
  changeImage: "Cambiar imagen",
  selectImage: "Seleccionar imagen",
  thumbnailUploaded: "Miniatura subida",


  // Bilibili Modal
  bilibiliCollectionDetected: "Colección de Bilibili Detectada",
  bilibiliSeriesDetected: "Serie de Bilibili Detectada",
  multiPartVideoDetected: "Video Multiparte Detectado",
  authorOrPlaylist: "Autor / Lista de reproducción",
  playlistDetected: "Lista de reproducción detectada",
  playlistHasVideos: "Esta lista de reproducción tiene {count} videos.",
  downloadPlaylistAndCreateCollection:
    "¿Descargar videos de la lista de reproducción y crear una colección para ella?",
  playlistDownloadStarted: "Descarga de lista de reproducción iniciada",
  collectionHasVideos: "Esta colección de Bilibili tiene {count} videos.",
  seriesHasVideos: "Esta serie de Bilibili tiene {count} videos.",
  videoHasParts: "Este video de Bilibili tiene {count} partes.",
  downloadAllVideos: "Descargar Todos los {count} Videos",
  downloadAllParts: "Descargar Todas las {count} Partes",
  downloadThisVideoOnly: "Descargar Solo Este Video",
  downloadCurrentPartOnly: "Descargar Solo Parte Actual",
  processing: "Procesando...",
  wouldYouLikeToDownloadAllParts: "¿Le gustaría descargar todas las partes?",
  wouldYouLikeToDownloadAllVideos: "¿Le gustaría descargar todos los videos?",
  allPartsAddedToCollection: "Todas las partes se agregarán a esta colección",
  allVideosAddedToCollection: "Todos los videos se agregarán a esta colección",
  queued: "En cola",
  waitingInQueue: "Esperando en cola",


  // Downloads
  downloads: "Descargas",
  openMenu: "Abrir menú",
  activeDownloads: "Descargas Activas",
  manageDownloads: "Gestionar Descargas",
  queuedDownloads: "Descargas en Cola",
  downloadHistory: "Historial de Descargas",
  clearQueue: "Limpiar Cola",
  clearHistory: "Limpiar Historial",
  noActiveDownloads: "No hay descargas activas",
  noQueuedDownloads: "No hay descargas en cola",
  noDownloadHistory: "No hay historial de descargas",
  downloadSourceCollection: "Colección / lista de reproducción de origen",
  downloadMediaInfo: "Información multimedia",
  downloadExistingFile: "Archivo existente",
  downloadEstimatedSize: "Tamaño total estimado",
  downloadMediaInfoUnknown: "Información técnica no disponible",
  downloadCancelled: "Descarga cancelada",
  queueCleared: "Cola limpiada",
  historyCleared: "Historial limpiado",
  removedFromQueue: "Eliminado de la cola",
  removedFromHistory: "Eliminado del historial",
  status: "Estado",
  progress: "Progreso",
  speed: "Velocidad",
  finishedAt: "Finalizado en",
  failed: "Fallido",
  partialDownload: "Incompleto",
  pendingRetry: "Reintento pendiente",
  cancelRetry: "Cancelar reintento",
  retryScheduledFor: "Reintento programado para",
  retryAttemptProgress: "Reintento {current} de {total}",
  missingEpisodes: "Episodios faltantes",
  missingVideos: "Videos faltantes",
  incompleteDownloadVideoGap: "Vídeo: faltan {seconds} s en {positions}",
  incompleteDownloadAudioGap: "Audio: faltan {seconds} s en {positions}",
  incompleteDownloadFragments: "Fragmentos no descargados: {count}. Descarga de nuevo para intentar recuperarlos.",


  // Snackbar Messages
  videoDownloading: "Descargando video",
  retryCancelled: "Reintento cancelado",
  downloadStartedSuccessfully: "Descarga iniciada exitosamente",
  collectionCreatedSuccessfully: "Colección creada exitosamente",
  videoAddedToCollection: "Video agregado a la colección",
  videosAddedToCollection: "Videos añadidos a la colección",
  videoRemovedFromCollection: "Video eliminado de la colección",
  collectionDeletedSuccessfully: "Colección eliminada exitosamente",
  failedToDeleteCollection: "Error al eliminar la colección",

  collectionUpdatedSuccessfully: "Colección actualizada con éxito",
  failedToUpdateCollection:
    "Error al actualizar la colección, use un nombre diferente",
  collectionNameRequired: "El nombre de la colección es obligatorio",
  collectionNameTooLong:
    "El nombre de la colección debe tener 200 caracteres o menos",
  collectionNameInvalidChars:
    "El nombre de la colección contiene caracteres no válidos",
  collectionNameReserved: "El nombre de la colección está reservado",
  updateCollectionFailed: "Error al actualizar la colección",
  createCollectionFailed: "Error al crear la colección",
  collectionExistsVideoAdded:
    "La colección ya existe: el video se agregó a ella",
  uploadSubtitle: "Subir subtítulo",
  subtitleUploaded: "Subtítulo subido correctamente",
  confirmDeleteSubtitle: "¿Eliminar este subtítulo?",
  subtitleDeleted: "Subtítulo eliminado",

  // Batch Download
  batchDownload: "Descarga por lotes",
  batchDownloadDescription: "Pegue varias URL a continuación, una por línea.",
  urls: "URLs",
  addToQueue: "Añadir a la cola",
  batchTasksAdded: "{count} tareas añadidas",
  addBatchTasks: "Añadir tareas por lotes",


  // Subscriptions
  subscribeToAuthor: "Suscribirse al autor",
  subscribeToChannel: "Suscribirse al canal",
  subscribeConfirmationMessage: "¿Quieres suscribirte a {author}?",
  subscribeChannelChoiceMessage: "¿Cómo te gustaría suscribirte a este canal?",
  subscribeChannelChoiceDescription:
    "Elige suscribirte a todos los vídeos o a todas las listas de reproducción de este canal. Suscribirse a todas las listas de reproducción también suscribirá a las futuras listas de reproducción creadas por el autor.",
  subscribeAllVideos: "Suscribirse a todos los vídeos",
  subscribeAllPlaylists: "Suscribirse a todas las listas de reproducción",
  subscribeAllPlaylistsDescription:
    "Esto se suscribirá a todas las listas de reproducción de este canal.",
  subscribeDescription:
    "El sistema comprobará automáticamente si hay nuevos vídeos de este autor y los descargará.",
  checkIntervalMinutes: "Intervalo de comprobación (minutos)",
  subscribe: "Suscribirse",
  bilibiliAuthors: "Autores de Bilibili",
  authorSearchHint: "Busca candidatos por nombre. Introduce un UID o una URL de perfil de Bilibili para encontrar un autor concreto. Los resultados de vídeos no cambian.",
  authorLookupLabel: "Nombre, UID o URL del perfil",
  loadingAuthors: "Buscando autores…",
  noAuthorsFound: "No se encontraron autores.",
  authorSearchFailed: "La búsqueda de autores no está disponible. Reintenta o usa un UID o una URL de perfil. Los resultados de vídeos siguen disponibles.",
  authorSearchRiskControlled: "Bilibili requiere una comprobación de seguridad, por lo que la búsqueda de autores no está disponible temporalmente. Prueba a actualizar la cookie de Bilibili en Configuración o busca por UID o URL del perfil.",
  authorSubscriptionStatusFailed: "No se pudo cargar el estado de suscripción. Reintenta antes de suscribirte.",
  authorAlreadySubscribed: "Suscrito",
  authorSearchPage: "Página {page}",
  subscriptions: "Suscripciones",
  allSubscriptions: "Todas las suscripciones",
  authorSubscriptions: "Suscripciones a autores",
  playlistSubscriptions: "Suscripciones a listas",
  subscriptionCategories: "Categorías de suscripción",
  noSubscriptions: "Aún no hay suscripciones.",
  noAuthorSubscriptions: "Aún no hay suscripciones a autores.",
  noPlaylistSubscriptions: "Aún no hay suscripciones a listas.",
  subscriptionTasksAllCategories: "Las tareas siguientes incluyen todas las categorías de suscripción.",
  interval: "Intervalo",
  lastCheck: "Última comprobación",
  nextCheck: "Próxima comprobación",
  editInterval: "Editar intervalo",
  platform: "Plataforma",
  unsubscribe: "Darse de baja",
  confirmUnsubscribe: "¿Estás seguro de que quieres darte de baja de {author}?",
  subscribedSuccessfully: "Suscrito con éxito",
  unsubscribedSuccessfully: "Dado de baja con éxito",
  subscriptionUpdated: "Suscripción actualizada correctamente",
  subscriptionUpdateFailed: "No se pudo actualizar la suscripción",
  subscriptionAlreadyExists: "Ya estás suscrito a este autor.",
  minuteShort: "min",
  minutes: "minutos",
  never: "Nunca",
  downloadAllPreviousVideos:
    "Descargar todos los videos anteriores de este autor",
  downloadShorts: "Descargar Shorts",
  downloadOrder: "Orden de descarga",
  downloadOrderDateDesc: "Fecha (más reciente primero)",
  downloadOrderDateAsc: "Fecha (más antiguo primero)",
  downloadOrderViewsDesc: "Vistas (más primero)",
  downloadOrderViewsAsc: "Vistas (menos primero)",
  downloadOrderLargeChannelHint:
    "Los canales grandes pueden tardar más en obtener metadatos antes de que comience la descarga.",
  downloadOrderShortsHint:
    "Se crearán dos tareas de descarga: una para los videos principales y otra para los Shorts.",
  preparingOrderMetadata: "Preparando metadatos de orden...",
  selectedDownloadOrder: "Orden: {order}",
  retryOrderPreparation: "Reintentar preparacion del orden",
  orderPreparationRetryStarted: "Se inicio el reintento de preparacion del orden",
  orderPreparationRetryFailed: "No se pudo reintentar la preparacion del orden",
  downloadAllPreviousWarning:
    "Advertencia: Esto descargará todos los videos anteriores de este autor. Esto puede consumir un espacio de almacenamiento significativo y podría activar mecanismos de detección de bots que pueden resultar en prohibiciones temporales o permanentes de la plataforma. Úselo bajo su propio riesgo.",
  downloadAllPreviousVideosInPlaylists:
    "Descargar videos anteriores en listas de reproducción",
  downloadAllPlaylistsWarning:
    "Advertencia: Esto descargará todos los videos de todas las listas de reproducción en este canal. Esto puede ser una gran cantidad de videos y consumir un espacio de almacenamiento significativo.",
  continuousDownloadTasks: "Tareas de descarga continua",
  taskStatusActive: "Activo",
  taskStatusPaused: "Pausado",
  taskStatusCompleted: "Completado",
  taskStatusCancelled: "Cancelado",
  downloaded: "Descargado",
  cancelTask: "Cancelar tarea",
  confirmCancelTask:
    "¿Estás seguro de que quieres cancelar la tarea de descarga para {author}?",
  taskCancelled: "Tarea cancelada exitosamente",
  deleteTask: "Eliminar tarea",
  confirmDeleteTask:
    "¿Estás seguro de que quieres eliminar el registro de tarea para {author}? Esta acción no se puede deshacer.",
  taskDeleted: "Tarea eliminada exitosamente",
  clearFinishedTasks: "Borrar tareas finalizadas",
  tasksCleared: "Tareas finalizadas borradas con éxito",
  confirmClearFinishedTasks:
    "¿Está seguro de que desea borrar todas las tareas finalizadas (completadas, canceladas)? Esto las eliminará de la lista pero no borrará ningún archivo descargado.",
  clear: "Borrar",

  // Subscription Retention
  retentionDays: "Eliminar automáticamente después de",
  retentionDaysUnit: "días",
  downloadHistoryRetention: "Retención del historial de descargas",
  downloadHistoryRetentionDescription:
    "Elimina automáticamente las entradas completadas del historial de descargas (éxito, fallo, omitido) anteriores a este plazo. Las entradas de vídeos eliminados y los reintentos programados se conservan siempre, y nunca se eliminan entradas que la ventana de borrado automático de una suscripción aún necesite.",
  downloadHistoryRetentionKeepForever: "Conservar para siempre",
  backfillIntervalMin: "Espera mínima entre vídeos",
  backfillIntervalMax: "Espera máxima entre vídeos",
  backfillIntervalDescription:
    "Las tareas de descarga continua esperan un tiempo aleatorio dentro de este rango después de cada vídeo, se haya descargado o haya fallado. Usa el mismo valor en ambos campos para una espera fija, o 0 para el valor predeterminado de un segundo. Los vídeos que ya están en la biblioteca no provocan espera y las descargas manuales no se ven afectadas. Cada tarea espera por separado.",
  backfillPauseAfterFailures: "Pausar tareas tras fallos consecutivos",
  backfillPauseAfterFailuresDescription:
    "Pausa una tarea de descarga continua cuando fallan seguidos este número de vídeos, y de inmediato cuando el sitio limita las solicitudes (HTTP 429 o una verificación de bots). Los vídeos privados y los exclusivos para miembros no cuentan. «Desactivado» desactiva ambas cosas.",
  retentionDaysDisabled: "Desactivado",
  editRetention: "Editar eliminación automática",
  retentionDaysHelpTitle: "Acerca de la eliminación automática",
  retentionDaysHelpMessage:
    "Cuando está configurado, MyTube elimina automáticamente los videos descargados por esta suscripción después del número de días indicado. Déjalo desactivado para conservarlos. Se omiten los videos que aún estén referenciados por otra suscripción o descarga manual.",
  retentionDaysUpdated: "Política de retención actualizada",
  retentionDaysUpdateFailed: "No se pudo actualizar la política de retención",

  // Per-subscription yt-dlp config override (issue #345)
  editYtdlpConfigOverride: "Editar anulación de configuración de yt-dlp",
  ytdlpConfigOverrideHelp:
    "Opciones de yt-dlp en texto libre aplicadas solo a esta suscripción (p. ej. --format bestaudio para un canal solo de audio). Déjelo vacío para usar la configuración global de yt-dlp. Las opciones que establezca aquí anulan la configuración global; lo que omita (proxy, límites de velocidad) se hereda de ella.",
  ytdlpConfigOverridePlaceholder: "--format bestaudio",
  ytdlpConfigOverrideUpdated: "Anulación de yt-dlp actualizada",
  ytdlpConfigOverrideUpdateFailed: "No se pudo actualizar la anulación de yt-dlp",

  // Per-subscription filename-template override (issue #368)
  subscriptionFilenameTemplate: "Anulación de plantilla de nombre de archivo",
  subscriptionFilenameTemplateHelp:
    "Plantilla de nombre de archivo aplicada solo a las descargas de esta suscripción. Usa la misma sintaxis y variables que Configuración → Nomenclatura de archivos. Déjelo vacío para usar la configuración global de nomenclatura de archivos.",
  subscriptionFilenameTemplateInherit:
    "Déjelo vacío para heredar la configuración global de nomenclatura de archivos.",
  subscriptionFilenameTemplatePlaceholder:
    "{{ source_custom_name }}/{{ title }}.{{ ext }}",
  subscriptionFilenameTemplatePreview: "Vista previa",
  subscriptionFilenameTemplateFutureOnly:
    "Los cambios afectan a las descargas futuras. Los archivos existentes no se renombran.",
  editSubscriptionFilenameTemplate: "Editar anulación de plantilla de nombre de archivo",
  subscriptionFilenameTemplateCustom: "Plantilla de nombre de archivo personalizada",
  subscriptionFilenameTemplateUpdated: "Anulación de plantilla de nombre de archivo actualizada",
  subscriptionFilenameTemplateUpdateFailed:
    "No se pudo actualizar la anulación de plantilla de nombre de archivo",

  // Subscription Pause/Resume
  pause: "Pausar",
  resume: "Reanudar",
  pauseSubscription: "Pausar suscripción",
  resumeSubscription: "Reanudar suscripción",
  pauseTask: "Pausar tarea",
  resumeTask: "Reanudar tarea",
  subscriptionPaused: "Suscripción pausada",
  subscriptionResumed: "Suscripción reanudada",
  taskPaused: "Tarea pausada",
  taskResumed: "Tarea reanudada",
  taskPausedRateLimited:
    "Pausada automáticamente: el sitio está limitando las solicitudes. Espera un rato antes de reanudarla; en YouTube, un límite puede durar una hora.",
  taskPausedConsecutiveFailures:
    "Pausada automáticamente tras {count} fallos seguidos. El historial de descargas muestra los motivos.",
  taskPausedListingFailed:
    "Pausada automáticamente: la siguiente parte de la lista de vídeos llegó vacía.",
  taskPausedStalled:
    "Pausada al iniciar: sin progreso durante más de una semana. Reanuda la tarea para continuar.",
  viaSubscription: "vía suscripción",
  viaContinuousDownload: "vía descarga continua",


  // Playlist Subscription
  subscribeToPlaylist: "Suscribirse a esta lista de reproducción",
  subscribePlaylistDescription:
    "Verificar automáticamente nuevos videos en esta lista de reproducción",
  playlistSubscribedSuccessfully:
    "Suscrito a la lista de reproducción con éxito",
  downloadAndSubscribe: "Descargar todo y suscribirse",
  playlistSubscription: "Lista de reproducción",
  // Issue #368.2 — Suscribirse solo a contenido nuevo / opción de descarga del historial
  subscribeOnlyNewPlaylistVideos:
    "Suscribirse solo a videos nuevos",
  subscribeOnlyNewPlaylistVideosHelp:
    "Los videos existentes de la lista de reproducción no se añadirán a la cola. MyTube descargará los videos detectados nuevamente después de crear esta suscripción.",
  downloadExistingPlaylistVideos:
    "Descargar videos existentes ahora",
  playlistSubscribedNewOnly:
    "Suscrito solo a videos nuevos. Los videos existentes no se añadieron a la cola.",
  playlistDownloadAndSubscriptionStarted:
    "Descarga iniciada y lista de reproducción suscrita.",
  playlistBaselineFailed:
    "Lista de reproducción suscrita, pero no se pudo iniciar la descarga de los videos existentes. Los videos nuevos se seguirán descargando automáticamente.",


  // Instruction Page
  instructionSection1Title: "1. Descarga y Gestión de Tareas",
  instructionSection1Desc:
    "Este módulo incluye adquisición de video, tareas por lotes y funciones de importación de archivos.",
  instructionSection1Sub1: "Descarga de Enlace:",
  instructionSection1Item1Label: "Descarga Básica:",
  instructionSection1Item1Text:
    "Pegue enlaces de varios sitios de video en el cuadro de entrada para descargar directamente.",
  instructionSection1Item2Label: "Permisos:",
  instructionSection1Item2Text:
    "Para sitios que requieren membresía o inicio de sesión, inicie sesión en la cuenta correspondiente en una nueva pestaña del navegador primero para adquirir permisos de descarga.",
  instructionSection1Sub2: "Reconocimiento Inteligente:",
  instructionSection1Item3Label: "Suscripción de Autor de YouTube:",
  instructionSection1Item3Text:
    "Cuando el enlace pegado es el canal de un autor, el sistema preguntará si desea suscribirse. Después de suscribirse, el sistema puede escanear y descargar automáticamente las actualizaciones del autor en intervalos establecidos.",
  instructionSection1Item4Label: "Descarga de Colección de Bilibili:",
  instructionSection1Item4Text:
    "Cuando el enlace pegado es un favorito/colección de Bilibili, el sistema preguntará si desea descargar todo el contenido de la colección.",
  instructionSection1Sub3:
    "Herramientas Avanzadas (Página de Gestión de Descargas):",
  instructionSection1Item5Label: "Añadir Tareas por Lotes:",
  instructionSection1Item5Text:
    "Admite pegar múltiples enlaces de descarga a la vez (uno por línea) para la adición por lotes.",
  instructionSection1Item6Label: "Escanear Archivos:",
  instructionSection1Item6Text:
    "Busca automáticamente todos los archivos en el directorio raíz de almacenamiento de video y carpetas de primer nivel. Esta función es adecuada para sincronizar archivos con el sistema después de que los administradores los depositen manualmente en el backend del servidor.",
  instructionSection1Item7Label: "Subir Video:",
  instructionSection1Item7Text:
    "Admite subir archivos de video locales directamente desde el cliente al servidor.",

  instructionSection2Title: "2. Gestión de Biblioteca de Video",
  instructionSection2Desc:
    "Mantener y editar recursos de video descargados o importados.",
  instructionSection2Sub1: "Eliminación de Colección/Video:",
  instructionSection2Text1:
    "Al eliminar una colección en la página de gestión, el sistema ofrece dos opciones: eliminar solo el elemento de la lista de colección (mantener archivos), o eliminar completamente los archivos físicos dentro de la colección.",
  instructionSection2Sub2: "Reparación de Miniatura:",
  instructionSection2Text2:
    "Si un video no tiene portada después de la descarga, haga clic en el botón de actualización en la miniatura del video, y el sistema volverá a capturar el primer fotograma del video como la nueva miniatura.",

  instructionSection3Title: "3. Configuración del Sistema",
  instructionSection3Desc:
    "Configurar parámetros del sistema, mantener datos y extender funciones.",
  instructionSection3Sub1: "Configuración de Seguridad:",
  instructionSection3Text1:
    "Establece la contraseña de inicio de sesión del sistema antes de habilitar el acceso. Si pierdes el acceso, restablécela con el script reset-password del backend.",
  instructionSection3Sub2: "Gestión de Etiquetas:",
  instructionSection3Text2:
    'Admite agregar o eliminar etiquetas de clasificación de video. Nota: Los cambios en etiquetas y alias se guardan al instante; no hace falta el botón "Guardar".',
  instructionSection3Sub3: "Mantenimiento del Sistema:",
  instructionSection3Item1Label: "Limpiar Archivos Temporales:",
  instructionSection3Item1Text:
    "Se utiliza para borrar archivos de descarga temporales residuales causados por fallas ocasionales del backend para liberar espacio.",
  instructionSection3Item2Label: "Migración de Base de Datos:",
  instructionSection3Item2Text:
    "Diseñado para usuarios de versiones anteriores. Use esta función para migrar datos de JSON a la nueva base de datos SQLite. Después de una migración exitosa, haga clic en el botón de eliminar para limpiar los datos históricos antiguos.",
  instructionSection3Sub4: "Servicios Extendidos:",
  instructionSection3Item3Label: "Nube OpenList:",
  instructionSection3Item3Text:
    "(En Desarrollo) Admite conectar servicios OpenList implementados por el usuario. Agregue configuración aquí para habilitar la integración de la unidad en la nube.",


  // Disclaimer
  disclaimerTitle: "Descargo de responsabilidad",
  disclaimerText:
    "1. Propósito y Restricciones\nEste software (incluyendo código y documentación) está destinado únicamente para aprendizaje personal, investigación e intercambio técnico. Está estrictamente prohibido utilizar este software para fines comerciales o actividades ilegales que violen las leyes y regulaciones locales.\n\n2. Responsabilidad\nEl desarrollador desconoce y no tiene control sobre cómo los usuarios utilizan este software. Cualquier responsabilidad legal, disputa o daño derivado del uso ilegal o indebido de este software (incluyendo, entre otros, la infracción de derechos de autor) recaerá únicamente en el usuario. El desarrollador no asume ninguna responsabilidad directa, indirecta o conjunta.\n\n3. Modificaciones y Distribución\nEste proyecto es de código abierto. Cualquier individuo u organización que modifique o bifurque este código debe cumplir con la licencia de código abierto. Importante: Si un tercero modifica el código para eludir o eliminar los mecanismos originales de autenticación/seguridad del usuario y distribuye dichas versiones, el modificador/distribuidor asume toda la responsabilidad por cualquier consecuencia. Desaconsejamos encarecidamente eludir o manipular cualquier mecanismo de verificación de seguridad.\n\n4. Declaración Sin Fines de Lucro\nEste es un proyecto de código abierto completamente gratuito. El desarrollador no acepta donaciones y nunca ha publicado páginas de donación. El software en sí no permite cargos y no ofrece servicios pagos. Por favor, esté atento y tenga cuidado con cualquier estafa o información engañosa que reclame cobrar tarifas en nombre de este proyecto.",
  history: "Historial",


  // Existing Video Detection
  existingVideoDetected: "Video existente detectado",
  videoAlreadyDownloaded: "Este video ya ha sido descargado.",
  viewVideo: "Ver video",
  previouslyDeletedVideo: "Video Eliminado Previamente",
  previouslyDeleted: "Previamente eliminado",
  videoWasDeleted:
    "Este video fue descargado previamente pero ha sido eliminado.",
  downloadAgain: "Descargar de nuevo",
  downloadedOn: "Descargado el",
  editDownloadTime: "Editar fecha de adición",
  downloadTimeOffset: "Desfase UTC",
  downloadTimeAutoDeleteWarning: "La eliminación automática está activada después de {days} días. Este vídeo no está bloqueado; guardar esta fecha de adición anterior puede hacer que una limpieza programada elimine permanentemente el vídeo y sus archivos.",
  addedTime: "Fecha de adición",
  publishDate: "Fecha de publicación",
  editPublishDate: "Editar fecha de publicación",
  publishDateUploadHelper: "Se aplica a todos los archivos de esta subida. Déjalo vacío para usar la fecha de hoy.",
  publishedOnDate: "Publicado el {date}",
  addedOnDate: "Añadido el {date}",
  deletedOn: "Eliminado el",
  existingVideo: "Video existente",
  skipped: "Omitido",
  videoSkippedExists: "El video ya existe, descarga omitida",
  videoSkippedDeleted: "El video fue eliminado anteriormente, descarga omitida",
  downloading: "Descargando...",
  poweredBy: "Con tecnología de MyTube",
  changeSettings: "Cambiar configuración",


  // Sorting
  select: "Seleccionar",
  sort: "Ordenar",
  sortBy: "Ordenar por",
  dateDesc: "Fecha de adición (Más reciente)",
  dateAsc: "Fecha de adición (Más antiguo)",
  viewsDesc: "Vistas (De más a menos)",
  viewsAsc: "Vistas (De menos a más)",
  nameAsc: "Nombre (A-Z)",
  videoDateDesc: "Fecha de publicación (Más reciente)",
  videoDateAsc: "Fecha de publicación (Más antiguo)",
  random: "Aleatorio",


  // yt-dlp Configuration
  ytDlpConfiguration: "Configuración de yt-dlp",
  ytDlpConfigurationDescription:
    "Configura las opciones de descarga de yt-dlp. Ver ",
  ytDlpConfigurationDocs: "documentación",
  ytDlpConfigurationDescriptionEnd: " para más información.",
  ytDlpConfigurationPolicyNotice:
    "La configuración sin procesar de yt-dlp está deshabilitada por la política de seguridad del despliegue en el modo de confianza application.",
  ytDlpVersion: "Versión de yt-dlp:",
  ytDlpVersionUnknown: "desconocida",
  ytDlpVersionUnavailable: "yt-dlp no está disponible",
  ytDlpVersionCheckFailed: "No se pudo leer la versión de yt-dlp.",
  ytDlpBinaryPath: "Binario: {path}",
  ytDlpCheckUpdate: "Buscar actualizaciones",
  ytDlpUpdate: "Actualizar yt-dlp",
  ytDlpUpdateAvailable: "Actualización disponible: {version}",
  ytDlpUpToDate: "Actualizado",
  ytDlpUpdateInProgress: "Actualizando yt-dlp. Esto puede tardar unos minutos.",
  ytDlpUpdateSuccess: "yt-dlp se actualizó a {version}.",
  ytDlpUpdateNoChange: "yt-dlp ya está en la versión más reciente disponible.",
  ytDlpUpdateFailed: "No se pudo actualizar yt-dlp.",
  ytDlpUpdateCustomPathNotice:
    "YT_DLP_PATH fija un binario específico, por lo que MyTube no puede actualizarlo. Actualiza ese binario por tu cuenta o quita YT_DLP_PATH.",
  ytDlpUpdatePolicyNotice:
    "La actualización de yt-dlp está deshabilitada por la política de seguridad del despliegue en el modo de confianza application.",
  mountDirectoriesPolicyNotice:
    "Los directorios montados requieren confianza de administrador a nivel de host.",
  customize: "Personalizar",
  hide: "Ocultar",
  reset: "Restablecer",
  more: "Más",
  proxyOnlyApplyToYoutube: "Proxy solo se aplica a Youtube",
  proxyBypassHosts: "Omitir el proxy para estos hosts",
  proxyBypassHostsHelp:
    "Nombres de host separados por comas a los que yt-dlp accede directamente en lugar de a través del HTTP_PROXY del contenedor. Los subdominios se incluyen automáticamente (surrit.com también cubre cdn.surrit.com). Solo se aplica a las descargas de yt-dlp; para que todas las peticiones de MyTube omitan un host, define el NO_PROXY del propio contenedor. No tiene efecto si se define --proxy más abajo, que sustituye por completo al proxy del entorno.",
  moveSubtitlesToVideoFolder: "Ubicación de subtítulos",
  moveSubtitlesToVideoFolderOn:
    "Guardar los subtítulos en la carpeta del vídeo",
  moveSubtitlesToVideoFolderDescription:
    "Cuando está habilitado, los archivos de subtítulos se moverán a la misma carpeta que el archivo de video. Cuando está deshabilitado, se moverán a la carpeta de subtítulos aislada.",
  moveThumbnailsToVideoFolder: "Ubicación de miniaturas",
  moveThumbnailsToVideoFolderOn:
    "Guardar las miniaturas en la carpeta del vídeo",

  moveThumbnailsToVideoFolderDescription:
    "Cuando está habilitado, los archivos de miniaturas de tamaño completo se moverán a la misma carpeta que el archivo de video. Cuando está deshabilitado, se moverán a la carpeta de imágenes aislada. MyTube también mantiene una pequeña caché interna de vista previa en `images-small/` que replica la estructura de carpetas de miniaturas; puede ignorarse o excluirse de las bibliotecas del servidor multimedia.",
  uploadFilenameMode: "Nombres de archivos subidos",
  uploadFilenameModeOriginal: "Mantener el nombre de archivo original",
  uploadFilenameModeDescription:
    "Si está activado, los videos subidos conservan su nombre de archivo original. Si ya existe un archivo con ese nombre, se añade un ID corto, por ejemplo \"My Video [3f9a2c1b].mp4\". Solo afecta a las nuevas subidas; los archivos existentes no se renombran.",
  saveAuthorFilesToCollection: "Guardar archivos del autor en colección",
  saveAuthorFilesToCollectionOn: "Activado",
  saveAuthorFilesToCollectionOff: "Desactivado",
  saveAuthorFilesToCollectionDescription:
    "Guardar automáticamente los archivos del autor en una colección separada.",
  authorOrganizationMode: "Organizacion por autor",
  authorOrganizationModeDescription:
    "Elige si el nombre del autor afecta a las carpetas fisicas, a las colecciones logicas o a ninguna de las dos.",
  authorOrganizationModeRoot: "Mantener en carpetas raiz",
  authorOrganizationModeRootDescription:
    "No crear carpetas ni colecciones de autor. Solo se aplican las colecciones manuales y de listas de reproduccion.",
  authorOrganizationModeAuthorFolderOnly: "Solo carpetas de autor",
  authorOrganizationModeAuthorFolderOnlyDescription:
    "Con nombres de archivo legacy, mueve los archivos a carpetas con el nombre del autor sin vincular una coleccion de autor.",
  authorOrganizationModeAuthorCollectionLinked: "Coleccion de autor + carpeta",
  authorOrganizationModeAuthorCollectionLinkedDescription:
    "Vincula los videos a una coleccion de autor. Con nombres de archivo legacy, los archivos tambien se mueven a la carpeta del autor.",
  authorOrganizationModeRecommendation:
    "Si quieres carpetas por autor sin colecciones de autor duplicadas en MyTube, usa Solo carpetas de autor.",
  authorOrganizationModeTemplateNote:
    "Las carpetas de autor ahora se aplican a presets legacy y no legacy. Las subcarpetas de la plantilla se crean dentro de la carpeta del autor cuando un modo de carpeta de autor esta activo.",
  authorOrganizationModeExistingFiles:
    "Esto solo se aplica a las descargas nuevas. Para mover los archivos que ya tienes, guarda primero la configuración y luego usa el cambio de nombre. También puede sacar archivos de las carpetas de listas de reproducción y colecciones.",
  cleanupAuthorCollections: "Limpiar colecciones de autor existentes",
  cleanupAuthorCollectionsDescription:
    "Despues de cambiar a Solo carpetas de autor, elimina los vinculos redundantes de colecciones de autor de videos que ya pertenecen a otra coleccion. Los archivos en disco no se moveran.",
  cleanupAuthorCollectionsButton: "Eliminar vinculos redundantes",
  cleanupAuthorCollectionsConfirmTitle: "Eliminar vinculos redundantes de colecciones de autor",
  cleanupAuthorCollectionsConfirmMessage:
    "Esto desvinculara las colecciones de autor de videos que ya pertenecen a otra coleccion. Las colecciones de autor vacias se eliminaran. Los archivos en disco permaneceran en su lugar.",
  cleanupAuthorCollectionsSuccess:
    "Se eliminaron {links} vinculos en {videos} videos. Se eliminaron {collections} colecciones de autor vacias.",
  cleanupAuthorCollectionsNothingToDo:
    "No habia vinculos redundantes de colecciones de autor para limpiar.",
  cleanupAuthorCollectionsFailed:
    "No se pudieron limpiar las colecciones de autor",


  // Cloudflare Tunnel
  cloudflaredTunnel: "Túnel Cloudflare",
  enableCloudflaredTunnel: "Habilitar túnel Cloudflare",
  cloudflaredToken: "Token del túnel (Opcional)",
  cloudflaredTokenHelper:
    "Pegue su token de túnel aquí, o déjelo vacío para usar un Quick Tunnel aleatorio.",
  allowedHosts: "Rutas de Aplicación Publicadas",
  allowedHostsHelper:
    "Lista de hosts permitidos para el servidor de desarrollo Vite (separados por comas). Lista blanca de dominios para Cloudflare Tunnel.",
  allowedHostsRequired:
    "Las Rutas de Aplicación Publicadas son obligatorias cuando se proporciona un token de túnel.",
  waitingForUrl: "Esperando URL de Quick Tunnel...",
  running: "Ejecutando",
  stopped: "Detenido",
  tunnelId: "ID del Túnel",
  accountTag: "Etiqueta de cuenta",
  copied: "¡Copiado!",
  clickToCopy: "Clic para copiar",
  quickTunnelWarning:
    "Las URL de Quick Tunnel cambian cada vez que se reinicia el túnel.",
  managedInDashboard:
    "El nombre de host público se gestiona en su panel de control de Cloudflare Zero Trust.",


  // Database Export/Import
  exportImportDatabase: "Exportar/Importar Base de Datos",
  exportImportDatabaseDescription:
    "Exporte su base de datos como archivo de respaldo o importe una copia de seguridad previamente exportada. La importación sobrescribirá los datos existentes con los datos de respaldo.",
  exportDatabase: "Exportar Base de Datos",
  importDatabase: "Importar Base de Datos",
  mergeDatabase: "Fusionar Base de Datos",
  onlyDbFilesAllowed: "Solo se permiten archivos .db",
  importDatabaseWarning:
    "Advertencia: Importar una base de datos sobrescribirá todos los datos existentes. Asegúrese de exportar primero su base de datos actual como respaldo.",
  mergeDatabaseWarning:
    "Fusiona otro respaldo de MyTube en esta instancia. Los registros existentes se conservan y solo se agregan los registros faltantes del respaldo cargado.",
  mergeDatabaseContentsVideos:
    "Los videos se comparan por URL de origen y se conservan los videos existentes.",
  mergeDatabaseContentsCollections:
    "Las colecciones y sus vínculos de videos se fusionan en colecciones con el mismo nombre.",
  mergeDatabaseContentsSubscriptions:
    "Las suscripciones se fusionan por URL de suscripción y se conservan las existentes.",
  mergeDatabaseContentsHistory:
    "El historial de descargas y el seguimiento de descargas se agregan cuando aún no existe una entrada equivalente.",
  mergeDatabaseContentsTags:
    "La configuración de etiquetas también se fusiona para que las etiquetas importadas sigan disponibles en la interfaz.",
  mergeDatabaseKeepsCurrentData:
    "La configuración actual, las contraseñas, las descargas activas y el estado de ejecución de tareas no se reemplazan.",
  mergeDatabaseStatisticsNotice:
    "Las estadísticas recopiladas por esta instancia permanecen locales y no se fusionan desde la base de datos subida.",
  mergeDatabasePreviewScanning: "Escaneando la base de datos cargada...",
  mergeDatabasePreviewResults: "Vista previa de la fusión",
  mergeDatabasePreviewConfirmHint: "Continúe solo si estas cantidades coinciden con lo esperado.",
  mergeDatabasePreviewFailed: "No se pudo escanear la base de datos cargada: {error}",
  mergeDatabasePreviewErrorDefault: "No se pudo escanear la base de datos cargada.",
  mergeDatabaseMergedCount: "Fusionados: {count}",
  mergeDatabaseSkippedCount: "Omitidos: {count}",
  mergeDatabasePreviewVideos: "Videos",
  mergeDatabasePreviewCollections: "Colecciones",
  mergeDatabasePreviewCollectionLinks: "Vínculos de colecciones",
  mergeDatabasePreviewSubscriptions: "Suscripciones",
  mergeDatabasePreviewDownloadHistory: "Historial de descargas",
  mergeDatabasePreviewVideoDownloads: "Seguimiento de descargas",
  mergeDatabasePreviewTags: "Etiquetas",
  mergeDatabasePreviewFavoriteCollections: "Colecciones favoritas",
  mergeDatabasePreviewFavoriteAuthors: "Autores favoritos",
  selectDatabaseFile: "Seleccionar Archivo de Base de Datos",
  databaseExportedSuccess: "Base de datos exportada exitosamente",
  databaseExportFailed: "Error al exportar la base de datos",
  databaseImportedSuccess:
    "Base de datos importada exitosamente. Los datos existentes han sido sobrescritos con los datos de respaldo.",
  databaseImportFailed: "Error al importar la base de datos",
  databaseMergedSuccess:
    "Base de datos fusionada exitosamente. Se conservaron los datos existentes y se agregaron los datos faltantes del respaldo.",
  databaseMergeFailed: "Error al fusionar la base de datos",
  cleanupBackupDatabases: "Limpiar Bases de Datos de Respaldo",
  cleanupBackupDatabasesWarning:
    "Advertencia: Esto eliminará permanentemente todos los archivos de base de datos de respaldo (mytube-backup-*.db.backup) que se crearon durante importaciones anteriores. Esta acción no se puede deshacer. ¿Está seguro de que desea continuar?",
  backupDatabasesCleanedUp: "Bases de datos de respaldo limpiadas exitosamente",

  // Media Integrity Audit
  mediaIntegrityAudit: "Comprobación de integridad de medios",
  mediaIntegrityAuditDescription:
    "Comprueba los videos que ya están en su biblioteca en busca de archivos que falten, estén truncados o no se puedan leer. No se modifica nada; cada problema incluye una solución recomendada para que usted decida.",
  mediaIntegrityAuditCheckTimeline:
    "Buscar también contenido que falta en mitad del archivo (más lento; puede tardar varios minutos en una biblioteca grande)",
  mediaIntegrityAuditRun: "Ejecutar comprobación",
  mediaIntegrityAuditRunning:
    "Comprobando su biblioteca. Esto puede tardar varios minutos; puede cambiar de pestaña mientras se ejecuta.",
  mediaIntegrityAuditTimeout:
    "La comprobación tardó más de lo que el servidor permite para una sola solicitud. Continúa en segundo plano y recuerda los archivos que ya ha terminado, así que vuelva a ejecutarla en unos minutos para continuar desde ahí.",
  mediaIntegrityAuditFailed: "La comprobación de integridad ha fallado.",
  mediaIntegrityAuditSummaryClean:
    "Se revisaron {checked} video(s); no se encontraron problemas.",
  mediaIntegrityAuditSummaryProblems:
    "Se revisaron {checked} video(s); {count} requieren atención.",
  mediaIntegrityAuditTimelineNotChecked:
    "No se comprobó el contenido que falta en mitad del archivo. Marque la opción de arriba para incluirlo.",
  mediaIntegrityAuditTimelineIncomplete:
    "La comprobación del contenido intermedio no fue concluyente para {count} archivo(s). Revíselo(s) manualmente o repita un análisis interrumpido.",
  mediaIntegrityAuditActionRedownload:
    "Recomendado: volver a descargar este video.",
  mediaIntegrityAuditActionRefreshDuration:
    "Recomendado: actualizar la duración guardada. El archivo en sí parece intacto.",
  mediaIntegrityAuditActionManualReview:
    "Recomendado: revisar este archivo manualmente.",

  // History Filter
  filterAll: "Todos",
  backupDatabasesCleanupFailed:
    "Error al limpiar las bases de datos de respaldo",
  restoreFromLastBackup: "Restaurar desde Última Copia de Respaldo",
  restoreFromLastBackupWarning:
    "Advertencia: Esto restaurará la base de datos desde el último archivo de respaldo automático. Todos los datos actuales serán sobrescritos con los datos de respaldo. Esta acción no se puede deshacer. ¿Está seguro de que desea continuar?",
  restoreFromLastBackupSuccess:
    "Base de datos restaurada exitosamente desde la copia de respaldo",
  restoreFromLastBackupFailed: "Error al restaurar desde la copia de respaldo",
  lastBackupDate: "Fecha de última copia de respaldo",
  noBackupAvailable: "No hay copia de respaldo disponible",
  failedToDownloadVideo: "Error al descargar el video. Inténtalo de nuevo.",
  failedToDownload: "Error al descargar. Inténtalo de nuevo.",
  openFolder: "Abrir carpeta",
  openInNewTab: "Abrir en nueva pestaña",
  copyLink: "Copiar enlace",
  refresh: "Actualizar",
  showSensitiveContent: "Mostrar contenido sensible",
  hideSensitiveContent: "Ocultar contenido sensible",
  sensitiveContentWarning:
    "Este video puede contener contenido sensible. Haz clic para ver.",
  soundNone: "Ninguno",
  soundBell: "Timbre",
  soundMessage: "Mensaje entrante",
  soundMicrowave: "Timbre de microondas",
  soundNotification: "Nueva notificación",
  soundDrop: "Objeto cayendo al agua",
  soundWater: "Gota de agua en metal",
  videoLoadTimeout:
    "El video está tardando demasiado en cargar. Inténtelo de nuevo o revise su conexión.",
  failedToLoadVideo: "No se pudo cargar el video.",
  videoLoadingAborted: "La carga del video fue cancelada.",
  videoLoadNetworkError:
    "Error de red al cargar el video. Revise su conexión.",
  safariWebmLimitedSupportError:
    "Safari tiene compatibilidad limitada con el códec WebM/VP9, especialmente para videos 4K. Vuelva a descargar el video en formato H.264/MP4 para una mejor compatibilidad con Safari.",
  safariVideoDecodeError:
    "Error al decodificar el video. Es posible que Safari no admita este códec de video. Intente volver a descargarlo en formato H.264/MP4.",
  videoDecodeError:
    "Error al decodificar el video. El archivo puede estar dañado o usar un códec no compatible.",
  safariVideoFormatNotSupported:
    "Safari no admite este formato de video. Safari funciona mejor con videos H.264/MP4. Vuelva a descargarlo con códec H.264 o pruebe con otro navegador como Chrome.",
  browserVideoFormatNotSupported:
    "El formato de video no es compatible con su navegador.",

  // Errores del middleware de configuración basado en roles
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
  rssRoleDescription: "visitor solo muestra videos públicos; admin también incluye videos ocultos. El rol no se puede cambiar después de la creación.",
  rssFilters: "Filters",
  rssChannelsSelectedAuthorDisabled: "Channel selected - author filter disabled",
  rssDays: "{days} days",

  settingsApiKeyForbidden:
    "La autenticación por clave API no puede acceder a los endpoints de configuración.",
  settingsVisitorAccessRestricted:
    "Rol de visitante: El acceso a este recurso está restringido.",
  settingsVisitorWriteRestricted:
    "Rol de visitante: No se permiten operaciones de escritura. Solo acceso de lectura.",
  settingsVisitorWriteForbidden:
    "Rol de visitante: Las operaciones de escritura no están permitidas.",
  settingsAuthRequired:
    "Se requiere autenticación. Inicie sesión para acceder a este recurso.",

  // Filename template
  filenameTemplate: "Nombres de archivo",
  filenameTemplateDescription:
    "Elige cómo se nombran los archivos descargados. Los modos no heredados habilitan estructuras de carpetas más adecuadas para centros multimedia.",
  filenamePresetLabel: "Modo de nombres",
  filenamePresetLegacy: "Modo compatible actual (Título-Autor-Año)",
  filenamePresetMediaCenterDateIndex:
    "Centro multimedia – Temporada/Episodio por fecha e índice",
  filenamePresetMediaCenterPlaylistSeason:
    "Centro multimedia – Temporada por lista, por fecha",
  filenamePresetChannelYearDateIndex:
    "Canal – Temporada/Episodio por año y fecha",
  filenamePresetPlaylistStaticIndex:
    "Lista de reproducción – Temporada 1 / Episodio por índice",
  filenamePresetPlaylistStaticDate:
    "Lista de reproducción – Temporada 1 / Episodio por fecha",
  filenamePresetSourceDateFlat: "Fuente – fecha y luego título",
  filenamePresetSourceDateId: "Fuente - fecha, titulo e ID de origen",
  filenamePresetCustom: "Plantilla personalizada",
  filenameCustomTemplateLabel: "Plantilla personalizada",
  filenameCustomTemplatePlaceholder: "{{ source_collection_name }}/{{ season_by_year__episode_by_date_and_index }} - {{ title }}.{{ ext }}",
  filenamePreviewTitle: "Vista previa",
  filenamePreviewVideo: "Vídeo",
  filenamePreviewThumbnail: "Miniatura",
  filenamePreviewSubtitle: "Subtítulo",
  filenamePreviewScenarioChannel: "Canal",
  filenamePreviewScenarioPlaylist: "Lista de reproducción",
  filenamePreviewScenarioSingle: "Vídeo individual",
  filenameWarningMediaPlaylistIndexUnavailable:
    "media_playlist_index no está disponible para fuentes que no sean listas de reproducción y volverá a 00.",
  filenameWarningSourceCollectionMetadataMayBeEmpty:
    "source_collection_name/id puede estar vacío en descargas de un solo vídeo.",
  filenameWarningIdSourceSemanticsV2:
    "id ahora significa siempre el ID de video de la plataforma de origen. Antes, el cambio de nombre por lotes de la biblioteca existente usaba el ID de fila local de MyTube. Usa local_video_id si necesitas ese valor anterior.",
  filenameValidating: "Validando…",
  filenameValidationError: "Error de plantilla",
  filenameBatchRenameButton:
    "Renombrar los archivos existentes para que coincidan con el patrón actual",
  filenameBatchRenameDescription:
    "Renombra todos los archivos locales de video, imagen y subtítulos para que coincidan con el patrón de nombres actual mostrado arriba. Guardar solo cambia el valor predeterminado para futuras descargas. Las descargas se pausan mientras se ejecuta el cambio de nombre.",
  filenameBatchRenameDisabledRunning:
    "Ya hay una tarea de cambio de nombre en ejecución.",
  filenameBatchRenameDisabledInvalidTemplate:
    "Corrige la plantilla personalizada antes de ejecutar el cambio de nombre.",
  filenameBatchRenameConfirmTitle: "¿Renombrar todos los archivos locales?",
  filenameBatchRenameConfirmBody:
    "Esto renombrará todos los archivos locales de video, miniaturas y subtítulos para que coincidan con el patrón de nombres actual mostrado arriba, incluso si aún no has guardado la configuración. La operación no se puede deshacer automáticamente. Si se interrumpe, los archivos ya renombrados conservarán sus nuevos nombres.",
  filenameBatchRenameConfirm: "Iniciar cambio de nombre",
  filenameBatchRenameRunning: "Renombrando archivos…",
  filenameBatchRenamePaused:
    "Las descargas están en pausa mientras se ejecuta el cambio de nombre.",
  filenameBatchRenameComplete: "Cambio de nombre completado",
  filenameBatchRenameSummary:
    "{succeeded} renombrados, {skipped} omitidos, {failed} fallidos.",
  filenameBatchRenameError: "Error al renombrar",
  // Filename template reference (information panel)
  filenameRefInformationTitle: 'Información',
  filenameRefInfoLiquid:
    'Usa la sintaxis Liquid como {{ title }} para los alias de nomenclatura de MyTube y campos de metadatos de yt-dlp de una sola palabra.',
  filenameRefInfoYtdlp:
    'Usa la sintaxis de yt-dlp como %(upload_date>%Y-%m-%d)s o %(subtitles.en.-1.ext)s para fechas con formato, duraciones y rutas de metadatos sin procesar anidadas.',
  filenameRefInfoExtension:
    'El segmento final del nombre de archivo debe terminar con .{{ ext }}, .%(ext)s o .%(ext)S.',
  filenameRefInfoFallbacks:
    'source_collection_name/id puede estar vacío en descargas de video único, y media_playlist_index vuelve a 00 fuera de fuentes de lista de reproducción.',
  filenameRefSectionCoreTitle: 'Campos principales',
  filenameRefSectionUploadTitle: 'Espacio de nombres upload_*',
  filenameRefSectionSourceTitle: 'Espacio de nombres source_*',
  filenameRefSectionPlaylistTitle: 'Espacio de nombres de lista de reproducción',
  filenameRefSectionSeasonTitle: 'Alias season_*',
  filenameRefSectionStaticTitle: 'Alias static_*',
  filenameRefSectionRawMetadataTitle: 'Metadatos brutos de yt-dlp',
  filenameRefSectionRawMetadataDescription: 'Estos patrones exponen metadatos de yt-dlp más allá de los alias integrados.',
  filenameRefItemTitleDesc: 'Título del video.',
  filenameRefItemIdDesc: "Alias del ID estable del video en la plataforma de origen.",
  filenameRefItemSourceVideoIdDesc: "ID estable del video en la plataforma de origen.",
  filenameRefItemLocalVideoIdDesc: "ID de fila local de MyTube en la biblioteca.",
  filenameRefItemDownloadDatetimeDesc: "Instante de descarga en UTC con formato YYYY-MM-DD_HH-MM-SS.",
  filenameRefItemExtDesc: 'Extensión de archivo final sin el punto.',
  filenameRefItemUploaderDesc: 'Nombre del subidor o autor.',
  filenameRefItemChannelDesc: 'Nombre del canal, con retroceso al subidor.',
  filenameRefItemDurationStringDesc: 'Duración con formato HH-MM-SS o MM-SS.',
  filenameRefItemArtistNameDesc: 'Cadena de retroceso estilo artista para nomenclatura de centro multimedia.',
  filenameRefItemUploadDateDesc: 'Fecha de subida en formato YYYYMMDD.',
  filenameRefItemUploadYyyyMmDdDesc: 'Fecha de subida en formato YYYY-MM-DD.',
  filenameRefItemUploadYearDesc: 'Año de subida.',
  filenameRefItemUploadMonthDesc: 'Mes de subida.',
  filenameRefItemUploadDayDesc: 'Día del mes de subida.',
  filenameRefItemSourceCustomNameDesc:
    'Nombre de fuente o suscripción definido por el usuario. Las descargas directas retroceden al subidor o canal cuando no hay anulación.',
  filenameRefItemSourceCollectionNameDesc: 'Nombre del canal, lista de reproducción o colección cuando esté disponible.',
  filenameRefItemSourceCollectionIdDesc: 'ID del canal, lista de reproducción o colección cuando esté disponible.',
  filenameRefItemSourceCollectionTypeDesc: 'Uno de: channel, playlist, single o unknown.',
  filenameRefItemMediaPlaylistIndexDesc: 'Índice de lista de reproducción rellenado a dos dígitos.',
  filenameRefItemSeasonFromDateDesc: 'Año de subida.',
  filenameRefItemSeasonEpisodeFromDateDesc: 'Clave de episodio basada en fecha.',
  filenameRefItemSeasonEpisodeIndexFromDateDesc: 'Clave de episodio basada en fecha con sufijo de índice diario de dos dígitos.',
  filenameRefItemSeasonByYearEpisodeByDateDesc: 'Carpeta de temporada más clave de episodio basada en fecha.',
  filenameRefItemSeasonByPlaylistEpisodeByDateDesc:
    "Una temporada por lista de reproducción con número de episodio basado en la fecha. Los vídeos fuera de una lista van a la temporada de su año. Úselo justo después de {{ source_custom_name }}/.",
  filenameRefItemSeasonByYearEpisodeByDateAndIndexDesc:
    'Carpeta de temporada más clave de episodio basada en fecha con sufijo de índice diario.',
  filenameRefItemStaticSeasonEpisodeByIndexDesc:
    'Carpeta Temporada 1 más número de episodio de dos dígitos según el orden de la lista de reproducción.',
  filenameRefItemStaticSeasonEpisodeByDateDesc: 'Carpeta Temporada 1 más clave de episodio basada en fecha.',
  filenameRefItemGenericSingleWordDesc:
    'Cualquier campo de metadatos de yt-dlp de una sola palabra puede referenciarse con sintaxis Liquid cuando existe en los metadatos sin procesar.',
  filenameRefItemBasicYtdlpDesc:
    'La sintaxis de marcador de posición de yt-dlp es compatible para title, id, channel, uploader, upload_date y ext.',
  filenameRefItemFormattedUploadDateDesc: 'Formatea upload_date con el formato de fecha de yt-dlp.',
  filenameRefItemFormattedDurationDesc: 'Formatea la duración con el formato de tiempo de yt-dlp.',
  filenameRefItemNestedPathDesc:
    'Lee rutas de metadatos sin procesar anidadas, incluidos índices de array, mediante la sintaxis de marcador de posición de yt-dlp.',

  // Statistics
  statisticsTitle: "Estadísticas",
  statisticsSection: "Estadísticas",
  statisticsHelper: "Las estadísticas se almacenan solo localmente en MyTube.",
  statisticsEnableLabel: "Activar recopilación de estadísticas",
  statisticsRetentionLabel: "Conservar datos detallados de eventos",
  statisticsRetention90: "90 días",
  statisticsRetention365: "365 días",
  statisticsRetentionForever: "Para siempre",
  statisticsCaptureSearchTextLabel:
    "Incluir el texto de búsqueda sin procesar en los informes",
  statisticsTrackVisitorLabel: "Registrar uso de visitantes",
  statisticsKeepDataLabel: "Conservar datos al desactivar la recopilación",
  statisticsClear: "Borrar estadísticas recopiladas",
  statisticsClearConfirm: "¿Borrar todos los datos de estadísticas recopilados?",
  statisticsClearSuccess: "Datos de estadísticas borrados.",
  statisticsAdminOnly: "Las estadísticas son solo para administradores.",
  statisticsDisabledNotice:
    "La recopilación de estadísticas está desactivada. Actívala en Configuración → Avanzado → Estadísticas.",
  statisticsDisabledKeepVisibleNotice:
    "La recopilación de estadísticas está desactivada. Los informes existentes seguirán disponibles hasta que los borres.",
  statisticsDisabledOpenSettings: "Cambiar en Configuración",
  statisticsHealth: "Estado de estadísticas",
  statisticsLastRunAt: "Última ejecución {date}",
  statisticsWorkerNotRunYet: "El proceso aún no se ha ejecutado",
  statisticsDirtyDays: "Días pendientes: {count}",
  statisticsSealedDays: "Días sellados: {count}",
  statisticsLastHourAccepted: "Aceptados en la última hora: {count}",
  statisticsDropped: "Descartados: {count}",
  statisticsErrors: "Errores: {count}",
  statisticsSealedDayDrops: "Descartes en días sellados: {count}",
  statisticsCompletedCount: "{count} completados",
  statisticsFailedCount: "{count} fallidos",
  statisticsNotEnoughHistoricalDataYet:
    "Aún no hay suficientes datos históricos",
  statisticsNoData: "Sin datos",
  statisticsItem: "Elemento",
  statisticsValue: "Valor",
  statisticsDaysRemaining: "{count} días",
  statisticsDiskRunwayUnavailable: "No disponible para este modo de almacenamiento",
  statisticsDiskRunwayInsufficientActivity: "No hay suficiente actividad reciente",
  statisticsFailureBucket_auth_required: "Se requiere autenticación",
  statisticsFailureBucket_source_unavailable: "Fuente no disponible",
  statisticsFailureBucket_geo_or_network_blocked: "Bloqueo geográfico o de red",
  statisticsFailureBucket_extractor_changed: "Extractor modificado",
  statisticsFailureBucket_filesystem_error: "Error del sistema de archivos",
  statisticsFailureBucket_cloud_upload_failed: "Falló la carga a la nube",
  statisticsFailureBucket_unknown: "Desconocido",
  totalVideos: "Total de videos",
  totalStorage: "Almacenamiento total",
  downloadSuccessRate: "Tasa de éxito de descargas",
  netNewVideos: "Videos netos nuevos",
  downloadVolume: "Volumen de descargas",
  watchTime: "Tiempo de reproducción",
  diskRunway: "Autonomía del disco",
  activeSubscriptions: "Suscripciones activas",
  activeRssTokens: "Tokens RSS activos",
  watchTimeByDay: "Tiempo de reproducción por día",
  completedVsFailedByDay: "Descargas completadas frente a fallidas",
  libraryAdditionsByDay: "Nuevos elementos de la biblioteca por día",
  topWatchedVideos: "Videos más vistos",
  mostProductiveSubscriptions: "Suscripciones más productivas",
  mostAccessedRssFeeds: "Feeds RSS más consultados",
  mostCommonFailures: "Categorías de fallo más comunes",
  largestNeverWatched: "Elementos más grandes nunca vistos",
  last7Days: "Últimos 7 días",
  last30Days: "Últimos 30 días",
  last90Days: "Últimos 90 días",
  last365Days: "Últimos 365 días",
  exportCsv: "Exportar CSV",
  exportJson: "Exportar JSON",
  recomputeStatistics: "Recalcular",
  favorite: "Favorito",
  favoritesEmptyTitle: "Aún no hay favoritos",
  favoritesEmptySubtitle: "Marca colecciones y autores para fijarlos aquí.",
  favoriteCollection: "Marcar colección como favorita",
  favoriteAuthor: "Marcar autor como favorito",
  unfavorite: "Quitar de favoritos",
  favoriteCollections: "Colecciones favoritas",
  favoriteAuthors: "Autores favoritos",
  topRated: "Más valorados",
  topRatedSubtitle: "Vídeos mejor valorados de la biblioteca",
  featured: "Destacado",
  continueWatching: "Seguir viendo",
  browseCollections: "Explorar colecciones",
  findAuthors: "Buscar autores",
  favoritesUpdateFailed: "No se pudieron actualizar los favoritos",
  favoriteUnavailable: "No disponible",
  favoritesLoadFailed: "No se pudieron cargar algunos favoritos",
  stars: "estrellas",
  play: "Reproducir",
  openCollection: "Abrir colección",

  // Gesture Login (admin only)
  or: "O",
  gestureLogin: "Inicio con gesto",
  loginMethod: "Método de inicio de sesión",
  loginMethodGesture: "Gesto",
  loginMethodPassword: "Contraseña",
  gestureLoginHelper: "Dibuja un patrón de 3x3 para entrar como administrador. El inicio con contraseña sigue disponible como recuperación tras tres gestos incorrectos.",
  gestureLoginConvenienceWarning: "Un gesto es una comodidad, no un sustituto de tu contraseña. Usa HTTPS siempre que sea posible.",
  gestureLoginPasswordRequired: "Activa y guarda primero el inicio con contraseña.",
  gestureLoginSavePrerequisitesFirst: "Guarda los ajustes de inicio de sesión y contraseña antes de activar el inicio con gesto.",
  gestureLoginDisablePasswordBlocked: "Desactiva el inicio con gesto antes de deshabilitar el inicio con contraseña.",
  gestureLoginSetUpTitle: "Configurar inicio con gesto",
  gestureLoginChange: "Cambiar gesto",
  gestureLoginChangeTitle: "Cambiar gesto",
  gestureLoginSetNew: "Definir nuevo gesto",
  gestureLoginRemoveTitle: "Desactivar inicio con gesto",
  gestureLoginRemoveMessage: "Esto elimina el gesto guardado de inmediato. Esta acción no se puede deshacer.",
  gestureLoginRemoveFailed: "No se pudo eliminar el inicio con gesto. Inténtalo de nuevo.",
  gestureLoginStep: "Paso {current} de {total}",
  gestureLoginDrawInstruction: "Dibuja un gesto que conecte al menos 3 puntos.",
  gestureLoginConfirmInstruction: "Dibuja el mismo gesto otra vez para confirmar.",
  gestureLoginReleaseInstruction: "Mantén pulsado para dibujar. Suelta para confirmar este paso.",
  gestureLoginSignInInstruction: "Mantén pulsado para dibujar; suelta para iniciar sesión.",
  gestureLoginStepTwoAnnouncement: "Dibuja el mismo gesto otra vez para confirmar.",
  gestureLoginMinimumDots: "Dibuja un gesto que conecte al menos 3 puntos.",
  gestureLoginMismatch: "Los gestos no coinciden. Empieza de nuevo.",
  gestureLoginSaveFailed: "No se pudo guardar el inicio con gesto. Inténtalo de nuevo.",
  gestureLoginLockedSettings: "Bloqueado temporalmente. Cierra sesión y entra una vez con la contraseña de administrador para restaurarlo.",
  gestureLoginLockedPasswordRecovery: "El inicio con gesto está bloqueado tras 3 intentos incorrectos. Entra una vez con tu contraseña de administrador para restaurarlo.",
  gestureLoginIncorrectAttemptsRemaining: "Gesto incorrecto. Quedan {count} intentos.",
  gestureLoginStateUnavailable: "No se pudo verificar el estado del inicio con gesto, así que ahora mismo no se puede desactivar el inicio con contraseña.",
  gestureLoginUnavailable: "El inicio con gesto no está disponible.",
  gestureLoginResetRequired: "Tu gesto guardado ya no puede verificarse en este servidor. Define uno nuevo.",
  gestureLoginStatusFailed: "No se pudo cargar el estado del inicio con gesto.",
  gestureLoginRetryStatus: "Reintentar",
  downloadBilibiliDanmaku: "Descargar danmaku de Bilibili",
  downloadBilibiliDanmakuDescription: "Obtener comentarios de la parte actual tras descargar el vídeo. Los fallos no afectan a la descarga del vídeo.",
  danmaku: "Danmaku",
  danmakuLoading: "Cargando danmaku…",
  danmakuReady: "Danmaku listo",
  danmakuEmpty: "No hay comentarios compatibles",
  danmakuNone: "Sin pista de danmaku",
  danmakuLoadFailed: "No se pudo cargar el danmaku",
  danmakuIgnored: "Comentarios omitidos",
  danmakuOperationFailed: "No se pudo actualizar. La pista guardada sigue disponible.",
  danmakuArea: "Área de visualización",
  danmakuAreaFull: "Completa",
  danmakuOpacity: "Opacidad",
  danmakuSize: "Tamaño del texto",
  danmakuSpeed: "Velocidad",
  danmakuOffset: "Desfase (segundos; positivo retrasa)",
  danmakuExternalNotice: "El danmaku no se incluye en imagen en imagen, transmisión ni reproductores externos.",
  danmakuImport: "Importar XML de Bilibili (hasta 8 MiB)",
  danmakuInvalidFile: "Selecciona un XML de Bilibili UTF-8 válido de hasta 8 MiB.",
  danmakuReplaceConfirm: "¿Reemplazar la pista actual?",
  danmakuLoad: "Cargar danmaku",
  danmakuRefresh: "Obtener / reintentar danmaku de Bilibili",
  danmakuDeleteConfirm: "¿Eliminar la pista guardada?",
  danmakuDelete: "Eliminar danmaku",

  // Player quality (variants)
  quality: "Calidad",
  qualityOriginal: "Original",
  qualityGenerate: "Generar…",
  qualityGenerating: "Generando {progress}%",
  qualityQueued: "En cola",
  qualityGenerateFailed: "Error",
  qualityRetry: "Reintentar",
  qualityCancelGeneration: "Cancelar generación",
  qualityDeleteVariant: "Eliminar este archivo",
  qualityGenerateSection: "Generar una calidad menor",
  qualityGenerateTitle: "¿Generar una versión {quality}?",
  qualityGenerateDescription: "El archivo {source} actual se convertirá a {quality} (MP4).",
  qualityGenerateEstimate: "Ocupará unos {size}; el archivo original no cambia",
  qualityGenerateBackground: "La conversión se hace en segundo plano; puedes seguir viendo",
  qualityGenerateDuration: "El vídeo dura {duration}; la conversión puede tardar de unos minutos a un cuarto de hora",
  qualityGenerateConfirm: "Generar",
  qualityInsufficientSpace: "No hay espacio suficiente (se necesitan al menos {required}, quedan {free})",
  qualityGenerated: "{quality} está listo",
  qualitySwitch: "Cambiar",
  qualityStallSuggestion: "La reproducción se detiene una y otra vez. ¿Cambiar a {quality}?",
  qualityVariantUnavailable: "El archivo {quality} no está disponible; se volvió al original",
  qualityUnavailableCloud: "Aún no disponible para vídeos en la nube",
  qualityUnavailableMount: "Aún no disponible para carpetas montadas",
  qualityUnavailableFfmpeg: "No se encontró ffmpeg",
  qualityUnavailableSourceMissing: "Falta el archivo original",
  qualityUnavailableResolution: "Se desconoce la resolución original",
  qualityUnavailableNotLocal: "Solo para vídeos guardados en este servidor",
  qualityBusyRenaming: "Se están renombrando archivos; inténtalo en un momento",
  qualityGenerateRequestFailed: "No se pudo empezar a generar {quality}",
  qualityDeleteFailed: "No se pudo eliminar el archivo {quality}",
  qualityCancelFailed: "No se pudo cancelar la generación de {quality}",
  qualityAdded: "Añadida",
  qualityMayNotPlay: "Puede que no se reproduzca en este navegador",
  qualityAddedUnplayable: "No se pudo reproducir la versión {quality} añadida; se volvió al original",
  videoSourcesTitle: "Versiones del video",
  videoSourcesDescription: "Añade otros archivos de este video, por ejemplo con otra resolución o códec. Se puede cambiar a ellos en el menú de calidad del reproductor. Volver a descargar el video los conserva; eliminar el video también los elimina.",
  videoSourcesEmpty: "Aún no se han añadido versiones",
  videoSourcesAdd: "Añadir una versión",
  videoSourcesChecking: "Comprobando el archivo...",
  videoSourcesAdded: "Versión añadida",
  videoSourcesRemove: "Quitar versión",
  videoSourcesRemoveConfirm: "¿Eliminar \"{name}\" del servidor? Esta acción no se puede deshacer.",
  videoSourcesMissing: "Falta el archivo",
  videoSourcesDurationDiffers: "La duración es distinta de la del original",
  videoSourcesInvalid: "Este archivo no es un video compatible",
  videoSourcesExists: "Este archivo ya se ha añadido",
  videoSourcesAddFailed: "No se pudo añadir la versión",
  videoSourcesRemoveFailed: "No se pudo quitar la versión",

  // Multi-instance federation
  federationTitle: "Biblioteca multiinstancia",
  federationDescription: "Conecta varios servidores MyTube: da a otras instancias acceso de lectura a esta biblioteca y lee las suyas desde aquí.",
  federationHelpToggle: "Cómo funciona",
  federationHelpStepsTitle: "Primeros pasos",
  federationHelpStep1: "En la instancia cuyos videos quieres compartir, elige «{action}» en «{section}» y copia la clave. Solo se muestra una vez.",
  federationHelpStep2: "En la instancia desde la que miras, elige «{action}» en «{section}» e introduce la dirección de la otra instancia y la clave. Usa una dirección a la que este servidor pueda llegar, como su dirección de la red local.",
  federationHelpStep3: "Sus videos se sincronizan aquí aproximadamente cada minuto y aparecen en tu biblioteca, con la instancia de origen indicada.",
  federationHelpNotesTitle: "A tener en cuenta",
  federationHelpNoteOwner: "Los videos de otras instancias solo se muestran a los administradores. Si «{setting}» está desactivado, cualquiera que pueda abrir esta instancia los ve. Aquí son de solo lectura: edítalos, puntúalos o elimínalos en su propia instancia.",
  federationHelpNoteNetwork: "Ambas instancias necesitan una versión de MyTube que incluya esta función. Las direcciones de la red local pueden usar http; las de internet deben usar https.",
  federationHelpNoteBackup: "Haz copia de seguridad, junto con la base de datos, de la clave que protege las claves de acceso guardadas: el valor de MYTUBE_FEDERATION_KEY si lo configuraste o, si no, federation.key en el directorio de datos. Sin ella no se pueden leer las claves guardadas de las instancias conectadas.",
  federationHelpGuide: "Leer la guía completa",
  federationThisInstance: "Esta instancia",
  federationInstanceId: "ID de instancia",
  federationCopy: "Copiar",
  federationResetIdentity: "Restablecer identidad",
  federationResetIdentityTitle: "¿Restablecer la identidad de esta instancia?",
  federationResetIdentityMessage: "Solo para una copia de otra instalación que sigue en funcionamiento. Esta instancia recibe un ID nuevo y se revocan todas las claves de acceso que emitió, así que las demás instancias necesitarán claves nuevas.",
  federationResetIdentityDone: "Identidad restablecida; {count} claves de acceso revocadas",
  federationTokensTitle: "Acceso para otras instancias",
  federationTokensDescription: "Emite una clave de acceso para otro servidor MyTube y podrá leer esta biblioteca. Cada clave sirve para una sola instancia.",
  federationCreateToken: "Emitir clave de acceso",
  federationNoTokens: "Todavía no se han emitido claves de acceso.",
  federationTokenLabel: "Etiqueta",
  federationTokenScopes: "Permisos",
  federationScopeLibrary: "Explorar la biblioteca",
  federationScopeMedia: "Reproducir contenido",
  federationVisibility: "Vídeos ocultos",
  federationVisibilityPublic: "Solo vídeos visibles",
  federationVisibilityOwner: "Incluye vídeos ocultos",
  federationExpiry: "Caduca",
  federationExpiryDays: "En {days} días",
  federationTokenStatusActive: "Activa",
  federationTokenStatusSuspended: "Pendiente de confirmación",
  federationTokenStatusExpired: "Caducada",
  federationTokenStatusRevoked: "Revocada",
  federationTokenBoundTo: "Usada por la instancia {instanceId}",
  federationTokenUnused: "Sin usar todavía",
  federationTokenLastUsed: "último uso {time}",
  federationTokenSuspendedHint: "Esta clave volvió con una restauración de la base de datos. Reanúdala si debe seguir funcionando o reemplázala.",
  federationRotate: "Reemplazar clave",
  federationRotateConfirm: "¿Reemplazar esta clave de acceso? La clave actual deja de funcionar de inmediato; entrega la nueva a la otra instancia.",
  federationRevoke: "Revocar",
  federationRevokeConfirm: "¿Revocar esta clave de acceso? La otra instancia pierde el acceso de inmediato.",
  federationDeleteTokenConfirm: "¿Eliminar esta clave de acceso? Deja de funcionar de inmediato y no se puede recuperar.",
  federationCredentialTitle: "Copia ahora la clave de acceso",
  federationCredentialWarning: "Esta es la única vez que se muestra la clave. Pégala en la configuración de la otra instancia.",
  federationCredentialCopied: "Clave de acceso copiada",
  federationCopyFailed: "No se pudo copiar. Selecciona el texto y cópialo manualmente.",
  federationFromInstance: "De {name}",
  federationItemStale: "No se pudo conectar con {name} en la última sincronización, así que esto puede estar desactualizado.",
  federationItemOffline: "{name} no responde en este momento, así que este video no se puede reproducir.",
  federationPeersTitle: "Instancias conectadas",
  federationPeersDescription: "Conéctate a otro servidor MyTube con una clave de acceso que haya emitido. Sus vídeos se sincronizan aquí y, por ahora, solo tú puedes verlos.",
  federationAddPeer: "Conectar instancia",
  federationNoPeers: "Todavía no hay instancias conectadas.",
  federationPeerUrl: "Dirección",
  federationPeerUrlHint: "Una dirección a la que este servidor pueda llegar, por ejemplo http://192.168.1.20:5556. Las solicitudes salen de este servidor, no de tu navegador. Las direcciones de internet deben usar https.",
  federationPeerCredential: "Clave de acceso",
  federationPeerAdded: "Instancia conectada; sincronizando",
  federationPeerStatusPending: "Pendiente de sincronizar",
  federationPeerStatusOk: "Sincronizada",
  federationPeerStatusError: "La sincronización falló; se muestran los últimos vídeos sincronizados",
  federationPeerStatusCredentialRejected: "Clave de acceso rechazada",
  federationPeerStatusCredentialMissing: "Clave de acceso no disponible",
  federationPeerStatusIdentityMismatch: "Otra instancia en esta dirección",
  federationPeerStatusIncompatible: "Necesita una actualización",
  federationPeerDisabled: "Desactivada",
  federationPeerLan: "Red local",
  federationPeerEnabled: "Activada",
  federationPeerLastSync: "última sincronización {time}",
  federationPeerNeverSynced: "nunca sincronizada",
  federationSyncNow: "Sincronizar ahora",
  federationSyncDone: "{name} sincronizada",
  federationSyncFailed: "Falló la sincronización de {name}: {error}",
  federationReplaceCredential: "Reemplazar clave de acceso",
  federationReplaceCredentialDone: "Clave de acceso reemplazada; sincronizando",
  federationRemovePeerConfirm: "¿Quitar {name}? Los vídeos sincronizados desde ella se quitan de aquí; no se elimina nada en {name}.",
  federationRemovePeerDone: "Se quitaron {name} y {count} vídeos sincronizados",
  federationActionFailed: "La acción falló: {error}",
  federationLoadError: "No se pudo cargar la configuración multiinstancia.",

};
