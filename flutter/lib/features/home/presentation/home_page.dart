import 'package:flutter/material.dart';

import '../../../core/config/app_config.dart';
import '../../../core/theme/theme_controller.dart';
import '../../../shared/widgets/page_container.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text(AppConfig.appName),
        actions: [
          IconButton(
            tooltip: 'Ganti tema',
            icon: const Icon(Icons.brightness_6_outlined),
            onPressed: () => ThemeScope.of(context).toggle(theme.brightness),
          ),
        ],
      ),
      body: PageContainer(
        child: Text(
          AppConfig.appDescription,
          style: theme.textTheme.titleLarge,
          textAlign: TextAlign.center,
        ),
      ),
    );
  }
}
