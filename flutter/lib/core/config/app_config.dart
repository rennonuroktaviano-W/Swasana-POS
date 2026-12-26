import 'package:flutter/foundation.dart';

abstract final class AppConfig {
  static const appName = 'Swasana Tim';

  static const _customApi = String.fromEnvironment('API_BASE_URL');

  /// Bisa diganti lewat `--dart-define=API_BASE_URL=...`.
  /// Versi web memakai server tempat aplikasinya dibuka.
  static final apiBaseUrl = _customApi.isNotEmpty
      ? _customApi
      : kIsWeb
      ? Uri.base.origin
      : 'https://swasana-pos.vercel.app';

  /// Dibuka di Safari iPhone, belum dipasang ke layar utama.
  /// Penanda `terpasang` berasal dari `start_url` di `web/manifest.json`.
  static final needsInstallHint =
      kIsWeb &&
      defaultTargetPlatform == TargetPlatform.iOS &&
      !Uri.base.queryParameters.containsKey('terpasang');
}
