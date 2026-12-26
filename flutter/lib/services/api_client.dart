import 'dart:async';
import 'dart:convert';
import 'dart:io';

import '../core/config/app_config.dart';

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  /// Aman ditampilkan ke pengguna.
  final String message;
  final int? statusCode;

  @override
  String toString() => message;
}

/// Titik masuk tunggal untuk komunikasi dengan server.
class ApiClient {
  ApiClient({this.baseUrl = AppConfig.apiBaseUrl, HttpClient? httpClient})
    : _httpClient = httpClient ?? HttpClient();

  static const _timeout = Duration(seconds: 25);

  final String baseUrl;
  final HttpClient _httpClient;

  /// Token sesi karyawan. Kosong saat belum masuk.
  String? token;

  /// Dipanggil saat server menolak token yang sedang dipakai.
  void Function()? onExpired;

  Future<Object?> get(String path) => send('GET', path);

  Future<Object?> post(String path, Object? body) =>
      send('POST', path, body: body);

  Future<Object?> delete(String path) => send('DELETE', path);

  Future<Object?> send(String method, String path, {Object? body}) async {
    if (baseUrl.isEmpty) {
      throw const ApiException('API_BASE_URL belum diatur.');
    }
    try {
      return await _send(method, path, body).timeout(_timeout);
    } on IOException {
      throw const ApiException(
        'Tidak tersambung. Cek internet lalu coba lagi.',
      );
    } on TimeoutException {
      throw const ApiException('Koneksi terlalu lambat. Coba lagi.');
    }
  }

  Future<Object?> _send(String method, String path, Object? body) async {
    final sentToken = token;
    final request = await _httpClient.openUrl(
      method,
      Uri.parse('$baseUrl$path'),
    );
    request.headers.set(HttpHeaders.acceptHeader, 'application/json');
    if (sentToken != null) {
      request.headers.set(HttpHeaders.authorizationHeader, 'Bearer $sentToken');
    }
    if (body != null) {
      request.headers.contentType = ContentType.json;
      request.write(jsonEncode(body));
    }

    final response = await request.close();
    final text = await utf8.decodeStream(response);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return text.isEmpty ? null : jsonDecode(text);
    }
    if (response.statusCode == HttpStatus.unauthorized &&
        sentToken != null &&
        sentToken == token) {
      onExpired?.call();
    }
    throw ApiException(_errorMessage(text), statusCode: response.statusCode);
  }

  static String _errorMessage(String text) {
    try {
      if (jsonDecode(text) case {'error': final String message}) return message;
    } on FormatException {
      // Bukan JSON, misalnya halaman galat dari proxy.
    }
    return 'Server sedang bermasalah. Coba lagi sebentar.';
  }

  void close() => _httpClient.close();
}
