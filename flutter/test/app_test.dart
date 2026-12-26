import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:swasana_pos/app/app.dart';
import 'package:swasana_pos/core/format.dart';
import 'package:swasana_pos/features/auth/session_controller.dart';
import 'package:swasana_pos/services/api_client.dart';
import 'package:swasana_pos/services/clock_evidence.dart';
import 'package:swasana_pos/services/token_store.dart';

class _MemoryStore implements TokenStore {
  _MemoryStore([this.token]);
  String? token;

  @override
  Future<String?> read() async => token;

  @override
  Future<void> write(String? value) async => token = value;
}

class _FakeEvidence implements ClockEvidence {
  @override
  Future<Map<String, Object>?> collect() async => {'photo': 'x'};
}

class _FakeServer extends ApiClient {
  Map<String, Object>? attendance;
  bool isExpired = false;

  @override
  Future<Object?> send(String method, String path, {Object? body}) async {
    if (isExpired) {
      onExpired?.call();
      throw const ApiException('Sesi berakhir. Masuk lagi.', statusCode: 401);
    }
    final today = toDay(toWib(DateTime.now()));
    switch ('$method $path') {
      case 'POST /api/karyawan/login':
        if ((body! as Map)['pin'] != '582914') {
          throw const ApiException('Kode karyawan atau PIN salah.');
        }
        return {'token': 'token-uji'};
      case 'POST /api/karyawan/absensi':
        expect((body! as Map)['kind'], 'masuk');
        return attendance = {
          'day': today,
          'clockIn': DateTime.now().toUtc().toIso8601String(),
          'lateMinutes': 0,
        };
      case 'GET /api/karyawan/beranda':
        return {
          'today': today,
          'employee': {
            'code': 'SW001',
            'name': 'Budi Santoso',
            'position': 'Barista',
            'phone': '',
            'joinedOn': '2026-02-01',
          },
          'attendance': attendance,
          'schedules': [
            {'day': today, 'name': 'Pagi', 'start': '09:00', 'end': '17:00'},
          ],
          'announcements': <Object>[],
          'leaveBalance': 12,
          'month': {'present': 3, 'lateDays': 1, 'lateMinutes': 18},
        };
    }
    return <Object>[];
  }
}

void main() {
  late _FakeServer server;

  Future<void> open(WidgetTester tester, {String? token}) async {
    tester.view
      ..physicalSize = const Size(780, 1688)
      ..devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    server = _FakeServer();
    await tester.pumpWidget(
      MediaQuery(
        data: MediaQueryData.fromView(tester.view)
            .copyWith(disableAnimations: true),
        child: SwasanaTeamApp(
          session: SessionController(
            api: server,
            store: _MemoryStore(token),
            evidence: _FakeEvidence(),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
  }

  testWidgets('masuk dengan kode dan PIN', (tester) async {
    await open(tester);
    await tester.enterText(find.byType(TextField).first, 'SW001');
    await tester.enterText(find.byType(TextField).last, '111111');
    await tester.ensureVisible(find.text('Masuk'));
    await tester.tap(find.text('Masuk'));
    await tester.pumpAndSettle();
    expect(find.text('Kode karyawan atau PIN salah.'), findsOneWidget);

    await tester.enterText(find.byType(TextField).last, '582914');
    await tester.ensureVisible(find.text('Masuk'));
    await tester.tap(find.text('Masuk'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Budi'), findsOneWidget);
    expect(find.text('Shift Pagi'), findsOneWidget);
  });

  testWidgets('absen masuk mengganti tombol menjadi absen pulang', (
    tester,
  ) async {
    await open(tester, token: 'token-uji');
    await tester.tap(find.text('Absen masuk'));
    await tester.pumpAndSettle();
    expect(find.text('Absen pulang'), findsOneWidget);
  });

  testWidgets('sesi yang berakhir kembali ke halaman masuk', (tester) async {
    await open(tester, token: 'token-uji');
    server.isExpired = true;
    await tester.tap(find.text('Cuti'));
    await tester.pumpAndSettle();
    expect(find.text('PIN 6 angka'), findsOneWidget);
  });

  test('format tanggal dan uang memakai kebiasaan Indonesia', () {
    expect(formatRupiah(1234567), 'Rp 1.234.567');
    expect(formatDay('2026-12-26'), 'Sab, 26 Des');
    expect(formatClock(DateTime.utc(2026, 12, 26, 17, 5)), '00.05');
  });
}
