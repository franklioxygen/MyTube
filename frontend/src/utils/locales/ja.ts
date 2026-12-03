export const ja = {
  // Author avatar management
  authorAvatarSourceFetch: "配信元から再取得",
  authorAvatarSourceChannel: "配信元チャンネル",
  authorAvatarSourceUnavailable: "チャンネルのアドレスがありません。ローカル画像を選択してください。",
  authorAvatarSourceError: "アバターを取得できませんでした。現在の画像は変更されていません。接続、Cookie、プラットフォーム設定を確認してください。",
  authorAvatarSourcePreview: "取得した画像のプレビューです。保存すると変更されます。既定に戻すと元のキャッシュが使われます。",
  authorAvatarSourceHint: "取得のみでは変更されません。保存すると適用されます。",
  authorAvatarTitle: "作者のアバター",
  authorAvatarChange: "アバターを変更",
  authorAvatarSet: "アバターを設定",
  authorAvatarScope: "「{author}」の {count} 本の動画に適用されます。",
  authorAvatarMultipleSources: "この作者グループには複数の配信元があります。すべてに適用されます。",
  authorAvatarMove: "ドラッグまたは矢印キーで切り抜き位置を調整します。",
  authorAvatarZoom: "ズーム",
  authorAvatarCenter: "中央に戻す",
  authorAvatarSmall: "小さい画像のため、ぼやける場合があります。",
  authorAvatarCustom: "カスタムアバター",
  authorAvatarAuto: "自動取得したアバター",
  authorAvatarNone: "アバター未設定",
  authorAvatarRestoring: "既定のアバターを選択しました。保存して適用します。",
  authorAvatarRestore: "既定に戻す",
  authorAvatarSave: "アバターを保存",
  authorAvatarSaved: "作者のアバターを保存しました",
  authorAvatarLoadError: "作者情報を読み込めません。",
  authorAvatarSaveError: "保存を確認できませんでした。現在の状態を再読み込みしました。再試行できます。",
  authorAvatarFormatHint: "JPEG・PNG・WebP · 最大 5 MiB · 静止画のみ",
  authorAvatarFormatError: "5 MiB 以下の有効な JPEG・PNG・WebP 静止画を選択してください。",
  authorAvatarDimensionsError: "各辺 8192 ピクセル以下、合計 1600 万画素以下にしてください。",
  authorAvatarUploadHint: "個別に保存され、この作者のすべての動画に適用されます。",
  authorAvatarNewAuthor: "新しい作者",
  authorAvatarPending: "プレビュー — 保存して適用",

  // Bulk video organization
  bulkInvalidVideos: "選択した {count} 本の動画の保存済みタグが破損しています。動画は変更されていません。これらを除外して続行するか、修復して再試行してください。",
  bulkRemoveInvalid: "タグが破損した動画を除外",
  bulkRequestNotSent: "リクエストを送信できませんでした。動画は変更されていません。再試行してください。",
  bulkSelectVideos: "動画を選択",
  bulkExitSelection: "選択を終了",
  bulkSelectedCount: "{count} 件選択中",
  bulkSelectPage: "すべて",
  bulkSelectPageDescription: "このページの動画をすべて選択",
  bulkSelectResults: "検索結果をすべて選択（{count}）",
  bulkClearSelection: "解除",
  bulkSelectionLimit: "Select up to 500 videos. Narrow the filter or select videos individually.",
  bulkTagsTitle: "Add tags to {count} videos",
  bulkTagsHint: "Existing tags are preserved. Only the selected tags will be added.",
  bulkTagsValidation: "Add 1–20 tags, up to 80 characters each. Press Enter to add a tag.",
  bulkCollectionTitle: "Add {count} videos to a collection",
  bulkCollectionHint: "Existing collection memberships and video file locations are preserved.",
  bulkExistingCollection: "既存のコレクション",
  bulkNewCollection: "新しいコレクション",
  bulkCollectionNameHint: "1–200 characters; no filesystem-reserved characters.",
  bulkAddToCollection: "コレクションに追加",
  bulkSelectVideo: "{title} を選択",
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
  autoDelete: "自動削除",
  autoDeleteDescription:
    "ダウンロードした動画が、ライブラリに追加されてから指定した日数を過ぎると自動的に削除します。既定ではオフです。個別の動画をロックして保護できます。",
  autoDeleteInterval: "削除するまでの日数",
  autoDeleteIntervalHelp: "これより古い動画は完全に削除されます。",
  autoDeleteIntervalError: "整数の日数を入力してください（1–3650）。",
  autoDeleteHowItWorks: "自動削除の仕組み",
  autoDeleteHowItWorksScan: "毎日 03:00（サーバー時刻）に MyTube がライブラリをスキャンします。",
  autoDeleteHowItWorksDelete:
    "上記の期間より前にライブラリに追加された動画は完全に削除されます。ファイル・サムネイル・字幕が削除され、ダウンロード履歴と追跡は削除済みとしてマークされます。手動で削除した場合とまったく同じです。（「追加」とは動画の元のアップロード日ではなく、MyTube に入った時点を指します。）",
  autoDeleteHowItWorksLock:
    "ロックした動画（プレーヤーおよび動画カードのロックボタン）は、どれだけ古くても、いかなる自動ルールでも自動削除されません。新しいダウンロードはロック解除の状態で始まります。",
  autoDeleteHowItWorksDisable:
    "これをオフにすると、ライブラリ全体の自動削除ポリシーが直ちに停止し、実行中のスキャンも次の動画ごとの安全チェック時に停止します。サブスクリプション個別の保持ポリシーは、ロックされていない動画を引き続き削除できます。すべての自動ルールから保護するには動画をロックしてください。",
  autoDeleteHowItWorksDowntime:
    "サーバーが 03:00 に停止していた場合、スキャンは次回起動後まもなく実行されます。",
  lockVideo: "ロック（自動削除から保護）",
  unlockVideo: "ロック解除（自動削除を許可）",
  videoLocked: "動画をロックしました — 自動削除から保護されます",
  videoUnlocked: "動画のロックを解除しました",
  manage: "管理",
  settings: "設定",
  logout: "ログアウト",
  pleaseEnterUrlOrSearchTerm: "動画のURLまたは検索語を入力してください",
  unexpectedErrorOccurred:
    "予期しないエラーが発生しました。もう一度お試しください。",
  uploadVideo: "動画をアップロード",
  enterUrlOrSearchTerm: "動画のURLまたは検索語を入力",
  enterSearchTerm: "検索語を入力",
  manageVideos: "動画の管理",
  instruction: "説明書",


  // Home
  pasteUrl: "動画またはコレクションのURLを貼り付け",
  download: "ダウンロード",
  search: "検索",
  recentDownloads: "最近のダウンロード",
  noDownloads: "ダウンロードはまだありません",
  downloadStarted: "ダウンロードを開始しました",
  downloadFailed: "ダウンロードに失敗しました",
  downloadSuccess: "ダウンロードが正常に開始されました",
  downloadAudioOnly: "音声のみをダウンロード",
  downloadAudioOnlyHint: "音声トラックのみを保存します（映像なし）。",
  audioFormat: "音声フォーマット",
  audioFormatM4a: "M4A",
  audioFormatMp3: "MP3",
  audioFormatOpus: "Opus",
  confirmDownloadAllPlaylists:
    "このチャンネルのすべての再生リストをダウンロードしますか？これにより、再生リストごとにコレクションが作成されます。",
  downloadAll: "すべてダウンロード",
  loadingVideos: "動画を読み込み中...",
  searchResultsFor: "検索結果:",
  fromYourLibrary: "ライブラリから",
  noMatchingVideos: "ライブラリに一致する動画はありません。",
  fromYouTube: "YouTubeから",
  loadingYouTubeResults: "YouTubeの結果を読み込み中...",
  noYouTubeResults: "YouTubeの結果が見つかりません",
  fromBilibili: "Bilibiliから",
  loadingBilibiliResults: "Bilibiliの結果を読み込み中...",
  noBilibiliResults: "Bilibiliの結果が見つかりません",
  bilibiliSearchFailed: "Bilibili の動画検索に失敗しました。再試行するか、ネットワークとプロキシの設定を確認してください。他の検索結果は引き続き利用できます。",
  bilibiliSearchRiskControlled: "Bilibili によるセキュリティ確認のため、動画検索を一時的に利用できません。設定で Bilibili の Cookie を更新してから再試行してください。他の検索結果は引き続き利用できます。",
  noVideosYet:
    "動画はまだありません。動画のURLを送信して最初の動画をダウンロードしましょう！",
  views: "回視聴",


  // Settings
  general: "一般",
  security: "セキュリティ",
  videoDefaults: "動画プレーヤーのデフォルト",
  downloadSettings: "ダウンロード設定",

  // Settings Categories
  interfaceDisplay: "インターフェースと表示",
  videoPlayback: "動画再生",
  downloadsFiles: "ダウンロードとファイル",
  libraryStorage: "ライブラリとストレージ",
  securityAccess: "セキュリティとアクセス",
  integrationsAdvanced: "連携と詳細設定",
  fileOrganization: "ファイル整理",
  language: "言語",
  websiteName: "ウェブサイト名",
  websiteNameHelper: "{current}/{max} 文字 (デフォルト: {default})",
  theme: "テーマ",
  themeLight: "常にライト",
  themeDark: "常にダーク",
  themeSystem: "システムに合わせる",
  showThemeButtonInHeader: "ヘッダーにテーマボタンを表示",
  showAudioDownloadButton: "音声ダウンロードボタンを表示",
  tmdbApiKey: "TMDB APIキー",
  tmdbApiKeyHelper:
    "映画/TV番組のメタデータとポスターを取得するためのTheMovieDB APIキー。https://www.themoviedb.org/settings/api でキーを取得してください",
  testTmdbCredential: "認証情報をテスト",
  tmdbCredentialMissing: "まず TMDB の認証情報を入力してください。",
  tmdbCredentialValid: "TMDB の認証情報は有効です。",
  tmdbCredentialTestFailed: "TMDB の認証情報のテストに失敗しました。",
  tmdbCredentialValidApiKey: "TMDB API キーは有効です。",
  tmdbCredentialValidReadAccessToken:
    "TMDB Read Access Token は有効です。",
  tmdbCredentialInvalid:
    "TMDB の認証情報が無効です。有効な API キーまたは Read Access Token か確認してください。",
  tmdbCredentialRequestFailed:
    "TMDB に接続できませんでした。しばらくしてから再試行してください。",
  mountDirectories: "マウントディレクトリ",
  mountDirectoriesPlaceholder:
    "マウントディレクトリを入力してください（1行に1つ）\n例：\n/mnt/media1\n/mnt/media2",
  mountDirectoriesHelper:
    "ビデオファイルが保存されているマウントディレクトリを入力してください。1行に1つのディレクトリ",
  mountDirectoriesEmptyError:
    "少なくとも1つのマウントディレクトリを入力してください",
  infiniteScroll: "無限スクロール",
  infiniteScrollDisabled: "無限スクロールが有効な場合は無効",
  maxVideoColumns: "最大ビデオ列数 (ホームページ)",
  videoColumns: "ビデオ列数 (ホームページ)",
  columnsCount: "{count} 列",
  enableLogin: "ログイン保護を有効にする",
  allowPasswordLogin: "パスワードログインを許可",
  allowPasswordLoginHelper:
    "無効にすると、パスワードログインは利用できません。パスワードログインを無効にするには、少なくとも1つのパスキーが必要です。",
  allowPasswordLoginHttpsOnlyHelper:
    "パスワードログインを無効にするには、このページを HTTPS または localhost で開いてください。パスキーのみのログインには安全なオリジンが必要です。",
  allowResetPassword: "パスワードリセットを許可",
  allowResetPasswordHelper:
    "無効にすると、ログインページにパスワードリセットボタンが表示されず、パスワードリセットAPIがブロックされます。",
  enableApiKeyAuth: "APIキー認証を有効にする",
  apiKeyAuthHelper:
    "有効にすると、ログインセッションなしでX-API-Keyを使用してAPIリクエストを承認できます。",
  apiKey: "APIキー",
  refreshApiKey: "更新",
  refreshApiKeyTitle: "APIキーを更新",
  refreshApiKeyConfirm: "新しいAPIキーを生成すると、現在のキーは無効になります。古いキーを使用しているすべてのクライアントは、保存後に更新する必要があります。",
  copyApiKey: "コピー",
  apiKeySaveHint: "設定を保存して、APIキーの変更を適用します。",
  apiKeyCopied: "APIキーをクリップボードにコピーしました",
  apiKeyCopyFailed: "APIキーのコピーに失敗しました。手動でコピーしてください。",
  password: "パスワード",
  enterPassword: "パスワードを入力",
  togglePasswordVisibility: "パスワードの表示切り替え",
  passwordHelper:
    "現在のパスワードを維持する場合は空欄にし、変更する場合は入力してください",
  passwordSetHelper:
    "アプリケーションにアクセスするためのパスワードを設定します",
  autoPlay: "読み込み時に動画を自動再生",
  autoLoop: "動画の自動ループ",
  maxConcurrent: "最大同時ダウンロード数",
  maxConcurrentDescription:
    "通常のダウンロードや継続的なサブスクリプションタスクを含む、同時ダウンロード数を制限します。",
  autoRetry: "自動再試行",
  autoRetryDescription:
    "失敗したダウンロードを一定時間後に自動で再スケジュールします。",
  retryTimes: "再試行回数",
  retryTimesDescription:
    "失敗したタスクをシステムが何回再試行するかを選択します。",
  retryInterval: "再試行間隔",
  retryIntervalDescription:
    "失敗したタスクを再試行するまでにシステムが待機する時間を選択します。",
  dontSkipDeletedVideo: "削除された動画をスキップしない",
  dontSkipDeletedVideoDescription:
    "有効にすると、削除されたステータスの動画はスキップされず、自動的に再ダウンロードされます。",
  mediaServerExportMode: "メディアサーバー用サイドカー出力",
  mediaServerExportModeDescription:
    "Emby、Jellyfin、Plex 向けに、Kodi 互換の NFO サイドカーと画像エイリアスを動画の横に書き出します。シリーズ名とシーズン構成を含む命名プリセットで最も効果的です。",
  mediaServerExportModeOff: "オフ",
  mediaServerExportModeNfo: "NFO サイドカーを書き出す",
  mediaServerExportModeNfoAndSourceJson:
    "NFO + ソースメタデータ JSON を書き出す",
  mediaServerExportModeOffDescription:
    "Do not generate new sidecars for future downloads. You can still clean up files that MyTube generated earlier.",
  mediaServerExportCleanupHint:
    "Current mode only cleans up previously generated sidecar files and will not generate new ones.",
  mediaServerExportRecommendedLayoutWarning:
    "現在のファイル名レイアウトのプレビューは、まだ TV ライブラリ向けではありません。Emby、Jellyfin、Plex では、シリーズフォルダと Season XX サブフォルダ構成が最適です。",
  mediaServerExportRebuild: "メディアサーバー用サイドカーを再構築",
  mediaServerExportRebuildConfirmTitle:
    "メディアサーバー用サイドカーを再構築しますか？",
  mediaServerExportRebuildConfirmBody:
    "既存のローカル動画に対して、MyTube 管理下の NFO、ソース JSON、画像サイドカーファイルを書き直します。生成済みサイドカーへの手動編集は上書きされる場合があります。",
  mediaServerExportRebuildError:
    "メディアサーバー用サイドカーの再構築に失敗しました。",
  mediaServerExportRebuildRunning:
    "メディアサーバー用サイドカーを再構築中",
  mediaServerExportRebuildComplete:
    "メディアサーバー用サイドカーの再構築が完了しました",
  mediaServerExportRebuildSummary:
    "{succeeded} 件更新、{skipped} 件スキップ、{failed} 件失敗。",
  mediaServerExportRebuildDisabledOff:
    "サイドカーを再構築する前に NFO 出力モードを選択してください。",
  mediaServerExportRebuildDisabledRunning:
    "メディアサーバー用サイドカーの再構築はすでに実行中です。",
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
    "孤立した付属ファイルも {count} 件削除しました。",
  mediaServerExportActiveDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are active.",
  mediaServerExportQueuedDownloadsError:
    "Cannot run media server sidecar maintenance while downloads are queued.",
  mediaServerExportUnsupportedModeError:
    "The selected media server export mode is not supported.",
  mediaServerExportCleanupUnsupportedModeError:
    "This server version does not support cleanup while media server sidecar export is off.",
  liveTranslation: "ライブ音声翻訳",
  liveTranslationDescription: "現在の動画の音声を Gemini ライブ翻訳にストリーミングし、翻訳された音声とライブ字幕を再生します。有効にすると、動画の音声が Google の Gemini API に送信されます。",
  enableLiveTranslation: "ライブ音声翻訳を有効にする",
  liveTranslationOriginalAudioWithSubtitles: "原音声と翻訳字幕",
  liveTranslationOriginalAudioWithSubtitlesDescription:
    "動画の原音声を維持し、翻訳された音声を再生せずに翻訳字幕を表示します。",
  liveTranslationApiKey: "Gemini API キー",
  liveTranslationApiKeyConfigured: "API キーが設定されています",
  liveTranslationApiKeyReplaceHelper: "API キーが設定されています。新しいキーを入力すると置き換えられます。空欄のままにすると現在のキーが保持されます。",
  liveTranslationClearApiKey: "キーを消去",
  liveTranslationModel: "ライブ翻訳モデル",
  liveTranslationSourceLanguage: "ソース言語",
  liveTranslationTargetLanguage: "ターゲット言語",
  liveTranslationSourceAuto: "自動検出",
  liveTranslationTargetRequired: "ターゲット言語が必要です。",
  liveTranslationSettingsSaved: "ライブ翻訳の設定を保存しました。",
  liveTranslationDocumentation: "Gemini ライブ翻訳ドキュメント",
  liveTranslate: "ライブ翻訳",
  stopLiveTranslation: "ライブ翻訳を停止",
  liveTranslationConnecting: "接続中…",
  liveTranslationTranslatingTo: "{language}に翻訳中",
  liveTranslationPaused: "一時停止中",
  liveTranslationRetry: "再試行",
  liveTranslationUnavailable: "ライブ翻訳は現在利用できません。",
  liveTranslationUnsupportedBrowser: "このブラウザはライブ翻訳に対応していません。",
  liveTranslationInsecureContext: "ライブ翻訳には安全な接続（HTTPS または localhost）が必要です。",
  liveTranslationAudioCaptureBlocked: "この動画の音声ソースではライブ翻訳を利用できません。",
  liveTranslationAdminRequiredPlayer: "ライブ翻訳には管理者アカウントが必要です。",
  liveTranslationApiKeyMissingPlayer: "ライブ翻訳が設定されていません。設定で Gemini API キーを追加してください。",
  liveTranslationErrorGeneric: "ライブ翻訳でエラーが発生しました。もう一度お試しください。",
  liveTranslationErrorRequiresNormalSpeed: "ライブ翻訳には 1 倍速の再生が必要です。",
  liveTranslationErrorTicket: "ライブ翻訳セッションを開始できませんでした。もう一度お試しください。",
  liveTranslationErrorCaptureFailed: "この動画の音声を取得できませんでした。",
  liveTranslationErrorConnection: "翻訳サービスに接続できませんでした。もう一度お試しください。",
  liveTranslationErrorWebSocket: "ライブ翻訳の接続を確立できませんでした。このサイトがリバースプロキシの背後にある場合は、/api/live-translation/ws の WebSocket（Upgrade）リクエストを転送するように設定してください。",
  liveTranslationErrorRateLimited: "翻訳サービスが混雑しています。しばらくしてからお試しください。",
  liveTranslationErrorSessionTimeout: "ライブ翻訳セッションが時間制限に達しました。再開できます。",
  liveTranslationErrorTooManySessions: "アクティブなライブ翻訳セッションが多すぎます。しばらくしてからお試しください。",
  preferredAudioLanguage: "優先オーディオ言語",
  preferredAudioLanguageDescription:
    "利用可能な場合、YouTubeのマルチストリームオーディオでこの言語が優先されます。",
  preferredAudioLanguageDefault: "デフォルト",
  preferredAudioLanguage_en: "英語",
  preferredAudioLanguage_zh: "中国語",
  preferredAudioLanguage_ja: "日本語",
  preferredAudioLanguage_ko: "韓国語",
  preferredAudioLanguage_es: "スペイン語",
  preferredAudioLanguage_fr: "フランス語",
  preferredAudioLanguage_de: "ドイツ語",
  preferredAudioLanguage_pt: "ポルトガル語",
  preferredAudioLanguage_ru: "ロシア語",
  preferredAudioLanguage_ar: "アラビア語",
  preferredAudioLanguage_hi: "ヒンディー語",
  preferredAudioLanguage_it: "イタリア語",
  preferredAudioLanguage_nl: "オランダ語",
  preferredAudioLanguage_pl: "ポーランド語",
  preferredAudioLanguage_tr: "トルコ語",
  preferredAudioLanguage_vi: "ベトナム語",
  preferredVideoResolution: "優先する動画解像度",
  preferredVideoResolutionDescription: "ダウンロード時に上限とする解像度を指定します。yt-dlp はこの高さ以下で最良のストリームを選ぶため、コレクション内のエピソードが不揃いに低解像度へ落ちるのを防げます。カスタム yt-dlp 設定が優先されます。",
  preferredVideoResolutionAuto: "自動（利用可能な最高画質）",
  preferredVideoResolutionStrict: "解像度の上限を厳密に適用",
  preferredVideoResolutionStrictDescription: "オンにすると、上限以下のストリームがないエピソードは、より高い解像度でダウンロードせずに失敗します。オフのままにすると、解像度は緩やかな優先指定として扱われます。",
  defaultVideoCodec: "ダウンロード形式プリセット",
  defaultVideoCodecDescription:
    "新しいダウンロードの既定の形式動作を選びます。自動は MyTube の高画質既定値を使います。互換性重視は H.264 動画と MP4/M4A 出力を優先します。画質重視は VP9/WebM を優先します。これはフォールバック付きの優先設定で、カスタム yt-dlp 形式設定がある場合は上書きされます。",
  defaultVideoCodecDefault: "自動 (MyTube 既定)",
  defaultVideoCodec_h264: "互換性重視 (H.264 / MP4)",
  defaultVideoCodec_h265: "詳細: H.265 (HEVC / MP4)",
  defaultVideoCodec_av1: "詳細: AV1 (MP4)",
  defaultVideoCodec_vp9: "画質重視 (VP9 / WebM)",
  preferredVideoContainer: "最終コンテナ",
  preferredVideoContainerDescription:
    "yt-dlp がストリームを結合した後に保存ファイルへ使うコンテナを選びます。自動はプリセットの動作を維持し、最も安全です。MP4/WebM は選択したコーデックプリセットと合わせてください。MKV は混在コーデックやメディアサーバーに向いていますが、ブラウザーで直接再生できない場合があります。カスタム yt-dlp merge-output-format がある場合はこの設定を上書きします。",
  preferredVideoContainer_auto: "自動 (プリセットに合わせる)",
  preferredVideoContainer_mp4: "MP4",
  preferredVideoContainer_webm: "WebM",
  preferredVideoContainer_mkv: "MKV",
  saveSettings: "設定を保存",
  saving: "保存中...",
  backToManage: "管理に戻る",
  settingsSaved: "設定が正常に保存されました",
  settingsFailed: "設定の保存に失敗しました",
  debugMode: "デバッグモード",
  debugModeDescription:
    "コンソールメッセージを表示または非表示にします（更新が必要）",
  telegramNotifications: "Telegram 機能",
  telegramNotificationsDescription:
    "Telegram Botでリンクをダウンロードキューに追加するか、ダウンロード完了通知を受け取ります。",
  telegramEnabled: "Telegram 機能を有効にする",
  telegramBotToken: "ボットトークン",
  telegramBotTokenHelper: "Telegramで @BotFather からボットを作成してトークンを取得してください。",
  telegramChatId: "チャットID",
  telegramChatIdHelper: "Telegramで @RawDataBot にメッセージを送ってチャットIDを取得してください。",
  telegramDownloadEnabled: "Telegramリンクのダウンロードを許可",
  telegramNotifyOnSuccess: "成功時に通知",
  telegramNotifyOnFail: "失敗時に通知",
  twitchSubscriptions: "Twitch サブスクリプション",
  twitchClientId: "Twitch クライアント ID",
  twitchClientSecret: "Twitch クライアントシークレット",
  twitchSubscriptionCredentialsHelper:
    "Twitch クライアント認証情報は任意です。未設定でも MyTube は yt-dlp のベストエフォート監視にフォールバックしますが、設定した方がチャンネル判定はより安定します。",
  twitchSubscriptionDescription:
    "MyTube はこの Twitch チャンネルに新しい VOD が公開されたかを確認し、Twitch で公開された後にダウンロードします。",
  twitchSubscriptionCredentialsMissing:
    "Twitch の購読に失敗しました。クライアント認証情報は必須ではありませんが、より安定したチャンネル購読のため設定を推奨します。",
  twitchSubscriptionVodsOnly:
    "MyTube は Twitch の VOD が公開された後にダウンロードします。このバージョンにはライブ配信の録画機能は含まれていません。",
  twitchClientHelpLink: "Twitch Client ID と Secret の取得方法",
  twitchClientHelpTitle: "Twitch Client ID と Secret を取得する",
  twitchClientHelpIntro:
    "まず Twitch Developer Console で Twitch アプリケーションを作成する必要があります。",
  twitchClientHelpStep1:
    "Twitch Developer Console を開き、Twitch アカウントでサインインします。",
  twitchClientHelpStep2: "MyTube 用の新しいアプリケーションを作成します。",
  twitchClientHelpStep3:
    "OAuth Redirect URL を設定します。サーバー側の購読だけに使う場合は、http://localhost のような値でも問題ありません。",
  twitchClientHelpStep4:
    "アプリ作成後、アプリ詳細ページから Client ID をコピーします。",
  twitchClientHelpStep5:
    "Client Secret を生成または表示し、その 2 つの値を MyTube の設定に貼り付けます。",
  twitchClientHelpSecurity:
    "Client Secret は公開せず、スクリーンショットや公開ページで共有しないでください。",
  twitchDeveloperConsole: "Twitch Developer Console",
  twitchDeveloperDocs: "Twitch 開発者ドキュメント",
  telegramTestButton: "テストメッセージを送信",
  telegramTestSuccess: "テストメッセージの送信に成功しました！",
  telegramTestFailed: "テスト失敗：{error}",
  telegramTestMissingFields: "ボットトークンとチャットIDを先に入力してください。",
  pauseOnFocusLoss: "ウィンドウがフォーカスを失ったときに動画を一時停止",
  // SponsorBlock (issue #555)
  sponsorBlockTitle: "SponsorBlock",
  sponsorBlockDescription: "YouTube 動画の再生中に、SponsorBlock のコミュニティデータを使ってスポンサー紹介などの区間をスキップします。サーバーが sponsor.ajay.app に問い合わせ、送信するのは動画 ID のハッシュ値の先頭 4 文字だけで、yt-dlp 設定で YouTube に使うプロキシを経由します。ダウンロード済みのファイルは変更しません。区間データ: SponsorBlock（CC BY-NC-SA 4.0）。",
  sponsorBlockEnable: "再生中に SponsorBlock の区間をスキップする（YouTube のみ）",
  sponsorBlockBilibiliDescription: "Bilibili 動画の区間は、別のコミュニティプロジェクト BilibiliSponsorBlock のデータを使います。サーバーが bsbsb.top に問い合わせ、送信するのは BV ID のハッシュ値の先頭 4 文字だけで、yt-dlp 設定で Bilibili に使うプロキシを経由します。区間がある動画では、ファイルが動画のどのパートかを Bilibili に一度問い合わせ、ほかのパートの区間を使わないようにします。下のカテゴリ設定は YouTube と共通です。",
  sponsorBlockBilibiliEnable: "再生中に BilibiliSponsorBlock の区間をスキップする（Bilibili のみ）",
  sponsorBlockModeAuto: "自動でスキップ",
  sponsorBlockModeManual: "スキップボタンを表示",
  sponsorBlockModeOff: "オフ",
  sponsorBlockCategorySponsor: "スポンサー",
  sponsorBlockCategorySponsorDescription: "有料のプロモーション、紹介、直接の広告。",
  sponsorBlockCategorySelfpromo: "無償 / 自己宣伝",
  sponsorBlockCategorySelfpromoDescription: "グッズ、寄付、Patreon、他チャンネルの紹介など。",
  sponsorBlockCategoryInteraction: "インタラクションの呼びかけ",
  sponsorBlockCategoryInteractionDescription: "高評価、チャンネル登録、フォローの呼びかけ。",
  sponsorBlockCategoryIntro: "イントロ",
  sponsorBlockCategoryIntroDescription: "内容のないイントロ映像、間、オープニング。",
  sponsorBlockCategoryOutro: "アウトロ / 終了画面",
  sponsorBlockCategoryOutroDescription: "クレジット、終了画面、締めくくりの部分。",
  sponsorBlockCategoryPreview: "プレビュー / 振り返り",
  sponsorBlockCategoryPreviewDescription: "前回の振り返りや、この後の内容の予告。",
  sponsorBlockCategoryHook: "フック / 挨拶",
  sponsorBlockCategoryHookDescription: "冒頭のナレーション付き予告、挨拶や別れの言葉。YouTube 動画のみ。",
  sponsorBlockCategoryMusicOfftopic: "音楽以外の部分",
  sponsorBlockCategoryMusicOfftopicDescription: "ミュージックビデオのうち曲ではない部分。",
  sponsorBlockCategoryFiller: "余談 / 脱線",
  sponsorBlockCategoryFillerDescription: "動画の理解に必要のない脱線や冗談。非常に積極的で、見たい部分までスキップすることがあります。",
  sponsorBlockSkipped: "スキップしました: {category}",
  sponsorBlockUndo: "元に戻す",
  sponsorBlockSkip: "{category}をスキップ",
  sponsorBlockAutoSkipOn: "このデバイスでは SponsorBlock の自動スキップがオンです",
  sponsorBlockAutoSkipOff: "このデバイスでは SponsorBlock の自動スキップがオフです",
  sponsorBlockDurationMismatch: "区間がこのファイルの長さと一致しないため（ダウンロード時にカットされた可能性があります）、何もスキップしません。",
  sponsorBlockAttribution: "区間データ提供: SponsorBlock",
  sponsorBlockBilibiliAttribution: "区間データ提供: BilibiliSponsorBlock",
  playFromBeginning: "常に最初からビデオを再開する",
  seekControls: "シーク操作",
  seekControlsDescription:
    "短・中・長のシークボタンで移動する時間を設定します。左右の矢印キーは短い間隔を使用します。",
  seekShortInterval: "短い間隔",
  seekMediumInterval: "中間の間隔",
  seekLongInterval: "長い間隔",
  seekDurationUnit: "単位",
  seekUnitSeconds: "秒",
  seekUnitMinutes: "分",
  seekUnitHours: "時間",
  seekIntervalRangeError: "1秒から1時間までの整数の時間を入力してください。",
  seekIntervalOrderError:
    "短い間隔は中間より短く、中間は長い間隔より短くしてください。",
  resetSeekIntervals: "シーク間隔をリセット",
  seekBackwardBy: "{duration} 戻る",
  seekForwardBy: "{duration} 進む",
  seekDurationSecond: "{count} 秒",
  seekDurationSeconds: "{count} 秒",
  seekDurationMinute: "{count} 分",
  seekDurationMinutes: "{count} 分",
  seekDurationHour: "{count} 時間",
  seekDurationHours: "{count} 時間",
  tagsManagement: "タグ管理",
  newTag: "新しいタグ",
  selectTags: "タグを選択",
  tags: "タグ",
  noTagsAvailable: "利用可能なタグはありません",
  addTag: "タグを追加",
  addTags: "タグを追加",
  failedToSaveTags: "タグの保存に失敗しました",
  renameTag: "タグ名を変更",
  confirmRenameTag: "変更",
  tagRenamedSuccess: "タグ名が正常に変更されました",
  tagRenameFailed: "タグ名の変更に失敗しました",
  tagConflictCaseInsensitive:
    "同じ名前のタグが既に存在します（タグは大文字小文字を区別しません）。",
  renameTagDescription:
    "タグ名を変更すると、現在このタグを使用しているすべての動画が検証され、更新されます。",
  enterNewTagName: "タグ '{tag}' の新しい名前を入力してください",
  autoTagsFromSource: "ダウンロード時に動画の配信元からタグを取得",
  autoTagsFromSourceDescription:
    "配信元（YouTube、Bilibili など）のタグを動画ページに薄い表示で候補として表示します。クリックして追加するまでタグの絞り込みには表示されません。有効化後にダウンロードまたは再ダウンロードした動画にのみ適用されます。",
  searchAutoTags: "検索時に候補タグも対象にする",
  searchAutoTagsDescription:
    "ライブラリ検索で、動画ページに表示される配信元の候補タグにも一致させます。タグの絞り込み、RSS、おすすめは引き続き自分で付けたタグだけを使います。",
  tagAliases: "タグの別名",
  tagAliasesDescription: "配信元のタグが別名と一致すると、代わりに対応するタグを候補として表示します。タグ名を変更すると、元の名前がここに自動で追加されます。",
  tagAlias: "別名",
  tagAliasTarget: "タグ",
  noTagAliases: "別名はまだありません",
  tagAliasInvalid: "この別名は追加できません。別名は自分自身を指せず、同じ名前を別名と対象タグの両方には使えません。",
  autoTagPromoteHint: "配信元からの候補タグです。クリックするとタグとして追加します。",
  autoTagSourceHint: "配信元からの候補タグ",
  promoteAllAutoTags: "すべてタグとして追加",

  // Database
  database: "データベース",
  migrateDataDescription:
    "レガシーJSONファイルから新しいSQLiteデータベースにデータを移行します。この操作は複数回実行しても安全です（重複はスキップされます）。",
  migrateDataButton: "JSONからデータを移行",
  scanFiles: "ファイルをスキャン",
  scanFilesSuccess: "スキャン完了。{count} 個の新しい動画が追加されました。",
  scanFilesDeleted: " {count} 個の不足ファイルが削除されました。",
  scanFilesFailed: "スキャンに失敗しました",
  scanAlreadyRunning: "スキャンが既に実行中です。完了までお待ちください。",
  scanMountDirectoriesSuccess:
    "マウントディレクトリのスキャンが完了しました。{addedCount} 個の新しい動画が追加されました。{deletedCount} 個の不足動画が削除されました。",
  subscribePlaylistsSuccess:
    "{count} 個のプレイリスト{plural}の購読に成功しました。",
  subscribePlaylistsSkipped:
    "{count} 個のプレイリスト{plural}{wasWere}既に購読されています。",
  subscribePlaylistsErrors: "{count} 個のエラー{plural}が発生しました。",
  subscribePlaylistsNoNew: "新しいプレイリストは購読されませんでした。",
  playlistsWatcher: "プレイリスト監視",
  scanFilesConfirmMessage:
    "システムはビデオパスのルートフォルダをスキャンします。新しいファイルが追加され、不足しているビデオファイルはシステムから削除されます。",
  scanning: "スキャン中...",
  migrateConfirmation:
    "データを移行してもよろしいですか？これには時間がかかる場合があります。",
  migrationResults: "移行結果",
  migrationReport: "移行レポート",
  migrationSuccess: "移行が完了しました。詳細はアラートを確認してください。",
  migrationNoData: "移行は終了しましたが、データが見つかりませんでした。",
  migrationFailed: "移行に失敗しました",
  migrationWarnings: "警告",
  migrationErrors: "エラー",
  itemsMigrated: "項目が移行されました",
  fileNotFound: "ファイルが見つかりません:",
  noDataFilesFound:
    "移行するデータファイルが見つかりませんでした。ボリュームマッピングを確認してください。",
  removeLegacyData: "レガシーデータを削除",
  removeLegacyDataDescription:
    "古いJSONファイル（videos.json、collections.jsonなど）を削除してディスク容量を解放します。データが正常に移行されたことを確認した後にのみ実行してください。",
  removeLegacyDataConfirmTitle: "レガシーデータを削除しますか？",
  removeLegacyDataConfirmMessage:
    "レガシーJSONデータファイルを削除してもよろしいですか？この操作は元に戻せません。",
  legacyDataDeleted: "レガシーデータが正常に削除されました。",
  legacyDataDeleteFailed: "レガシーデータの削除に失敗しました",
  deleteLegacyDataButton: "レガシーデータを削除",
  cleanupTempFiles: "一時ファイルをクリーンアップ",
  cleanupTempFilesDescription:
    "アップロードディレクトリからすべての一時ダウンロードファイル（.ytdl、.part）を削除します。不完全またはキャンセルされたダウンロードのディスク容量を解放するのに役立ちます。",
  cleanupTempFilesConfirmTitle: "一時ファイルをクリーンアップしますか？",
  cleanupTempFilesConfirmMessage:
    "これにより、アップロードディレクトリ内のすべての.ytdlおよび.partファイルが永久に削除されます。続行する前に、アクティブなダウンロードがないことを確認してください。",


  // Task Hooks
  taskHooks: "タスクフック",
  taskHooksDescription:
    "タスクライフサイクルの特定のポイントでカスタムシェルコマンドを実行します。利用可能な環境変数: MYTUBE_TASK_ID, MYTUBE_TASK_TITLE, MYTUBE_SOURCE_URL, MYTUBE_VIDEO_PATH。",
  taskHooksWarning:
    "警告: コマンドはサーバーの権限で実行されます。注意して使用してください。",
  deploymentSecurityTitle: "デプロイのセキュリティモデル",
  deploymentSecurityLoading:
    "デプロイのセキュリティポリシーを読み込み中です。ポリシーが利用可能になるまで、制限付き機能は非表示のままになります。",
  deploymentSecurityDetails: "詳細",
  deploymentSecurityDetailsTitle: "デプロイのセキュリティ詳細",
  deploymentSecurityCapabilityFeature: "機能 / 能力",
  deploymentSecurityClose: "閉じる",
  adminTrustLevelLabel: "管理者の信頼レベル",
  adminTrustLevelApplication: "アプリケーション",
  adminTrustLevelContainer: "コンテナ",
  adminTrustLevelHost: "ホスト",
  adminTrustLevelApplicationDescription:
    "管理者はアプリケーション層でのみ信頼されます。",
  adminTrustLevelContainerDescription:
    "管理者はバックエンドまたはコンテナプロセスレベルの操作に対して信頼されます。",
  adminTrustLevelHostDescription:
    "管理者はホストスコープの管理操作に対して信頼されます。",
  deploymentSecurityStandardAppManagement:
    "標準的なアプリ管理（動画、コレクション、タグ、ログイン、バックアップ）",
  deploymentSecurityTaskHooksCapability:
    "タスクフックのアップロード / 削除 / 実行",
  deploymentSecurityRawYtDlpConfigTextArea:
    "生の yt-dlp 設定テキストエリア",
  deploymentSecurityFullRawYtDlpFlagPassthrough:
    "生の yt-dlp フラグの完全な透過",
  deploymentSecurityMountDirectorySettingsPersistence:
    "マウントディレクトリ設定の永続化",
  deploymentSecurityScanMountDirectories:
    "設定済みのマウントディレクトリ内のファイルをスキャン",
  deploymentSecurityFutureHostPathMaintenanceFeatures:
    "将来のホストパスメンテナンス機能",
  deploymentSecurityConfigurationTitle: "設定方法",
  deploymentSecurityConfigurationValuesNote:
    "MYTUBE_ADMIN_TRUST_LEVEL に application、container、host のいずれかを設定します。未設定または無効な値の場合は container にフォールバックします。",
  deploymentSecurityDockerConfigTitle: "Docker / Docker Compose",
  deploymentSecurityDockerConfigDescription:
    "サービスの environment で MYTUBE_ADMIN_TRUST_LEVEL を設定します。必要に応じて application を container または host に置き換えてください。",
  deploymentSecurityDockerPermissionsNote:
    "v1.9.0 より前に作成した bind mount 構成をアップグレードする場合は、ホスト側の uploads と data ディレクトリを uid/gid 1000（`node`）で書き込み可能にしてください。これにより、root 所有の uploads/images-small ディレクトリが原因でサムネイル生成やスキャンが EACCES で失敗する問題も解消できます。",
  deploymentSecurityLocalConfigTitle: "ローカルでソースコードを実行",
  deploymentSecurityLocalConfigDescription:
    "MyTube を起動する前に MYTUBE_ADMIN_TRUST_LEVEL を export するか、npm run dev 実行時にインライン指定してください。",
  deploymentSecurityLocalEnvFileNote:
    "同じ行を backend/.env に書くこともできます。",
  taskHooksPolicyNotice:
    "application 信頼モードでは、タスクフックはデプロイのセキュリティポリシーにより無効化されます。",
  hookTaskBeforeStart: "タスク開始前",
  hookTaskBeforeStartHelper: "ダウンロードが始まる前に実行されます。",
  hookTaskSuccess: "タスク成功",
  hookTaskSuccessHelper:
    "ダウンロード成功後、クラウドアップロード/削除の前に実行されます（完了を待ちます）。",
  hookTaskFail: "タスク失敗",
  hookTaskFailHelper: "タスクが失敗したときに実行されます。",
  hookTaskCancel: "タスクキャンセル",
  hookTaskCancelHelper: "タスクが手動でキャンセルされたときに実行されます。",
  found: "見つかりました",
  notFound: "未設定",
  deleteHook: "フックスクリプトを削除",
  confirmDeleteHook: "このフックスクリプトを削除してもよろしいですか？",
  uploadHook: "アップロード .sh",
  enterPasswordToUploadHook:
    "このフック・スクリプトをアップロードするにはパスワードを入力してください。",
  riskCommandDetected:
    "危険なコマンドが検出されました: {command}。アップロードは拒否されました。",
  cleanupTempFilesActiveDownloads:
    "ダウンロードがアクティブな間はクリーンアップできません。すべてのダウンロードが完了するまで待つか、キャンセルしてください。",
  itemsPerPage: "1ページあたりの項目数",
  itemsPerPageHelper: "1ページに表示する動画の数 (デフォルト: 12)",
  showYoutubeSearch: "YouTube検索結果を表示",
  showBilibiliSearch: "Bilibili検索結果を表示",
  defaultSort: "デフォルトの動画並べ替え方法",
  showTagsOnThumbnail: "サムネイルにタグを表示",
  playSoundOnTaskComplete: "タスク完了時に音を再生",
  soundSuccess: "成功音",
  visitorModeReadOnly: "ビジターモード：読み取り専用",
  visitorModeUrlRestricted: "ビジターはURLを処理できません",
  visitorUser: "ビジターユーザー",
  enableVisitorUser: "ビジターユーザーを有効にする",
  visitorUserHelper:
    "読み取り専用アクセス権を持つ別のビジターアカウントを有効にします。ビジターはコンテンツを閲覧できますが、変更することはできません。",
  visitorPassword: "ビジターパスワード",
  visitorPasswordHelper: "ビジターアカウントのパスワードを設定します。",
  visitorPasswordSetHelper:
    "パスワードが設定されています。変更しない場合は空欄にしてください。",
  visitorAccounts: "ビジターアカウント",
  addVisitorUser: "ビジターユーザーを追加",
  editVisitorUser: "ビジターユーザーを編集",
  username: "ユーザー名",
  userStatus: "状態",
  userEnabled: "有効",
  userDisabled: "無効",
  userLastLogin: "最終ログイン",
  userNeverLoggedIn: "未ログイン",
  userActions: "操作",
  enableUser: "有効にする",
  disableUser: "無効にする",
  deleteUser: "削除",
  setNewPassword: "新しいパスワードを設定",
  generatePassword: "生成",
  copyPassword: "コピー",
  passwordCopied: "パスワードをクリップボードにコピーしました",
  userCreated: "ビジターユーザーを作成しました",
  userUpdated: "ビジターユーザーを更新しました",
  userDeleted: "ビジターユーザーを削除しました",
  userDeleteConfirm: "アカウントが削除され、このユーザーは直ちにログアウトされます。この操作は元に戻せません。",
  userDisableConfirm: "無効にすると、このユーザーはすべての端末からログアウトされます。後で再度有効にできます。",
  userPasswordChangeWarning: "パスワードを変更すると、このユーザーはすべての端末からログアウトされます。",
  userUsernameInvalid: "ユーザー名は3～32文字で、英数字、ドット、ハイフン、アンダースコアのみ使用できます。",
  userUsernameReserved: "このユーザー名は予約されています。",
  userUsernameTaken: "このユーザー名は既に使用されています。",
  userPasswordInvalid: "パスワードは6～128文字にしてください。",
  userEnabledInvalid: "有効状態の値が無効です。",
  userNotFound: "ユーザーが見つかりません。",
  userEmptyPatch: "更新する内容がありません。",
  noVisitorUsers: "ビジターアカウントはまだありません。",
  legacySharedUserTooltip: "共有ビジターパスワードから移行されました",
  visitorUsersImmediateHint: "アカウントの変更は即時に適用され、設定の保存は不要です。",
  visitorLoginHint: "以前の共有パスワードを使用していた場合、ユーザー名は「visitor」です。",
  incorrectUsernameOrPassword: "ユーザー名またはパスワードが正しくありません",
  cleanupTempFilesSuccess: "{count}個の一時ファイルを正常に削除しました。",
  cleanupTempFilesFailed: "一時ファイルのクリーンアップに失敗しました",


  // Cookie Settings
  cookieSettings: "Cookie設定",
  cookieUploadDescription:
    'YouTubeのボットチェックを通過し、Bilibiliの字幕ダウンロードを有効にするためにcookies.txtをアップロードしてください。ファイルは自動的にcookies.txtにリネームされます。(例："Get cookies.txt LOCALLY" 拡張機能を使用してクッキーをエクスポート)',
  uploadCookies: "Cookieをアップロード",
  onlyTxtFilesAllowed: ".txtファイルのみ許可されています",
  cookiesUploadedSuccess: "Cookieが正常にアップロードされました",
  cookiesUploadFailed: "Cookiesのアップロードに失敗しました",
  cookiesFound: "cookies.txtが見つかりました",
  cookiesNotFound: "cookies.txtが見つかりません",
  deleteCookies: "Cookiesを削除",
  confirmDeleteCookies:
    "cookiesファイルを削除してもよろしいですか？年齢制限のある動画やメンバー限定動画のダウンロードに影響する可能性があります。",
  cookiesDeletedSuccess: "Cookiesが正常に削除されました",
  cookiesDeleteFailed: "Cookiesの削除に失敗しました",
  youtubeCookiesMayHaveExpired:
    "YouTubeにダウンロードを拒否されました（HTTP 403）。YouTubeのCookieが失効している可能性があります。再アップロードしてください。",


  // Cloud Drive
  cloudDriveSettings: "クラウドストレージ (OpenList)",
  cloudDriveDescription:
    "クラウドストレージ(Alist)に動画を自動アップロードし、クラウド内の新しいファイルをスキャンします。アップロード成功後、ローカルファイルは削除されます。",
  enableAutoSave: "クラウド同期を有効化",
  apiUrl: "API URL",
  apiUrlHelper: "例: https://your-alist-instance.com/api/fs/put",
  token: "トークン",
  publicUrl: "公開URL",
  publicUrlHelper:
    "ファイルにアクセスするための公開ドメイン（例: https://your-cloudflare-tunnel-domain.com）。設定されている場合、ファイルアクセスにはAPI URLの代わりにこれが使用されます。",
  uploadPath: "アップロードパス",
  cloudDrivePathHelper:
    "クラウドドライブ内のディレクトリパス、例: /mytube-uploads",
  scanPaths: "スキャンパス",
  scanPathsHelper:
    "1行に1つのパスを入力してください。これらのパスから動画がスキャンされます。空の場合はアップロードパスが使用されます。例：\n/a/映画\n/b/ドキュメンタリー",
  cloudDriveNote:
    "この機能を有効にすると、新しくダウンロードされた動画は自動的にクラウドストレージにアップロードされ、ローカルファイルは削除されます。動画はプロキシ経由でクラウドストレージから再生されます。",
  cloudScanAdded: "クラウドから追加",
  testing: "テスト中...",
  testConnection: "接続をテスト",
  sync: "同期",
  syncToCloud: "双方向同期",
  syncWarning:
    "この操作はローカル動画をクラウドにアップロードし、クラウド上の新しいファイルをスキャンします。アップロード後、ローカルファイルは削除されます。",
  syncing: "同期中...",
  syncCompleted: "同期完了",
  syncFailed: "同期に失敗しました",
  syncReport: "合計: {total} | アップロード済み: {uploaded} | 失敗: {failed}",
  syncErrors: "エラー:",
  fillApiUrlToken: "API URLとトークンを入力してください",
  connectionTestSuccess: "接続テスト成功！設定は有効です。",
  connectionFailedStatus:
    "接続失敗：サーバーがステータス {status} を返しました",
  connectionFailedUrl: "サーバーに接続できません。API URLを確認してください。",
  authFailed: "認証に失敗しました。トークンを確認してください。",
  connectionTestFailed: "接続テスト失敗：{error}",
  syncFailedMessage: "同期に失敗しました。もう一度お試しください。",
  foundVideosToSync:
    "同期するローカルファイルを持つ動画が {count} 件見つかりました",
  uploadingVideo: "アップロード中: {title}",
  clearThumbnailCache: "サムネイルのローカルキャッシュをクリア",
  clearing: "クリア中...",
  clearThumbnailCacheSuccess:
    "サムネイルキャッシュが正常にクリアされました。サムネイルは次回のアクセス時に再生成されます。",
  clearThumbnailCacheError: "サムネイルキャッシュのクリアに失敗しました",
  clearThumbnailCacheConfirmMessage:
    "クラウド動画用にローカルにキャッシュされたすべてのサムネイルをクリアします。サムネイルは次回のアクセス時にクラウドストレージから再生成されます。続行しますか？",


  // Manage
  manageContent: "コンテンツの管理",
  videos: "動画",
  collections: "コレクション",
  allVideos: "すべての動画",
  delete: "削除",
  backToHome: "ホームに戻る",
  confirmDelete: "これを削除してもよろしいですか？",
  deleteSuccess: "削除に成功しました",
  deleteFailed: "削除に失敗しました",
  noVideos: "動画が見つかりません",
  noCollectionsFound: "コレクションが見つかりません",
  noCollections: "コレクションが見つかりません",
  searchVideos: "動画を検索...",
  thumbnail: "サムネイル",
  title: "タイトル",
  author: "作成者",
  authors: "作成者一覧",
  all: "すべて",
  showAll: "すべて表示",
  allAuthors: "すべての作成者",
  allTags: "すべてのタグ",
  showMoreTags: "タグをもっと表示",
  showLessTags: "タグを少なく表示",
  filteredByTags: "{count} 個のタグで絞り込み中",

  created: "作成日",
  name: "名前",
  size: "サイズ",
  actions: "アクション",
  deleteCollection: "コレクションを削除",
  cleanup: "クリーンアップ",
  cleanupEmptyCollectionsTitle: "空のコレクションを削除しますか？",
  cleanupEmptyCollectionsMessage:
    "動画が 1 本もないコレクションが {count} 件あり、削除されます。他のコレクションの動画には影響しません。",
  cleanupEmptyCollectionsSuccess: "空のコレクションを {count} 件削除しました。",
  cleanupEmptyCollectionsFailed: "空のコレクションのクリーンアップに失敗しました",
  deleteVideo: "動画を削除",
  redownloadVideo: "動画を再ダウンロード",
  redownloadThumbnail: "サムネイルを再ダウンロード",
  noSourceUrlAvailable: "ソースURLがありません",
  downloadAlreadyInProgress: "ダウンロードは既に進行中です",
  refreshFileSizesSuccess: "ファイルサイズを更新しました。{count} 本の動画を更新しました。",
  refreshFileSizesFailed: " {count} 件失敗しました。",
  refreshFileSizesSkipped: " {count} 件変更なしまたは利用不可。",
  refreshFileSizesError: "ファイルサイズの更新に失敗しました: {error}",
  noVideosFoundMatching: "検索に一致する動画は見つかりませんでした。",
  refreshThumbnail: "サムネイルを更新",
  confirmBulkDelete:
    "これらの動画を削除してもよろしいですか？この操作は取り消せません。",


  // Video Player
  playing: "再生",
  paused: "一時停止",
  next: "次へ",
  previous: "前へ",
  loop: "ループ",
  autoPlayOn: "自動再生 オン",
  autoPlayOff: "自動再生 オフ",
  autoPlayNext: "次の動画を自動再生",
  videoNotFound: "動画が見つかりません",
  videoNotFoundOrLoaded: "動画が見つからないか、読み込めませんでした。",
  deleting: "削除中...",
  addToCollection: "コレクションに追加",
  originalLink: "元のリンク",
  source: "ソース:",
  addedDate: "追加日:",
  hideComments: "コメントを隠す",
  showComments: "コメントを表示",
  latestComments: "最新のコメント",
  noComments: "コメントはありません。",
  upNext: "次はこれ",
  noOtherVideos: "他の動画はありません",
  currentlyIn: "現在:",
  collectionWarning:
    "別のコレクションに追加すると、現在のコレクションから削除されます。",
  addToExistingCollection: "既存のコレクションに追加:",
  selectCollection: "コレクションを選択",
  add: "追加",
  createNewCollection: "新しいコレクションを作成:",
  collectionName: "コレクション名",
  selectOrCreateCollection: "コレクションを選択または作成",
  createNewCollectionLabel: "「{name}」を作成",
  create: "作成",
  removeFromCollection: "コレクションから削除",
  confirmRemoveFromCollection:
    "この動画をコレクションから削除してもよろしいですか？",
  remove: "削除",
  loadingVideo: "動画を読み込み中...",

  // Compatibility mode (canvas + WebCodecs playback, no media element)
  compatibilityMode: "D Mode",
  compatibilityModeEnter: "D Mode（車載ディスプレイ）",
  compatibilityModeExit: "標準プレーヤーに戻る",
  compatibilityModeFailed: "D Mode の再生に失敗しました",
  compatibilityModeFallbackHint: "D Mode をオフにすると標準プレーヤーを使用できます。",
  compatibilityModeUnplayable: "この動画はこの画面では再生できません。",
  compatibilityModeUnavailable: "このブラウザは WebCodecs に対応していないため、D Mode は利用できません。",
  current: "（現在）",
  rateThisVideo: "この動画を評価",
  enterFullscreen: "全画面表示",
  exitFullscreen: "全画面表示を終了",
  enterCinemaMode: "シネマモード",
  exitCinemaMode: "シネマモードを終了",
  share: "共有",
  editTitle: "タイトルを編集",
  hideVideo: "ビジターモードで動画を非表示にする",
  showVideo: "ビジターモードで動画を表示する",
  toggleVisibility: "表示/非表示を切り替え",
  titleUpdated: "タイトルが正常に更新されました",
  titleUpdateFailed: "タイトルの更新に失敗しました",
  thumbnailRefreshed: "サムネイルを更新しました",
  thumbnailRefreshFailed: "サムネイルの更新に失敗しました",
  videoUpdated: "動画を更新しました",
  videoUpdateFailed: "動画の更新に失敗しました",
  failedToLoadVideos:
    "動画の読み込みに失敗しました。後でもう一度お試しください。",
  videoRemovedSuccessfully: "動画を削除しました",
  failedToDeleteVideo: "動画の削除に失敗しました",
  pleaseEnterSearchTerm: "検索語を入力してください",
  failedToSearch: "検索に失敗しました。もう一度お試しください。",
  searchCancelled: "検索がキャンセルされました",
  openInExternalPlayer: "外部プレーヤーで開く",
  playWith: "で再生...",
  deleteAllFilteredVideos: "フィルタリングされた動画をすべて削除",
  confirmDeleteFilteredVideos:
    "選択されたタグでフィルタリングされた {count} 本の動画を削除してもよろしいですか？",
  deleteFilteredVideosSuccess: "{count} 本の動画を削除しました。",
  deletingVideos: "動画を削除中...",


  // Login
  signIn: "サインイン",
  admin: "管理者",
  visitorSignIn: "ビジターログイン",
  orVisitor: "または訪問者",
  verifying: "確認中...",
  incorrectPassword: "パスワードが間違っています",
  loginFailed: "パスワードの確認に失敗しました",
  defaultPasswordHint: "設定で構成した管理者パスワードを使用してください。",
  checkingConnection: "接続を確認中...",
  connectionError: "接続エラー",
  backendConnectionFailed:
    "サーバーに接続できません。バックエンドが実行中でポートが開いているか確認してから、もう一度お試しください。",
  retry: "再試行",
  resetPassword: "パスワードをリセット",
  resetPasswordTitle: "パスワードをリセット",
  resetPasswordMessage:
    "パスワードの復旧はバックエンド環境から実行する必要があります。バックエンドのコマンドを使用して新しいパスワードを明示的に設定してください。",
  resetPasswordConfirm: "リセット",
  resetPasswordSuccess:
    "以下にパスワード復旧の手順を表示します。バックエンドのコマンドを使用して新しいパスワードを設定してください。",
  resetPasswordRecoveryMessage:
    "パスワードの復旧はバックエンド環境から実行する必要があります。ログに出力される生成済み認証情報に頼らず、新しいパスワードを明示的に設定してください。",
  resetPasswordRecoveryGuide:
    "ご利用の環境に合ったコマンドを選択してください：\n\nバックエンドシェル\n  node dist/scripts/reset-password.js <new-password>\n\nDocker ホスト\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\n永続化されたアプリデータにアクセスできるバックエンドのディレクトリまたはコンテナを使用してください。",
  resetPasswordDisabledInfo:
    "Web UI ではパスワードリセットが無効になっています。パスワードをリセットするには、バックエンド環境で次のいずれかのコマンドを実行してください：\n\nバックエンドシェル\n  node dist/scripts/reset-password.js <new-password>\n\nDocker ホスト\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\n永続化されたアプリデータにアクセスできるバックエンドのディレクトリまたはコンテナを使用してください。",
  resetPasswordScriptGuide:
    "手動でパスワードをリセットするには、次のいずれかのコマンドを実行し、新しいパスワードを明示的に指定してください：\n\nバックエンドシェル\n  node dist/scripts/reset-password.js <new-password>\n\nDocker ホスト\n  docker exec -it mytube-backend node /app/dist/scripts/reset-password.js <new-password>\n\nこのスクリプトはランダムなパスワードを生成または表示しません。",
  waitTimeMessage: "再試行する前に {time} お待ちください。",
  tooManyAttempts: "失敗した試行が多すぎます。",

  // Passkeys
  createPasskey: "パスキーを作成",
  creatingPasskey: "作成中...",
  passkeyCreated: "パスキーが正常に作成されました",
  passkeyCreationFailed:
    "パスキーの作成に失敗しました。もう一度お試しください。",
  passkeyWebAuthnNotSupported:
    "このブラウザはWebAuthnをサポートしていません。WebAuthnをサポートする最新のブラウザを使用してください。",
  passkeyRequiresHttps:
    "WebAuthnにはHTTPSまたはlocalhostが必要です。HTTPS経由でアプリケーションにアクセスするか、IPアドレスの代わりにlocalhostを使用してください。",
  removePasskeys: "すべてのパスキーを削除",
  removePasskeysTitle: "すべてのパスキーを削除",
  removePasskeysMessage:
    "すべてのパスキーを削除してもよろしいですか？この操作は元に戻せません。",
  passkeysRemoved: "すべてのパスキーが削除されました",
  passkeysRemoveFailed:
    "パスキーの削除に失敗しました。もう一度お試しください。",
  loginWithPasskey: "パスキーでログイン",
  authenticating: "認証中...",
  passkeyLoginFailed: "パスキー認証に失敗しました。もう一度お試しください。",
  passkeyErrorPermissionDenied:
    "ユーザーエージェントまたはプラットフォームが現在のコンテキストでリクエストを許可していません。ユーザーが権限を拒否した可能性があります。",
  passkeyErrorAlreadyRegistered: "認証器は以前に登録されています。",
  linkCopied: "リンクをクリップボードにコピーしました",
  copyFailed: "リンクのコピーに失敗しました",
  copyUrl: "URLをコピー",


  // Collection Page
  loadingCollection: "コレクションを読み込み中...",
  collectionNotFound: "コレクションが見つかりません",
  noVideosInCollection: "このコレクションには動画がありません。",
  back: "戻る",


  // Author Videos
  loadVideosError: "動画の読み込みに失敗しました。後でもう一度お試しください。",
  unknownAuthor: "不明",
  noVideosForAuthor: "この作成者の動画は見つかりませんでした。",
  deleteAuthor: "著者を削除",
  deleteAuthorConfirmation:
    "著者 {author} を削除してもよろしいですか？これにより、この著者に関連するすべての動画が削除されます。",
  authorDeletedSuccessfully: "著者が正常に削除されました",
  failedToDeleteAuthor: "著者の削除に失敗しました",
  createCollectionFromAuthor: "著者からコレクションを作成",
  createCollectionFromAuthorTooltip:
    "この著者のすべての動画をコレクションに移動",
  creatingCollection: "コレクションを作成中...",
  collectionCreatedFromAuthor:
    "コレクションが作成され、すべての動画が正常に移動されました",
  failedToCreateCollectionFromAuthor:
    "著者からのコレクション作成に失敗しました",
  collectionAlreadyExists: "この名前のコレクションはすでに存在します",
  createCollectionFromAuthorConfirmation:
    '"{author}" という名前のコレクションが作成され、この著者のすべての動画がそこに移動されます。続行しますか？',
  createCollectionFromAuthorConfirmationWithMove:
    '"{author}" という名前のコレクションが作成され、この著者のすべての動画がそこに移動されます。現在他のコレクションにある {count} 本の動画もこの新しいコレクションに移動されます。続行しますか？',
  addVideosToCollection: "動画をコレクションに追加",
  addVideosToExistingCollectionConfirmation:
    '著者 "{author}" の動画 {count} 本を既存のコレクション "{author}" に追加します。続行しますか？',
  addVideosToExistingCollectionConfirmationWithMove:
    '著者 "{author}" の動画 {count} 本を既存のコレクション "{author}" に追加します。現在他のコレクションにある {moveCount} 本の動画がこのコレクションに移動されます。続行しますか？',


  // Delete Collection Modal
  deleteCollectionTitle: "コレクションを削除",
  deleteCollectionConfirmation: "コレクションを削除してもよろしいですか",
  collectionContains: "このコレクションには以下が含まれています",
  deleteCollectionOnly: "コレクションのみ削除",
  deleteCollectionAndVideos: "コレクションとすべての動画を削除",


  // Common
  loading: "読み込み中...",
  error: "エラー",
  success: "成功",
  info: "情報",
  cancel: "キャンセル",
  close: "閉じる",
  ok: "OK",
  confirm: "確認",
  save: "保存",
  note: "注意",
  on: "オン",
  off: "オフ",
  continue: "続行",
  expand: "展開",
  collapse: "折りたたむ",


  // Video Card
  unknownDate: "不明な日付",
  part: "パート",
  collection: "コレクション",
  new: "新規",
  justNow: "たった今",
  hoursAgo: "{hours}時間前",
  today: "今日",
  thisWeek: "今週",
  weeksAgo: "{weeks}週間前",


  // Upload Modal
  selectVideoFile: "動画ファイルを選択",
  selectVideoFolder: "フォルダを選択",
  uploadFileLimitHint:
    "一度にアップロードできるのは最大 {count} ファイル、合計 {size} GB までです。フォルダアップロードでは各動画とそのサイズがこの上限に含まれます。",
  pleaseSelectVideo: "動画ファイルを選択してください",
  noSupportedVideosFound:
    "選択内容の中に対応している動画ファイルが見つかりませんでした",
  tooManyFilesSelected:
    "一度にアップロードできるのは最大 {count} ファイルです。選択数を減らしてからもう一度お試しください。",
  totalUploadSizeExceeded:
    "選択したファイルの合計サイズが {size} GB のアップロード上限を超えています。選択数を減らしてからもう一度お試しください。",
  uploadFailed: "アップロードに失敗しました",
  failedToUpload: "動画のアップロードに失敗しました",
  uploading: "アップロード中...",
  upload: "アップロード",
  uploadSummary:
    "{uploaded} 件アップロード、重複 {duplicates} 件、失敗 {failed} 件",
  unsupportedFilesSkipped: "未対応のファイルを {count} 件スキップしました",
  multipleUploadUsesFilename:
    "複数アップロードでは各ファイル名がタイトルとして使われます",
  uploadThumbnail: "サムネイルをアップロード",
  clickToSelectImage: "クリックして画像を選択",
  changeImage: "画像を変更",
  selectImage: "画像を選択",
  thumbnailUploaded: "サムネイルがアップロードされました",


  // Bilibili Modal
  bilibiliCollectionDetected: "Bilibiliコレクションを検出しました",
  bilibiliSeriesDetected: "Bilibiliシリーズを検出しました",
  multiPartVideoDetected: "マルチパート動画を検出しました",
  authorOrPlaylist: "作者 / 再生リスト",
  playlistDetected: "プレイリストが検出されました",
  playlistHasVideos: "このプレイリストには{count}本の動画があります。",
  downloadPlaylistAndCreateCollection:
    "プレイリストの動画をダウンロードして、コレクションを作成しますか？",
  playlistDownloadStarted: "プレイリストのダウンロードが開始されました",
  collectionHasVideos:
    "このBilibiliコレクションには{count}個の動画があります。",
  seriesHasVideos: "このBilibiliシリーズには{count}個の動画があります。",
  videoHasParts: "このBilibili動画には{count}個のパートがあります。",
  downloadAllVideos: "全{count}個の動画をダウンロード",
  downloadAllParts: "全{count}個のパートをダウンロード",
  downloadThisVideoOnly: "この動画のみダウンロード",
  downloadCurrentPartOnly: "現在のパートのみダウンロード",
  processing: "処理中...",
  wouldYouLikeToDownloadAllParts: "すべてのパートをダウンロードしますか？",
  wouldYouLikeToDownloadAllVideos: "すべての動画をダウンロードしますか？",
  allPartsAddedToCollection: "すべてのパートがこのコレクションに追加されます",
  allVideosAddedToCollection: "すべての動画がこのコレクションに追加されます",
  queued: "キューに追加済み",
  waitingInQueue: "待機中",


  // Downloads
  downloads: "ダウンロード",
  openMenu: "メニューを開く",
  activeDownloads: "アクティブなダウンロード",
  manageDownloads: "ダウンロードの管理",
  queuedDownloads: "待機中のダウンロード",
  downloadHistory: "ダウンロード履歴",
  clearQueue: "キューをクリア",
  clearHistory: "履歴をクリア",
  noActiveDownloads: "アクティブなダウンロードはありません",
  noQueuedDownloads: "待機中のダウンロードはありません",
  noDownloadHistory: "ダウンロード履歴はありません",
  downloadSourceCollection: "取得元のコレクション／再生リスト",
  downloadMediaInfo: "メディア情報",
  downloadExistingFile: "既存のファイル",
  downloadEstimatedSize: "推定合計サイズ",
  downloadMediaInfoUnknown: "技術情報は不明です",
  downloadCancelled: "ダウンロードがキャンセルされました",
  queueCleared: "キューがクリアされました",
  historyCleared: "履歴がクリアされました",
  removedFromQueue: "キューから削除されました",
  removedFromHistory: "履歴から削除されました",
  status: "ステータス",
  progress: "進捗",
  speed: "速度",
  finishedAt: "完了日時",
  failed: "失敗",
  partialDownload: "未完了",
  pendingRetry: "再試行待ち",
  cancelRetry: "再試行をキャンセル",
  retryScheduledFor: "再試行予定時刻",
  retryAttemptProgress: "再試行 {current} / {total}",
  missingEpisodes: "不足しているエピソード",
  missingVideos: "不足している動画",
  incompleteDownloadVideoGap: "動画が {seconds} 秒欠落しています（位置：{positions}）",
  incompleteDownloadAudioGap: "音声が {seconds} 秒欠落しています（位置：{positions}）",
  incompleteDownloadFragments: "ダウンロードできなかったフラグメント：{count} 件。再ダウンロードすると復元できる場合があります。",


  // Snackbar Messages
  videoDownloading: "動画をダウンロード中",
  retryCancelled: "再試行をキャンセルしました",
  downloadStartedSuccessfully: "ダウンロードが正常に開始されました",
  collectionCreatedSuccessfully: "コレクションが正常に作成されました",
  videoAddedToCollection: "動画がコレクションに追加されました",
  videosAddedToCollection: "動画がコレクションに追加されました",
  videoRemovedFromCollection: "動画がコレクションから削除されました",
  collectionDeletedSuccessfully: "コレクションが正常に削除されました",
  failedToDeleteCollection: "コレクションの削除に失敗しました",

  collectionUpdatedSuccessfully: "コレクションが正常に更新されました",
  failedToUpdateCollection:
    "コレクションの更新に失敗しました。別の名前を使用してください",
  collectionNameRequired: "コレクション名は必須です",
  collectionNameTooLong: "コレクション名は200文字以下である必要があります",
  collectionNameInvalidChars: "コレクション名に無効な文字が含まれています",
  collectionNameReserved: "コレクション名は予約されています",
  updateCollectionFailed: "コレクションの更新に失敗しました",
  createCollectionFailed: "コレクションの作成に失敗しました",
  collectionExistsVideoAdded:
    "コレクションは既に存在します — 動画を既存のコレクションに追加しました",
  uploadSubtitle: "字幕をアップロード",
  subtitleUploaded: "字幕のアップロードに成功しました",
  confirmDeleteSubtitle: "この字幕を削除しますか？",
  subtitleDeleted: "字幕を削除しました",

  // Batch Download
  batchDownload: "一括ダウンロード",
  batchDownloadDescription: "以下に複数のURLを1行に1つずつ貼り付けてください。",
  urls: "URL",
  addToQueue: "キューに追加",
  batchTasksAdded: "{count} 件のタスクを追加しました",
  addBatchTasks: "一括タスクを追加",


  // Subscriptions
  subscribeToAuthor: "著者を購読する",
  subscribeToChannel: "チャンネルを購読する",
  subscribeConfirmationMessage: "{author} を購読しますか？",
  subscribeChannelChoiceMessage: "このチャンネルをどのように購読しますか？",
  subscribeChannelChoiceDescription:
    "このチャンネルのすべての動画またはすべてのプレイリストを購読することを選択してください。すべてのプレイリストを購読すると、作成者が将来作成するプレイリストも購読されます。",
  subscribeAllVideos: "すべての動画を購読",
  subscribeAllPlaylists: "すべてのプレイリストを購読",
  subscribeAllPlaylistsDescription:
    "これで、このチャンネルのすべての再生リストに登録されます。",
  subscribeDescription:
    "システムはこの著者の新しい動画を自動的にチェックしてダウンロードします。",
  checkIntervalMinutes: "チェック間隔（分）",
  subscribe: "購読",
  bilibiliAuthors: "Bilibili の投稿者",
  authorSearchHint: "名前で候補を検索します。UID または Bilibili のプロフィール URL で特定の投稿者を検索できます。動画の結果は変わりません。",
  authorLookupLabel: "投稿者名、UID またはプロフィール URL",
  loadingAuthors: "投稿者を検索中…",
  noAuthorsFound: "一致する投稿者が見つかりません。",
  authorSearchFailed: "投稿者を検索できません。再試行するか UID またはプロフィール URL を入力してください。動画の結果は引き続き利用できます。",
  authorSearchRiskControlled: "Bilibili によるセキュリティ確認のため、投稿者検索を一時的に利用できません。設定で Bilibili の Cookie を更新するか、UID またはプロフィール URL で検索してください。",
  authorSubscriptionStatusFailed: "購読状況を取得できません。購読前に再試行してください。",
  authorAlreadySubscribed: "購読済み",
  authorSearchPage: "{page} ページ",
  subscriptions: "購読",
  allSubscriptions: "すべての購読",
  authorSubscriptions: "投稿者の購読",
  playlistSubscriptions: "再生リストの購読",
  subscriptionCategories: "購読カテゴリ",
  noSubscriptions: "購読はまだありません。",
  noAuthorSubscriptions: "投稿者の購読はまだありません。",
  noPlaylistSubscriptions: "再生リストの購読はまだありません。",
  subscriptionTasksAllCategories: "以下のタスクは購読カテゴリで絞り込まれません。",
  interval: "間隔",
  lastCheck: "前回のチェック",
  nextCheck: "次回のチェック",
  editInterval: "間隔を編集",
  platform: "プラットフォーム",
  unsubscribe: "購読解除",
  confirmUnsubscribe: "{author} の購読を解除してもよろしいですか？",
  subscribedSuccessfully: "購読しました",
  unsubscribedSuccessfully: "購読を解除しました",
  subscriptionUpdated: "購読を更新しました",
  subscriptionUpdateFailed: "購読の更新に失敗しました",
  subscriptionAlreadyExists: "この著者はすでに購読しています。",
  minuteShort: "分",
  minutes: "分",
  never: "なし",
  downloadAllPreviousVideos: "この著者の過去のすべての動画をダウンロード",
  downloadShorts: "Shortsをダウンロード",
  downloadOrder: "ダウンロード順序",
  downloadOrderDateDesc: "日付（新しい順）",
  downloadOrderDateAsc: "日付（古い順）",
  downloadOrderViewsDesc: "再生回数（多い順）",
  downloadOrderViewsAsc: "再生回数（少ない順）",
  downloadOrderLargeChannelHint:
    "大規模なチャンネルは、ダウンロード開始前にメタデータを取得するのに時間がかかる場合があります。",
  downloadOrderShortsHint:
    "2つのダウンロードタスクが作成されます：メイン動画用と Shorts 用です。",
  preparingOrderMetadata: "順序メタデータを準備中...",
  selectedDownloadOrder: "順序: {order}",
  retryOrderPreparation: "順序の準備を再試行",
  orderPreparationRetryStarted: "順序の準備の再試行を開始しました",
  orderPreparationRetryFailed: "順序の準備の再試行に失敗しました",
  downloadAllPreviousWarning:
    "警告：これにより、この著者の過去のすべての動画がダウンロードされます。これにより、大量のストレージ容量が消費される可能性があり、ボット検出メカニズムがトリガーされて、プラットフォームから一時的または永続的な禁止措置を受ける可能性があります。自己責任で使用してください。",
  downloadAllPreviousVideosInPlaylists:
    "プレイリスト内の過去の動画をダウンロード",
  downloadAllPlaylistsWarning:
    "警告：これにより、このチャンネルのすべてのプレイリストからすべての動画がダウンロードされます。これは多数の動画になる可能性があり、かなりのストレージ容量を消費する可能性があります。",
  continuousDownloadTasks: "連続ダウンロードタスク",
  taskStatusActive: "アクティブ",
  taskStatusPaused: "一時停止",
  taskStatusCompleted: "完了",
  taskStatusCancelled: "キャンセル済み",
  downloaded: "ダウンロード済み",
  cancelTask: "タスクをキャンセル",
  confirmCancelTask:
    "{author} のダウンロードタスクをキャンセルしてもよろしいですか？",
  taskCancelled: "タスクが正常にキャンセルされました",
  deleteTask: "タスクを削除",
  confirmDeleteTask:
    "{author} のタスクレコードを削除してもよろしいですか？この操作は元に戻せません。",
  taskDeleted: "タスクが正常に削除されました",
  clearFinishedTasks: "完了したタスクをクリア",
  tasksCleared: "完了したタスクを正常にクリアしました",
  confirmClearFinishedTasks:
    "完了したタスク（完了、キャンセル済み）をすべてクリアしてもよろしいですか？これによりリストからは削除されますが、ダウンロードされたファイルは削除されません。",
  clear: "クリア",

  // Subscription Retention
  retentionDays: "自動削除まで",
  retentionDaysUnit: "日",
  downloadHistoryRetention: "ダウンロード履歴の保持期間",
  downloadHistoryRetentionDescription:
    "この期間より古い完了済みのダウンロード履歴（成功・失敗・スキップ）を自動的に削除します。削除済み動画と再試行予定の履歴は常に保持され、購読の自動削除期間内に必要な履歴も削除されません。",
  downloadHistoryRetentionKeepForever: "無期限に保持",
  retentionDaysDisabled: "オフ",
  editRetention: "自動削除を編集",
  retentionDaysHelpTitle: "自動削除について",
  retentionDaysHelpMessage:
    "設定すると、MyTube はこのサブスクリプションでダウンロードされた動画を指定日数の経過後に自動削除します。オフのままなら動画は保持されます。別のサブスクリプションまたは手動ダウンロードの履歴で参照されている動画はスキップされます。",
  retentionDaysUpdated: "保持ポリシーを更新しました",
  retentionDaysUpdateFailed: "保持ポリシーの更新に失敗しました",

  // Per-subscription yt-dlp config override (issue #345)
  editYtdlpConfigOverride: "yt-dlp 設定の上書きを編集",
  ytdlpConfigOverrideHelp:
    "この購読にのみ適用される自由記述の yt-dlp オプション（例：音声のみのチャンネルでは --format bestaudio）。空欄の場合はグローバル yt-dlp 設定を使用します。ここで設定したオプションはグローバル設定を上書きし、省略した項目（プロキシ、レート制限など）はグローバル設定から継承されます。",
  ytdlpConfigOverridePlaceholder: "--format bestaudio",
  ytdlpConfigOverrideUpdated: "yt-dlp の上書きを更新しました",
  ytdlpConfigOverrideUpdateFailed: "yt-dlp の上書きの更新に失敗しました",

  // Per-subscription filename-template override (issue #368)
  subscriptionFilenameTemplate: "ファイル名テンプレートの上書き",
  subscriptionFilenameTemplateHelp:
    "この購読からのダウンロードにのみ適用されるファイル名テンプレート。設定 → ファイル名付けと同じ構文と変数を使用します。空欄の場合はグローバルのファイル名付け設定を使用します。",
  subscriptionFilenameTemplateInherit:
    "空欄の場合はグローバルのファイル名付け設定を継承します。",
  subscriptionFilenameTemplatePlaceholder:
    "{{ source_custom_name }}/{{ title }}.{{ ext }}",
  subscriptionFilenameTemplatePreview: "プレビュー",
  subscriptionFilenameTemplateFutureOnly:
    "変更は今後のダウンロードにのみ適用されます。既存のファイルは名前変更されません。",
  editSubscriptionFilenameTemplate: "ファイル名テンプレートの上書きを編集",
  subscriptionFilenameTemplateCustom: "カスタムファイル名テンプレート",
  subscriptionFilenameTemplateUpdated: "ファイル名テンプレートの上書きを更新しました",
  subscriptionFilenameTemplateUpdateFailed:
    "ファイル名テンプレートの上書きの更新に失敗しました",

  // Subscription Pause/Resume
  pause: "一時停止",
  resume: "再開",
  pauseSubscription: "購読を一時停止",
  resumeSubscription: "購読を再開",
  pauseTask: "タスクを一時停止",
  resumeTask: "タスクを再開",
  subscriptionPaused: "購読が一時停止されました",
  subscriptionResumed: "購読が再開されました",
  taskPaused: "タスクが一時停止されました",
  taskResumed: "タスクが再開されました",
  viaSubscription: "購読経由",
  viaContinuousDownload: "連続ダウンロード経由",


  // Playlist Subscription
  subscribeToPlaylist: "このプレイリストを購読する",
  subscribePlaylistDescription:
    "このプレイリストに追加された新しい動画を自動的にチェック",
  playlistSubscribedSuccessfully: "プレイリストの購読に成功しました",
  downloadAndSubscribe: "すべてダウンロードして購読",
  playlistSubscription: "プレイリスト",
  // Issue #368.2 — 新着コンテンツのみ購読 / 履歴ダウンロードの選択
  subscribeOnlyNewPlaylistVideos:
    "新しい動画のみ購読",
  subscribeOnlyNewPlaylistVideosHelp:
    "既存のプレイリストの動画はキューに追加されません。この購読を作成すると、MyTube は新しく検出された動画をダウンロードします。",
  downloadExistingPlaylistVideos:
    "今すぐ既存の動画をダウンロード",
  playlistSubscribedNewOnly:
    "新しい動画のみ購読しました。既存の動画はキューに追加されませんでした。",
  playlistDownloadAndSubscriptionStarted:
    "ダウンロードを開始し、プレイリストを購読しました。",
  playlistBaselineFailed:
    "プレイリストを購読しましたが、既存動画のダウンロードを開始できませんでした。新しい動画は引き続き自動的にダウンロードされます。",


  // Instruction Page
  instructionSection1Title: "1. ダウンロードとタスク管理",
  instructionSection1Desc:
    "このモジュールには、ビデオ取得、バッチタスク、およびファイルインポート機能が含まれています。",
  instructionSection1Sub1: "リンクダウンロード：",
  instructionSection1Item1Label: "基本ダウンロード：",
  instructionSection1Item1Text:
    "さまざまなビデオサイトのリンクを入力ボックスに貼り付けて直接ダウンロードします。",
  instructionSection1Item2Label: "権限：",
  instructionSection1Item2Text:
    "メンバーシップまたはログインが必要なサイトの場合、ダウンロード権限を取得するために、まず新しいブラウザタブで対応するアカウントにログインしてください。",
  instructionSection1Sub2: "スマート認識：",
  instructionSection1Item3Label: "YouTube 著者登録：",
  instructionSection1Item3Text:
    "貼り付けられたリンクが著者のチャンネルである場合、システムは登録するかどうかを尋ねます。登録後、システムは設定された間隔で著者の更新を自動的にスキャンしてダウンロードできます。",
  instructionSection1Item4Label: "Bilibili コレクションダウンロード：",
  instructionSection1Item4Text:
    "貼り付けられたリンクが Bilibili のお気に入り/コレクションである場合、システムはコレクションの内容全体をダウンロードするかどうかを尋ねます。",
  instructionSection1Sub3: "高度なツール（ダウンロード管理ページ）：",
  instructionSection1Item5Label: "バッチタスクの追加：",
  instructionSection1Item5Text:
    "バッチ追加のために、複数のダウンロードリンクを一度に（1行に1つ）貼り付けることをサポートします。",
  instructionSection1Item6Label: "ファイルのスキャン：",
  instructionSection1Item6Text:
    "ビデオストレージのルートディレクトリと第1レベルのフォルダ内のすべてのファイルを自動的に検索します。この機能は、管理者がサーバーバックエンドに手動でファイルを配置した後、システムにファイルを同期するのに適しています。",
  instructionSection1Item7Label: "ビデオのアップロード：",
  instructionSection1Item7Text:
    "クライアントからサーバーにローカルビデオファイルを直接アップロードすることをサポートします。",

  instructionSection2Title: "2. ビデオライブラリ管理",
  instructionSection2Desc:
    "ダウンロードまたはインポートされたビデオリソースを維持および編集します。",
  instructionSection2Sub1: "コレクション/ビデオの削除：",
  instructionSection2Text1:
    "管理ページでコレクションを削除する場合、システムには2つのオプションがあります。コレクションリスト項目のみを削除する（ファイルを保持する）か、コレクション内の物理ファイルを完全に削除するかです。",
  instructionSection2Sub2: "サムネイルの修復：",
  instructionSection2Text2:
    "ダウンロード後にビデオにカバーがない場合は、ビデオサムネイルの更新ボタンをクリックすると、システムはビデオの最初のフレームを新しいサムネイルとして再キャプチャします。",

  instructionSection3Title: "3. システム設定",
  instructionSection3Desc:
    "システムパラメータの構成、データの維持、および機能の拡張。",
  instructionSection3Sub1: "セキュリティ設定：",
  instructionSection3Text1:
    "サインインを有効にする前にシステムログイン用パスワードを設定してください。アクセスできなくなった場合は、バックエンドの reset-password スクリプトで再設定できます。",
  instructionSection3Sub2: "タグ管理：",
  instructionSection3Text2:
    "ビデオ分類タグの追加または削除をサポートします。注：変更を有効にするには、ページ下部の「保存」ボタンをクリックする必要があります。",
  instructionSection3Sub3: "システムメンテナンス：",
  instructionSection3Item1Label: "一時ファイルのクリーンアップ：",
  instructionSection3Item1Text:
    "スペースを解放するために、時折発生するバックエンドの障害によって引き起こされる残留一時ダウンロードファイルをクリアするために使用されます。",
  instructionSection3Item2Label: "データベース移行：",
  instructionSection3Item2Text:
    "初期バージョンのユーザー向けに設計されています。この機能を使用して、JSON から新しい SQLite データベースにデータを移行します。移行が成功したら、削除ボタンをクリックして古い履歴データをクリーンアップします。",
  instructionSection3Sub4: "拡張サービス：",
  instructionSection3Item3Label: "OpenList クラウドドライブ：",
  instructionSection3Item3Text:
    "（開発中）ユーザーがデプロイした OpenList サービスへの接続をサポートします。ここで構成を追加して、クラウドドライブ統合を有効にします。",


  // Disclaimer
  disclaimerTitle: "免責事項",
  disclaimerText:
    "1. 目的と制限\nこのソフトウェア（コードおよびドキュメントを含む）は、個人の学習、研究、および技術交流のみを目的としています。このソフトウェアを商業目的で使用すること、または地域の法律や規制に違反する違法行為に使用することは固く禁じられています。\n\n2. 責任\n開発者は、ユーザーがこのソフトウェアをどのように使用するかについて認識しておらず、管理もしていません。このソフトウェアの違法または不適切な使用（著作権侵害を含むがこれに限定されない）から生じる法的責任、紛争、または損害は、ユーザーのみが負担するものとします。開発者は、直接的、間接的、または連帯責任を負いません。\n\n3. 修正と配布\nこのプロジェクトはオープンソースです。このコードを修正またはフォークする個人または組織は、オープンソースライセンスを遵守する必要があります。重要：第三者が元のユーザー認証/セキュリティメカニズムを回避または削除するためにコードを修正し、そのようなバージョンを配布する場合、修正者/配布者はすべての結果に対して全責任を負います。セキュリティ検証メカニズムを回避または改ざんすることを強くお勧めしません。\n\n4. 非営利声明\nこれは完全に無料のオープンソースプロジェクトです。開発者は寄付を受け付けておらず、寄付ページを公開したこともありません。ソフトウェア自体は料金を許可しておらず、有料サービスも提供していません。このプロジェクトに代わって料金を徴収すると主張する詐欺や誤解を招く情報には十分ご注意ください。",
  history: "履歴",


  // Existing Video Detection
  existingVideoDetected: "既存の動画が検出されました",
  videoAlreadyDownloaded: "この動画は既にダウンロードされています。",
  viewVideo: "動画を見る",
  previouslyDeletedVideo: "以前に削除された動画",
  previouslyDeleted: "削除済み",
  videoWasDeleted: "この動画は以前ダウンロードされましたが、削除されました。",
  downloadAgain: "再ダウンロード",
  downloadedOn: "ダウンロード日",
  editDownloadTime: "追加日時を編集",
  downloadTimeOffset: "UTCオフセット",
  downloadTimeAutoDeleteWarning: "{days} 日後の自動削除が有効です。この動画はロックされていません。古い追加日時を保存すると、定期クリーンアップで動画とファイルが完全に削除される可能性があります。",
  addedTime: "追加日時",
  publishDate: "公開日",
  editPublishDate: "公開日を編集",
  publishDateUploadHelper: "今回アップロードするすべてのファイルに適用されます。空欄の場合はアップロード日になります。",
  publishedOnDate: "公開日 {date}",
  addedOnDate: "追加日 {date}",
  deletedOn: "削除日",
  existingVideo: "既存の動画",
  skipped: "スキップ",
  videoSkippedExists: "動画は既に存在するため、ダウンロードをスキップしました",
  videoSkippedDeleted:
    "動画は以前削除されたため、ダウンロードをスキップしました",
  downloading: "ダウンロード中...",
  poweredBy: "MyTubeによって提供",
  changeSettings: "設定を変更",


  // Sorting
  select: "選択",
  sort: "並び替え",
  sortBy: "並び替え順",
  dateDesc: "追加日 (新しい順)",
  dateAsc: "追加日 (古い順)",
  viewsDesc: "再生回数 (多い順)",
  viewsAsc: "再生回数 (少ない順)",
  nameAsc: "名前 (A-Z)",
  videoDateDesc: "公開日 (新しい順)",
  videoDateAsc: "公開日 (古い順)",
  random: "ランダム",


  // yt-dlp Configuration
  ytDlpConfiguration: "yt-dlp 設定",
  ytDlpConfigurationDescription:
    "yt-dlpのダウンロードオプションを設定します。詳細は",
  ytDlpConfigurationDocs: "ドキュメント",
  ytDlpConfigurationDescriptionEnd: "をご覧ください。",
  ytDlpConfigurationPolicyNotice:
    "application 信頼モードでは、生の yt-dlp 設定はデプロイのセキュリティポリシーにより無効化されます。",
  ytDlpVersion: "yt-dlp バージョン:",
  ytDlpVersionUnknown: "不明",
  ytDlpVersionUnavailable: "yt-dlp を利用できません",
  ytDlpVersionCheckFailed: "yt-dlp のバージョンを取得できませんでした。",
  ytDlpBinaryPath: "実行ファイル: {path}",
  ytDlpCheckUpdate: "更新を確認",
  ytDlpUpdate: "yt-dlp を更新",
  ytDlpUpdateAvailable: "更新があります: {version}",
  ytDlpUpToDate: "最新です",
  ytDlpUpdateInProgress: "yt-dlp を更新しています。数分かかる場合があります。",
  ytDlpUpdateSuccess: "yt-dlp を {version} に更新しました。",
  ytDlpUpdateNoChange: "yt-dlp はすでに最新バージョンです。",
  ytDlpUpdateFailed: "yt-dlp の更新に失敗しました。",
  ytDlpUpdateCustomPathNotice:
    "YT_DLP_PATH で実行ファイルが固定されているため、MyTube は更新できません。手動で更新するか YT_DLP_PATH を解除してください。",
  ytDlpUpdatePolicyNotice:
    "application 信頼モードでは、yt-dlp の更新はデプロイのセキュリティポリシーにより無効化されます。",
  mountDirectoriesPolicyNotice:
    "マウントディレクトリにはホストレベルの管理者信頼が必要です。",
  customize: "カスタマイズ",
  hide: "隠す",
  reset: "リセット",
  more: "もっと見る",
  proxyOnlyApplyToYoutube: "プロキシはYoutubeにのみ適用されます",
  proxyBypassHosts: "プロキシを迂回するホスト",
  proxyBypassHostsHelp:
    "yt-dlp がコンテナの HTTP_PROXY を経由せず直接接続するホスト名をカンマ区切りで指定します。サブドメインは自動的に含まれます（surrit.com は cdn.surrit.com もカバーします）。これは yt-dlp のダウンロードにのみ適用されます。MyTube のすべてのリクエストで特定のホストを迂回させるには、コンテナ自体の NO_PROXY を設定してください。下の設定で --proxy を指定した場合は環境変数のプロキシが完全に置き換えられるため、この項目は無効になります。",
  moveSubtitlesToVideoFolder: "字幕の場所",
  moveSubtitlesToVideoFolderOn: "動画と同じ場所",
  moveSubtitlesToVideoFolderOff: "独立した字幕フォルダー",
  moveSubtitlesToVideoFolderDescription:
    "有効にすると、字幕ファイルは動画ファイルと同じフォルダーに移動します。無効にすると、独立した字幕フォルダーに移動します。",
  moveThumbnailsToVideoFolder: "サムネイルの場所",
  moveThumbnailsToVideoFolderOn: "動画と一緒",
  moveThumbnailsToVideoFolderOff: "独立した画像フォルダ",

  moveThumbnailsToVideoFolderDescription:
    "有効にすると、フルサイズのサムネイルファイルは動画ファイルと同じフォルダに移動されます。無効にすると、独立した画像フォルダに移動されます。MyTube は `images-small/` に内部プレビュー用の小さなキャッシュも保持し、サムネイルのフォルダ構造を反映します。これは無視するか、メディアサーバーのライブラリから除外できます。",
  uploadFilenameMode: "アップロードファイル名",
  uploadFilenameModeOriginal: "元のファイル名を保持",
  uploadFilenameModeGenerated: "自動生成されたファイル名を使用",
  uploadFilenameModeDescription:
    "有効にすると、アップロードした動画は元のファイル名を保持します。同じ名前のファイルが既に存在する場合は、短い ID が付加されます（例: \"My Video [3f9a2c1b].mp4\"）。新しいアップロードにのみ適用され、既存のファイル名は変更されません。",
  saveAuthorFilesToCollection: "著者のファイルをコレクションに保存",
  saveAuthorFilesToCollectionOn: "オン",
  saveAuthorFilesToCollectionOff: "オフ",
  saveAuthorFilesToCollectionDescription:
    "著者のファイルを別のコレクションに自動的に保存します。",
  authorOrganizationMode: "作者の整理方法",
  authorOrganizationModeDescription:
    "作者名を実フォルダ、論理コレクション、そのどちらにも反映しないかを選択します。",
  authorOrganizationModeRoot: "ルートフォルダのまま",
  authorOrganizationModeRootDescription:
    "作者フォルダも作者コレクションも作成しません。プレイリストと手動コレクションのみを使います。",
  authorOrganizationModeAuthorFolderOnly: "作者フォルダのみ",
  authorOrganizationModeAuthorFolderOnlyDescription:
    "legacy ファイル名モードでは、作者コレクションを作らずに作者名フォルダへファイルを移動します。",
  authorOrganizationModeAuthorCollectionLinked: "作者コレクション + フォルダ",
  authorOrganizationModeAuthorCollectionLinkedDescription:
    "動画を作者コレクションに関連付けます。legacy ファイル名モードでは、ファイルも作者フォルダへ移動します。",
  authorOrganizationModeRecommendation:
    "MyTube 内に重複した作者コレクションを作らず、作者ごとのフォルダだけ使いたい場合は「作者フォルダのみ」を使ってください。",
  authorOrganizationModeTemplateNote:
    "作者フォルダは legacy と non-legacy の両方のファイル名プリセットに適用されます。作者フォルダモードが有効な場合、テンプレートのサブフォルダは作者フォルダ内に作成されます。",
  cleanupAuthorCollections: "既存の作者コレクションを整理",
  cleanupAuthorCollectionsDescription:
    "「作者フォルダのみ」に切り替えた後、すでに別のコレクションに属している動画から冗長な作者コレクションの関連付けを削除します。ディスク上のファイルは移動しません。",
  cleanupAuthorCollectionsButton: "冗長な関連付けを削除",
  cleanupAuthorCollectionsConfirmTitle: "冗長な作者コレクション関連付けを削除",
  cleanupAuthorCollectionsConfirmMessage:
    "すでに別のコレクションに属している動画から作者コレクションの関連付けを外します。空になった作者コレクションは削除されます。ディスク上のファイル位置は変わりません。",
  cleanupAuthorCollectionsSuccess:
    "{videos} 件の動画に対する {links} 件の関連付けを削除し、空の作者コレクションを {collections} 件削除しました。",
  cleanupAuthorCollectionsNothingToDo:
    "削除が必要な冗長な作者コレクション関連付けはありませんでした。",
  cleanupAuthorCollectionsFailed:
    "作者コレクションの整理に失敗しました",


  // Cloudflare Tunnel
  cloudflaredTunnel: "Cloudflare トンネル",
  enableCloudflaredTunnel: "Cloudflare Tunnelを有効にする",
  cloudflaredToken: "トンネルトークン (オプション)",
  cloudflaredTokenHelper:
    "ここにトンネルトークンを貼り付けるか、空のままにしてランダムなQuick Tunnelを使用します。",
  allowedHosts: "公開されたアプリケーションルート",
  allowedHostsHelper:
    "Vite開発サーバー用の許可されたホストのリスト（カンマ区切り）。Cloudflare Tunnelのドメインホワイトリスト。",
  allowedHostsRequired:
    "トンネルトークンが提供されている場合、公開されたアプリケーションルートは必須です。",
  waitingForUrl: "Quick Tunnel URLを待機中...",
  running: "実行中",
  stopped: "停止",
  tunnelId: "トンネルID",
  accountTag: "アカウントタグ",
  copied: "コピーしました！",
  clickToCopy: "クリックしてコピー",
  quickTunnelWarning:
    "Quick TunnelのURLは、トンネルが再起動するたびに変更されます。",
  managedInDashboard:
    "パブリックホスト名はCloudflare Zero Trustダッシュボードで管理されています。",


  // Database Export/Import
  exportImportDatabase: "データベースのエクスポート/インポート",
  exportImportDatabaseDescription:
    "データベースをバックアップファイルとしてエクスポートするか、以前にエクスポートしたバックアップをインポートします。インポートすると、既存のデータがバックアップデータで上書きされます。",
  exportDatabase: "データベースをエクスポート",
  importDatabase: "データベースをインポート",
  mergeDatabase: "データベースをマージ",
  onlyDbFilesAllowed: ".dbファイルのみ許可されています",
  importDatabaseWarning:
    "警告：データベースをインポートすると、既存のすべてのデータが上書きされます。まず現在のデータベースをバックアップとしてエクスポートしてください。",
  mergeDatabaseWarning:
    "別の MyTube バックアップをこのインスタンスにマージします。既存のレコードは保持され、アップロードしたバックアップにしかないレコードだけが追加されます。",
  mergeDatabaseContentsVideos: "動画はソース URL で照合され、既存の動画は保持されます。",
  mergeDatabaseContentsCollections:
    "コレクションとその所属動画は同名コレクションにマージされます。",
  mergeDatabaseContentsSubscriptions:
    "購読は URL ごとにマージされ、既存の購読は保持されます。",
  mergeDatabaseContentsHistory:
    "ダウンロード履歴とダウンロード追跡は、同じ項目がまだない場合に追加されます。",
  mergeDatabaseContentsTags:
    "タグ設定もマージされるため、取り込んだ動画のタグを UI で引き続き使えます。",
  mergeDatabaseKeepsCurrentData:
    "現在の設定、パスワード、進行中のダウンロード、タスク実行状態は置き換えられません。",
  mergeDatabaseStatisticsNotice:
    "このインスタンスで収集された統計はローカルのままで、アップロードしたデータベースからはマージされません。",
  mergeDatabasePreviewScanning: "アップロードされたデータベースをスキャン中...",
  mergeDatabasePreviewResults: "マージプレビュー",
  mergeDatabasePreviewConfirmHint: "件数が想定どおりの場合にのみ続行してください。",
  mergeDatabasePreviewFailed: "アップロードされたデータベースのスキャンに失敗しました: {error}",
  mergeDatabasePreviewErrorDefault: "アップロードされたデータベースをスキャンできませんでした。",
  mergeDatabaseMergedCount: "マージ対象: {count}",
  mergeDatabaseSkippedCount: "スキップ: {count}",
  mergeDatabasePreviewVideos: "動画",
  mergeDatabasePreviewCollections: "コレクション",
  mergeDatabasePreviewCollectionLinks: "コレクション関連",
  mergeDatabasePreviewSubscriptions: "購読",
  mergeDatabasePreviewDownloadHistory: "ダウンロード履歴",
  mergeDatabasePreviewVideoDownloads: "ダウンロード追跡",
  mergeDatabasePreviewTags: "タグ",
  mergeDatabasePreviewFavoriteCollections: "お気に入りのコレクション",
  mergeDatabasePreviewFavoriteAuthors: "お気に入りの作者",
  selectDatabaseFile: "データベースファイルを選択",
  databaseExportedSuccess: "データベースのエクスポートが成功しました",
  databaseExportFailed: "データベースのエクスポートに失敗しました",
  databaseImportedSuccess:
    "データベースのインポートが成功しました。既存のデータがバックアップデータで上書きされました。",
  databaseImportFailed: "データベースのインポートに失敗しました",
  databaseMergedSuccess:
    "データベースのマージに成功しました。既存データを保持したまま、バックアップ内の不足分を追加しました。",
  databaseMergeFailed: "データベースのマージに失敗しました",
  cleanupBackupDatabases: "バックアップデータベースをクリーンアップ",
  cleanupBackupDatabasesWarning:
    "警告：これにより、以前のインポート時に作成されたすべてのバックアップデータベースファイル（mytube-backup-*.db.backup）が永続的に削除されます。この操作は元に戻せません。続行してもよろしいですか？",
  backupDatabasesCleanedUp:
    "バックアップデータベースのクリーンアップが成功しました",

  // Media Integrity Audit
  mediaIntegrityAudit: "メディア整合性チェック",
  mediaIntegrityAuditDescription:
    "ライブラリにある動画のファイルが欠落している、途中で切れている、または読み取れない状態になっていないかを確認します。何も変更されません。問題ごとに推奨される対処が表示されるので、実行するかどうかを判断してください。",
  mediaIntegrityAuditCheckTimeline:
    "ファイル途中のコンテンツ欠落もチェックする（低速。大きなライブラリでは数分かかる場合があります）",
  mediaIntegrityAuditRun: "チェックを実行",
  mediaIntegrityAuditRunning:
    "ライブラリをチェックしています。数分かかる場合があります。実行中は別のタブに切り替えても構いません。",
  mediaIntegrityAuditTimeout:
    "チェックが、サーバーが 1 回のリクエストに許可する時間を超えました。チェックはバックグラウンドで続行され、完了したファイルは記録されます。数分後にもう一度実行すると、続きから再開されます。",
  mediaIntegrityAuditFailed: "整合性チェックに失敗しました。",
  mediaIntegrityAuditSummaryClean: "{checked} 本の動画をチェックしました。問題は見つかりませんでした。",
  mediaIntegrityAuditSummaryProblems:
    "{checked} 本の動画をチェックしました。{count} 本に対処が必要です。",
  mediaIntegrityAuditTimelineNotChecked:
    "ファイル途中のコンテンツ欠落はチェックしていません。含めるには上のオプションをオンにしてください。",
  mediaIntegrityAuditTimelineIncomplete:
    "{count} 個のファイルでは途中の欠落を判定できませんでした。手動で確認するか、中断されたスキャンを再実行してください。",
  mediaIntegrityAuditActionRedownload: "推奨: この動画を再ダウンロードしてください。",
  mediaIntegrityAuditActionRefreshDuration:
    "推奨: 保存されている再生時間を更新してください。ファイル自体は正常に見えます。",
  mediaIntegrityAuditActionManualReview: "推奨: このファイルを手動で確認してください。",

  // History Filter
  filterAll: "すべて",
  backupDatabasesCleanupFailed:
    "バックアップデータベースのクリーンアップに失敗しました",
  restoreFromLastBackup: "最後のバックアップから復元",
  restoreFromLastBackupWarning:
    "警告：これにより、最後の自動バックアップファイルからデータベースが復元されます。すべての現在のデータがバックアップデータで上書きされます。この操作は元に戻せません。続行してもよろしいですか？",
  restoreFromLastBackupSuccess:
    "バックアップからデータベースの復元が成功しました",
  restoreFromLastBackupFailed: "バックアップからの復元に失敗しました",
  lastBackupDate: "最後のバックアップ日時",
  noBackupAvailable: "利用可能なバックアップがありません",
  failedToDownloadVideo:
    "動画のダウンロードに失敗しました。もう一度お試しください。",
  failedToDownload: "ダウンロードに失敗しました。もう一度お試しください。",
  openFolder: "フォルダを開く",
  openInNewTab: "新しいタブで開く",
  copyLink: "リンクをコピー",
  refresh: "更新",
  showSensitiveContent: "センシティブな内容を表示",
  hideSensitiveContent: "センシティブな内容を隠す",
  sensitiveContentWarning:
    "この動画にはセンシティブな内容が含まれている可能性があります。クリックして表示します。",
  soundNone: "なし",
  soundBell: "ベル音",
  soundMessage: "メッセージ受信",
  soundMicrowave: "電子レンジ音",
  soundNotification: "新着通知",
  soundDrop: "水に物が落ちる音",
  soundWater: "金属に水滴が落ちる音",
  videoLoadTimeout:
    "動画の読み込みに時間がかかりすぎています。もう一度お試しいただくか、接続をご確認ください。",
  failedToLoadVideo: "動画を読み込めませんでした。",
  videoLoadingAborted: "動画の読み込みが中止されました。",
  videoLoadNetworkError:
    "動画の読み込み中にネットワークエラーが発生しました。接続をご確認ください。",
  safariWebmLimitedSupportError:
    "Safari は WebM/VP9 コーデックのサポートが限定的で、特に 4K 動画では顕著です。Safari との互換性を高めるため、H.264/MP4 形式で動画を再ダウンロードしてください。",
  safariVideoDecodeError:
    "動画のデコードエラーです。Safari はこの動画コーデックをサポートしていない可能性があります。H.264/MP4 形式で再ダウンロードしてみてください。",
  videoDecodeError:
    "動画のデコードエラーです。ファイルが破損しているか、未対応のコーデックを使用している可能性があります。",
  safariVideoFormatNotSupported:
    "Safari ではこの動画形式はサポートされていません。Safari では H.264/MP4 動画が最も適しています。H.264 コーデックで再ダウンロードするか、Chrome などの別のブラウザをお試しください。",
  browserVideoFormatNotSupported:
    "お使いのブラウザではこの動画形式はサポートされていません。",

  // ロールベース設定ミドルウェアのエラー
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
  rssRoleDescription: "visitor は公開動画のみを表示し、admin は非表示の動画も含みます。作成後にロールを変更することはできません。",
  rssFilters: "Filters",
  rssChannelsSelectedAuthorDisabled: "Channel selected - author filter disabled",
  rssDays: "{days} days",

  settingsApiKeyForbidden:
    "APIキー認証では設定エンドポイントにアクセスできません。",
  settingsVisitorAccessRestricted:
    "訪問者ロール：このリソースへのアクセスは制限されています。",
  settingsVisitorWriteRestricted:
    "訪問者ロール：書き込み操作は許可されていません。読み取り専用アクセスのみです。",
  settingsVisitorWriteForbidden:
    "訪問者ロール：書き込み操作は許可されていません。",
  settingsAuthRequired:
    "認証が必要です。このリソースにアクセスするにはログインしてください。",

  // Filename template
  filenameTemplate: "ファイル命名",
  filenameTemplateDescription:
    "ダウンロードしたファイルの命名方法を選択します。従来互換以外のモードでは、メディアセンター向けのフォルダー構成を利用できます。",
  filenamePresetLabel: "命名モード",
  filenamePresetLegacy: "現在の互換モード（タイトル-作者-年）",
  filenamePresetMediaCenterDateIndex:
    "メディアセンター - 日付と連番でシーズン/エピソード",
  filenamePresetChannelYearDateIndex:
    "チャンネル – 年と日付ごとのシーズン/エピソード",
  filenamePresetPlaylistStaticIndex:
    "プレイリスト – シーズン 1 / インデックスごとのエピソード",
  filenamePresetPlaylistStaticDate:
    "プレイリスト – シーズン 1 / 日付ごとのエピソード",
  filenamePresetSourceDateFlat: "ソース - 日付、次にタイトル",
  filenamePresetSourceDateId: "ソース - 日付、タイトル、ソースID",
  filenamePresetCustom: "カスタムテンプレート",
  filenameCustomTemplateLabel: "カスタムテンプレート",
  filenameCustomTemplatePlaceholder: "{{ source_collection_name }}/{{ season_by_year__episode_by_date_and_index }} - {{ title }}.{{ ext }}",
  filenamePreviewTitle: "プレビュー",
  filenamePreviewVideo: "動画",
  filenamePreviewThumbnail: "サムネイル",
  filenamePreviewSubtitle: "字幕",
  filenamePreviewScenarioChannel: "チャンネル",
  filenamePreviewScenarioPlaylist: "プレイリスト",
  filenamePreviewScenarioSingle: "単体動画",
  filenameWarningMediaPlaylistIndexUnavailable:
    "プレイリスト以外のソースでは media_playlist_index を利用できないため、00 にフォールバックします。",
  filenameWarningSourceCollectionMetadataMayBeEmpty:
    "単一動画のダウンロードでは source_collection_name/id が空になる場合があります。",
  filenameWarningIdSourceSemanticsV2:
    "id は常にソースプラットフォームの動画 ID を意味するようになりました。既存ライブラリの一括リネームでは以前、MyTube のローカル行 ID が使われていました。その以前の値が必要な場合は local_video_id を使用してください。",
  filenameValidating: "検証中…",
  filenameValidationError: "テンプレートエラー",
  filenameBatchRenameButton:
    "既存のファイル名を現在のパターンに合わせて変更",
  filenameBatchRenameDescription:
    "すべてのローカル動画、画像、字幕ファイルを、上に表示されている現在の命名パターンに合わせてリネームします。保存は今後のダウンロードの既定値だけを変更します。リネーム中はダウンロードが一時停止されます。",
  filenameBatchRenameDisabledRunning:
    "すでにリネームジョブが実行中です。",
  filenameBatchRenameDisabledInvalidTemplate:
    "リネームを実行する前にカスタムテンプレートを修正してください。",
  filenameBatchRenameConfirmTitle: "すべてのローカルファイルをリネームしますか？",
  filenameBatchRenameConfirmBody:
    "これにより、設定をまだ保存していなくても、すべてのローカル動画、サムネイル、字幕ファイルが上に表示されている現在の命名パターンに合わせてリネームされます。この操作は自動的には元に戻せません。途中で中断された場合でも、すでにリネームされたファイルは新しい名前のままになります。",
  filenameBatchRenameConfirm: "リネームを開始",
  filenameBatchRenameRunning: "ファイル名を変更中…",
  filenameBatchRenamePaused:
    "リネームの進行中はダウンロードが一時停止されます。",
  filenameBatchRenameComplete: "リネーム完了",
  filenameBatchRenameSummary:
    "{succeeded} 件変更、{skipped} 件スキップ、{failed} 件失敗。",
  filenameBatchRenameError: "名前変更に失敗しました",
  // Filename template reference (information panel)
  filenameRefInformationTitle: '説明',
  filenameRefInfoLiquid: '{{ title }} のような Liquid 構文を使用して、MyTube の命名エイリアスや 1 単語の yt-dlp メタデータフィールドを参照できます。',
  filenameRefInfoYtdlp:
    '%(upload_date>%Y-%m-%d)s や %(subtitles.en.-1.ext)s のような yt-dlp 構文を使用して、日付のフォーマット、再生時間、ネストされた生メタデータパスを参照できます。',
  filenameRefInfoExtension: 'ファイル名の最終セグメントは .{{ ext }}、.%(ext)s、または .%(ext)S で終わる必要があります。',
  filenameRefInfoFallbacks:
    '単一動画のダウンロードでは source_collection_name/id が空になる場合があります。media_playlist_index はプレイリスト以外のソースでは 00 にフォールバックします。',
  filenameRefSectionCoreTitle: 'コアフィールド',
  filenameRefSectionUploadTitle: 'upload_* 名前空間',
  filenameRefSectionSourceTitle: 'source_* 名前空間',
  filenameRefSectionPlaylistTitle: 'プレイリスト名前空間',
  filenameRefSectionSeasonTitle: 'season_* エイリアス',
  filenameRefSectionStaticTitle: 'static_* エイリアス',
  filenameRefSectionRawMetadataTitle: '生の yt-dlp メタデータ',
  filenameRefSectionRawMetadataDescription: 'これらのパターンは組み込みエイリアスを超えた yt-dlp メタデータにアクセスします。',
  filenameRefItemTitleDesc: '動画タイトル。',
  filenameRefItemIdDesc: "安定したソースプラットフォーム動画 ID のエイリアス。",
  filenameRefItemSourceVideoIdDesc: "安定したソースプラットフォーム動画 ID。",
  filenameRefItemLocalVideoIdDesc: "MyTube ライブラリ内のローカル行 ID。",
  filenameRefItemDownloadDatetimeDesc: "UTC のダウンロード時刻（YYYY-MM-DD_HH-MM-SS 形式）。",
  filenameRefItemExtDesc: 'ドットを除いた最終ファイル拡張子。',
  filenameRefItemUploaderDesc: '投稿者または作者名。',
  filenameRefItemChannelDesc: 'チャンネル名。投稿者にフォールバックします。',
  filenameRefItemDurationStringDesc: 'HH-MM-SS または MM-SS 形式の再生時間。',
  filenameRefItemArtistNameDesc: 'メディアセンター命名用のアーティスト風フォールバックチェーン。',
  filenameRefItemUploadDateDesc: 'YYYYMMDD 形式のアップロード日。',
  filenameRefItemUploadYyyyMmDdDesc: 'YYYY-MM-DD 形式のアップロード日。',
  filenameRefItemUploadYearDesc: 'アップロード年。',
  filenameRefItemUploadMonthDesc: 'アップロード月。',
  filenameRefItemUploadDayDesc: 'アップロード日（月の何日か）。',
  filenameRefItemSourceCustomNameDesc: 'ユーザー定義のソースまたはサブスクリプション名。オーバーライドがない場合、直接ダウンロードは投稿者またはチャンネルにフォールバックします。',
  filenameRefItemSourceCollectionNameDesc: '利用可能な場合のチャンネル、プレイリスト、またはコレクション名。',
  filenameRefItemSourceCollectionIdDesc: '利用可能な場合のチャンネル、プレイリスト、またはコレクション ID。',
  filenameRefItemSourceCollectionTypeDesc: 'channel、playlist、single、unknown のいずれか。',
  filenameRefItemMediaPlaylistIndexDesc: '2 桁にゼロ埋めされたプレイリストインデックス。',
  filenameRefItemSeasonFromDateDesc: 'アップロード年。',
  filenameRefItemSeasonEpisodeFromDateDesc: '日付ベースのエピソードキー。',
  filenameRefItemSeasonEpisodeIndexFromDateDesc: '日付ベースのエピソードキーに 1 日あたり 2 桁のインデックスサフィックス付き。',
  filenameRefItemSeasonByYearEpisodeByDateDesc: '年別シーズンフォルダーと日付ベースのエピソードキー。',
  filenameRefItemSeasonByYearEpisodeByDateAndIndexDesc: '年別シーズンフォルダーと日付ベースのエピソードキー（1 日あたりインデックスサフィックス付き）。',
  filenameRefItemStaticSeasonEpisodeByIndexDesc: 'シーズン 1 フォルダーとプレイリスト順の 2 桁エピソード番号。',
  filenameRefItemStaticSeasonEpisodeByDateDesc: 'シーズン 1 フォルダーと日付ベースのエピソードキー。',
  filenameRefItemGenericSingleWordDesc: '生のメタデータに存在する任意の 1 単語 yt-dlp メタデータフィールドは、Liquid 構文で参照できます。',
  filenameRefItemBasicYtdlpDesc: 'yt-dlp プレースホルダー構文は title、id、channel、uploader、upload_date、ext に対応しています。',
  filenameRefItemFormattedUploadDateDesc: 'yt-dlp の日付フォーマットで upload_date をフォーマットします。',
  filenameRefItemFormattedDurationDesc: 'yt-dlp の時間フォーマットで再生時間をフォーマットします。',
  filenameRefItemNestedPathDesc: 'yt-dlp プレースホルダー構文を通じて、配列インデックスを含むネストされた生メタデータパスを読み取ります。',

  // Statistics
  statisticsTitle: "統計",
  statisticsSection: "統計",
  statisticsHelper: "統計は MyTube 内にのみローカル保存されます。",
  statisticsEnableLabel: "統計収集を有効にする",
  statisticsRetentionLabel: "詳細なイベントデータを保持する",
  statisticsRetention90: "90日",
  statisticsRetention365: "365日",
  statisticsRetentionForever: "無期限",
  statisticsCaptureSearchTextLabel: "レポートに生の検索テキストを含める",
  statisticsTrackVisitorLabel: "訪問者の利用状況を追跡する",
  statisticsKeepDataLabel: "収集を無効にしてもデータを保持する",
  statisticsClear: "収集した統計を消去",
  statisticsClearConfirm: "収集した統計データをすべて消去しますか？",
  statisticsClearSuccess: "統計データを消去しました。",
  statisticsAdminOnly: "統計は管理者専用です。",
  statisticsDisabledNotice:
    "統計収集は無効です。設定 → 詳細設定 → 統計 で有効にしてください。",
  statisticsDisabledKeepVisibleNotice:
    "統計収集は無効です。既存のレポートは消去するまで引き続き利用できます。",
  statisticsDisabledOpenSettings: "設定で変更",
  statisticsHealth: "統計の状態",
  statisticsLastRunAt: "最終実行 {date}",
  statisticsWorkerNotRunYet: "ワーカーはまだ実行されていません",
  statisticsDirtyDays: "再集計待ちの日数: {count}",
  statisticsSealedDays: "確定済み日数: {count}",
  statisticsLastHourAccepted: "直近1時間の受付件数: {count}",
  statisticsDropped: "破棄: {count}",
  statisticsErrors: "エラー: {count}",
  statisticsSealedDayDrops: "封印済み日のドロップ: {count}",
  statisticsCompletedCount: "{count} 件完了",
  statisticsFailedCount: "{count} 件失敗",
  statisticsNotEnoughHistoricalDataYet:
    "履歴データがまだ十分ではありません",
  statisticsNoData: "データがありません",
  statisticsItem: "項目",
  statisticsValue: "値",
  statisticsDaysRemaining: "残り {count} 日",
  statisticsDiskRunwayUnavailable: "この保存モードでは利用できません",
  statisticsDiskRunwayInsufficientActivity: "最近のアクティビティが不足しています",
  statisticsFailureBucket_auth_required: "認証が必要です",
  statisticsFailureBucket_source_unavailable: "ソースを利用できません",
  statisticsFailureBucket_geo_or_network_blocked: "地域またはネットワークによりブロック",
  statisticsFailureBucket_extractor_changed: "抽出ロジックが変更されました",
  statisticsFailureBucket_filesystem_error: "ファイルシステムエラー",
  statisticsFailureBucket_cloud_upload_failed: "クラウドアップロード失敗",
  statisticsFailureBucket_unknown: "不明",
  totalVideos: "動画総数",
  totalStorage: "総ストレージ",
  downloadSuccessRate: "ダウンロード成功率",
  netNewVideos: "純増動画数",
  downloadVolume: "ダウンロード容量",
  watchTime: "視聴時間",
  diskRunway: "ディスク余裕日数",
  activeSubscriptions: "有効な購読",
  activeRssTokens: "有効な RSS トークン",
  watchTimeByDay: "日別視聴時間",
  completedVsFailedByDay: "日別の完了/失敗ダウンロード",
  libraryAdditionsByDay: "日別ライブラリ追加数",
  topWatchedVideos: "最も視聴された動画",
  mostProductiveSubscriptions: "最も成果の高い購読",
  mostAccessedRssFeeds: "最もアクセスされた RSS フィード",
  mostCommonFailures: "最も多い失敗カテゴリ",
  largestNeverWatched: "一度も視聴されていない最大項目",
  last7Days: "過去7日間",
  last30Days: "過去30日間",
  last90Days: "過去90日間",
  last365Days: "過去365日間",
  exportCsv: "CSV をエクスポート",
  exportJson: "JSON をエクスポート",
  recomputeStatistics: "再計算",
  favorite: "お気に入り",
  favoritesEmptyTitle: "お気に入りはまだありません",
  favoritesEmptySubtitle: "コレクションや作者に星を付けるとここに表示されます。",
  favoriteCollection: "コレクションをお気に入りに追加",
  favoriteAuthor: "作者をお気に入りに追加",
  unfavorite: "お気に入りから削除",
  favoriteCollections: "お気に入りのコレクション",
  favoriteAuthors: "お気に入りの作者",
  topRated: "高評価",
  topRatedSubtitle: "ライブラリの高評価動画",
  featured: "おすすめ",
  continueWatching: "続きを見る",
  browseCollections: "コレクションを閲覧",
  findAuthors: "作者を検索",
  favoritesUpdateFailed: "お気に入りを更新できませんでした",
  favoriteUnavailable: "利用不可",
  favoritesLoadFailed: "一部のお気に入りを読み込めませんでした",
  stars: "つ星",
  play: "再生",
  openCollection: "コレクションを開く",

  // Gesture Login (admin only)
  or: "または",
  gestureLogin: "ジェスチャーログイン",
  gestureLoginHelper: "3x3 のパターンを描いて管理者としてサインインします。ジェスチャーを3回間違えても、復旧手段としてパスワードログインは利用できます。",
  gestureLoginConvenienceWarning: "ジェスチャーは利便性のための手段であり、パスワードの代わりにはなりません。可能な限り HTTPS を使用してください。",
  gestureLoginPasswordRequired: "先にパスワードログインを有効にして保存してください。",
  gestureLoginSavePrerequisitesFirst: "ジェスチャーログインを有効にする前に、ログインとパスワードの設定を保存してください。",
  gestureLoginDisablePasswordBlocked: "パスワードログインを無効にする前に、ジェスチャーログインをオフにしてください。",
  gestureLoginSetUpTitle: "ジェスチャーログインの設定",
  gestureLoginChange: "ジェスチャーを変更",
  gestureLoginChangeTitle: "ジェスチャーを変更",
  gestureLoginSetNew: "新しいジェスチャーを設定",
  gestureLoginRemoveTitle: "ジェスチャーログインをオフにする",
  gestureLoginRemoveMessage: "保存されたジェスチャーが直ちに削除されます。この操作は取り消せません。",
  gestureLoginRemoveFailed: "ジェスチャーログインを削除できませんでした。もう一度お試しください。",
  gestureLoginStep: "ステップ {current} / {total}",
  gestureLoginDrawInstruction: "3つ以上の点をつなぐジェスチャーを描いてください。",
  gestureLoginConfirmInstruction: "確認のため、同じジェスチャーをもう一度描いてください。",
  gestureLoginReleaseInstruction: "長押ししながら描き、離すとこのステップを確定します。",
  gestureLoginSignInInstruction: "長押ししながら描き、離すとサインインします。",
  gestureLoginStepTwoAnnouncement: "確認のため、同じジェスチャーをもう一度描いてください。",
  gestureLoginMinimumDots: "3つ以上の点をつなぐジェスチャーを描いてください。",
  gestureLoginMismatch: "ジェスチャーが一致しません。最初からやり直してください。",
  gestureLoginSaveFailed: "ジェスチャーログインを保存できませんでした。もう一度お試しください。",
  gestureLoginLockedSettings: "一時的にロックされています。サインアウトし、管理者パスワードで1回ログインすると復旧します。",
  gestureLoginLockedPasswordRecovery: "3回間違えたためジェスチャーログインはロックされています。管理者パスワードで1回サインインすると復旧します。",
  gestureLoginIncorrectAttemptsRemaining: "ジェスチャーが違います。残り {count} 回です。",
  gestureLoginStateUnavailable: "ジェスチャーログインの状態を確認できなかったため、現在パスワードログインを無効にできません。",
  gestureLoginUnavailable: "ジェスチャーログインは利用できません。",
  gestureLoginResetRequired: "保存されたジェスチャーはこのサーバーでは検証できなくなりました。新しく設定してください。",
  gestureLoginStatusFailed: "ジェスチャーログインの状態を読み込めませんでした。",
  gestureLoginRetryStatus: "再試行",
  downloadBilibiliDanmaku: "Bilibili 弾幕をダウンロード",
  downloadBilibiliDanmakuDescription: "動画のダウンロード後に現在のパートの弾幕を取得します。失敗しても動画には影響しません。",
  danmaku: "弾幕",
  danmakuLoading: "弾幕を読み込み中…",
  danmakuReady: "弾幕の準備完了",
  danmakuEmpty: "対応する弾幕がありません",
  danmakuNone: "弾幕トラックなし",
  danmakuLoadFailed: "弾幕を読み込めません",
  danmakuIgnored: "無視したコメント",
  danmakuOperationFailed: "弾幕を更新できません。保存済みトラックは利用できます。",
  danmakuArea: "表示エリア",
  danmakuAreaFull: "全体",
  danmakuOpacity: "不透明度",
  danmakuSize: "文字サイズ",
  danmakuSpeed: "速度",
  danmakuOffset: "オフセット（秒、正の値で遅延）",
  danmakuExternalNotice: "ピクチャーインピクチャー、キャスト、外部プレーヤーには弾幕は表示されません。",
  danmakuImport: "Bilibili XML をインポート（最大 8 MiB）",
  danmakuInvalidFile: "有効な UTF-8 Bilibili XML ファイルを選択してください（最大 8 MiB）。",
  danmakuReplaceConfirm: "現在の弾幕を置き換えますか？",
  danmakuLoad: "弾幕を取得",
  danmakuRefresh: "Bilibili 弾幕を取得／再試行",
  danmakuDeleteConfirm: "保存済みの弾幕を削除しますか？",
  danmakuDelete: "弾幕を削除",

  // Multi-instance federation
  federationTitle: "マルチインスタンス ライブラリ",
  federationDescription: "複数の MyTube サーバーを接続します。他のインスタンスにこのライブラリの読み取りを許可し、ここから他のインスタンスのライブラリを読み取れます。",
  federationHelpToggle: "使い方",
  federationHelpStepsTitle: "はじめに",
  federationHelpStep1: "動画を共有したいインスタンスで「{section}」の「{action}」を選び、キーをコピーします。キーは一度しか表示されません。",
  federationHelpStep2: "視聴に使うインスタンスで「{section}」の「{action}」を選び、相手のアドレスとキーを入力します。アドレスは、ローカルネットワークのアドレスなど、このサーバーから到達できるものを使ってください。",
  federationHelpStep3: "相手の動画は約 1 分ごとに同期され、どのインスタンスのものかを示すラベル付きでライブラリに表示されます。",
  federationHelpNotesTitle: "知っておきたいこと",
  federationHelpNoteOwner: "ほかのインスタンスの動画は管理者にだけ表示されます。「{setting}」がオフの場合は、このインスタンスを開ける人なら誰でも見られます。ここでは読み取り専用なので、編集・評価・削除は元のインスタンスで行ってください。",
  federationHelpNoteNetwork: "両方のインスタンスに、この機能を含む MyTube のバージョンが必要です。ローカルネットワークのアドレスは http を使えますが、インターネット上のアドレスは https が必要です。",
  federationHelpNoteBackup: "保存済みアクセスキーを保護する鍵をデータベースと一緒にバックアップしてください。MYTUBE_FEDERATION_KEY を設定している場合はその値、そうでなければデータディレクトリ内の federation.key です。これがないと、接続先インスタンスの保存済みキーを読み取れません。",
  federationHelpGuide: "詳しいガイドを読む",
  federationThisInstance: "このインスタンス",
  federationInstanceId: "インスタンス ID",
  federationCopy: "コピー",
  federationResetIdentity: "ID をリセット",
  federationResetIdentityTitle: "このインスタンスの ID をリセットしますか？",
  federationResetIdentityMessage: "稼働中の別のデプロイからコピーしたインスタンスの場合にのみ使用してください。このインスタンスに新しい ID が割り当てられ、発行したアクセスキーはすべて取り消されるため、他のインスタンスには新しいキーが必要になります。",
  federationResetIdentityDone: "ID をリセットし、アクセスキーを {count} 個取り消しました",
  federationTokensTitle: "他のインスタンスからのアクセス",
  federationTokensDescription: "他の MyTube サーバーにアクセスキーを発行すると、このライブラリを読み取れるようになります。各キーは 1 つのインスタンスでのみ使用できます。",
  federationCreateToken: "アクセスキーを発行",
  federationNoTokens: "まだアクセスキーは発行されていません。",
  federationTokenLabel: "ラベル",
  federationTokenScopes: "権限",
  federationScopeLibrary: "ライブラリの閲覧",
  federationScopeMedia: "メディアの再生",
  federationVisibility: "非表示の動画",
  federationVisibilityPublic: "表示中の動画のみ",
  federationVisibilityOwner: "非表示の動画を含む",
  federationExpiry: "有効期限",
  federationExpiryDays: "{days} 日後",
  federationTokenStatusActive: "有効",
  federationTokenStatusSuspended: "確認待ち",
  federationTokenStatusExpired: "期限切れ",
  federationTokenStatusRevoked: "取り消し済み",
  federationTokenBoundTo: "インスタンス {instanceId} が使用中",
  federationTokenUnused: "未使用",
  federationTokenLastUsed: "最終使用 {time}",
  federationTokenSuspendedHint: "このキーはデータベースの復元によって戻りました。引き続き有効にする場合は再開し、そうでなければ置き換えてください。",
  federationRotate: "キーを置き換え",
  federationRotateConfirm: "このアクセスキーを置き換えますか？現在のキーはすぐに使えなくなります。新しいキーを相手のインスタンスに渡してください。",
  federationRevoke: "取り消し",
  federationRevokeConfirm: "このアクセスキーを取り消しますか？相手のインスタンスはすぐにアクセスできなくなります。",
  federationDeleteTokenConfirm: "このアクセスキーを削除しますか？すぐに使えなくなり、元に戻せません。",
  federationCredentialTitle: "今すぐアクセスキーをコピーしてください",
  federationCredentialWarning: "キーが表示されるのはこの一度だけです。相手のインスタンスの設定に貼り付けてください。",
  federationCredentialCopied: "アクセスキーをコピーしました",
  federationCopyFailed: "コピーできませんでした。テキストを選択して手動でコピーしてください。",
  federationFromInstance: "{name} から",
  federationItemStale: "前回の同期で {name} に接続できなかったため、情報が古い可能性があります。",
  federationItemOffline: "{name} が現在応答していないため、この動画は再生できません。",
  federationPeersTitle: "接続中のインスタンス",
  federationPeersDescription: "他の MyTube サーバーが発行したアクセスキーで接続します。その動画はここに同期され、現時点ではあなただけが閲覧できます。",
  federationAddPeer: "インスタンスを接続",
  federationNoPeers: "まだ接続されたインスタンスはありません。",
  federationPeerUrl: "アドレス",
  federationPeerUrlHint: "このサーバーから到達できるアドレスです（例: http://192.168.1.20:5556）。リクエストはブラウザではなくこのサーバーから送られます。インターネット上のアドレスは https が必要です。",
  federationPeerCredential: "アクセスキー",
  federationPeerAdded: "インスタンスを接続しました。同期しています",
  federationPeerStatusPending: "同期待ち",
  federationPeerStatusOk: "同期済み",
  federationPeerStatusError: "同期に失敗しました。最後に同期した動画を表示しています",
  federationPeerStatusCredentialRejected: "アクセスキーが拒否されました",
  federationPeerStatusCredentialMissing: "アクセスキーを利用できません",
  federationPeerStatusIdentityMismatch: "このアドレスには別のインスタンスがあります",
  federationPeerStatusIncompatible: "更新が必要です",
  federationPeerDisabled: "無効",
  federationPeerLan: "ローカルネットワーク",
  federationPeerEnabled: "有効",
  federationPeerLastSync: "最終同期 {time}",
  federationPeerNeverSynced: "未同期",
  federationSyncNow: "今すぐ同期",
  federationSyncDone: "{name} を同期しました",
  federationSyncFailed: "{name} の同期に失敗しました: {error}",
  federationReplaceCredential: "アクセスキーを置き換え",
  federationReplaceCredentialDone: "アクセスキーを置き換えました。同期しています",
  federationRemovePeerConfirm: "{name} を削除しますか？{name} から同期した動画はここから削除されます。{name} 上では何も削除されません。",
  federationRemovePeerDone: "{name} と同期済みの動画 {count} 件を削除しました",
  federationActionFailed: "操作に失敗しました: {error}",
  federationLoadError: "マルチインスタンス設定を読み込めませんでした。",

};
