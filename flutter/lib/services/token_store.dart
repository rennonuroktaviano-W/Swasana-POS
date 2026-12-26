import 'package:flutter_secure_storage/flutter_secure_storage.dart';

abstract interface class TokenStore {
  Future<String?> read();
  Future<void> write(String? token);
}

/// Token disimpan terenkripsi di Keystore Android, Keychain iOS, atau
/// penyimpanan browser.
class SecureTokenStore implements TokenStore {
  const SecureTokenStore();

  static const _key = 'token';
  static const _storage = FlutterSecureStorage();

  @override
  Future<String?> read() async {
    try {
      return await _storage.read(key: _key);
    } catch (_) {
      // Kunci enkripsi bisa hilang setelah HP dipulihkan. Cukup masuk lagi.
      return null;
    }
  }

  @override
  Future<void> write(String? token) => token == null
      ? _storage.delete(key: _key)
      : _storage.write(key: _key, value: token);
}
