import 'package:flutter/widgets.dart';

import '../../models/hris.dart';
import '../../services/api_client.dart';
import '../../services/clock_evidence.dart';
import '../../services/hris_service.dart';
import '../../services/token_store.dart';

enum SessionStatus { loading, signedOut, signedIn }

class SessionController extends ChangeNotifier {
  SessionController({
    ApiClient? api,
    this.store = const SecureTokenStore(),
    this.evidence = const DeviceClockEvidence(),
  }) : _api = api ?? ApiClient() {
    _api.onExpired = signOut;
  }

  final ApiClient _api;
  final TokenStore store;
  final ClockEvidence evidence;
  late final hris = HrisService(_api);

  SessionStatus _status = SessionStatus.loading;
  SessionStatus get status => _status;

  Future<void> restore() async {
    _api.token = await store.read();
    _setStatus(
      _api.token == null ? SessionStatus.signedOut : SessionStatus.signedIn,
    );
  }

  Future<void> signIn(String code, String pin) async {
    final data = await _api.post('/api/karyawan/login', {
      'code': code,
      'pin': pin,
    });
    await _saveToken((data! as Json)['token'] as String);
    _setStatus(SessionStatus.signedIn);
  }

  /// Server mengakhiri sesi di perangkat lain dan memberi token baru.
  Future<void> changePin(String pin, String newPin) async {
    final data = await _api.post('/api/karyawan/pin', {
      'pin': pin,
      'newPin': newPin,
    });
    await _saveToken((data! as Json)['token'] as String);
  }

  Future<void> signOut() async {
    await _saveToken(null);
    _setStatus(SessionStatus.signedOut);
  }

  Future<void> _saveToken(String? token) {
    _api.token = token;
    return store.write(token);
  }

  void _setStatus(SessionStatus status) {
    _status = status;
    notifyListeners();
  }

  @override
  void dispose() {
    _api.close();
    super.dispose();
  }
}

/// Menyediakan [SessionController] ke seluruh halaman.
class SessionScope extends InheritedNotifier<SessionController> {
  const SessionScope({
    super.key,
    required SessionController controller,
    required super.child,
  }) : super(notifier: controller);

  static SessionController of(BuildContext context) =>
      context.getInheritedWidgetOfExactType<SessionScope>()!.notifier!;

  static SessionController watch(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<SessionScope>()!.notifier!;
}
