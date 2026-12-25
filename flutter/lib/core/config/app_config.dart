abstract final class AppConfig {
  static const appName = 'Swasana POS';
  static const appDescription = 'Aplikasi point of sale Swasana.';

  /// Diisi lewat `--dart-define=API_BASE_URL=...`.
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');
}
