abstract final class AppConfig {
  static const appName = 'Swasana Tim';

  /// Bisa diganti lewat `--dart-define=API_BASE_URL=...`.
  static const apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://swasana-pos.vercel.app',
  );
}
