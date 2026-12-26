import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import '../core/config/app_config.dart';
import '../core/theme/app_theme.dart';
import '../features/auth/session_controller.dart';
import 'app_router.dart';

class SwasanaTeamApp extends StatefulWidget {
  const SwasanaTeamApp({super.key, this.session});

  /// Diisi saat pengujian.
  final SessionController? session;

  @override
  State<SwasanaTeamApp> createState() => _SwasanaTeamAppState();
}

class _SwasanaTeamAppState extends State<SwasanaTeamApp> {
  late final _session = widget.session ?? SessionController();
  final _navigator = GlobalKey<NavigatorState>();

  @override
  void initState() {
    super.initState();
    _session.addListener(_closePagesOnSignOut);
    unawaited(_session.restore());
  }

  /// Sesi bisa berakhir saat halaman profil atau dialog masih terbuka.
  void _closePagesOnSignOut() {
    if (_session.status == SessionStatus.signedOut) {
      _navigator.currentState?.popUntil((route) => route.isFirst);
    }
  }

  @override
  void dispose() {
    _session
      ..removeListener(_closePagesOnSignOut)
      ..dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => SessionScope(
    controller: _session,
    child: MaterialApp(
      title: AppConfig.appName,
      navigatorKey: _navigator,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      locale: const Locale('id'),
      supportedLocales: const [Locale('id')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: const SessionRouter(),
    ),
  );
}
