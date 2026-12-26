import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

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
  ApiClient({String? baseUrl, http.Client? httpClient})
    : baseUrl = baseUrl ?? AppConfig.apiBaseUrl,
      _httpClient = httpClient ?? http.Client();

  static const _timeout = Duration(seconds: 25);

  final String baseUrl;
  final http.Client _httpClient;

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
    } on ApiException {
      rethrow;
    } on TimeoutException {
      throw const ApiException('Koneksi terlalu lambat. Coba lagi.');
    } on Exception {
      throw const ApiException(
        'Tidak tersambung. Cek internet lalu coba lagi.',
      );
    }
  }

  Future<Object?> _send(String method, String path, Object? body) async {
    final sentToken = token;
    final request = http.Request(method, Uri.parse('$baseUrl$path'));
    request.headers['Accept'] = 'application/json';
    if (sentToken != null) {
      request.headers['Authorization'] = 'Bearer $sentToken';
    }
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }

    final response = await _httpClient.send(request);
    final text = await response.stream.bytesToString();
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return text.isEmpty ? null : jsonDecode(text);
    }
    if (response.statusCode == 401 && sentToken != null && sentToken == token) {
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
