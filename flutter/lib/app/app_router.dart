import 'package:flutter/material.dart';

import '../core/theme/app_theme.dart';
import '../features/auth/login_page.dart';
import '../features/auth/session_controller.dart';
import '../features/shell/shell_page.dart';

/// Halaman pertama mengikuti status sesi karyawan.
class SessionRouter extends StatelessWidget {
  const SessionRouter({super.key});

  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
    duration: const Duration(milliseconds: 350),
    child: switch (SessionScope.watch(context).status) {
      SessionStatus.loading => const ColoredBox(
        color: AppColors.brand,
        child: SizedBox.expand(),
      ),
      SessionStatus.signedOut => const LoginPage(),
      SessionStatus.signedIn => const ShellPage(),
    },
  );
}
