import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:swasana_pos/app/app.dart';
import 'package:swasana_pos/core/config/app_config.dart';

void main() {
  testWidgets('menampilkan halaman awal', (tester) async {
    await tester.pumpWidget(const SwasanaPosApp());

    expect(find.text(AppConfig.appName), findsOneWidget);
    expect(find.text(AppConfig.appDescription), findsOneWidget);
  });

  testWidgets('tombol tema mengganti terang ke gelap', (tester) async {
    await tester.pumpWidget(const SwasanaPosApp());
    Brightness brightness() =>
        Theme.of(tester.element(find.byType(Scaffold))).brightness;
    expect(brightness(), Brightness.light);

    await tester.tap(find.byTooltip('Ganti tema'));
    await tester.pumpAndSettle();

    expect(brightness(), Brightness.dark);
  });
}
