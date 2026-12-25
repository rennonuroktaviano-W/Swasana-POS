import 'dart:convert';
import 'dart:io';

import '../core/config/app_config.dart';

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() => 'ApiException($statusCode): $message';
}

/// Titik masuk tunggal untuk komunikasi dengan backend.
class ApiClient {
  ApiClient({this.baseUrl = AppConfig.apiBaseUrl, HttpClient? httpClient})
    : _httpClient = httpClient ?? HttpClient();

  final String baseUrl;
  final HttpClient _httpClient;

  Future<Object?> get(String path) => send('GET', path);

  Future<Object?> post(String path, Object? body) =>
      send('POST', path, body: body);

  Future<Object?> send(String method, String path, {Object? body}) async {
    if (baseUrl.isEmpty) {
      throw const ApiException('API_BASE_URL belum diatur.');
    }

    final request = await _httpClient.openUrl(
      method,
      Uri.parse('$baseUrl$path'),
    );
    request.headers.set(HttpHeaders.acceptHeader, 'application/json');
    if (body != null) {
      request.headers.contentType = ContentType.json;
      request.write(jsonEncode(body));
    }

    final response = await request.close();
    final text = await utf8.decodeStream(response);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException('Permintaan gagal.', statusCode: response.statusCode);
    }
    return text.isEmpty ? null : jsonDecode(text);
  }

  void close() => _httpClient.close();
}
