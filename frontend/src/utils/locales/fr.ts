export const fr = {
  // Author avatar management
  authorAvatarSourceFetch: "Récupérer depuis la source",
  authorAvatarSourceChannel: "Chaîne source",
  authorAvatarSourceUnavailable: "Aucune adresse de chaîne disponible. Choisissez une image locale.",
  authorAvatarSourceError: "Impossible de récupérer l’avatar. L’avatar actuel est inchangé. Vérifiez la connexion, les cookies ou les réglages de la plateforme.",
  authorAvatarSourcePreview: "Aperçu de la nouvelle image. Enregistrez pour remplacer l’avatar ; le rétablissement utilisera toujours le cache initial.",
  authorAvatarSourceHint: "La récupération crée un aperçu. L’avatar change uniquement après enregistrement.",
  authorAvatarTitle: "Avatar de l’auteur",
  authorAvatarChange: "Changer l’avatar",
  authorAvatarSet: "Définir l’avatar",
  authorAvatarScope: "Mettre à jour l’avatar de « {author} » pour {count} vidéos.",
  authorAvatarMultipleSources: "Ce groupe contient plusieurs sources. L’avatar s’applique à toutes.",
  authorAvatarMove: "Faites glisser ou utilisez les flèches pour déplacer le recadrage.",
  authorAvatarZoom: "Zoom",
  authorAvatarCenter: "Recentrer",
  authorAvatarSmall: "Cette petite image risque d’être floue.",
  authorAvatarCustom: "Avatar personnalisé",
  authorAvatarAuto: "Avatar téléchargé automatiquement",
  authorAvatarNone: "Aucun avatar",
  authorAvatarRestoring: "Avatar par défaut sélectionné. Enregistrez pour appliquer.",
  authorAvatarRestore: "Rétablir l’avatar par défaut",
  authorAvatarSave: "Enregistrer l’avatar",
  authorAvatarSaved: "Avatar enregistré",
  authorAvatarLoadError: "Impossible de charger l’auteur.",
  authorAvatarSaveError: "Enregistrement non confirmé. L’état actuel a été rechargé. Vous pouvez réessayer.",
  authorAvatarFormatHint: "JPEG, PNG ou WebP · 5 MiB maximum · images fixes",
  authorAvatarFormatError: "Choisissez une image fixe JPEG, PNG ou WebP valide de 5 MiB maximum.",
  authorAvatarDimensionsError: "8192 pixels maximum par côté et 16 mégapixels.",
  authorAvatarUploadHint: "Enregistré séparément, pour toutes les vidéos de cet auteur.",
  authorAvatarNewAuthor: "Nouvel auteur",
  authorAvatarPending: "Aperçu — enregistrez pour appliquer",

  // Bulk video organization
  bulkInvalidVideos: "Les tags de {count} vidéos sélectionnées sont endommagés. Aucune vidéo modifiée. Excluez ces vidéos pour continuer ou réparez les tags.",
  bulkRemoveInvalid: "Exclure les vidéos endommagées",
  bulkRequestNotSent: "La requête n’a pas pu être envoyée. Aucune vidéo modifiée. Veuillez réessayer.",
  bulkSelectVideos: "Sélectionner des vidéos",
  bulkExitSelection: "Quitter la sélection",
  bulkSelectedCount: "{count} sélectionnés",
  bulkSelectPage: "Tout",
  bulkSelectPageDescription: "Tout sélectionner sur cette page",
  bulkSelectResults: "Sélectionner les résultats ({count})",
  bulkClearSelection: "Effacer",
  bulkSelectionLimit: "Select up to 500 videos. Narrow the filter or select videos individually.",
  bulkTagsTitle: "Add tags to {count} videos",
  bulkTagsHint: "Existing tags are preserved. Only the selected tags will be added.",
  bulkTagsValidation: "Add 1–20 tags, up to 80 characters each. Press Enter to add a tag.",
  bulkCollectionTitle: "Add {count} videos to a collection",
  bulkCollectionHint: "Existing collection memberships and video file locations are preserved.",
  bulkExistingCollection: "Collection existante",
  bulkNewCollection: "Nouvelle collection",
  bulkCollectionNameHint: "1–200 characters; no filesystem-reserved characters.",
  bulkAddToCollection: "Ajouter à une collection",
  bulkSelectVideo: "Sélectionner {title}",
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
  autoDelete: "Suppression automatique",
  autoDeleteDescription:
    "Supprime automatiquement les vidéos téléchargées après qu'elles sont restées dans votre bibliothèque pendant un nombre de jours défini. Désactivé par défaut. Verrouillez des vidéos pour les protéger.",
  autoDeleteInterval: "Supprimer après",
  autoDeleteIntervalHelp: "Les vidéos plus anciennes que cela sont définitivement supprimées.",
  autoDeleteIntervalError: "Saisissez un nombre entier de jours (1–3650).",
  autoDeleteHowItWorks: "Comment fonctionne la suppression automatique",
  autoDeleteHowItWorksScan:
    "Chaque jour à 03h00 (heure du serveur), MyTube analyse votre bibliothèque.",
  autoDeleteHowItWorksDelete:
    "Toute vidéo ajoutée à votre bibliothèque il y a plus longtemps que l'intervalle ci-dessus est définitivement supprimée — son fichier, sa miniature et ses sous-titres sont supprimés, tandis que l'historique et le suivi des téléchargements sont marqués comme supprimés, exactement comme une suppression manuelle. (« Ajoutée » correspond au moment où elle est entrée dans MyTube, et non à la date de mise en ligne d'origine de la vidéo.)",
  autoDeleteHowItWorksLock:
    "Une vidéo que vous verrouillez (le bouton cadenas dans le lecteur et sur les cartes vidéo) n'est jamais supprimée automatiquement par aucune règle, quel que soit son âge. Les nouveaux téléchargements commencent déverrouillés.",
  autoDeleteHowItWorksDisable:
    "Désactiver cette option arrête immédiatement cette politique de suppression automatique à l'échelle de la bibliothèque, y compris un balayage en cours lors de sa prochaine vérification de sécurité par vidéo. La politique de rétention distincte d'un abonnement peut encore supprimer des vidéos déverrouillées ; verrouillez une vidéo pour la protéger de toute règle automatique.",
  autoDeleteHowItWorksDowntime:
    "Si le serveur était éteint à 03h00, l'analyse s'exécute peu après le prochain démarrage.",
  lockVideo: "Verrouiller (protéger de la suppression automatique)",
  unlockVideo: "Déverrouiller (autoriser la suppression automatique)",
  videoLocked: "Vidéo verrouillée — protégée de la suppression automatique",
  videoUnlocked: "Vidéo déverrouillée",
  manage: "Gérer",
  settings: "Paramètres",
  logout: "Déconnexion",
  pleaseEnterUrlOrSearchTerm:
    "Veuillez entrer une URL de vidéo ou un terme de recherche",
  unexpectedErrorOccurred:
    "Une erreur inattendue s'est produite. Veuillez réessayer.",
  uploadVideo: "Mettre en ligne une vidéo",
  enterUrlOrSearchTerm: "Entrez l'URL de la vidéo ou le terme de recherche",
  enterSearchTerm: "Entrez le terme de recherche",
  manageVideos: "Gérer les vidéos",
  instruction: "Instructions",


  // Home
  pasteUrl: "Coller l'URL de la vidéo ou de la collection",
  download: "Télécharger",
  search: "Rechercher",
  recentDownloads: "Téléchargements récents",
  noDownloads: "Aucun téléchargement pour le moment",
  downloadStarted: "Téléchargement commencé",
  downloadFailed: "Échec du téléchargement",
  downloadSuccess: "Le téléchargement a commencé avec succès",
  downloadAudioOnly: "Télécharger uniquement l'audio",
  downloadAudioOnlyHint: "N'enregistre que la piste audio (sans vidéo).",
  audioFormat: "Format des téléchargements audio seul",
  audioFormatM4a: "M4A",
  audioFormatMp3: "MP3",
  audioFormatOpus: "Opus",
  confirmDownloadAllPlaylists:
    "Télécharger toutes les listes de lecture de cette chaîne ? Cela créera une collection pour chaque liste de lecture.",
  downloadAll: "Tout télécharger",
  loadingVideos: "Chargement des vidéos...",
  searchResultsFor: "Résultats de recherche pour",
  fromYourLibrary: "De votre bibliothèque",
  noMatchingVideos: "Aucune vidéo correspondante dans votre bibliothèque.",
  fromYouTube: "De YouTube",
  loadingYouTubeResults: "Chargement des résultats YouTube...",
  noYouTubeResults: "Aucun résultat YouTube trouvé",
  fromBilibili: "De Bilibili",
  loadingBilibiliResults: "Chargement des résultats Bilibili...",
  noBilibiliResults: "Aucun résultat Bilibili trouvé",
  bilibiliSearchFailed: "La recherche vidéo Bilibili a échoué. Réessayez ou vérifiez votre réseau et les paramètres du proxy. Les autres résultats restent disponibles.",
  bilibiliSearchRiskControlled: "Bilibili exige une vérification de sécurité. La recherche vidéo est temporairement indisponible. Essayez de mettre à jour le cookie Bilibili dans les paramètres, puis réessayez. Les autres résultats restent disponibles.",
  noVideosYet:
    "Pas encore de vidéos. Soumettez une URL de vidéo pour télécharger votre première !",
  views: "vues",


  // Settings
  general: "Général",
  videoListAndSearch: "Listes de vidéos et recherche",
  security: "Sécurité",
  videoDefaults: "Paramètres par défaut du lecteur",
  downloadSettings: "Paramètres de téléchargement",

  // Settings Categories
  interfaceDisplay: "Interface et Affichage",
  videoPlayback: "Lecture Vidéo",
  downloadsFiles: "Téléchargements et Fichiers",
  libraryStorage: "Bibliothèque et Stockage",
  securityAccess: "Sécurité et Accès",
  integrationsAdvanced: "Intégrations et Avancé",
  fileOrganization: "Organisation des Fichiers",
  language: "Langue",
  websiteName: "Nom du site web",
  websiteNameHelper: "{current}/{max} caractères (Défaut: {default})",
  appIcon: "Icône de l'application",
  appIconDescription: "Remplace l'icône de l'onglet du navigateur, celle de l'écran d'accueil et le logo de l'en-tête. Utilisez une image carrée de 512 × 512 ou plus ; les autres formats sont recadrés au centre.",
  appIconCustom: "Personnalisée",
  appIconDefault: "Par défaut",
  uploadAppIcon: "Importer une image",
  restoreDefaultAppIcon: "Rétablir par défaut",
  confirmRestoreDefaultAppIcon: "Supprimer l'icône importée et revenir à l'icône MyTube ?",
  appIconInvalidFile: "Choisissez une image PNG, JPEG ou WebP de 5 MiB maximum.",
  theme: "Thème",
  themeLight: "Toujours clair",
  themeDark: "Toujours sombre",
  themeSystem: "Thème du système",
  showThemeButtonInHeader: "Afficher le bouton de thème dans l'en-tête",
  showAudioDownloadButton: "Afficher le bouton de téléchargement audio",
  tmdbApiKey: "Clé API TMDB",
  tmdbApiKeyHelper:
    "Clé API TheMovieDB pour récupérer les métadonnées et affiches de films/séries. Obtenez votre clé sur https://www.themoviedb.org/settings/api",
  testTmdbCredential: "Tester l'identifiant",
  tmdbCredentialMissing: "Veuillez d'abord saisir un identifiant TMDB.",
  tmdbCredentialValid: "L'identifiant TMDB est valide.",
  tmdbCredentialTestFailed: "Échec du test de l'identifiant TMDB.",
  tmdbCredentialValidApiKey: "La clé API TMDB est valide.",
  tmdbCredentialValidReadAccessToken:
    "Le jeton d'accès en lecture TMDB est valide.",
  tmdbCredentialInvalid:
    "L'identifiant TMDB est invalide. Vérifiez qu'il s'agit bien d'une clé API ou d'un jeton d'accès en lecture valide.",
  tmdbCredentialRequestFailed:
    "Impossible de joindre TMDB. Veuillez réessayer.",
  mountDirectories: "Répertoires de montage",
  mountDirectoriesPlaceholder:
    "Entrez les répertoires de montage (un par ligne)\nExemple :\n/mnt/media1\n/mnt/media2",
  mountDirectoriesHelper:
    "Entrez les répertoires de montage où sont stockés les fichiers vidéo, un répertoire par ligne",
  mountDirectoriesEmptyError:
    "Veuillez entrer au moins un répertoire de montage",
  infiniteScroll: "Défilement infini",
  infiniteScrollDisabled: "Désactivé lorsque le défilement infini est activé",
  maxVideoColumns: "Colonnes vidéo maximales (Accueil)",
  videoColumns: "Colonnes vidéo (Accueil)",
  columnsCount: "{count} Colonnes",
  enableLogin: "Activer la protection par connexion",
  loginSection: "Connexion",
  allowPasswordLogin: "Autoriser la connexion par mot de passe",
  allowPasswordLoginHelper:
    "Lorsqu'elle est désactivée, la connexion par mot de passe n'est pas disponible. Vous devez avoir au moins une clé d'accès pour désactiver la connexion par mot de passe.",
  allowPasswordLoginHttpsOnlyHelper:
    "Pour désactiver la connexion par mot de passe, ouvrez cette page via HTTPS ou localhost. Une connexion uniquement par clé d'accès nécessite une origine sécurisée.",
  allowResetPassword: "Autoriser la réinitialisation du mot de passe",
  allowResetPasswordHelper:
    "Lorsqu'elle est désactivée, le bouton de réinitialisation du mot de passe ne sera pas affiché sur la page de connexion et l'API de réinitialisation du mot de passe sera bloquée.",
  enableApiKeyAuth: "Activer l'authentification par clé API",
  apiKeyAuthHelper:
    "Lorsque cette option est activée, les requêtes API peuvent être autorisées avec X-API-Key sans session de connexion.",
  apiKey: "Clé API",
  refreshApiKey: "Rafraîchir",
  refreshApiKeyTitle: "Rafraîchir la clé API",
  refreshApiKeyConfirm: "La régénération de la clé API invalidera l'ancienne. Tous les clients utilisant l'ancienne clé devront être mis à jour après l'enregistrement.",
  copyApiKey: "Copier",
  apiKeySaveHint: "Enregistrer les paramètres pour appliquer les modifications de la clé API.",
  apiKeyCopied: "Clé API copiée dans le presse-papiers",
  apiKeyCopyFailed: "Échec de la copie de la clé API. Veuillez la copier manuellement.",
  password: "Mot de passe",
  enterPassword: "Entrez le mot de passe",
  togglePasswordVisibility: "Afficher/Masquer le mot de passe",
  passwordHelper:
    "Laisser vide pour conserver le mot de passe actuel, ou taper pour changer",
  passwordSetHelper: "Définir un mot de passe pour accéder à l'application",
  adminPasswordRequiredForLogin: "Définissez un mot de passe administrateur avant d'activer la connexion.",
  adminPasswordRetiredDefault: "L'ancien mot de passe administrateur par défaut 123 ne fonctionne plus. Définissez un nouveau mot de passe administrateur dans les paramètres ou, si vous ne pouvez pas vous connecter, avec le script reset-password.",
  adminPasswordRetiredDefaultNotAllowed: "123 était l'ancien mot de passe administrateur par défaut et ne peut pas être utilisé.",
  autoPlay: "Lire automatiquement les vidéos au chargement",
  autoLoop: "Boucle automatique des vidéos",
  maxConcurrent: "Téléchargements simultanés max",
  maxConcurrentDescription:
    "Limite le nombre de téléchargements simultanés, y compris les téléchargements réguliers et les tâches d'abonnement continu.",
  autoRetry: "Nouvelle tentative automatique",
  autoRetryDescription:
    "Reprogramme automatiquement les téléchargements échoués après un délai fixe.",
  retryTimes: "Nombre de tentatives",
  retryTimesDescription:
    "Choisissez combien de fois le système réessaie une tâche échouée.",
  retryInterval: "Intervalle de relance",
  retryIntervalDescription:
    "Choisissez combien de temps le système attend avant de réessayer une tâche échouée.",
  dontSkipDeletedVideo: "Ne pas ignorer les vidéos supprimées",
  dontSkipDeletedVideoDescription:
    "Lorsqu'elle est activée, les vidéos avec un statut supprimé seront automatiquement re-téléchargées au lieu d'être ignorées.",
  mediaServerExportMode: "Export des sidecars pour serveur multimédia",
  mediaServerExportModeDescription:
    "Écrit des sidecars NFO compatibles Kodi et des alias d'illustration à côté des vidéos pour Emby, Jellyfin et Plex. Les meilleurs résultats utilisent un préréglage avec série et saison.",
  mediaServerExportModeOff: "Désactivé",
  mediaServerExportModeNfo: "Écrire les sidecars NFO",
  mediaServerExportModeNfoAndSourceJson:
    "Écrire NFO + JSON des métadonnées source",
  mediaServerExportModeOffDescription:
    "Do not generate new sidecars for future downloads. You can still clean up files that MyTube generated earlier.",
  mediaServerExportCleanupHint:
    "Current mode only cleans up previously generated sidecar files and will not generate new ones.",
  mediaServerExportRecommendedLayoutWarning:
    "L'aperçu actuel du format de nom n'est pas encore idéal pour une médiathèque TV. Emby, Jellyfin et Plex fonctionnent mieux avec des dossiers de série et des sous-dossiers Season XX.",
  mediaServerExportRebuild:
    "Reconstruire les sidecars du serveur multimédia",
  mediaServerExportRebuildConfirmTitle:
    "Reconstruire les sidecars du serveur multimédia ?",
  mediaServerExportRebuildConfirmBody:
    "Cela réécrira les fichiers sidecar NFO, JSON source et illustrations gérés par MyTube pour les vidéos locales existantes. Les modifications manuelles des sidecars générés peuvent être écrasées.",
  mediaServerExportRebuildError:
    "Échec de la reconstruction des sidecars du serveur multimédia.",
  mediaServerExportRebuildRunning:
    "Reconstruction des sidecars du serveur multimédia",
  mediaServerExportRebuildComplete:
    "Reconstruction des sidecars du serveur multimédia terminée",
  mediaServerExportRebuildSummary:
    "{succeeded} mis à jour, {skipped} ignorés, {failed} en échec.",
  mediaServerExportRebuildDisabledOff:
    "Choisissez un mode d'export NFO avant de reconstruire les sidecars.",
  mediaServerExportRebuildDisabledRunning:
    "Une reconstruction des sidecars du serveur multimédia est déjà en cours.",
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
    "{count} fichiers annexes orphelins également supprimés.",
  mediaServerExportActiveDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are active.",
  mediaServerExportQueuedDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are queued.",
  mediaServerExportUnsupportedModeError:
    "The selected media server export mode is not supported.",
  mediaServerExportCleanupUnsupportedModeError:
    "This server version does not support cleanup while media server sidecar export is off.",
  liveTranslation: "Traduction audio en direct",
  liveTranslationDescription: "Diffuse l'audio de la vidéo en cours vers Gemini Live Translation et lit la voix traduite avec des sous-titres en direct. Lorsque la fonction est active, l'audio de la vidéo est envoyé à l'API Gemini de Google.",
  enableLiveTranslation: "Activer la traduction audio en direct",
  liveTranslationOriginalAudioWithSubtitles: "Audio original et sous-titres traduits",
  liveTranslationOriginalAudioWithSubtitlesDescription:
    "Conserver l'audio original de la vidéo et afficher des sous-titres traduits sans lire la voix traduite.",
  liveTranslationApiKey: "Clé API Gemini",
  liveTranslationApiKeyConfigured: "La clé API est configurée",
  liveTranslationApiKeyReplaceHelper: "Une clé API est configurée. Saisissez une nouvelle clé pour la remplacer, ou laissez le champ vide pour conserver la clé actuelle.",
  liveTranslationClearApiKey: "Effacer la clé",
  liveTranslationModel: "Modèle de traduction en direct",
  liveTranslationSourceLanguage: "Langue source",
  liveTranslationTargetLanguage: "Langue cible",
  liveTranslationSourceAuto: "Détection automatique",
  liveTranslationTargetRequired: "Une langue cible est requise.",
  liveTranslationSettingsSaved: "Paramètres de traduction en direct enregistrés.",
  liveTranslationDocumentation: "Documentation de Gemini Live Translation",
  liveTranslate: "Traduction en direct",
  stopLiveTranslation: "Arrêter la traduction en direct",
  liveTranslationConnecting: "Connexion…",
  liveTranslationTranslatingTo: "Traduction vers {language}",
  liveTranslationPaused: "En pause",
  liveTranslationRetry: "Réessayer",
  liveTranslationUnavailable: "La traduction en direct est actuellement indisponible.",
  liveTranslationUnsupportedBrowser: "Ce navigateur ne prend pas en charge la traduction en direct.",
  liveTranslationInsecureContext: "La traduction en direct nécessite une connexion sécurisée (HTTPS ou localhost).",
  liveTranslationAudioCaptureBlocked: "La traduction en direct n'est pas disponible pour la source audio de cette vidéo.",
  liveTranslationAdminRequiredPlayer: "La traduction en direct nécessite un compte administrateur.",
  liveTranslationApiKeyMissingPlayer: "La traduction en direct n'est pas configurée. Ajoutez une clé API Gemini dans les Paramètres.",
  liveTranslationErrorGeneric: "Erreur de traduction en direct. Veuillez réessayer.",
  liveTranslationErrorRequiresNormalSpeed: "La traduction en direct nécessite une vitesse de lecture de 1x.",
  liveTranslationErrorTicket: "La session de traduction en direct n'a pas pu démarrer. Veuillez réessayer.",
  liveTranslationErrorCaptureFailed: "Impossible de capturer l'audio de cette vidéo.",
  liveTranslationErrorConnection: "Impossible de se connecter au service de traduction. Veuillez réessayer.",
  liveTranslationErrorWebSocket: "Impossible d'ouvrir la connexion de traduction en direct. Si ce site est derrière un proxy inverse, assurez-vous qu'il transmet les requêtes WebSocket (Upgrade) pour /api/live-translation/ws.",
  liveTranslationErrorRateLimited: "Le service de traduction est occupé. Veuillez réessayer dans un instant.",
  liveTranslationErrorSessionTimeout: "La session de traduction en direct a atteint sa limite de temps. Vous pouvez la redémarrer.",
  liveTranslationErrorTooManySessions: "Trop de sessions de traduction en direct actives. Veuillez réessayer dans un instant.",
  preferredAudioLanguage: "Langue audio préférée",
  preferredAudioLanguageDescription:
    "Si disponible, la piste audio multistream YouTube dans cette langue sera privilégiée pour les téléchargements.",
  preferredAudioLanguageDefault: "Par défaut",
  preferredAudioLanguage_en: "Anglais",
  preferredAudioLanguage_zh: "Chinois",
  preferredAudioLanguage_ja: "Japonais",
  preferredAudioLanguage_ko: "Coréen",
  preferredAudioLanguage_es: "Espagnol",
  preferredAudioLanguage_fr: "Français",
  preferredAudioLanguage_de: "Allemand",
  preferredAudioLanguage_pt: "Portugais",
  preferredAudioLanguage_ru: "Russe",
  preferredAudioLanguage_ar: "Arabe",
  preferredAudioLanguage_hi: "Hindi",
  preferredAudioLanguage_it: "Italien",
  preferredAudioLanguage_nl: "Néerlandais",
  preferredAudioLanguage_pl: "Polonais",
  preferredAudioLanguage_tr: "Turc",
  preferredAudioLanguage_vi: "Vietnamien",
  preferredVideoResolution: "Résolution vidéo préférée",
  preferredVideoResolutionDescription: "Privilégie une résolution maximale au téléchargement. yt-dlp choisit le meilleur flux à cette hauteur ou en dessous, ce qui évite que les épisodes d'une collection retombent de façon irrégulière sur une résolution basse. Une configuration yt-dlp personnalisée est prioritaire.",
  preferredVideoResolutionAuto: "Automatique (meilleure disponible)",
  preferredVideoResolutionStrict: "Appliquer strictement la limite de résolution",
  preferredVideoResolutionStrictDescription: "Si activé, un épisode sans flux respectant la limite échoue au lieu d'être téléchargé dans une résolution supérieure. Laissez désactivé pour traiter la résolution comme une simple préférence.",
  defaultVideoCodec: "Préréglage du format de téléchargement",
  defaultVideoCodecDescription:
    "Choisissez le comportement de format par défaut pour les nouveaux téléchargements. Auto utilise les réglages haute qualité de MyTube. Compatibilité maximale privilégie la vidéo H.264 avec sortie MP4/M4A. Qualité maximale privilégie VP9/WebM. C'est une préférence avec replis, remplacée par les réglages de format yt-dlp personnalisés.",
  defaultVideoCodecDefault: "Auto (par défaut MyTube)",
  defaultVideoCodec_h264: "Compatibilité maximale (H.264 / MP4)",
  defaultVideoCodec_h265: "Avancé : H.265 (HEVC / MP4)",
  defaultVideoCodec_av1: "Avancé : AV1 (MP4)",
  defaultVideoCodec_vp9: "Qualité maximale (VP9 / WebM)",
  preferredVideoContainer: "Conteneur final",
  preferredVideoContainerDescription:
    "Choisissez le conteneur utilisé pour le fichier enregistré après la fusion des flux par yt-dlp. Auto conserve le comportement du préréglage et reste le choix le plus sûr. MP4/WebM doivent correspondre au préréglage de codec choisi ; MKV convient mieux aux codecs mixtes et aux serveurs multimédias, mais peut ne pas se lire directement dans les navigateurs. Le merge-output-format yt-dlp personnalisé remplace ce réglage.",
  preferredVideoContainer_auto: "Auto (suivre le préréglage)",
  preferredVideoContainer_mp4: "MP4",
  preferredVideoContainer_webm: "WebM",
  preferredVideoContainer_mkv: "MKV",
  saveSettings: "Enregistrer les paramètres",
  saving: "Enregistrement...",
  backToManage: "Retour à la gestion",
  settingsSaved: "Paramètres enregistrés avec succès",
  settingsLoadFailed:
    "Impossible de charger les paramètres. Vérifiez la connexion au serveur et réessayez.",
  unsavedChanges: "Modifications non enregistrées",
  restoredUnsavedChanges:
    "Vos modifications précédentes n'ont pas été enregistrées et sont de nouveau affichées ici. Enregistrez-les, ou annulez-les pour revenir aux paramètres enregistrés.",
  discardChanges: "Annuler les modifications",
  settingsSaveBlocked:
    "Enregistrement impossible tant que les erreurs ne sont pas corrigées dans :",
  settingsFailed: "Échec de l'enregistrement des paramètres",
  debugMode: "Mode débogage",
  debugModeDescription:
    "S'applique uniquement à ce navigateur et prend effet immédiatement.",
  debugModeToggle:
    "Afficher les messages de débogage dans la console du navigateur",
  telegramNotifications: "Fonctionnalités Telegram",
  telegramNotificationsDescription:
    "Utilisez un bot Telegram pour ajouter des liens à la file de téléchargement ou recevoir des notifications de fin de téléchargement.",
  telegramEnabled: "Activer les fonctionnalités Telegram",
  telegramBotToken: "Token du bot",
  telegramBotTokenHelper: "Créez un bot via @BotFather sur Telegram pour obtenir votre token.",
  telegramChatId: "ID de chat",
  telegramChatIdHelper: "Envoyez un message à @RawDataBot sur Telegram pour obtenir votre ID de chat.",
  telegramDownloadEnabled: "Autoriser les téléchargements de liens Telegram",
  telegramNotifyOnSuccess: "Notifier en cas de succès",
  telegramNotifyOnFail: "Notifier en cas d'échec",
  telegramUseProxy: "Utiliser le proxy pour le bot",
  telegramUseProxyDescription:
    "Se connecte à Telegram via le proxy de la configuration yt-dlp, même s'il ne s'applique qu'à YouTube.",
  twitchSubscriptions: "Abonnements Twitch",
  twitchSettingsDescription:
    "MyTube vérifie les nouvelles VOD des chaînes Twitch auxquelles vous êtes abonné et les télécharge dès que Twitch les publie.",
  twitchClientId: "ID client Twitch",
  twitchClientSecret: "Secret client Twitch",
  twitchSubscriptionCredentialsHelper:
    "Les identifiants client Twitch sont facultatifs. Sans eux, MyTube utilise un sondage yt-dlp en mode best-effort, mais les ajouter rend la détection de chaîne plus fiable.",
  twitchSubscriptionDescription:
    "MyTube vérifiera si cette chaîne Twitch publie de nouveaux VOD et les téléchargera une fois qu'ils seront publiés sur Twitch.",
  twitchSubscriptionCredentialsMissing:
    "L'abonnement Twitch a échoué. Les identifiants client sont facultatifs, mais recommandés pour des abonnements de chaîne plus fiables.",
  twitchSubscriptionVodsOnly:
    "MyTube télécharge les VOD Twitch après leur publication. La capture des diffusions en direct n'est pas incluse dans cette version.",
  twitchClientHelpLink: "Comment obtenir l'ID client et le secret Twitch",
  twitchClientHelpTitle: "Obtenir l'ID client et le secret Twitch",
  twitchClientHelpIntro:
    "Vous devez d'abord créer une application Twitch dans la console développeur Twitch.",
  twitchClientHelpStep1:
    "Ouvrez la console développeur Twitch et connectez-vous avec votre compte Twitch.",
  twitchClientHelpStep2: "Créez une nouvelle application pour MyTube.",
  twitchClientHelpStep3:
    "Définissez une URL de redirection OAuth. Si vous utilisez uniquement des abonnements côté serveur, une valeur comme http://localhost suffit.",
  twitchClientHelpStep4:
    "Une fois l'application créée, copiez l'ID client depuis la page de détails de l'application.",
  twitchClientHelpStep5:
    "Générez ou affichez un secret client, puis collez ces deux valeurs dans les paramètres de MyTube.",
  twitchClientHelpSecurity:
    "Gardez le secret client privé et ne le partagez pas dans des captures d'écran ou sur des pages publiques.",
  twitchDeveloperConsole: "Console développeur Twitch",
  twitchDeveloperDocs: "Documentation développeur Twitch",
  telegramTestButton: "Envoyer un message test",
  telegramTestSuccess: "Message test envoyé avec succès !",
  telegramTestFailed: "Test échoué : {error}",
  telegramTestMissingFields: "Veuillez d'abord saisir le token du bot et l'ID de chat.",
  pauseOnFocusLoss: "Mettre la vidéo en pause lorsque la fenêtre perd le focus",
  // SponsorBlock (issue #555)
  sponsorBlockTitle: "SponsorBlock",
  sponsorBlockDescription: "Saute les placements de sponsors et segments similaires des vidéos YouTube pendant la lecture, grâce aux données communautaires de SponsorBlock. Le serveur interroge sponsor.ajay.app en n'envoyant que les 4 premiers caractères d'un hachage de l'ID de la vidéo, via le proxy que vos réglages yt-dlp utilisent pour YouTube. Les fichiers téléchargés ne sont jamais modifiés. Données des segments : SponsorBlock, CC BY-NC-SA 4.0.",
  sponsorBlockEnable: "Sauter les segments SponsorBlock pendant la lecture (YouTube uniquement)",
  sponsorBlockBilibiliDescription: "Les vidéos Bilibili obtiennent leurs segments de BilibiliSponsorBlock, un projet communautaire distinct dont les serveurs sont aussi utilisés par des extensions comme BiliFlashDrop. Le serveur de MyTube les demande à l'adresse saisie ci-dessous en n'envoyant que les 4 premiers caractères d'un hachage de l'ID BV, via le proxy que vos réglages yt-dlp utilisent pour Bilibili. Quand une vidéo a des segments, il demande aussi une fois à Bilibili à quelle partie de la vidéo correspond le fichier, pour ne jamais utiliser les segments d'une autre partie. Les catégories ci-dessous sont partagées avec YouTube.",
  sponsorBlockBilibiliEnable: "Sauter les segments BilibiliSponsorBlock pendant la lecture (Bilibili uniquement)",
  sponsorBlockBilibiliServerUrl: "Serveur BilibiliSponsorBlock",
  sponsorBlockBilibiliServerUrlHelper: "Adresse d'un serveur BilibiliSponsorBlock, par exemple l'un de ceux listés dans les options de BiliFlashDrop. Rien n'est demandé tant que le champ est vide. Le serveur décide de ce qui est sauté : n'indiquez qu'un serveur de confiance.",
  sponsorBlockBilibiliServerUrlInvalid: "Saisissez une adresse http:// ou https:// sans nom d'utilisateur, mot de passe, requête ni #.",
  sponsorBlockModeAuto: "Sauter automatiquement",
  sponsorBlockModeManual: "Afficher un bouton pour sauter",
  sponsorBlockModeOff: "Désactivé",
  sponsorBlockCategorySponsor: "Sponsor",
  sponsorBlockCategorySponsorDescription: "Promotion payée, parrainages payés et publicités directes.",
  sponsorBlockCategorySelfpromo: "Autopromotion / non payée",
  sponsorBlockCategorySelfpromoDescription: "Produits dérivés, dons, Patreon ou mentions d'autres chaînes.",
  sponsorBlockCategoryInteraction: "Rappel d'interaction",
  sponsorBlockCategoryInteractionDescription: "Rappels pour aimer, s'abonner ou suivre.",
  sponsorBlockCategoryIntro: "Intro",
  sponsorBlockCategoryIntroDescription: "Animations d'intro, pauses ou ouvertures sans vrai contenu.",
  sponsorBlockCategoryOutro: "Outro / écrans de fin",
  sponsorBlockCategoryOutroDescription: "Générique, écrans de fin et séquences de clôture.",
  sponsorBlockCategoryPreview: "Aperçu / récapitulatif",
  sponsorBlockCategoryPreviewDescription: "Récapitulatifs des épisodes précédents ou aperçus de la suite.",
  sponsorBlockCategoryHook: "Accroche / salutations",
  sponsorBlockCategoryHookDescription: "Bandes-annonces narrées de la suite, salutations et au revoir. Vidéos YouTube uniquement.",
  sponsorBlockCategoryMusicOfftopic: "Partie non musicale",
  sponsorBlockCategoryMusicOfftopicDescription: "Parties d'un clip qui ne sont pas la chanson.",
  sponsorBlockCategoryFiller: "Remplissage / digression",
  sponsorBlockCategoryFillerDescription: "Digressions et blagues inutiles pour suivre la vidéo. Très agressif : peut sauter des passages que vous voulez voir.",
  sponsorBlockSkipped: "Sauté : {category}",
  sponsorBlockUndo: "Annuler",
  sponsorBlockSkip: "Sauter {category}",
  sponsorBlockAutoSkipOn: "Le saut automatique SponsorBlock est activé sur cet appareil",
  sponsorBlockAutoSkipOff: "Le saut automatique SponsorBlock est désactivé sur cet appareil",
  sponsorBlockDurationMismatch: "Les segments ne correspondent pas à la durée de ce fichier (il a peut-être été coupé au téléchargement), donc rien n'est sauté.",
  sponsorBlockAttribution: "Données des segments : SponsorBlock",
  sponsorBlockBilibiliAttribution: "Données des segments : BilibiliSponsorBlock",
  playFromBeginning: "Toujours redémarrer les vidéos depuis le début",
  seekControls: "Commandes de saut",
  seekControlsDescription:
    "Choisissez la durée des sauts court, moyen et long. Les flèches gauche et droite utilisent l’intervalle court.",
  seekShortInterval: "Intervalle court",
  seekMediumInterval: "Intervalle moyen",
  seekLongInterval: "Intervalle long",
  seekDurationUnit: "Unité",
  seekUnitSeconds: "secondes",
  seekUnitMinutes: "minutes",
  seekUnitHours: "heures",
  seekIntervalRangeError:
    "Saisissez une durée entière comprise entre 1 seconde et 1 heure.",
  seekIntervalOrderError:
    "L’intervalle court doit être inférieur au moyen, et le moyen inférieur au long.",
  resetSeekIntervals: "Réinitialiser les intervalles de saut",
  seekBackwardBy: "Reculer de {duration}",
  seekForwardBy: "Avancer de {duration}",
  seekDurationSecond: "{count} seconde",
  seekDurationSeconds: "{count} secondes",
  seekDurationMinute: "{count} minute",
  seekDurationMinutes: "{count} minutes",
  seekDurationHour: "{count} heure",
  seekDurationHours: "{count} heures",
  tagsManagement: "Gestion des tags",
  tagsSavedImmediately:
    "Les modifications des tags et des alias sont enregistrées immédiatement, sans passer par le bouton Enregistrer.",
  newTag: "Nouveau tag",
  selectTags: "Sélectionner des tags",
  tags: "Tags",
  noTagsAvailable: "Aucun tag disponible",
  addTag: "Ajouter un tag",
  addTags: "Ajouter des tags",
  failedToSaveTags: "Échec de l'enregistrement des tags",
  renameTag: "Renommer l'étiquette",
  confirmRenameTag: "Renommer",
  tagRenamedSuccess: "Étiquette renommée avec succès",
  tagRenameFailed: "Échec du renommage de l'étiquette",
  tagConflictCaseInsensitive:
    "Une étiquette avec le même nom existe déjà (les étiquettes ne sont pas sensibles à la casse).",
  renameTagDescription:
    "Renommer une étiquette vérifiera et mettra à jour toutes les vidéos qui utilisent actuellement cette étiquette.",
  enterNewTagName: "Entrez le nouveau nom pour l'étiquette '{tag}'",
  autoTagsFromSource: "Récupérer les tags de la source vidéo lors du téléchargement",
  autoTagsFromSourceDescription:
    "Les tags fournis par la source (YouTube, Bilibili, etc.) s'affichent en clair sur la page vidéo comme suggestions. Ils n'apparaissent dans les filtres qu'une fois ajoutés d'un clic. S'applique aux vidéos téléchargées ou retéléchargées après l'activation.",
  searchAutoTags: "Rechercher aussi dans les tags suggérés",
  searchAutoTagsDescription:
    "La recherche dans la bibliothèque trouve aussi les tags suggérés par la source affichés sur les pages vidéo. Les filtres de tags, le RSS et les recommandations n'utilisent toujours que vos propres tags.",
  tagAliases: "Alias de tags",
  tagAliasesDescription:
    "Quand un tag de la source correspond à un alias, c'est le tag associé qui est suggéré. Renommer un tag ajoute automatiquement son ancien nom ici.",
  tagAlias: "Alias",
  tagAliasTarget: "Tag",
  noTagAliases: "Aucun alias pour l'instant",
  tagAliasInvalid:
    "Impossible d'ajouter cet alias : un alias ne peut pas pointer vers son propre nom, et un nom ne peut pas être à la fois alias et cible.",
  autoTagPromoteHint: "Suggestion de la source vidéo. Cliquez pour l'ajouter comme tag.",
  autoTagSourceHint: "Suggestion de la source vidéo",
  promoteAllAutoTags: "Tout ajouter comme tags",

  // Database
  database: "Base de données",
  migrateDataDescription:
    "Migrer les données des fichiers JSON hérités vers la nouvelle base de données SQLite. Cette action peut être exécutée plusieurs fois en toute sécurité (les doublons seront ignorés).",
  migrateDataButton: "Migrer les données depuis JSON",
  scanFiles: "Scanner les fichiers",
  scanFilesSuccess: "Analyse terminée. {count} nouvelles vidéos ajoutées.",
  scanFilesDeleted: " {count} fichiers manquants supprimés.",
  scanFilesFailed: "L'analyse a échoué",
  scanAlreadyRunning:
    "Une analyse est déjà en cours. Veuillez attendre qu'elle se termine.",
  scanMountDirectoriesSuccess:
    "Analyse des répertoires de montage terminée. {addedCount} nouvelles vidéos ajoutées. {deletedCount} vidéos manquantes supprimées.",
  subscribePlaylistsSuccess:
    "Abonnement réussi à {count} liste{plural} de lecture.",
  subscribePlaylistsSkipped:
    "{count} liste{plural} de lecture {wasWere} déjà abonnée{plural}.",
  subscribePlaylistsErrors: "{count} erreur{plural} s'est produite{plural}.",
  subscribePlaylistsNoNew: "Aucune nouvelle liste de lecture n'a été ajoutée.",
  playlistsWatcher: "Surveillant de listes de lecture",
  scanFilesConfirmMessage:
    "Le système analysera le dossier racine du chemin vidéo. Les nouveaux fichiers seront ajoutés et les fichiers vidéo manquants seront supprimés du système.",
  scanning: "Analyse en cours...",
  migrateConfirmation:
    "Êtes-vous sûr de vouloir migrer les données ? Cela peut prendre quelques instants.",
  migrationResults: "Résultats de la migration",
  migrationReport: "Rapport de migration",
  migrationSuccess: "Migration terminée. Voir les détails dans l'alerte.",
  migrationNoData: "Migration terminée mais aucune donnée trouvée.",
  migrationFailed: "Échec de la migration",
  migrationWarnings: "AVERTISSEMENTS",
  migrationErrors: "ERREURS",
  itemsMigrated: "éléments migrés",
  fileNotFound: "Fichier non trouvé à",
  noDataFilesFound:
    "Aucun fichier de données trouvé à migrer. Veuillez vérifier vos mappages de volume.",
  removeLegacyData: "Supprimer les données héritées",
  legacyDataTools: "Outils pour les anciennes données JSON",
  removeLegacyDataDescription:
    "Supprimer les anciens fichiers JSON (videos.json, collections.json, etc.) pour libérer de l'espace disque. Ne le faites qu'après avoir vérifié que vos données ont été migrées avec succès.",
  removeLegacyDataConfirmTitle: "Supprimer les données héritées ?",
  removeLegacyDataConfirmMessage:
    "Êtes-vous sûr de vouloir supprimer les fichiers de données JSON hérités ? Cette action est irréversible.",
  legacyDataDeleted: "Données héritées supprimées avec succès.",
  legacyDataDeleteFailed: "Échec de la suppression des données héritées",
  deleteLegacyDataButton: "Supprimer les données héritées",
  cleanupTempFiles: "Nettoyer les fichiers temporaires",
  cleanupTempFilesDescription:
    "Supprimer tous les fichiers de téléchargement temporaires (.ytdl, .part) du répertoire des téléversements. Cela aide à libérer de l'espace disque des téléchargements incomplets ou annulés.",
  cleanupTempFilesConfirmTitle: "Nettoyer les fichiers temporaires?",
  cleanupTempFilesConfirmMessage:
    "Cela supprimera définitivement tous les fichiers .ytdl et .part dans le répertoire des téléversements. Assurez-vous qu'il n'y a pas de téléchargements actifs avant de continuer.",


  // Task Hooks
  taskHooks: "Crochets de Tâche",
  taskHooksDescription:
    "Exécutez des commandes shell personnalisées à des points spécifiques du cycle de vie de la tâche. Variables d'environnement disponibles : MYTUBE_TASK_ID, MYTUBE_TASK_TITLE, MYTUBE_SOURCE_URL, MYTUBE_VIDEO_PATH.",
  taskHooksWarning:
    "Avertissement : Les commandes s'exécutent avec les permissions du serveur. À utiliser avec prudence.",
  deploymentSecurityTitle: "Modèle de sécurité du déploiement",
  deploymentSecurityLoading:
    "La politique de sécurité du déploiement est en cours de chargement. Les fonctionnalités restreintes resteront masquées jusqu'à ce que la politique soit disponible.",
  deploymentSecurityDetails: "Détails",
  deploymentSecurityDetailsTitle: "Détails de la sécurité du déploiement",
  deploymentSecurityCapabilityFeature: "Capacité / Fonctionnalité",
  deploymentSecurityClose: "Fermer",
  adminTrustLevelLabel: "Niveau de confiance de l'administrateur",
  adminTrustLevelApplication: "Application",
  adminTrustLevelContainer: "Conteneur",
  adminTrustLevelHost: "Hôte",
  adminTrustLevelApplicationDescription:
    "L'administrateur est considéré comme fiable uniquement au niveau de l'application.",
  adminTrustLevelContainerDescription:
    "L'administrateur est considéré comme fiable pour les actions du backend ou du processus du conteneur.",
  adminTrustLevelHostDescription:
    "L'administrateur est considéré comme fiable pour les actions administratives au niveau de l'hôte.",
  deploymentSecurityStandardAppManagement:
    "Gestion standard de l'application (vidéos, collections, tags, connexion, sauvegardes)",
  deploymentSecurityTaskHooksCapability:
    "Téléverser / supprimer / exécuter les hooks de tâche",
  deploymentSecurityRawYtDlpConfigTextArea:
    "Zone de texte de configuration brute de yt-dlp",
  deploymentSecurityFullRawYtDlpFlagPassthrough:
    "Transmission complète des options brutes de yt-dlp",
  deploymentSecurityMountDirectorySettingsPersistence:
    "Persistance des paramètres des répertoires montés",
  deploymentSecurityScanMountDirectories:
    "Analyser les fichiers des répertoires montés configurés",
  deploymentSecurityFutureHostPathMaintenanceFeatures:
    "Fonctionnalités futures de maintenance des chemins hôte",
  deploymentSecurityConfigurationTitle: "Comment configurer",
  deploymentSecurityConfigurationValuesNote:
    "Utilisez MYTUBE_ADMIN_TRUST_LEVEL avec application, container ou host. Si la valeur est absente ou invalide, MyTube revient à container.",
  deploymentSecurityDockerConfigTitle: "Docker / Docker Compose",
  deploymentSecurityDockerConfigDescription:
    "Définissez MYTUBE_ADMIN_TRUST_LEVEL dans l'environnement du service. Remplacez application par container ou host selon vos besoins.",
  deploymentSecurityDockerPermissionsNote:
    "Si vous mettez à niveau une installation avec bind mounts créée avant la version 1.9.0, assurez-vous que les dossiers uploads et data côté hôte sont inscriptibles par uid/gid 1000 (`node`). Cela corrige aussi les dossiers uploads/images-small appartenant à root, qui peuvent sinon faire échouer la génération des miniatures ou les scans avec EACCES.",
  deploymentSecurityLocalConfigTitle: "Exécution locale depuis le code source",
  deploymentSecurityLocalConfigDescription:
    "Exportez MYTUBE_ADMIN_TRUST_LEVEL avant de démarrer MyTube, ou passez la variable en ligne avec npm run dev.",
  deploymentSecurityLocalEnvFileNote:
    "Vous pouvez aussi ajouter la même ligne dans backend/.env.",
  taskHooksPolicyNotice:
    "Les hooks de tâche sont désactivés par la politique de sécurité du déploiement en mode de confiance application.",
  hookTaskBeforeStart: "Avant le Début de la Tâche",
  hookTaskBeforeStartHelper: "S'exécute avant le début du téléchargement.",
  hookTaskSuccess: "Tâche Réussie",
  hookTaskSuccessHelper:
    "S'exécute après un téléchargement réussi, avant le téléchargement/suppression cloud (attend la fin).",
  hookTaskFail: "Tâche Échouée",
  hookTaskFailHelper: "S'exécute lorsqu'une tâche échoue.",
  hookTaskCancel: "Tâche Annulée",
  hookTaskCancelHelper: "S'exécute lorsqu'une tâche est annulée manuellement.",
  found: "Trouvé",
  notFound: "Non Défini",
  deleteHook: "Supprimer le Script de Crochet",
  confirmDeleteHook:
    "Êtes-vous sûr de vouloir supprimer ce script de crochet ?",
  uploadHook: "Téléverser .sh",
  enterPasswordToUploadHook:
    "Veuillez entrer votre mot de passe pour télécharger ce script Hook.",
  riskCommandDetected:
    "Commande à risque détectée : {command}. Téléchargement rejeté.",
  cleanupTempFilesActiveDownloads:
    "Impossible de nettoyer pendant que des téléchargements sont actifs. Veuillez attendre la fin de tous les téléchargements ou les annuler d'abord.",
  itemsPerPage: "Éléments par page",
  itemsPerPageHelper: "Nombre de vidéos à afficher par page (Défaut : 12)",
  showYoutubeSearch: "Afficher les résultats de recherche YouTube",
  showBilibiliSearch: "Afficher les résultats de recherche Bilibili",
  defaultSort: "Tri par défaut",
  showTagsOnThumbnail: "Afficher les étiquettes sur la miniature",
  playSoundOnTaskComplete: "Jouer un son à la fin de la tâche",
  soundSuccess: "Son de succès",
  visitorModeReadOnly: "Mode visiteur : Lecture seule",
  visitorModeUrlRestricted: "Les visiteurs ne peuvent pas traiter les URL",
  visitorUser: "Utilisateur Visiteur",
  enableVisitorUser: "Activer l'Utilisateur Visiteur",
  visitorUserHelper:
    "Activez un compte visiteur séparé avec un accès en lecture seule. Les visiteurs peuvent voir le contenu mais ne peuvent pas effectuer de modifications.",
  visitorPassword: "Mot de passe Visiteur",
  visitorPasswordHelper: "Définissez le mot de passe pour le compte visiteur.",
  visitorPasswordSetHelper:
    "Le mot de passe est défini. Laisser vide pour le conserver.",
  visitorAccounts: "Comptes visiteurs",
  addVisitorUser: "Ajouter un utilisateur visiteur",
  editVisitorUser: "Modifier l'utilisateur visiteur",
  username: "Nom d'utilisateur",
  userStatus: "Statut",
  userEnabled: "Activé",
  userDisabled: "Désactivé",
  userLastLogin: "Dernière connexion",
  userNeverLoggedIn: "Jamais",
  userActions: "Actions",
  enableUser: "Activer",
  disableUser: "Désactiver",
  deleteUser: "Supprimer",
  setNewPassword: "Définir un nouveau mot de passe",
  generatePassword: "Générer",
  copyPassword: "Copier",
  passwordCopied: "Mot de passe copié dans le presse-papiers",
  userCreated: "Utilisateur visiteur créé",
  userUpdated: "Utilisateur visiteur mis à jour",
  userDeleted: "Utilisateur visiteur supprimé",
  userDeleteConfirm: "Cela supprime le compte et déconnecte immédiatement l'utilisateur. Cette action est irréversible.",
  userDisableConfirm: "La désactivation déconnecte cet utilisateur partout. Vous pourrez le réactiver plus tard.",
  userPasswordChangeWarning: "Changer le mot de passe déconnecte cet utilisateur partout.",
  userUsernameInvalid: "Le nom d'utilisateur doit comporter 3 à 32 caractères : lettres, chiffres, points, tirets ou tirets bas.",
  userUsernameReserved: "Ce nom d'utilisateur est réservé.",
  userUsernameTaken: "Ce nom d'utilisateur est déjà pris.",
  userPasswordInvalid: "Le mot de passe doit comporter 6 à 128 caractères.",
  userEnabledInvalid: "Valeur d'activation non valide.",
  userNotFound: "Utilisateur introuvable.",
  userEmptyPatch: "Rien à mettre à jour.",
  noVisitorUsers: "Aucun compte visiteur pour le moment.",
  legacySharedUserTooltip: "Migré depuis le mot de passe visiteur partagé",
  visitorUsersImmediateHint: "Les modifications de compte s'appliquent immédiatement et ne nécessitent pas d'enregistrer les paramètres.",
  visitorLoginHint: "Si vous utilisiez l'ancien mot de passe partagé, votre nom d'utilisateur est « visitor ».",
  incorrectUsernameOrPassword: "Nom d'utilisateur ou mot de passe incorrect",
  cleanupTempFilesSuccess:
    "{count} fichier(s) temporaire(s) supprimé(s) avec succès.",
  cleanupTempFilesFailed: "Échec du nettoyage des fichiers temporaires",


  // Cookie Settings
  cookieSettings: "Paramètres des Cookies",
  cookieUploadDescription:
    'Téléchargez cookies.txt pour passer les vérifications de robots YouTube et activer le téléchargement des sous-titres Bilibili. Le fichier sera automatiquement renommé en cookies.txt. (Exemple : utilisez l\'extension "Get cookies.txt LOCALLY" pour exporter les cookies)',
  uploadCookies: "Télécharger les Cookies",
  onlyTxtFilesAllowed: "Seuls les fichiers .txt sont autorisés",
  cookiesUploadedSuccess: "Cookies téléchargés avec succès",
  cookiesUploadFailed: "Échec du téléchargement des cookies",
  cookiesFound: "cookies.txt trouvé",
  cookiesNotFound: "cookies.txt introuvable",
  deleteCookies: "Supprimer les cookies",
  confirmDeleteCookies:
    "Êtes-vous sûr de vouloir supprimer le fichier de cookies ? Cela affectera votre capacité à télécharger des vidéos soumises à une limite d'âge ou réservées aux membres.",
  cookiesDeletedSuccess: "Cookies supprimés avec succès",
  cookiesDeleteFailed: "Échec de la suppression des cookies",
  youtubeCookiesMayHaveExpired:
    "YouTube a refusé le téléchargement (HTTP 403). Essayez d'abord de mettre à jour yt-dlp dans les paramètres. Si cela ne suffit pas, vos cookies YouTube ont peut-être expiré ; veuillez les téléverser à nouveau.",
  youtubeNoFormats:
    "YouTube n'a renvoyé aucun format téléchargeable. Essayez d'abord de mettre à jour yt-dlp dans les paramètres, puis téléchargez à nouveau la vidéo.",


  // Cloud Drive
  cloudDriveSettings: "Stockage Cloud (OpenList)",
  cloudDriveDescription:
    "Télécharge automatiquement les vidéos sur le stockage cloud (OpenList) et recherche les nouveaux fichiers dans le cloud. Les fichiers locaux seront supprimés après un téléchargement réussi.",
  openListTokenHelper:
    "Jeton d'API utilisé par MyTube pour se connecter à votre serveur OpenList",
  enableAutoSave: "Activer la synchronisation Cloud",
  apiUrl: "URL de l'API",
  apiUrlHelper: "ex. https://your-alist-instance.com/api/fs/put",
  token: "Jeton (Token)",
  publicUrl: "URL Publique",
  publicUrlHelper:
    "Domaine public pour accéder aux fichiers (ex. https://your-cloudflare-tunnel-domain.com). S'il est défini, il sera utilisé à la place de l'URL de l'API pour accéder aux fichiers.",
  uploadPath: "Chemin de téléchargement",
  cloudDrivePathHelper:
    "Chemin du répertoire dans le cloud, ex. /mytube-uploads",
  scanPaths: "Chemins d'analyse",
  scanPathsHelper:
    "Un chemin par ligne. Les vidéos seront analysées à partir de ces chemins. Si vide, le chemin de téléchargement sera utilisé. Exemple :\n/a/Films\n/b/Documentaires",
  cloudDriveNote:
    "Après avoir activé cette fonctionnalité, les vidéos nouvellement téléchargées seront automatiquement téléchargées vers le stockage cloud et les fichiers locaux seront supprimés. Les vidéos seront lues depuis le stockage cloud via un proxy.",
  cloudScanAdded: "Ajouté depuis le cloud",
  testing: "Test en cours...",
  testConnection: "Tester la connexion",
  sync: "Synchroniser",
  syncToCloud: "Synchronisation bidirectionnelle",
  syncWarning:
    "Cette opération téléchargera les vidéos locales vers le cloud et recherchera les nouveaux fichiers dans le stockage cloud. Les fichiers locaux seront supprimés après le téléchargement.",
  syncing: "Synchronisation...",
  syncCompleted: "Synchronisation Terminée",
  syncFailed: "Échec de la Synchronisation",
  syncReport: "Total : {total} | Téléchargés : {uploaded} | Échoués : {failed}",
  syncErrors: "Erreurs :",
  fillApiUrlToken: "Veuillez d'abord remplir l'URL de l'API et le jeton",
  connectionTestSuccess:
    "Test de connexion réussi ! Les paramètres sont valides.",
  connectionFailedStatus:
    "Échec de la connexion : Le serveur a renvoyé le statut {status}",
  connectionFailedUrl:
    "Impossible de se connecter au serveur. Veuillez vérifier l'URL de l'API.",
  authFailed: "Échec de l'authentification. Veuillez vérifier votre jeton.",
  connectionTestFailed: "Échec du test de connexion : {error}",
  syncFailedMessage: "Échec de la synchronisation. Veuillez réessayer.",
  foundVideosToSync:
    "{count} vidéos avec des fichiers locaux à synchroniser trouvées",
  uploadingVideo: "Téléversement : {title}",
  clearThumbnailCache: "Vider le cache des miniatures locales",
  clearing: "Nettoyage...",
  clearThumbnailCacheSuccess:
    "Cache des miniatures vidé avec succès. Les miniatures seront régénérées lors du prochain accès.",
  clearThumbnailCacheError: "Échec du vidage du cache des miniatures",
  clearThumbnailCacheConfirmMessage:
    "Cela effacera toutes les miniatures mises en cache localement pour les vidéos cloud. Les miniatures seront régénérées à partir du stockage cloud lors du prochain accès. Continuer ?",


  // Manage
  manageContent: "Gérer le contenu",
  videos: "Vidéos",
  collections: "Collections",
  allVideos: "Toutes les vidéos",
  delete: "Supprimer",
  backToHome: "Retour à l'accueil",
  confirmDelete: "Êtes-vous sûr de vouloir supprimer ceci ?",
  deleteSuccess: "Supprimé avec succès",
  deleteFailed: "Échec de la suppression",
  noVideos: "Aucune vidéo trouvée",
  noCollectionsFound: "Aucune collection trouvée",
  noCollections: "Aucune collection trouvée",
  searchVideos: "Rechercher des vidéos...",
  thumbnail: "Miniature",
  title: "Titre",
  author: "Auteur",
  authors: "Auteurs",
  all: "Tous",
  showAll: "Tout afficher",
  allAuthors: "Tous les auteurs",
  allTags: "Tous les tags",
  showMoreTags: "Afficher plus de tags",
  showLessTags: "Afficher moins de tags",
  filteredByTags: "Filtré par {count} tags",

  created: "Créé",
  name: "Nom",
  size: "Taille",
  actions: "Actions",
  deleteCollection: "Supprimer la collection",
  cleanup: "Nettoyer",
  cleanupEmptyCollectionsTitle: "Nettoyer les collections vides ?",
  cleanupEmptyCollectionsMessage:
    "{count} collection(s) ne contiennent aucune vidéo et seront supprimées. Les vidéos des autres collections ne sont pas affectées.",
  cleanupEmptyCollectionsSuccess: "{count} collection(s) vide(s) supprimée(s).",
  cleanupEmptyCollectionsFailed: "Échec du nettoyage des collections vides",
  deleteVideo: "Supprimer la vidéo",
  redownloadVideo: "Re-télécharger la vidéo",
  redownloadVideoConfirm:
    "Télécharger à nouveau cette vidéo depuis sa source ? Le nouveau fichier remplace l'actuel une fois le téléchargement terminé, et ses copies de qualité inférieure sont supprimées.",
  redownloadThumbnail: "Retélécharger la miniature",
  noSourceUrlAvailable: "Aucune URL source disponible",
  downloadAlreadyInProgress: "Le téléchargement est déjà en cours",
  refreshFileSizesSuccess: "Tailles de fichiers actualisées. {count} vidéos mises à jour.",
  refreshFileSizesFailed: " {count} échecs.",
  refreshFileSizesSkipped: " {count} inchangés ou indisponibles.",
  refreshFileSizesError: "Échec de l'actualisation des tailles de fichiers : {error}",
  noVideosFoundMatching: "Aucune vidéo ne correspond à votre recherche.",
  refreshThumbnail: "Actualiser la miniature",
  confirmBulkDelete:
    "Êtes-vous sûr de vouloir supprimer ces vidéos ? Cette action est irréversible.",


  // Video Player
  playing: "Lecture",
  paused: "Pause",
  next: "Suivant",
  previous: "Précédent",
  loop: "Boucle",
  autoPlayOn: "Lecture auto activée",
  autoPlayOff: "Lecture auto désactivée",
  autoPlayNext: "Lecture automatique suivante",
  videoNotFound: "Vidéo non trouvée",
  videoNotFoundOrLoaded: "Vidéo non trouvée ou impossible à charger.",
  deleting: "Suppression...",
  addToCollection: "Ajouter à la collection",
  originalLink: "Lien original",
  source: "Source :",
  addedDate: "Date d'ajout :",
  hideComments: "Masquer les commentaires",
  showComments: "Afficher les commentaires",
  latestComments: "Derniers commentaires",
  noComments: "Aucun commentaire disponible.",
  upNext: "À suivre",
  noOtherVideos: "Aucune autre vidéo disponible",
  currentlyIn: "Actuellement dans :",
  collectionWarning:
    "L'ajout à une autre collection la supprimera de la collection.",
  addToExistingCollection: "Ajouter à une collection existante :",
  selectCollection: "Sélectionner une collection",
  add: "Ajouter",
  createNewCollection: "Créer une nouvelle collection :",
  collectionName: "Nom de la collection",
  selectOrCreateCollection: "Sélectionner ou créer une collection",
  createNewCollectionLabel: 'Créer « {name} »',
  create: "Créer",
  removeFromCollection: "Retirer de la collection",
  confirmRemoveFromCollection:
    "Êtes-vous sûr de vouloir retirer cette vidéo de la collection ?",
  remove: "Retirer",
  loadingVideo: "Chargement de la vidéo...",

  // Compatibility mode (canvas + WebCodecs playback, no media element)
  compatibilityMode: "D Mode",
  compatibilityModeEnter: "D Mode (écran embarqué)",
  compatibilityModeExit: "Revenir au lecteur standard",
  compatibilityModeFailed: "Échec de la lecture D Mode",
  compatibilityModeFallbackHint:
    "Désactivez D Mode pour utiliser le lecteur standard.",
  compatibilityModeUnplayable:
    "Cette vidéo ne peut pas être lue sur cet écran.",
  compatibilityModeUnavailable:
    "Ce navigateur ne prend pas en charge WebCodecs, D Mode est donc indisponible.",
  current: "(Actuel)",
  rateThisVideo: "Noter cette vidéo",
  enterFullscreen: "Plein écran",
  exitFullscreen: "Quitter le plein écran",
  enterCinemaMode: "Mode Cinéma",
  exitCinemaMode: "Quitter le Mode Cinéma",
  share: "Partager",
  editTitle: "Modifier le titre",
  hideVideo: "Rendre la vidéo cachée pour le mode visiteur",
  showVideo: "Rendre la vidéo visible pour le mode visiteur",
  toggleVisibility: "Basculer la visibilité",
  titleUpdated: "Titre mis à jour avec succès",
  titleUpdateFailed: "Échec de la mise à jour du titre",
  thumbnailRefreshed: "Miniature actualisée avec succès",
  thumbnailRefreshFailed: "Échec de l'actualisation de la miniature",
  videoUpdated: "Vidéo mise à jour avec succès",
  videoUpdateFailed: "Échec de la mise à jour de la vidéo",
  failedToLoadVideos:
    "Échec du chargement des vidéos. Veuillez réessayer plus tard.",
  videoRemovedSuccessfully: "Vidéo supprimée avec succès",
  failedToDeleteVideo: "Échec de la suppression de la vidéo",
  pleaseEnterSearchTerm: "Veuillez entrer un terme de recherche",
  failedToSearch: "Échec de la recherche. Veuillez réessayer.",
  searchCancelled: "Recherche annulée",
  openInExternalPlayer: "Ouvrir dans un lecteur externe",
  playWith: "Lire avec...",
  systemPlayer: "Lecteur du système",
  deleteAllFilteredVideos: "Supprimer toutes les vidéos filtrées",
  confirmDeleteFilteredVideos:
    "Êtes-vous sûr de vouloir supprimer {count} vidéos filtrées par les tags sélectionnés ?",
  deleteFilteredVideosSuccess: "{count} vidéos supprimées avec succès.",
  deletingVideos: "Suppression des vidéos...",


  // Login
  signIn: "Se connecter",
  admin: "Administrateur",
  visitorSignIn: "Connexion Visiteur",
  orVisitor: "OU VISITEUR",
  verifying: "Vérification...",
  incorrectPassword: "Mot de passe incorrect",
  loginFailed: "Échec de la vérification du mot de passe",
  defaultPasswordHint: "Utilisez le mot de passe administrateur configuré dans les paramètres.",
  checkingConnection: "Vérification de la connexion...",
  connectionError: "Erreur de Connexion",
  backendConnectionFailed:
    "Impossible de se connecter au serveur. Veuillez vérifier que le backend est en cours d'exécution et que le port est ouvert, puis réessayez.",
  retry: "Réessayer",
  resetPassword: "Réinitialiser le mot de passe",
  resetPasswordTitle: "Réinitialiser le mot de passe",
  resetPasswordMessage:
    "La récupération du mot de passe doit être effectuée depuis l'environnement backend. Utilisez une commande backend pour définir explicitement un nouveau mot de passe.",
  resetPasswordConfirm: "Réinitialiser",
  resetPasswordSuccess:
    "Les instructions de récupération du mot de passe sont affichées ci-dessous. Utilisez une commande backend pour définir le nouveau mot de passe.",
  resetPasswordRecoveryMessage:
    "La récupération du mot de passe doit être effectuée depuis l'environnement backend. Définissez explicitement un nouveau mot de passe au lieu de vous fier à des identifiants générés dans les journaux.",
  resetPasswordRecoveryGuide:
    "Choisissez la commande correspondant à votre environnement :\n\nShell backend\n  node dist/scripts/reset-password.js <new-password>\n\nHôte Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nUtilisez le répertoire ou le conteneur backend qui a accès aux données persistantes de l'application.",
  resetPasswordDisabledInfo:
    "La réinitialisation du mot de passe est désactivée dans l'interface web. Pour réinitialiser votre mot de passe, exécutez l'une des commandes suivantes depuis l'environnement backend :\n\nShell backend\n  node dist/scripts/reset-password.js <new-password>\n\nHôte Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nUtilisez le répertoire ou le conteneur backend qui a accès aux données persistantes de l'application.",
  resetPasswordScriptGuide:
    "Pour réinitialiser le mot de passe manuellement, exécutez l'une des commandes suivantes et indiquez explicitement le nouveau mot de passe :\n\nShell backend\n  node dist/scripts/reset-password.js <new-password>\n\nHôte Docker\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nLe script ne génère ni n'affiche de mots de passe aléatoires.",
  waitTimeMessage: "Veuillez attendre {time} avant de réessayer.",
  tooManyAttempts: "Trop de tentatives échouées.",

  // Passkeys
  createPasskey: "Créer une clé d'accès",
  creatingPasskey: "Création en cours...",
  passkeyCreated: "Clé d'accès créée avec succès",
  passkeyCreationFailed:
    "Échec de la création de la clé d'accès. Veuillez réessayer.",
  passkeyWebAuthnNotSupported:
    "WebAuthn n'est pas supporté par ce navigateur. Veuillez utiliser un navigateur moderne qui supporte WebAuthn.",
  passkeyRequiresHttps:
    "WebAuthn nécessite HTTPS ou localhost. Veuillez accéder à l'application via HTTPS ou utiliser localhost au lieu d'une adresse IP.",
  removePasskeys: "Supprimer toutes les clés d'accès",
  removePasskeysTitle: "Supprimer toutes les clés d'accès",
  removePasskeysMessage:
    "Êtes-vous sûr de vouloir supprimer toutes les clés d'accès ? Cette action ne peut pas être annulée.",
  passkeysRemoved: "Toutes les clés d'accès ont été supprimées",
  passkeysRemoveFailed:
    "Échec de la suppression des clés d'accès. Veuillez réessayer.",
  loginWithPasskey: "Se connecter avec une clé d'accès",
  authenticating: "Authentification en cours...",
  passkeyLoginFailed:
    "Échec de l'authentification par clé d'accès. Veuillez réessayer.",
  passkeyErrorPermissionDenied:
    "La demande n'est pas autorisée par l'agent utilisateur ou la plateforme dans le contexte actuel, peut-être parce que l'utilisateur a refusé l'autorisation.",
  passkeyErrorAlreadyRegistered:
    "L'authentificateur a déjà été enregistré précédemment.",
  linkCopied: "Lien copié dans le presse-papiers",
  copyFailed: "Échec de la copie du lien",
  copyUrl: "Copier l'URL",


  // Collection Page
  loadingCollection: "Chargement de la collection...",
  collectionNotFound: "Collection non trouvée",
  noVideosInCollection: "Aucune vidéo dans cette collection.",
  back: "Retour",


  // Author Videos
  loadVideosError:
    "Échec du chargement des vidéos. Veuillez réessayer plus tard.",
  unknownAuthor: "Inconnu",
  noVideosForAuthor: "Aucune vidéo trouvée pour cet auteur.",
  deleteAuthor: "Supprimer l'auteur",
  deleteAuthorConfirmation:
    "Êtes-vous sûr de vouloir supprimer l'auteur {author} ? Cela supprimera toutes les vidéos associées à cet auteur.",
  authorDeletedSuccessfully: "Auteur supprimé avec succès",
  failedToDeleteAuthor: "Échec de la suppression de l'auteur",
  createCollectionFromAuthor: "Créer une collection de l'auteur",
  createCollectionFromAuthorTooltip:
    "Déplacer toutes les vidéos de cet auteur vers une collection",
  creatingCollection: "Création de la collection...",
  collectionCreatedFromAuthor:
    "Collection créée et toutes les vidéos déplacées avec succès",
  failedToCreateCollectionFromAuthor:
    "Échec de la création de la collection de l'auteur",
  collectionAlreadyExists: "Une collection portant ce nom existe déjà",
  createCollectionFromAuthorConfirmation:
    'Une collection nommée "{author}" sera créée et toutes les vidéos de cet auteur y seront déplacées. Continuer ?',
  createCollectionFromAuthorConfirmationWithMove:
    'Une collection nommée "{author}" sera créée et toutes les vidéos de cet auteur y seront déplacées. {count} vidéo(s) actuellement dans d\'autres collections seront déplacées vers cette nouvelle collection. Continuer ?',
  addVideosToCollection: "Ajouter des vidéos à la collection",
  addVideosToExistingCollectionConfirmation:
    'Ajouter {count} vidéo(s) de l\'auteur "{author}" à la collection existante "{author}". Continuer ?',
  addVideosToExistingCollectionConfirmationWithMove:
    'Ajouter {count} vidéo(s) de l\'auteur "{author}" à la collection existante "{author}". {moveCount} vidéo(s) actuellement dans d\'autres collections seront déplacées vers cette collection. Continuer ?',


  // Delete Collection Modal
  deleteCollectionTitle: "Supprimer la collection",
  deleteCollectionConfirmation:
    "Êtes-vous sûr de vouloir supprimer la collection",
  collectionContains: "Cette collection contient",
  deleteCollectionOnly: "Supprimer la collection uniquement",
  deleteCollectionAndVideos: "Supprimer la collection et toutes les vidéos",


  // Common
  loading: "Chargement...",
  error: "Erreur",
  success: "Succès",
  info: "Info",
  cancel: "Annuler",
  close: "Fermer",
  ok: "OK",
  confirm: "Confirmer",
  save: "Enregistrer",
  note: "Note",
  on: "Activé",
  off: "Désactivé",
  continue: "Continuer",
  expand: "Développer",
  collapse: "Réduire",
  toggleSidebar: "Afficher ou masquer la barre latérale",


  // Video Card
  unknownDate: "Date inconnue",
  part: "Partie",
  collection: "Collection",
  new: "NOUVEAU",
  justNow: "À l'instant",
  hoursAgo: "Il y a {hours} h",
  today: "Aujourd'hui",
  thisWeek: "Cette semaine",
  weeksAgo: "Il y a {weeks} sem.",


  // Upload Modal
  selectVideoFile: "Sélectionner un fichier vidéo",
  selectVideoFolder: "Sélectionner un dossier",
  uploadFileLimitHint:
    "Vous pouvez envoyer jusqu'à {count} fichiers et {size} Go au total à la fois. Lors d'un envoi de dossier, chaque vidéo et sa taille comptent dans ces limites.",
  pleaseSelectVideo: "Veuillez sélectionner un fichier vidéo",
  noSupportedVideosFound:
    "Aucun fichier vidéo pris en charge n'a été trouvé dans votre sélection",
  tooManyFilesSelected:
    "Vous pouvez envoyer jusqu'à {count} fichiers à la fois. Réduisez votre sélection puis réessayez.",
  totalUploadSizeExceeded:
    "Les fichiers sélectionnés dépassent la limite totale d'envoi de {size} Go. Réduisez votre sélection puis réessayez.",
  uploadFailed: "Échec de la mise en ligne",
  failedToUpload: "Échec de la mise en ligne de la vidéo",
  uploading: "Mise en ligne...",
  upload: "Mettre en ligne",
  uploadSummary:
    "{uploaded} envoyés, {duplicates} doublons, {failed} échecs",
  unsupportedFilesSkipped: "{count} fichiers non pris en charge ignorés",
  multipleUploadUsesFilename:
    "Les envois multiples utilisent chaque nom de fichier comme titre",
  uploadThumbnail: "Télécharger la miniature",
  clickToSelectImage: "Cliquez pour sélectionner une image",
  changeImage: "Changer l'image",
  selectImage: "Sélectionner une image",
  thumbnailUploaded: "Miniature téléchargée",


  // Bilibili Modal
  bilibiliCollectionDetected: "Collection Bilibili détectée",
  bilibiliSeriesDetected: "Série Bilibili détectée",
  multiPartVideoDetected: "Vidéo en plusieurs parties détectée",
  authorOrPlaylist: "Auteur / Playlist",
  playlistDetected: "Playlist détectée",
  playlistHasVideos: "Cette playlist contient {count} vidéos.",
  downloadPlaylistAndCreateCollection:
    "Télécharger les vidéos de la playlist et créer une collection pour celle-ci ?",
  playlistDownloadStarted: "Téléchargement de la playlist commencé",
  collectionHasVideos: "Cette collection Bilibili contient {count} vidéos.",
  seriesHasVideos: "Cette série Bilibili contient {count} vidéos.",
  videoHasParts: "Cette vidéo Bilibili contient {count} parties.",
  downloadAllVideos: "Télécharger les {count} vidéos",
  downloadAllParts: "Télécharger les {count} parties",
  downloadThisVideoOnly: "Télécharger cette vidéo uniquement",
  downloadCurrentPartOnly: "Télécharger la partie actuelle uniquement",
  processing: "Traitement...",
  wouldYouLikeToDownloadAllParts:
    "Voulez-vous télécharger toutes les parties ?",
  wouldYouLikeToDownloadAllVideos:
    "Voulez-vous télécharger toutes les vidéos ?",
  allPartsAddedToCollection:
    "Toutes les parties seront ajoutées à cette collection",
  allVideosAddedToCollection:
    "Toutes les vidéos seront ajoutées à cette collection",
  queued: "En file d'attente",
  waitingInQueue: "En attente dans la file",


  // Downloads
  downloads: "Téléchargements",
  openMenu: "Ouvrir le menu",
  activeDownloads: "Téléchargements Actifs",
  manageDownloads: "Gérer les Téléchargements",
  queuedDownloads: "Téléchargements en File d'Attente",
  downloadHistory: "Historique des Téléchargements",
  clearQueue: "Vider la File d'Attente",
  clearHistory: "Effacer l'Historique",
  noActiveDownloads: "Aucun téléchargement actif",
  noQueuedDownloads: "Aucun téléchargement en file d'attente",
  noDownloadHistory: "Aucun historique de téléchargement",
  downloadSourceCollection: "Collection / playlist source",
  downloadMediaInfo: "Informations du média",
  downloadExistingFile: "Fichier existant",
  downloadEstimatedSize: "Taille totale estimée",
  downloadMediaInfoUnknown: "Informations techniques indisponibles",
  downloadCancelled: "Téléchargement annulé",
  queueCleared: "File d'attente vidée",
  historyCleared: "Historique effacé",
  removedFromQueue: "Retiré de la file d'attente",
  removedFromHistory: "Retiré de l'historique",
  status: "Statut",
  progress: "Progression",
  speed: "Vitesse",
  finishedAt: "Terminé à",
  failed: "Échoué",
  partialDownload: "Incomplet",
  pendingRetry: "Relance en attente",
  cancelRetry: "Annuler la relance",
  retryScheduledFor: "Relance prévue pour",
  retryAttemptProgress: "Relance {current} sur {total}",
  missingEpisodes: "Épisodes manquants",
  missingVideos: "Vidéos manquantes",
  incompleteDownloadVideoGap: "Vidéo : {seconds} s manquantes à {positions}",
  incompleteDownloadAudioGap: "Audio : {seconds} s manquantes à {positions}",
  incompleteDownloadFragments: "Fragments non téléchargés : {count}. Téléchargez à nouveau pour tenter de les récupérer.",


  // Snackbar Messages
  videoDownloading: "Téléchargement de la vidéo",
  retryCancelled: "Relance annulée",
  downloadStartedSuccessfully: "Le téléchargement a commencé avec succès",
  collectionCreatedSuccessfully: "Collection créée avec succès",
  videoAddedToCollection: "Vidéo ajoutée à la collection",
  videosAddedToCollection: "Vidéos ajoutées à la collection",
  videoRemovedFromCollection: "Vidéo retirée de la collection",
  collectionDeletedSuccessfully: "Collection supprimée avec succès",
  failedToDeleteCollection: "Échec de la suppression de la collection",

  collectionUpdatedSuccessfully: "Collection mise à jour avec succès",
  failedToUpdateCollection:
    "Échec de la mise à jour de la collection, utilisez un nom différent",
  collectionNameRequired: "Le nom de la collection est requis",
  collectionNameTooLong:
    "Le nom de la collection doit comporter 200 caractères ou moins",
  collectionNameInvalidChars:
    "Le nom de la collection contient des caractères invalides",
  collectionNameReserved: "Le nom de la collection est réservé",
  updateCollectionFailed: "Échec de la mise à jour de la collection",
  createCollectionFailed: "Échec de la création de la collection",
  collectionExistsVideoAdded:
    "La collection existe déjà — la vidéo y a été ajoutée",
  uploadSubtitle: "Télécharger le sous-titre",
  subtitleUploaded: "Sous-titre téléchargé avec succès",
  confirmDeleteSubtitle: "Supprimer ce sous-titre ?",
  subtitleDeleted: "Sous-titre supprimé",

  // Batch Download
  batchDownload: "Téléchargement par lot",
  batchDownloadDescription: "Collez plusieurs URL ci-dessous, une par ligne.",
  urls: "URLs",
  addToQueue: "Ajouter à la file d'attente",
  batchTasksAdded: "{count} tâches ajoutées",
  addBatchTasks: "Ajouter des tâches par lot",


  // Subscriptions
  subscribeToAuthor: "S'abonner à l'auteur",
  subscribeToChannel: "S'abonner à la chaîne",
  subscribeConfirmationMessage: "Voulez-vous vous abonner à {author} ?",
  subscribeChannelChoiceMessage:
    "Comment souhaitez-vous vous abonner à cette chaîne ?",
  subscribeChannelChoiceDescription:
    "Choisissez de vous abonner à toutes les vidéos ou à toutes les listes de lecture de cette chaîne. S'abonner à toutes les listes de lecture vous abonnera également aux futures listes de lecture créées par l'auteur.",
  subscribeAllVideos: "S'abonner à toutes les vidéos",
  subscribeAllPlaylists: "S'abonner à toutes les listes de lecture",
  subscribeAllPlaylistsDescription:
    "Cela vous abonnera à toutes les playlists de cette chaîne.",
  subscribeDescription:
    "Le système vérifiera automatiquement les nouvelles vidéos de cet auteur et les téléchargera.",
  checkIntervalMinutes: "Intervalle de vérification (minutes)",
  subscribe: "S'abonner",
  bilibiliAuthors: "Auteurs Bilibili",
  authorSearchHint: "Recherchez des candidats par nom. Saisissez un UID ou une URL de profil Bilibili pour trouver un auteur précis. Les résultats vidéo restent inchangés.",
  authorLookupLabel: "Nom, UID ou URL du profil",
  loadingAuthors: "Recherche des auteurs…",
  noAuthorsFound: "Aucun auteur correspondant.",
  authorSearchFailed: "La recherche des auteurs est indisponible. Réessayez ou utilisez un UID ou une URL de profil. Les résultats vidéo restent disponibles.",
  authorSearchRiskControlled: "Bilibili exige une vérification de sécurité. La recherche des auteurs est donc temporairement indisponible. Essayez de mettre à jour le cookie Bilibili dans les paramètres ou recherchez par UID ou URL de profil.",
  authorSubscriptionStatusFailed: "Impossible de charger les abonnements. Réessayez avant de vous abonner.",
  authorAlreadySubscribed: "Abonné",
  authorSearchPage: "Page {page}",
  subscriptions: "Abonnements",
  allSubscriptions: "Tous les abonnements",
  authorSubscriptions: "Abonnements aux auteurs",
  playlistSubscriptions: "Abonnements aux playlists",
  subscriptionCategories: "Catégories d’abonnement",
  noSubscriptions: "Aucun abonnement pour le moment.",
  noAuthorSubscriptions: "Aucun abonnement à un auteur pour le moment.",
  noPlaylistSubscriptions: "Aucun abonnement à une playlist pour le moment.",
  subscriptionTasksAllCategories: "Les tâches ci-dessous couvrent toutes les catégories d’abonnement.",
  interval: "Intervalle",
  lastCheck: "Dernière vérification",
  nextCheck: "Prochaine vérification",
  editInterval: "Modifier l’intervalle",
  platform: "Plateforme",
  unsubscribe: "Se désabonner",
  confirmUnsubscribe: "Êtes-vous sûr de vouloir vous désabonner de {author} ?",
  subscribedSuccessfully: "Abonné avec succès",
  unsubscribedSuccessfully: "Désabonné avec succès",
  subscriptionUpdated: "Abonnement mis à jour avec succès",
  subscriptionUpdateFailed: "Échec de la mise à jour de l’abonnement",
  subscriptionAlreadyExists: "Vous êtes déjà abonné à cet auteur.",
  minuteShort: "min",
  minutes: "minutes",
  never: "Jamais",
  downloadAllPreviousVideos:
    "Télécharger toutes les vidéos précédentes de cet auteur",
  downloadShorts: "Télécharger Shorts",
  downloadOrder: "Ordre de téléchargement",
  downloadOrderDateDesc: "Date (plus récent d'abord)",
  downloadOrderDateAsc: "Date (plus ancien d'abord)",
  downloadOrderViewsDesc: "Vues (le plus d'abord)",
  downloadOrderViewsAsc: "Vues (le moins d'abord)",
  downloadOrderLargeChannelHint:
    "Les grandes chaînes peuvent prendre plus de temps pour récupérer les métadonnées avant le début du téléchargement.",
  downloadOrderShortsHint:
    "Deux tâches de téléchargement seront créées : une pour les vidéos principales et une pour les Shorts.",
  preparingOrderMetadata: "Preparation des metadonnees d'ordre...",
  selectedDownloadOrder: "Ordre : {order}",
  retryOrderPreparation: "Reessayer la preparation de l'ordre",
  orderPreparationRetryStarted: "Nouvelle tentative de preparation de l'ordre lancee",
  orderPreparationRetryFailed: "Echec de la nouvelle tentative de preparation de l'ordre",
  downloadAllPreviousWarning:
    "Avertissement : Cela téléchargera toutes les vidéos précédentes de cet auteur. Cela peut consommer un espace de stockage important et pourrait déclencher des mécanismes de détection de bots qui peuvent entraîner des interdictions temporaires ou permanentes de la plateforme. Utilisez à vos propres risques.",
  downloadAllPreviousVideosInPlaylists:
    "Télécharger les vidéos précédentes dans les playlists",
  downloadAllPlaylistsWarning:
    "Avertissement : Cela téléchargera toutes les vidéos de toutes les playlists de cette chaîne. Cela peut représenter un grand nombre de vidéos et consommer un espace de stockage important.",
  continuousDownloadTasks: "Tâches de téléchargement continu",
  taskStatusActive: "Actif",
  taskStatusPaused: "En pause",
  taskStatusCompleted: "Terminé",
  taskStatusCancelled: "Annulé",
  downloaded: "Téléchargé",
  cancelTask: "Annuler la tâche",
  confirmCancelTask:
    "Êtes-vous sûr de vouloir annuler la tâche de téléchargement pour {author} ?",
  taskCancelled: "Tâche annulée avec succès",
  deleteTask: "Supprimer la tâche",
  confirmDeleteTask:
    "Êtes-vous sûr de vouloir supprimer l'enregistrement de tâche pour {author} ? Cette action ne peut pas être annulée.",
  taskDeleted: "Tâche supprimée avec succès",
  clearFinishedTasks: "Effacer les tâches terminées",
  tasksCleared: "Tâches terminées effacées avec succès",
  confirmClearFinishedTasks:
    "Êtes-vous sûr de vouloir effacer toutes les tâches terminées (complétées, annulées) ? Cela les supprimera de la liste mais ne supprimera aucun fichier téléchargé.",
  clear: "Effacer",

  // Subscription Retention
  retentionDays: "Suppression automatique après",
  retentionDaysUnit: "jours",
  downloadHistoryRetention: "Rétention de l'historique des téléchargements",
  downloadHistoryRetentionDescription:
    "Supprime automatiquement les entrées terminées de l'historique des téléchargements (réussies, échouées, ignorées) plus anciennes que cette durée. Les entrées des vidéos supprimées et des nouvelles tentatives planifiées sont toujours conservées, et aucune entrée encore nécessaire à la fenêtre de suppression automatique d'un abonnement n'est retirée.",
  downloadHistoryRetentionKeepForever: "Conserver pour toujours",
  backfillIntervalMin: "Attente minimale entre les vidéos",
  backfillIntervalMax: "Attente maximale entre les vidéos",
  backfillIntervalDescription:
    "Les tâches de téléchargement continu attendent une durée aléatoire dans cette plage après chaque vidéo, qu'elle ait été téléchargée ou ait échoué. Deux valeurs identiques donnent une attente fixe, et 0 garde la valeur par défaut d'une seconde. Les vidéos déjà dans la bibliothèque n'entraînent aucune attente et les téléchargements manuels ne sont pas concernés. Chaque tâche attend séparément.",
  backfillPauseAfterFailures:
    "Mettre les tâches en pause après des échecs consécutifs",
  backfillPauseAfterFailuresDescription:
    "Met en pause une tâche de téléchargement continu lorsque ce nombre de vidéos échouent à la suite, et immédiatement lorsque le site limite les requêtes (HTTP 429 ou vérification anti-robot). Les vidéos privées ou réservées aux membres ne comptent pas. « Désactivé » désactive les deux.",
  retentionDaysDisabled: "Désactivé",
  editRetention: "Modifier la suppression automatique",
  retentionDaysHelpTitle: "À propos de la suppression automatique",
  retentionDaysHelpMessage:
    "Quand cette option est définie, MyTube supprime automatiquement les vidéos téléchargées par cet abonnement après le nombre de jours indiqué. Laissez-la désactivée pour conserver les vidéos. Les vidéos encore référencées par un autre abonnement ou un téléchargement manuel sont ignorées.",
  retentionDaysUpdated: "Règle de conservation mise à jour",
  retentionDaysUpdateFailed:
    "Échec de la mise à jour de la règle de conservation",

  // Per-subscription yt-dlp config override (issue #345)
  editYtdlpConfigOverride: "Modifier la surcharge de configuration yt-dlp",
  ytdlpConfigOverrideHelp:
    "Options yt-dlp en texte libre appliquées uniquement à cet abonnement (p. ex. --format bestaudio pour une chaîne audio uniquement). Laissez vide pour utiliser la configuration yt-dlp globale. Les options définies ici remplacent la configuration globale ; ce que vous omettez (proxy, limites de débit) est hérité de celle-ci.",
  ytdlpConfigOverridePlaceholder: "--format bestaudio",
  ytdlpConfigOverrideUpdated: "Surcharge yt-dlp mise à jour",
  ytdlpConfigOverrideUpdateFailed: "Échec de la mise à jour de la surcharge yt-dlp",

  // Per-subscription filename-template override (issue #368)
  subscriptionFilenameTemplate: "Surcharge du modèle de nom de fichier",
  subscriptionFilenameTemplateHelp:
    "Modèle de nom de fichier appliqué uniquement aux téléchargements de cet abonnement. Utilise la même syntaxe et les mêmes variables que Paramètres → Nommage des fichiers. Laisser vide pour utiliser le paramètre global de nommage des fichiers.",
  subscriptionFilenameTemplateInherit:
    "Laisser vide pour hériter du paramètre global de nommage des fichiers.",
  subscriptionFilenameTemplatePlaceholder:
    "{{ source_custom_name }}/{{ title }}.{{ ext }}",
  subscriptionFilenameTemplatePreview: "Aperçu",
  subscriptionFilenameTemplateFutureOnly:
    "Les modifications affectent les téléchargements futurs. Les fichiers existants ne sont pas renommés.",
  editSubscriptionFilenameTemplate: "Modifier la surcharge du modèle de nom de fichier",
  subscriptionFilenameTemplateCustom: "Modèle de nom de fichier personnalisé",
  subscriptionFilenameTemplateUpdated: "Surcharge du modèle de nom de fichier mise à jour",
  subscriptionFilenameTemplateUpdateFailed:
    "Échec de la mise à jour de la surcharge du modèle de nom de fichier",

  // Subscription Pause/Resume
  pause: "Pause",
  resume: "Reprendre",
  pauseSubscription: "Mettre en pause l'abonnement",
  resumeSubscription: "Reprendre l'abonnement",
  pauseTask: "Mettre en pause la tâche",
  resumeTask: "Reprendre la tâche",
  subscriptionPaused: "Abonnement mis en pause",
  subscriptionResumed: "Abonnement repris",
  taskPaused: "Tâche mise en pause",
  taskResumed: "Tâche reprise",
  taskPausedRateLimited:
    "Mise en pause automatique : le site limite les requêtes. Patientez avant de reprendre ; sur YouTube, une limite peut durer une heure.",
  taskPausedConsecutiveFailures:
    "Mise en pause automatique après {count} échecs consécutifs. L'historique des téléchargements en indique les raisons.",
  taskPausedListingFailed:
    "Mise en pause automatique : la suite de la liste de vidéos est vide.",
  taskPausedStalled:
    "Mise en pause au démarrage : aucune progression depuis plus d'une semaine. Reprenez la tâche pour continuer.",
  viaSubscription: "via Abonnement",
  viaContinuousDownload: "via Téléchargement continu",


  // Playlist Subscription
  subscribeToPlaylist: "S'abonner à cette playlist",
  subscribePlaylistDescription:
    "Vérifier automatiquement les nouvelles vidéos ajoutées à cette playlist",
  playlistSubscribedSuccessfully: "Abonnement à la playlist réussi",
  downloadAndSubscribe: "Tout télécharger et s'abonner",
  playlistSubscription: "Playlist",
  // Issue #368.2 — S'abonner uniquement au nouveau contenu / option de téléchargement de l'historique
  subscribeOnlyNewPlaylistVideos:
    "S'abonner uniquement aux nouvelles vidéos",
  subscribeOnlyNewPlaylistVideosHelp:
    "Les vidéos existantes de la playlist ne seront pas mises en file d'attente. MyTube téléchargera les vidéos nouvellement détectées après la création de cet abonnement.",
  downloadExistingPlaylistVideos:
    "Télécharger les vidéos existantes maintenant",
  playlistSubscribedNewOnly:
    "Abonné uniquement aux nouvelles vidéos. Les vidéos existantes n'ont pas été mises en file d'attente.",
  playlistDownloadAndSubscriptionStarted:
    "Téléchargement démarré et playlist abonnée.",
  playlistBaselineFailed:
    "Playlist abonnée, mais le téléchargement des vidéos existantes n'a pas pu démarrer. Les nouvelles vidéos continueront d'être téléchargées automatiquement.",


  // Instruction Page
  instructionSection1Title: "1. Téléchargement et Gestion des Tâches",
  instructionSection1Desc:
    "Ce module comprend l'acquisition de vidéos, les tâches par lots et les fonctions d'importation de fichiers.",
  instructionSection1Sub1: "Téléchargement de Lien :",
  instructionSection1Item1Label: "Téléchargement de Base :",
  instructionSection1Item1Text:
    "Collez des liens de divers sites vidéo dans la zone de saisie pour télécharger directement.",
  instructionSection1Item2Label: "Permissions :",
  instructionSection1Item2Text:
    "Pour les sites nécessitant une adhésion ou une connexion, veuillez d'abord vous connecter au compte correspondant dans un nouvel onglet du navigateur pour acquérir les permissions de téléchargement.",
  instructionSection1Sub2: "Reconnaissance Intelligente :",
  instructionSection1Item3Label: "Abonnement Auteur YouTube :",
  instructionSection1Item3Text:
    "Lorsque le lien collé est la chaîne d'un auteur, le système demandera si vous souhaitez vous abonner. Après l'abonnement, le système peut scanner et télécharger automatiquement les mises à jour de l'auteur à des intervalles définis.",
  instructionSection1Item4Label: "Téléchargement de Collection Bilibili :",
  instructionSection1Item4Text:
    "Lorsque le lien collé est un favori/collection Bilibili, le système demandera si vous souhaitez télécharger tout le contenu de la collection.",
  instructionSection1Sub3:
    "Outils Avancés (Page de Gestion des Téléchargements) :",
  instructionSection1Item5Label: "Ajouter des Tâches par Lots :",
  instructionSection1Item5Text:
    "Prend en charge le collage de plusieurs liens de téléchargement à la fois (un par ligne) pour l'ajout par lots.",
  instructionSection1Item6Label: "Scanner les Fichiers :",
  instructionSection1Item6Text:
    "Recherche automatiquement tous les fichiers dans le répertoire racine de stockage vidéo et les dossiers de premier niveau. Cette fonction convient pour synchroniser les fichiers avec le système après que les administrateurs les ont déposés manuellement dans le backend du serveur.",
  instructionSection1Item7Label: "Télécharger une Vidéo :",
  instructionSection1Item7Text:
    "Prend en charge le téléchargement de fichiers vidéo locaux directement du client vers le serveur.",

  instructionSection2Title: "2. Gestion de la Bibliothèque Vidéo",
  instructionSection2Desc:
    "Maintenir et éditer les ressources vidéo téléchargées ou importées.",
  instructionSection2Sub1: "Suppression de Collection/Vidéo :",
  instructionSection2Text1:
    "Lors de la suppression d'une collection sur la page de gestion, le système offre deux options : supprimer uniquement l'élément de la liste de collection (conserver les fichiers), ou supprimer complètement les fichiers physiques dans la collection.",
  instructionSection2Sub2: "Réparation de Miniature :",
  instructionSection2Text2:
    "Si une vidéo n'a pas de couverture après le téléchargement, cliquez sur le bouton d'actualisation sur la miniature de la vidéo, et le système recapturera la première image de la vidéo comme nouvelle miniature.",

  instructionSection3Title: "3. Paramètres du Système",
  instructionSection3Desc:
    "Configurer les paramètres du système, maintenir les données et étendre les fonctions.",
  instructionSection3Sub1: "Paramètres de Sécurité :",
  instructionSection3Text1:
    "Définissez le mot de passe de connexion du système avant d'activer l'accès. Si vous perdez l'accès, réinitialisez-le avec le script backend reset-password.",
  instructionSection3Sub2: "Gestion des Étiquettes :",
  instructionSection3Text2:
    "Prend en charge l'ajout ou la suppression d'étiquettes de classification vidéo. Remarque : les modifications des étiquettes et des alias sont enregistrées immédiatement ; le bouton \"Enregistrer\" n'est pas nécessaire.",
  instructionSection3Sub3: "Maintenance du Système :",
  instructionSection3Item1Label: "Nettoyer les Fichiers Temporaires :",
  instructionSection3Item1Text:
    "Utilisé pour effacer les fichiers de téléchargement temporaires résiduels causés par des pannes occasionnelles du backend pour libérer de l'espace.",
  instructionSection3Item2Label: "Migration de Base de Données :",
  instructionSection3Item2Text:
    "Conçu pour les utilisateurs des premières versions. Utilisez cette fonction pour migrer les données de JSON vers la nouvelle base de données SQLite. Après une migration réussie, cliquez sur le bouton de suppression pour nettoyer les anciennes données historiques.",
  instructionSection3Sub4: "Services Étendus :",
  instructionSection3Item3Label: "Stockage cloud OpenList :",
  instructionSection3Item3Text:
    "(En Développement) Prend en charge la connexion aux services OpenList déployés par l'utilisateur. Ajoutez la configuration ici pour activer l'intégration du lecteur cloud.",


  // Disclaimer
  disclaimerTitle: "Avis de non-responsabilité",
  disclaimerText:
    "1. Objectif et Restrictions\nCe logiciel (y compris le code et la documentation) est destiné uniquement à l'apprentissage personnel, à la recherche et à l'échange technique. Il est strictement interdit d'utiliser ce logiciel à des fins commerciales ou pour toute activité illégale violant les lois et réglementations locales.\n\n2. Responsabilité\nLe développeur n'a aucune connaissance et aucun contrôle sur la façon dont les utilisateurs utilisent ce logiciel. Toute responsabilité légale, litige ou dommage découlant de l'utilisation illégale ou inappropriée de ce logiciel (y compris, mais sans s'y limiter, la violation du droit d'auteur) sera à la charge exclusive de l'utilisateur. Le développeur n'assume aucune responsabilité directe, indirecte ou conjointe.\n\n3. Modifications et Distribution\nCe projet est open source. Tout individu ou organisation modifiant ou forkant ce code doit se conformer à la licence open source. Important : Si un tiers modifie le code pour contourner ou supprimer les mécanismes d'authentification/sécurité d'origine de l'utilisateur et distribue de telles versions, le modificateur/distributeur porte l'entière responsabilité de toutes les conséquences. Nous déconseillons fortement de contourner ou d'altérer tout mécanisme de vérification de sécurité.\n\n4. Déclaration à But Non Lucratif\nCeci est un projet open source entièrement gratuit. Le développeur n'accepte pas de dons et n'a jamais publié de pages de dons. Le logiciel lui-même ne permet aucun frais et n'offre aucun service payant. Veuillez être vigilant et vous méfier de toute arnaque ou information trompeuse prétendant percevoir des frais au nom de ce projet.",
  history: "Historique",


  // Existing Video Detection
  existingVideoDetected: "Vidéo existante détectée",
  videoAlreadyDownloaded: "Cette vidéo a déjà été téléchargée.",
  viewVideo: "Voir la vidéo",
  previouslyDeletedVideo: "Vidéo précédemment supprimée",
  previouslyDeleted: "Précédemment supprimé",
  videoWasDeleted:
    "Cette vidéo a été précédemment téléchargée mais a été supprimée.",
  downloadAgain: "Télécharger à nouveau",
  downloadedOn: "Téléchargé le",
  editDownloadTime: "Modifier la date d'ajout",
  downloadTimeOffset: "Décalage UTC",
  downloadTimeAutoDeleteWarning: "La suppression automatique après {days} jours est activée. Cette vidéo n’est pas verrouillée ; enregistrer cette date d’ajout antérieure peut entraîner la suppression définitive de la vidéo et de ses fichiers lors d’un nettoyage programmé.",
  addedTime: "Date d'ajout",
  publishDate: "Date de publication",
  editPublishDate: "Modifier la date de publication",
  publishDateUploadHelper: "S’applique à tous les fichiers de cet envoi. Laissez vide pour utiliser la date du jour.",
  publishedOnDate: "Publié le {date}",
  addedOnDate: "Ajouté le {date}",
  deletedOn: "Supprimé le",
  existingVideo: "Vidéo existante",
  skipped: "Ignoré",
  videoSkippedExists: "La vidéo existe déjà, téléchargement ignoré",
  videoSkippedDeleted:
    "La vidéo a été supprimée précédemment, téléchargement ignoré",
  downloading: "Téléchargement...",
  poweredBy: "Propulsé par MyTube",
  changeSettings: "Modifier les paramètres",


  // Sorting
  select: "Sélectionner",
  sort: "Trier",
  sortBy: "Trier par",
  dateDesc: "Date d'ajout (Plus récent)",
  dateAsc: "Date d'ajout (Plus ancien)",
  viewsDesc: "Vues (Décroissant)",
  viewsAsc: "Vues (Croissant)",
  nameAsc: "Nom (A-Z)",
  videoDateDesc: "Date de publication (Plus récent)",
  videoDateAsc: "Date de publication (Plus ancien)",
  random: "Aléatoire",


  // yt-dlp Configuration
  ytDlpConfiguration: "Configuration yt-dlp",
  ytDlpConfigurationDescription:
    "Configurez les options de téléchargement yt-dlp. Voir ",
  ytDlpConfigurationDocs: "documentation",
  ytDlpConfigurationDescriptionEnd: " pour plus d'informations.",
  ytDlpConfigurationPolicyNotice:
    "La configuration brute de yt-dlp est désactivée par la politique de sécurité du déploiement en mode de confiance application.",
  ytDlpVersion: "Version de yt-dlp :",
  ytDlpVersionUnknown: "inconnue",
  ytDlpVersionUnavailable: "yt-dlp n'est pas disponible",
  ytDlpVersionCheckFailed: "Impossible de lire la version de yt-dlp.",
  ytDlpBinaryPath: "Binaire : {path}",
  ytDlpCheckUpdate: "Rechercher des mises à jour",
  ytDlpUpdate: "Mettre à jour yt-dlp",
  ytDlpUpdateAvailable: "Mise à jour disponible : {version}",
  ytDlpUpToDate: "À jour",
  ytDlpUpdateInProgress: "Mise à jour de yt-dlp en cours. Cela peut prendre quelques minutes.",
  ytDlpUpdateSuccess: "yt-dlp a été mis à jour vers {version}.",
  ytDlpUpdateNoChange: "yt-dlp est déjà à la version la plus récente disponible.",
  ytDlpUpdateFailed: "Échec de la mise à jour de yt-dlp.",
  ytDlpUpdateCustomPathNotice:
    "YT_DLP_PATH fixe un binaire précis, MyTube ne peut donc pas le mettre à jour. Mettez-le à jour vous-même ou supprimez YT_DLP_PATH.",
  ytDlpUpdatePolicyNotice:
    "La mise à jour de yt-dlp est désactivée par la politique de sécurité du déploiement en mode de confiance application.",
  mountDirectoriesPolicyNotice:
    "Les répertoires montés nécessitent une confiance administrateur au niveau de l'hôte.",
  customize: "Personnaliser",
  hide: "Masquer",
  reset: "Réinitialiser",
  more: "Plus",
  proxyOnlyApplyToYoutube: "Proxy s'applique uniquement à Youtube",
  proxyBypassHosts: "Contourner le proxy pour ces hôtes",
  proxyBypassHostsHelp:
    "Noms d'hôtes séparés par des virgules que yt-dlp joint directement au lieu de passer par le HTTP_PROXY du conteneur. Les sous-domaines sont inclus automatiquement (surrit.com couvre aussi cdn.surrit.com). Ne s'applique qu'aux téléchargements de yt-dlp ; pour qu'un hôte soit contourné par toutes les requêtes de MyTube, définissez plutôt le NO_PROXY du conteneur. Sans effet si --proxy est défini ci-dessous, car il remplace entièrement le proxy de l'environnement.",
  moveSubtitlesToVideoFolder: "Emplacement des sous-titres",
  moveSubtitlesToVideoFolderOn:
    "Garder les sous-titres dans le dossier de la vidéo",
  moveSubtitlesToVideoFolderDescription:
    "Si activé, les fichiers de sous-titres seront déplacés dans le même dossier que le fichier vidéo. Si désactivé, ils seront déplacés vers le dossier de sous-titres isolé.",
  moveThumbnailsToVideoFolder: "Emplacement des miniatures",
  moveThumbnailsToVideoFolderOn:
    "Garder les miniatures dans le dossier de la vidéo",

  moveThumbnailsToVideoFolderDescription:
    "Si activé, les fichiers de miniatures en taille complète seront déplacés dans le même dossier que le fichier vidéo. Si désactivé, ils seront déplacés dans le dossier d'images isolé. MyTube conserve aussi un petit cache interne d'aperçu sous `images-small/` qui reflète la structure des dossiers de miniatures; il peut être ignoré ou exclu des bibliothèques de serveur multimédia.",
  uploadFilenameMode: "Noms des fichiers mis en ligne",
  uploadFilenameModeOriginal: "Conserver le nom de fichier d'origine",
  uploadFilenameModeDescription:
    "Lorsque cette option est activée, les vidéos mises en ligne conservent leur nom de fichier d'origine. Si un fichier portant ce nom existe déjà, un court identifiant est ajouté, par exemple \"My Video [3f9a2c1b].mp4\". S'applique uniquement aux nouvelles mises en ligne ; les fichiers existants ne sont pas renommés.",
  saveAuthorFilesToCollection:
    "Enregistrer les fichiers de l'auteur dans la collection",
  saveAuthorFilesToCollectionOn: "Activé",
  saveAuthorFilesToCollectionOff: "Désactivé",
  saveAuthorFilesToCollectionDescription:
    "Enregistrer automatiquement les fichiers de l'auteur dans une collection séparée.",
  authorOrganizationMode: "Organisation par auteur",
  authorOrganizationModeDescription:
    "Choisissez si le nom de l'auteur influence les dossiers physiques, les collections logiques ou aucun des deux.",
  authorOrganizationModeRoot: "Conserver dans les dossiers racine",
  authorOrganizationModeRootDescription:
    "Ne créez ni dossier d'auteur ni collection d'auteur. Seules les collections manuelles et de playlist s'appliquent.",
  authorOrganizationModeAuthorFolderOnly: "Dossiers d'auteur uniquement",
  authorOrganizationModeAuthorFolderOnlyDescription:
    "Avec les noms de fichiers legacy, déplacez les fichiers dans des dossiers nommés d'après l'auteur sans lier de collection d'auteur.",
  authorOrganizationModeAuthorCollectionLinked: "Collection d'auteur + dossier",
  authorOrganizationModeAuthorCollectionLinkedDescription:
    "Lie les vidéos à une collection d'auteur. Avec les noms de fichiers legacy, les fichiers sont aussi déplacés dans le dossier de l'auteur.",
  authorOrganizationModeRecommendation:
    "Si vous voulez des dossiers par auteur sans collections d'auteur en double dans MyTube, utilisez Dossiers d'auteur uniquement.",
  authorOrganizationModeTemplateNote:
    "Les dossiers d'auteur s'appliquent maintenant aux préréglages legacy et non legacy. Les sous-dossiers du modèle sont créés dans le dossier de l'auteur quand un mode de dossier auteur est activé.",
  authorOrganizationModeExistingFiles:
    "Ce réglage ne s'applique qu'aux nouveaux téléchargements. Pour déplacer les fichiers existants, enregistrez d'abord les paramètres, puis utilisez le renommage. Il peut aussi sortir des fichiers des dossiers de playlists et de collections.",
  cleanupAuthorCollections: "Nettoyer les collections d'auteur existantes",
  cleanupAuthorCollectionsDescription:
    "Après être passé à Dossiers d'auteur uniquement, supprimez les liens redondants de collections d'auteur pour les vidéos déjà présentes dans une autre collection. Les fichiers sur disque ne sont pas déplacés.",
  cleanupAuthorCollectionsButton: "Supprimer les liens redondants",
  cleanupAuthorCollectionsConfirmTitle: "Supprimer les liens redondants de collections d'auteur",
  cleanupAuthorCollectionsConfirmMessage:
    "Cette action déliera les collections d'auteur des vidéos déjà présentes dans une autre collection. Les collections d'auteur vides seront supprimées. Les fichiers sur disque resteront en place.",
  cleanupAuthorCollectionsSuccess:
    "{links} liens supprimés sur {videos} vidéos. {collections} collections d'auteur vides supprimées.",
  cleanupAuthorCollectionsNothingToDo:
    "Aucun lien redondant de collection d'auteur à nettoyer.",
  cleanupAuthorCollectionsFailed:
    "Échec du nettoyage des collections d'auteur",


  // Cloudflare Tunnel
  cloudflaredTunnel: "Tunnel Cloudflare",
  enableCloudflaredTunnel: "Activer le tunnel Cloudflare",
  cloudflaredToken: "Jeton de tunnel (Optionnel)",
  cloudflaredTokenHelper:
    "Collez votre jeton de tunnel ici, ou laissez vide pour utiliser un Quick Tunnel aléatoire.",
  allowedHosts: "Routes d'Application Publiées",
  allowedHostsHelper:
    "Liste d'hôtes autorisés pour le serveur de développement Vite (séparés par des virgules). Liste blanche de domaines pour Cloudflare Tunnel.",
  allowedHostsRequired:
    "Les Routes d'Application Publiées sont requises lorsqu'un jeton de tunnel est fourni.",
  waitingForUrl: "En attente de l'URL Quick Tunnel...",
  running: "En cours",
  stopped: "Arrêté",
  tunnelId: "ID du Tunnel",
  accountTag: "Tag de compte",
  copied: "Copié !",
  clickToCopy: "Cliquer pour copier",
  quickTunnelWarning:
    "Les URL Quick Tunnel changent à chaque redémarrage du tunnel.",
  managedInDashboard:
    "Le nom d'hôte public est géré dans votre tableau de bord Cloudflare Zero Trust.",


  // Database Export/Import
  exportImportDatabase: "Exporter/Importer la Base de Données",
  exportImportDatabaseDescription:
    "Exportez votre base de données en tant que fichier de sauvegarde ou importez une sauvegarde précédemment exportée. L'importation remplacera les données existantes par les données de sauvegarde.",
  exportDatabase: "Exporter la Base de Données",
  importDatabase: "Importer la Base de Données",
  mergeDatabase: "Fusionner la Base de Données",
  onlyDbFilesAllowed: "Seuls les fichiers .db sont autorisés",
  importDatabaseWarning:
    "Avertissement : L'importation d'une base de données remplacera toutes les données existantes. Assurez-vous d'abord d'exporter votre base de données actuelle en tant que sauvegarde.",
  mergeDatabaseWarning:
    "Fusionnez une autre sauvegarde MyTube dans cette instance. Les enregistrements existants sont conservés et seules les données manquantes du fichier importé sont ajoutées.",
  mergeDatabaseContentsVideos:
    "Les vidéos sont mises en correspondance par URL source et les vidéos existantes sont conservées.",
  mergeDatabaseContentsCollections:
    "Les collections et leurs associations de vidéos sont fusionnées dans les collections du même nom.",
  mergeDatabaseContentsSubscriptions:
    "Les abonnements sont fusionnés par URL d'abonnement et les abonnements existants sont conservés.",
  mergeDatabaseContentsHistory:
    "L'historique des téléchargements et le suivi des téléchargements sont ajoutés si l'entrée n'existe pas déjà.",
  mergeDatabaseContentsTags:
    "Les paramètres de tags sont aussi fusionnés afin que les tags importés restent disponibles dans l'interface.",
  mergeDatabaseKeepsCurrentData:
    "Les paramètres actuels, mots de passe, téléchargements actifs et états d'exécution des tâches ne sont pas remplacés.",
  mergeDatabaseStatisticsNotice:
    "Les statistiques collectées par cette instance restent locales et ne sont pas fusionnées depuis la base de données importée.",
  mergeDatabasePreviewScanning: "Analyse de la base de données téléchargée...",
  mergeDatabasePreviewResults: "Aperçu de la fusion",
  mergeDatabasePreviewConfirmHint:
    "Continuez uniquement si ces totaux correspondent à ce que vous attendez.",
  mergeDatabasePreviewFailed: "Échec de l'analyse de la base de données téléchargée : {error}",
  mergeDatabasePreviewErrorDefault: "Impossible d'analyser la base de données téléchargée.",
  mergeDatabaseMergedCount: "Fusionnés : {count}",
  mergeDatabaseSkippedCount: "Ignorés : {count}",
  mergeDatabasePreviewVideos: "Vidéos",
  mergeDatabasePreviewCollections: "Collections",
  mergeDatabasePreviewCollectionLinks: "Liens de collection",
  mergeDatabasePreviewSubscriptions: "Abonnements",
  mergeDatabasePreviewDownloadHistory: "Historique des téléchargements",
  mergeDatabasePreviewVideoDownloads: "Suivi des téléchargements",
  mergeDatabasePreviewTags: "Tags",
  mergeDatabasePreviewFavoriteCollections: "Collections favorites",
  mergeDatabasePreviewFavoriteAuthors: "Auteurs favoris",
  selectDatabaseFile: "Sélectionner un Fichier de Base de Données",
  databaseExportedSuccess: "Base de données exportée avec succès",
  databaseExportFailed: "Échec de l'exportation de la base de données",
  databaseImportedSuccess:
    "Base de données importée avec succès. Les données existantes ont été remplacées par les données de sauvegarde.",
  databaseImportFailed: "Échec de l'importation de la base de données",
  databaseMergedSuccess:
    "Base de données fusionnée avec succès. Les données existantes ont été conservées et les données manquantes de la sauvegarde ont été ajoutées.",
  databaseMergeFailed: "Échec de la fusion de la base de données",
  cleanupBackupDatabases: "Nettoyer les Bases de Données de Sauvegarde",
  cleanupBackupDatabasesWarning:
    "Avertissement : Cela supprimera définitivement tous les fichiers de base de données de sauvegarde (mytube-backup-*.db.backup) qui ont été créés lors d'importations précédentes. Cette action ne peut pas être annulée. Êtes-vous sûr de vouloir continuer ?",
  backupDatabasesCleanedUp:
    "Bases de données de sauvegarde nettoyées avec succès",

  // Media Integrity Audit
  mediaIntegrityAudit: "Vérification de l'intégrité des médias",
  mediaIntegrityAuditDescription:
    "Vérifie les vidéos déjà présentes dans votre bibliothèque pour détecter les fichiers manquants, tronqués ou illisibles. Rien n'est modifié ; chaque problème s'accompagne d'une correction recommandée, à vous de décider.",
  mediaIntegrityAuditCheckTimeline:
    "Rechercher aussi le contenu manquant au milieu des fichiers (plus lent ; peut prendre plusieurs minutes sur une grande bibliothèque)",
  mediaIntegrityAuditRun: "Lancer la vérification",
  mediaIntegrityAuditRunning:
    "Vérification de votre bibliothèque en cours. Cela peut prendre plusieurs minutes ; vous pouvez changer d'onglet pendant l'exécution.",
  mediaIntegrityAuditTimeout:
    "La vérification a duré plus longtemps que le serveur ne l'autorise pour une seule requête. Elle se poursuit en arrière-plan et mémorise les fichiers déjà traités : relancez-la dans quelques minutes pour reprendre là où elle s'est arrêtée.",
  mediaIntegrityAuditFailed: "La vérification de l'intégrité a échoué.",
  mediaIntegrityAuditSummaryClean:
    "{checked} vidéo(s) vérifiée(s) ; aucun problème trouvé.",
  mediaIntegrityAuditSummaryProblems:
    "{checked} vidéo(s) vérifiée(s) ; {count} nécessitent votre attention.",
  mediaIntegrityAuditTimelineNotChecked:
    "Le contenu manquant au milieu des fichiers n'a pas été vérifié. Cochez l'option ci-dessus pour l'inclure.",
  mediaIntegrityAuditTimelineIncomplete:
    "La vérification du contenu au milieu des fichiers est incertaine pour {count} fichier(s). Examinez-les manuellement ou relancez une analyse interrompue.",
  mediaIntegrityAuditActionRedownload:
    "Recommandé : retélécharger cette vidéo.",
  mediaIntegrityAuditActionRefreshDuration:
    "Recommandé : actualiser la durée enregistrée. Le fichier lui-même semble intact.",
  mediaIntegrityAuditActionManualReview:
    "Recommandé : vérifier ce fichier manuellement.",

  // History Filter
  filterAll: "Tous",
  backupDatabasesCleanupFailed:
    "Échec du nettoyage des bases de données de sauvegarde",
  restoreFromLastBackup: "Restaurer depuis la Dernière Sauvegarde",
  restoreFromLastBackupWarning:
    "Avertissement : Cela restaurera la base de données depuis le dernier fichier de sauvegarde automatique. Toutes les données actuelles seront remplacées par les données de sauvegarde. Cette action ne peut pas être annulée. Êtes-vous sûr de vouloir continuer ?",
  restoreFromLastBackupSuccess:
    "Base de données restaurée avec succès depuis la sauvegarde",
  restoreFromLastBackupFailed: "Échec de la restauration depuis la sauvegarde",
  lastBackupDate: "Date de la dernière sauvegarde",
  noBackupAvailable: "Aucune sauvegarde disponible",
  failedToDownloadVideo:
    "Échec du téléchargement de la vidéo. Veuillez réessayer.",
  failedToDownload: "Échec du téléchargement. Veuillez réessayer.",
  openFolder: "Ouvrir le dossier",
  openInNewTab: "Ouvrir dans un nouvel onglet",
  copyLink: "Copier le lien",
  refresh: "Actualiser",
  showSensitiveContent: "Afficher le contenu sensible",
  hideSensitiveContent: "Masquer le contenu sensible",
  sensitiveContentWarning:
    "Cette vidéo peut contenir du contenu sensible. Cliquez pour voir.",
  soundNone: "Aucun",
  soundBell: "Sonnerie de cloche",
  soundMessage: "Message entrant",
  soundMicrowave: "Son de micro-ondes",
  soundNotification: "Nouvelle notification",
  soundDrop: "Objet tombant dans l'eau",
  soundWater: "Goutte d'eau sur métal",
  videoLoadTimeout:
    "Le chargement de la vidéo prend trop de temps. Veuillez réessayer ou vérifier votre connexion.",
  failedToLoadVideo: "Impossible de charger la vidéo.",
  videoLoadingAborted: "Le chargement de la vidéo a été interrompu.",
  videoLoadNetworkError:
    "Erreur réseau lors du chargement de la vidéo. Veuillez vérifier votre connexion.",
  safariWebmLimitedSupportError:
    "Safari prend en charge le codec WebM/VP9 de manière limitée, surtout pour les vidéos 4K. Veuillez retélécharger la vidéo au format H.264/MP4 pour une meilleure compatibilité avec Safari.",
  safariVideoDecodeError:
    "Erreur de décodage vidéo. Safari ne prend peut-être pas en charge ce codec vidéo. Essayez de retélécharger la vidéo au format H.264/MP4.",
  videoDecodeError:
    "Erreur de décodage vidéo. Le fichier est peut-être corrompu ou utilise un codec non pris en charge.",
  safariVideoFormatNotSupported:
    "Format vidéo non pris en charge par Safari. Safari fonctionne mieux avec les vidéos H.264/MP4. Veuillez retélécharger la vidéo avec le codec H.264 ou essayer un autre navigateur comme Chrome.",
  browserVideoFormatNotSupported:
    "Le format vidéo n'est pas pris en charge par votre navigateur.",

  // Erreurs du middleware de paramètres basé sur les rôles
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
  rssRoleDescription: "visitor n'affiche que les vidéos publiques ; admin inclut aussi les vidéos masquées. Le rôle ne peut pas être modifié après la création.",
  rssFilters: "Filters",
  rssChannelsSelectedAuthorDisabled: "Channel selected - author filter disabled",
  rssDays: "{days} days",

  settingsApiKeyForbidden:
    "L'authentification par clé API ne peut pas accéder aux points de terminaison des paramètres.",
  settingsVisitorAccessRestricted:
    "Rôle visiteur : L'accès à cette ressource est restreint.",
  settingsVisitorWriteRestricted:
    "Rôle visiteur : Les opérations d'écriture ne sont pas autorisées. Accès en lecture seule uniquement.",
  settingsVisitorWriteForbidden:
    "Rôle visiteur : Les opérations d'écriture ne sont pas autorisées.",
  settingsAuthRequired:
    "Authentification requise. Veuillez vous connecter pour accéder à cette ressource.",

  // Filename template
  filenameTemplate: "Nommage des fichiers",
  filenameTemplateDescription:
    "Choisissez comment les fichiers téléchargés sont nommés. Les modes non hérités permettent des structures de dossiers plus adaptées aux media centers.",
  filenamePresetLabel: "Mode de nommage",
  filenamePresetLegacy: "Mode compatible actuel (Titre-Auteur-Année)",
  filenamePresetMediaCenterDateIndex:
    "Centre multimédia – Saison/épisode par date et index",
  filenamePresetMediaCenterPlaylistSeason:
    "Centre multimédia – Saison par playlist, par date",
  filenamePresetChannelYearDateIndex:
    "Chaîne – Saison/Épisode par année et date",
  filenamePresetPlaylistStaticIndex:
    "Playlist – Saison 1 / Épisode par index",
  filenamePresetPlaylistStaticDate:
    "Playlist – Saison 1 / Épisode par date",
  filenamePresetSourceDateFlat: "Source – date puis titre",
  filenamePresetSourceDateId: "Source - date, titre et ID source",
  filenamePresetCustom: "Modèle personnalisé",
  filenameCustomTemplateLabel: "Modèle personnalisé",
  filenameCustomTemplatePlaceholder: "{{ source_collection_name }}/{{ season_by_year__episode_by_date_and_index }} - {{ title }}.{{ ext }}",
  filenamePreviewTitle: "Aperçu",
  filenamePreviewVideo: "Vidéo",
  filenamePreviewThumbnail: "Miniature",
  filenamePreviewSubtitle: "Sous-titre",
  filenamePreviewScenarioChannel: "Chaîne",
  filenamePreviewScenarioPlaylist: "Playlist",
  filenamePreviewScenarioSingle: "Vidéo unique",
  filenameWarningMediaPlaylistIndexUnavailable:
    "media_playlist_index n'est pas disponible pour les sources hors playlist et sera remplacé par 00.",
  filenameWarningSourceCollectionMetadataMayBeEmpty:
    "source_collection_name/id peut être vide pour les téléchargements d'une seule vidéo.",
  filenameWarningIdSourceSemanticsV2:
    "id designe maintenant toujours l'ID video de la plateforme source. Le renommage par lot de la bibliotheque existante utilisait auparavant l'ID de ligne local MyTube. Utilisez local_video_id si vous avez besoin de cette ancienne valeur.",
  filenameValidating: "Validation…",
  filenameValidationError: "Erreur de modèle",
  filenameBatchRenameButton:
    "Renommer les fichiers existants pour qu’ils correspondent au modèle actuel",
  filenameBatchRenameDescription:
    "Renomme tous les fichiers locaux de vidéo, d’image et de sous-titres pour qu’ils correspondent au modèle de nommage actuel affiché ci-dessus. L’enregistrement ne change que la valeur par défaut pour les téléchargements futurs. Les téléchargements sont mis en pause pendant l’opération.",
  filenameBatchRenameDisabledRunning:
    "Une tâche de renommage est déjà en cours.",
  filenameBatchRenameDisabledInvalidTemplate:
    "Corrigez le modèle personnalisé avant de lancer le renommage.",
  filenameBatchRenameConfirmTitle: "Renommer tous les fichiers locaux ?",
  filenameBatchRenameConfirmBody:
    "Cela renommmera tous les fichiers locaux de vidéo, de miniature et de sous-titres pour qu’ils correspondent au modèle de nommage actuel affiché ci-dessus, même si vous n’avez pas encore enregistré les paramètres. L’opération ne peut pas être annulée automatiquement. En cas d’interruption, les fichiers déjà renommés conserveront leur nouveau nom.",
  filenameBatchRenameConfirm: "Démarrer le renommage",
  filenameBatchRenameRunning: "Renommage des fichiers…",
  filenameBatchRenamePaused:
    "Les téléchargements sont en pause pendant le renommage.",
  filenameBatchRenameComplete: "Renommage terminé",
  filenameBatchRenameSummary:
    "{succeeded} renommés, {skipped} ignorés, {failed} échoués.",
  filenameBatchRenameError: "Échec du renommage",
  // Filename template reference (information panel)
  filenameRefInformationTitle: 'Informations',
  filenameRefInfoLiquid:
    'Utilisez la syntaxe Liquid comme {{ title }} pour les alias de nommage MyTube et les champs de métadonnées yt-dlp en un seul mot.',
  filenameRefInfoYtdlp:
    'Utilisez la syntaxe yt-dlp comme %(upload_date>%Y-%m-%d)s ou %(subtitles.en.-1.ext)s pour les dates formatées, les durées et les chemins de métadonnées brutes imbriquées.',
  filenameRefInfoExtension:
    'Le dernier segment du nom de fichier doit se terminer par .{{ ext }}, .%(ext)s ou .%(ext)S.',
  filenameRefInfoFallbacks:
    'source_collection_name/id peut être vide pour les téléchargements de vidéo unique, et media_playlist_index revient à 00 en dehors des sources de liste de lecture.',
  filenameRefSectionCoreTitle: 'Champs principaux',
  filenameRefSectionUploadTitle: 'Espace de noms upload_*',
  filenameRefSectionSourceTitle: 'Espace de noms source_*',
  filenameRefSectionPlaylistTitle: 'Espace de noms de liste de lecture',
  filenameRefSectionSeasonTitle: 'Alias season_*',
  filenameRefSectionStaticTitle: 'Alias static_*',
  filenameRefSectionRawMetadataTitle: 'Métadonnées brutes yt-dlp',
  filenameRefSectionRawMetadataDescription: 'Ces modèles exposent les métadonnées yt-dlp au-delà des alias intégrés.',
  filenameRefItemTitleDesc: 'Titre de la vidéo.',
  filenameRefItemIdDesc: "Alias de l'ID video stable de la plateforme source.",
  filenameRefItemSourceVideoIdDesc: "ID video stable de la plateforme source.",
  filenameRefItemLocalVideoIdDesc: "ID de ligne local MyTube dans la bibliotheque.",
  filenameRefItemDownloadDatetimeDesc: "Instant de telechargement en UTC au format YYYY-MM-DD_HH-MM-SS.",
  filenameRefItemExtDesc: 'Extension de fichier finale sans le point.',
  filenameRefItemUploaderDesc: 'Nom de l\'uploadeur ou de l\'auteur.',
  filenameRefItemChannelDesc: 'Nom de la chaîne, avec repli sur l\'uploadeur.',
  filenameRefItemDurationStringDesc: 'Durée au format HH-MM-SS ou MM-SS.',
  filenameRefItemArtistNameDesc: 'Chaîne de repli style artiste pour le nommage en centre multimédia.',
  filenameRefItemUploadDateDesc: 'Date d\'upload au format AAAAMMJJ.',
  filenameRefItemUploadYyyyMmDdDesc: 'Date d\'upload au format AAAA-MM-JJ.',
  filenameRefItemUploadYearDesc: 'Année d\'upload.',
  filenameRefItemUploadMonthDesc: 'Mois d\'upload.',
  filenameRefItemUploadDayDesc: 'Jour du mois d\'upload.',
  filenameRefItemSourceCustomNameDesc:
    'Nom de source ou d\'abonnement défini par l\'utilisateur. Les téléchargements directs reviennent à l\'uploadeur ou à la chaîne si aucune valeur personnalisée n\'existe.',
  filenameRefItemSourceCollectionNameDesc: 'Nom de la chaîne, liste de lecture ou collection lorsque disponible.',
  filenameRefItemSourceCollectionIdDesc: 'ID de la chaîne, liste de lecture ou collection lorsque disponible.',
  filenameRefItemSourceCollectionTypeDesc: 'L\'un parmi : channel, playlist, single ou unknown.',
  filenameRefItemMediaPlaylistIndexDesc: 'Index de liste de lecture complété à deux chiffres.',
  filenameRefItemSeasonFromDateDesc: 'Année d\'upload.',
  filenameRefItemSeasonEpisodeFromDateDesc: 'Clé d\'épisode basée sur la date.',
  filenameRefItemSeasonEpisodeIndexFromDateDesc:
    'Clé d\'épisode basée sur la date avec suffixe d\'index journalier à deux chiffres.',
  filenameRefItemSeasonByYearEpisodeByDateDesc: 'Dossier de saison plus clé d\'épisode basée sur la date.',
  filenameRefItemSeasonByPlaylistEpisodeByDateDesc:
    "Une saison par playlist avec un numéro d’épisode basé sur la date. Les vidéos hors playlist vont dans la saison de leur année. À placer juste après {{ source_custom_name }}/.",
  filenameRefItemSeasonByYearEpisodeByDateAndIndexDesc:
    'Dossier de saison plus clé d\'épisode basée sur la date avec suffixe d\'index journalier.',
  filenameRefItemStaticSeasonEpisodeByIndexDesc:
    'Dossier Saison 1 plus numéro d\'épisode à deux chiffres selon l\'ordre de la liste de lecture.',
  filenameRefItemStaticSeasonEpisodeByDateDesc: 'Dossier Saison 1 plus clé d\'épisode basée sur la date.',
  filenameRefItemGenericSingleWordDesc:
    'Tout champ de métadonnées yt-dlp en un seul mot peut être référencé avec la syntaxe Liquid s\'il existe dans les métadonnées brutes.',
  filenameRefItemBasicYtdlpDesc:
    'La syntaxe de marqueur de position yt-dlp est prise en charge pour title, id, channel, uploader, upload_date et ext.',
  filenameRefItemFormattedUploadDateDesc: 'Formate upload_date avec le formatage de date yt-dlp.',
  filenameRefItemFormattedDurationDesc: 'Formate la durée avec le formatage de temps yt-dlp.',
  filenameRefItemNestedPathDesc:
    'Lit les chemins de métadonnées brutes imbriquées, y compris les index de tableau, via la syntaxe de marqueur de position yt-dlp.',

  // Statistics
  statisticsTitle: "Statistiques",
  statisticsSection: "Statistiques",
  statisticsHelper: "Les statistiques sont stockées uniquement localement dans MyTube.",
  statisticsEnableLabel: "Activer la collecte de statistiques",
  statisticsRetentionLabel: "Conserver les données d’événements détaillées",
  statisticsRetention90: "90 jours",
  statisticsRetention365: "365 jours",
  statisticsRetentionForever: "Toujours",
  statisticsCaptureSearchTextLabel:
    "Inclure le texte brut des recherches dans les rapports",
  statisticsTrackVisitorLabel: "Suivre l’activité des visiteurs",
  statisticsKeepDataLabel: "Conserver les données lorsque la collecte est désactivée",
  statisticsClear: "Effacer les statistiques collectées",
  statisticsClearConfirm:
    "Effacer toutes les données statistiques collectées ?",
  statisticsClearSuccess: "Données statistiques effacées.",
  statisticsAdminOnly: "Les statistiques sont réservées aux administrateurs.",
  statisticsDisabledNotice:
    "La collecte de statistiques est désactivée. Activez-la dans Paramètres → Avancé → Statistiques.",
  statisticsDisabledKeepVisibleNotice:
    "La collecte de statistiques est désactivée. Les rapports existants restent disponibles jusqu’à leur suppression.",
  statisticsDisabledOpenSettings: "Modifier dans les Paramètres",
  statisticsHealth: "État des statistiques",
  statisticsLastRunAt: "Dernière exécution {date}",
  statisticsWorkerNotRunYet: "Le worker ne s’est pas encore exécuté",
  statisticsDirtyDays: "Jours à recalculer : {count}",
  statisticsSealedDays: "Jours scellés : {count}",
  statisticsLastHourAccepted: "Acceptés sur la dernière heure : {count}",
  statisticsDropped: "Rejetés : {count}",
  statisticsErrors: "Erreurs : {count}",
  statisticsSealedDayDrops: "Rejets sur jours scellés : {count}",
  statisticsCompletedCount: "{count} terminés",
  statisticsFailedCount: "{count} échoués",
  statisticsNotEnoughHistoricalDataYet:
    "Pas encore assez de données historiques",
  statisticsNoData: "Aucune donnée",
  statisticsItem: "Élément",
  statisticsValue: "Valeur",
  statisticsDaysRemaining: "{count} jours",
  statisticsDiskRunwayUnavailable: "Indisponible pour ce mode de stockage",
  statisticsDiskRunwayInsufficientActivity: "Pas assez d’activité récente",
  statisticsFailureBucket_auth_required: "Authentification requise",
  statisticsFailureBucket_source_unavailable: "Source indisponible",
  statisticsFailureBucket_geo_or_network_blocked: "Blocage géographique ou réseau",
  statisticsFailureBucket_extractor_changed: "Extracteur modifié",
  statisticsFailureBucket_filesystem_error: "Erreur du système de fichiers",
  statisticsFailureBucket_cloud_upload_failed: "Échec de l’envoi vers le cloud",
  statisticsFailureBucket_unknown: "Inconnu",
  totalVideos: "Nombre total de vidéos",
  totalStorage: "Stockage total",
  downloadSuccessRate: "Taux de réussite des téléchargements",
  netNewVideos: "Nouvelles vidéos nettes",
  downloadVolume: "Volume des téléchargements",
  watchTime: "Temps de visionnage",
  diskRunway: "Autonomie du disque",
  activeSubscriptions: "Abonnements actifs",
  activeRssTokens: "Jetons RSS actifs",
  watchTimeByDay: "Temps de visionnage par jour",
  completedVsFailedByDay: "Téléchargements réussis vs échoués",
  libraryAdditionsByDay: "Ajouts à la bibliothèque par jour",
  topWatchedVideos: "Vidéos les plus regardées",
  mostProductiveSubscriptions: "Abonnements les plus productifs",
  mostAccessedRssFeeds: "Flux RSS les plus consultés",
  mostCommonFailures: "Catégories d’échec les plus fréquentes",
  largestNeverWatched: "Plus gros éléments jamais regardés",
  last7Days: "7 derniers jours",
  last30Days: "30 derniers jours",
  last90Days: "90 derniers jours",
  last365Days: "365 derniers jours",
  exportCsv: "Exporter en CSV",
  exportJson: "Exporter en JSON",
  recomputeStatistics: "Recalculer",
  favorite: "Favori",
  favoritesEmptyTitle: "Aucun favori pour le moment",
  favoritesEmptySubtitle: "Ajoutez une étoile aux collections et aux auteurs pour les épingler ici.",
  favoriteCollection: "Ajouter la collection aux favoris",
  favoriteAuthor: "Ajouter l’auteur aux favoris",
  unfavorite: "Retirer des favoris",
  favoriteCollections: "Collections favorites",
  favoriteAuthors: "Auteurs favoris",
  topRated: "Les mieux notés",
  topRatedSubtitle: "Vidéos les mieux notées de la bibliothèque",
  featured: "À la une",
  continueWatching: "Reprendre la lecture",
  browseCollections: "Parcourir les collections",
  findAuthors: "Rechercher des auteurs",
  favoritesUpdateFailed: "Impossible de mettre à jour les favoris",
  favoriteUnavailable: "Indisponible",
  favoritesLoadFailed: "Certains favoris n’ont pas pu être chargés",
  stars: "étoiles",
  play: "Lire",
  openCollection: "Ouvrir la collection",

  // Gesture Login (admin only)
  or: "OU",
  gestureLogin: "Connexion par geste",
  loginMethod: "Méthode de connexion",
  loginMethodGesture: "Geste",
  loginMethodPassword: "Mot de passe",
  gestureLoginHelper: "Dessinez un motif 3x3 pour vous connecter en tant qu'administrateur. La connexion par mot de passe reste disponible comme recours après trois gestes incorrects.",
  gestureLoginConvenienceWarning: "Un geste est un confort, pas un remplacement de votre mot de passe. Utilisez HTTPS lorsque c'est possible.",
  gestureLoginPasswordRequired: "Activez et enregistrez d'abord la connexion par mot de passe.",
  gestureLoginSavePrerequisitesFirst: "Enregistrez les réglages de connexion et de mot de passe avant d'activer la connexion par geste.",
  gestureLoginDisablePasswordBlocked: "Désactivez la connexion par geste avant de désactiver la connexion par mot de passe.",
  gestureLoginSetUpTitle: "Configurer la connexion par geste",
  gestureLoginChange: "Modifier le geste",
  gestureLoginChangeTitle: "Modifier le geste",
  gestureLoginSetNew: "Définir un nouveau geste",
  gestureLoginRemoveTitle: "Désactiver la connexion par geste",
  gestureLoginRemoveMessage: "Cela supprime immédiatement le geste enregistré. Cette action est irréversible.",
  gestureLoginRemoveFailed: "La connexion par geste n'a pas pu être supprimée. Veuillez réessayer.",
  gestureLoginStep: "Étape {current} sur {total}",
  gestureLoginDrawInstruction: "Dessinez un geste reliant au moins 3 points.",
  gestureLoginConfirmInstruction: "Dessinez à nouveau le même geste pour confirmer.",
  gestureLoginReleaseInstruction: "Maintenez pour dessiner. Relâchez pour confirmer cette étape.",
  gestureLoginSignInInstruction: "Maintenez pour dessiner ; relâchez pour vous connecter.",
  gestureLoginStepTwoAnnouncement: "Dessinez à nouveau le même geste pour confirmer.",
  gestureLoginMinimumDots: "Dessinez un geste reliant au moins 3 points.",
  gestureLoginMismatch: "Les gestes ne correspondent pas. Recommencez.",
  gestureLoginSaveFailed: "La connexion par geste n'a pas pu être enregistrée. Veuillez réessayer.",
  gestureLoginLockedSettings: "Temporairement verrouillé. Déconnectez-vous et connectez-vous une fois avec le mot de passe administrateur pour la rétablir.",
  gestureLoginLockedPasswordRecovery: "La connexion par geste est verrouillée après 3 tentatives incorrectes. Connectez-vous une fois avec votre mot de passe administrateur pour la rétablir.",
  gestureLoginIncorrectAttemptsRemaining: "Geste incorrect. {count} tentatives restantes.",
  gestureLoginStateUnavailable: "L'état de la connexion par geste n'a pas pu être vérifié, la connexion par mot de passe ne peut donc pas être désactivée pour le moment.",
  gestureLoginUnavailable: "La connexion par geste n'est pas disponible.",
  gestureLoginResetRequired: "Votre geste enregistré ne peut plus être vérifié sur ce serveur. Définissez-en un nouveau.",
  gestureLoginStatusFailed: "Le statut de la connexion par geste n'a pas pu être chargé.",
  gestureLoginRetryStatus: "Réessayer",
  downloadBilibiliDanmaku: "Télécharger les danmaku Bilibili",
  downloadBilibiliDanmakuDescription: "Récupérer les commentaires de la partie actuelle après le téléchargement. Un échec n’affecte pas la vidéo.",
  danmaku: "Danmaku",
  danmakuLoading: "Chargement des danmaku…",
  danmakuReady: "Danmaku prêts",
  danmakuEmpty: "Aucun commentaire pris en charge",
  danmakuNone: "Aucune piste de danmaku",
  danmakuLoadFailed: "Chargement des danmaku impossible",
  danmakuIgnored: "Commentaires ignorés",
  danmakuOperationFailed: "Mise à jour impossible. La piste enregistrée reste disponible.",
  danmakuArea: "Zone d’affichage",
  danmakuAreaFull: "Entière",
  danmakuOpacity: "Opacité",
  danmakuSize: "Taille du texte",
  danmakuSpeed: "Vitesse",
  danmakuOffset: "Décalage (secondes ; positif pour retarder)",
  danmakuExternalNotice: "Les danmaku ne sont pas inclus en incrustation, en diffusion ou dans un lecteur externe.",
  danmakuImport: "Importer un XML Bilibili (8 MiB maximum)",
  danmakuInvalidFile: "Choisissez un XML Bilibili UTF-8 valide de 8 MiB maximum.",
  danmakuReplaceConfirm: "Remplacer la piste actuelle ?",
  danmakuLoad: "Charger les danmaku",
  danmakuRefresh: "Récupérer / réessayer les danmaku Bilibili",
  danmakuDeleteConfirm: "Supprimer la piste enregistrée ?",
  danmakuDelete: "Supprimer les danmaku",

  // Player quality (variants)
  quality: "Qualité",
  qualityOriginal: "Original",
  qualityGenerate: "Générer…",
  qualityGenerating: "Génération {progress} %",
  qualityQueued: "En attente",
  qualityGenerateFailed: "Échec",
  qualityRetry: "Réessayer",
  qualityCancelGeneration: "Annuler la génération",
  qualityDeleteVariant: "Supprimer ce fichier",
  qualityGenerateSection: "Générer une qualité inférieure",
  qualityGenerateTitle: "Générer une version {quality} ?",
  qualityGenerateDescription: "Le fichier {source} actuel sera converti en {quality} (MP4).",
  qualityGenerateEstimate: "Occupe environ {size} ; le fichier original n'est pas modifié",
  qualityGenerateBackground: "La conversion se fait en arrière-plan, vous pouvez continuer à regarder",
  qualityGenerateDuration: "La vidéo dure {duration} ; la conversion peut prendre de quelques minutes à un quart d'heure",
  qualityGenerateConfirm: "Générer",
  qualityInsufficientSpace: "Espace libre insuffisant (au moins {required} nécessaires, {free} restants)",
  qualityGenerated: "{quality} est prête",
  qualitySwitch: "Changer",
  qualityStallSuggestion: "La lecture se bloque régulièrement. Passer en {quality} ?",
  qualityVariantUnavailable: "Le fichier {quality} est indisponible ; retour à l'original",
  qualityUnavailableCloud: "Pas encore disponible pour les vidéos dans le cloud",
  qualityUnavailableMount: "Pas encore disponible pour les dossiers montés",
  qualityUnavailableFfmpeg: "ffmpeg est introuvable",
  qualityUnavailableSourceMissing: "Le fichier original est introuvable",
  qualityUnavailableResolution: "La résolution d'origine est inconnue",
  qualityUnavailableNotLocal: "Uniquement pour les vidéos stockées sur ce serveur",
  qualityBusyRenaming: "Des fichiers sont en cours de renommage ; réessayez dans un instant",
  qualityGenerateRequestFailed: "Impossible de lancer la génération en {quality}",
  qualityDeleteFailed: "Impossible de supprimer le fichier {quality}",
  qualityCancelFailed: "Impossible d’annuler la génération de {quality}",
  qualityAdded: "Ajoutée",
  qualityMayNotPlay: "Peut ne pas être lue dans ce navigateur",
  qualityAddedUnplayable: "Impossible de lire la version {quality} ajoutée ; retour à l'original",
  videoSourcesTitle: "Versions de la vidéo",
  videoSourcesDescription: "Ajoutez d'autres fichiers de cette vidéo, par exemple avec une autre résolution ou un autre codec. Ils sont proposés dans le menu de qualité du lecteur. Re-télécharger la vidéo les conserve ; supprimer la vidéo les supprime aussi.",
  videoSourcesEmpty: "Aucune version ajoutée",
  videoSourcesAdd: "Ajouter une version",
  videoSourcesChecking: "Vérification du fichier...",
  videoSourcesAdded: "Version ajoutée",
  videoSourcesRemove: "Retirer la version",
  videoSourcesRemoveConfirm: "Supprimer « {name} » du serveur ? Cette action est irréversible.",
  videoSourcesMissing: "Fichier manquant",
  videoSourcesDurationDiffers: "La durée diffère de celle de l'original",
  videoSourcesInvalid: "Ce fichier n'est pas une vidéo prise en charge",
  videoSourcesExists: "Ce fichier a déjà été ajouté",
  videoSourcesAddFailed: "Impossible d'ajouter la version",
  videoSourcesRemoveFailed: "Impossible de retirer la version",

  // Multi-instance federation
  federationTitle: "Bibliothèque multi-instance",
  federationDescription: "Reliez plusieurs serveurs MyTube : autorisez d’autres instances à lire cette bibliothèque et lisez les leurs depuis ici.",
  federationHelpToggle: "Comment ça marche",
  federationHelpStepsTitle: "Pour commencer",
  federationHelpStep1: "Sur l’instance dont vous voulez partager les vidéos, choisissez « {action} » dans « {section} » et copiez la clé. Elle n’est affichée qu’une seule fois.",
  federationHelpStep2: "Sur l’instance depuis laquelle vous regardez, choisissez « {action} » dans « {section} », puis saisissez l’adresse de l’autre instance et la clé. Utilisez une adresse que ce serveur peut joindre, comme son adresse sur le réseau local.",
  federationHelpStep3: "Ses vidéos sont synchronisées ici environ toutes les minutes et apparaissent dans votre médiathèque, avec leur instance d’origine indiquée.",
  federationHelpNotesTitle: "Bon à savoir",
  federationHelpNoteOwner: "Les vidéos des autres instances ne sont montrées qu’aux administrateurs. Si « {setting} » est désactivé, toute personne qui peut ouvrir cette instance les voit. Elles sont en lecture seule ici : modifiez-les, notez-les ou supprimez-les sur leur propre instance.",
  federationHelpNoteNetwork: "Les deux instances doivent utiliser une version de MyTube qui inclut cette fonction. Les adresses du réseau local peuvent utiliser http ; celles sur Internet doivent utiliser https.",
  federationHelpNoteBackup: "Sauvegardez avec la base de données la clé qui protège les clés d’accès enregistrées : la valeur de MYTUBE_FEDERATION_KEY si vous l’avez définie, sinon federation.key dans le répertoire de données. Sans elle, les clés enregistrées des instances connectées ne peuvent pas être lues.",
  federationHelpGuide: "Lire le guide complet",
  federationThisInstance: "Cette instance",
  federationInstanceId: "ID d’instance",
  federationCopy: "Copier",
  federationResetIdentity: "Réinitialiser l’identité",
  federationResetIdentityTitle: "Réinitialiser l’identité de cette instance ?",
  federationResetIdentityMessage: "Uniquement pour une copie d’un autre déploiement qui reste en service. Cette instance reçoit un nouvel ID et toutes les clés d’accès qu’elle a émises sont révoquées ; les autres instances auront besoin de nouvelles clés.",
  federationResetIdentityDone: "Identité réinitialisée ; {count} clés d’accès révoquées",
  federationTokensTitle: "Accès pour d’autres instances",
  federationTokensDescription: "Émettez une clé d’accès pour un autre serveur MyTube afin qu’il puisse lire cette bibliothèque. Chaque clé ne sert qu’à une seule instance.",
  federationCreateToken: "Émettre une clé d’accès",
  federationNoTokens: "Aucune clé d’accès émise pour l’instant.",
  federationTokenLabel: "Libellé",
  federationTokenScopes: "Autorisations",
  federationScopeLibrary: "Parcourir la bibliothèque",
  federationScopeMedia: "Lire les médias",
  federationVisibility: "Vidéos masquées",
  federationVisibilityPublic: "Vidéos visibles uniquement",
  federationVisibilityOwner: "Inclut les vidéos masquées",
  federationExpiry: "Expiration",
  federationExpiryDays: "Dans {days} jours",
  federationTokenStatusActive: "Active",
  federationTokenStatusSuspended: "En attente de confirmation",
  federationTokenStatusExpired: "Expirée",
  federationTokenStatusRevoked: "Révoquée",
  federationTokenBoundTo: "Utilisée par l’instance {instanceId}",
  federationTokenUnused: "Pas encore utilisée",
  federationTokenLastUsed: "dernière utilisation {time}",
  federationTokenSuspendedHint: "Cette clé est revenue avec une restauration de la base de données. Reprenez-la si elle doit rester valide, sinon remplacez-la.",
  federationRotate: "Remplacer la clé",
  federationRotateConfirm: "Remplacer cette clé d’accès ? La clé actuelle cesse de fonctionner immédiatement ; transmettez la nouvelle à l’autre instance.",
  federationRevoke: "Révoquer",
  federationRevokeConfirm: "Révoquer cette clé d’accès ? L’autre instance perd l’accès immédiatement.",
  federationDeleteTokenConfirm: "Supprimer cette clé d’accès ? Elle cesse de fonctionner immédiatement et ne peut pas être restaurée.",
  federationCredentialTitle: "Copiez la clé d’accès maintenant",
  federationCredentialWarning: "La clé n’est affichée qu’une seule fois. Collez-la dans les paramètres de l’autre instance.",
  federationCredentialCopied: "Clé d’accès copiée",
  federationCopyFailed: "Impossible de copier. Sélectionnez le texte et copiez-le manuellement.",
  federationFromInstance: "Depuis {name}",
  federationItemStale: "{name} était injoignable lors de la dernière synchronisation ; ces informations peuvent être obsolètes.",
  federationItemOffline: "{name} ne répond pas pour le moment ; cette vidéo ne peut pas être lue.",
  federationPeersTitle: "Instances connectées",
  federationPeersDescription: "Connectez-vous à un autre serveur MyTube avec une clé d’accès qu’il a émise. Ses vidéos sont synchronisées ici et, pour l’instant, vous seul pouvez les voir.",
  federationAddPeer: "Connecter une instance",
  federationNoPeers: "Aucune instance connectée pour l’instant.",
  federationPeerUrl: "Adresse",
  federationPeerUrlHint: "Une adresse que ce serveur peut joindre, par exemple http://192.168.1.20:5556. Les requêtes partent de ce serveur, pas de votre navigateur. Les adresses sur Internet doivent utiliser https.",
  federationPeerCredential: "Clé d’accès",
  federationPeerAdded: "Instance connectée ; synchronisation en cours",
  federationPeerStatusPending: "En attente de synchronisation",
  federationPeerStatusOk: "Synchronisée",
  federationPeerStatusError: "Échec de la synchronisation ; affichage des dernières vidéos synchronisées",
  federationPeerStatusCredentialRejected: "Clé d’accès refusée",
  federationPeerStatusCredentialMissing: "Clé d’accès indisponible",
  federationPeerStatusIdentityMismatch: "Une autre instance à cette adresse",
  federationPeerStatusIncompatible: "Mise à jour nécessaire",
  federationPeerDisabled: "Désactivée",
  federationPeerLan: "Réseau local",
  federationPeerEnabled: "Activée",
  federationPeerLastSync: "dernière synchronisation {time}",
  federationPeerNeverSynced: "jamais synchronisée",
  federationSyncNow: "Synchroniser maintenant",
  federationSyncDone: "{name} synchronisée",
  federationSyncFailed: "Échec de la synchronisation de {name} : {error}",
  federationReplaceCredential: "Remplacer la clé d’accès",
  federationReplaceCredentialDone: "Clé d’accès remplacée ; synchronisation en cours",
  federationRemovePeerConfirm: "Retirer {name} ? Les vidéos synchronisées depuis {name} sont retirées d’ici ; rien n’est supprimé sur {name}.",
  federationRemovePeerDone: "{name} et {count} vidéos synchronisées retirées",
  federationActionFailed: "Échec de l’action : {error}",
  federationLoadError: "Impossible de charger les paramètres multi-instance.",

};
