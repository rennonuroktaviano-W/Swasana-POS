import 'package:flutter/material.dart';

import '../core/theme/app_theme.dart';

/// Kartu krem dengan garis tepi, bentuk dasar semua isi aplikasi.
class PaperCard extends StatelessWidget {
  const PaperCard({
    super.key,
    required this.child,
    this.highlighted = false,
    this.padding = const EdgeInsets.all(18),
  });

  final Widget child;
  final bool highlighted;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: padding,
    decoration: BoxDecoration(
      color: AppColors.card,
      borderRadius: BorderRadius.circular(24),
      border: Border.all(
        color: highlighted ? AppColors.brand : AppColors.line,
        width: 2,
      ),
    ),
    // Supaya efek sentuh terlihat di atas warna kartu.
    child: Material(type: MaterialType.transparency, child: child),
  );
}

class Pill extends StatelessWidget {
  const Pill(this.text, {super.key, this.isAlert = false});

  final String text;
  final bool isAlert;

  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: BoxDecoration(
      color: isAlert ? AppColors.rose : AppColors.line,
      borderRadius: BorderRadius.circular(99),
    ),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      child: Text(
        text,
        style: AppText.strong.copyWith(
          fontSize: 12,
          color: isAlert ? AppColors.brandDeep : AppColors.ink,
        ),
      ),
    ),
  );
}

/// Baris berisi label di kiri dan nilai di kanan.
class ValueRow extends StatelessWidget {
  const ValueRow(this.label, this.value, {super.key});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 4),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(child: Text(label, style: AppText.small)),
        const SizedBox(width: 12),
        Text(value, style: AppText.strong.copyWith(fontSize: 14)),
      ],
    ),
  );
}

class EmptyNote extends StatelessWidget {
  const EmptyNote(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 48, horizontal: 24),
    child: Text(
      text,
      textAlign: TextAlign.center,
      style: const TextStyle(color: AppColors.muted),
    ),
  );
}

void showMessage(BuildContext context, String text) =>
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(text)));

/// Memuat data, lalu menampilkannya dengan tarik untuk memuat ulang.
class DataView<T> extends StatefulWidget {
  const DataView({
    super.key,
    required this.load,
    required this.builder,
    this.padding = const EdgeInsets.fromLTRB(18, 4, 18, 28),
  });

  final Future<T> Function() load;
  final List<Widget> Function(BuildContext context, T data) builder;
  final EdgeInsets padding;

  @override
  State<DataView<T>> createState() => DataViewState<T>();
}

class DataViewState<T> extends State<DataView<T>> with WidgetsBindingObserver {
  T? _data;
  Object? _error;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    reload();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) reload();
  }

  Future<void> reload() async {
    try {
      final data = await widget.load();
      if (!mounted) return;
      setState(() {
        _data = data;
        _error = null;
      });
    } on Exception catch (error) {
      if (!mounted) return;
      // Data lama tetap terlihat saat koneksi putus sebentar.
      if (_data != null) showMessage(context, '$error');
      setState(() => _error = error);
    }
  }

  @override
  Widget build(BuildContext context) {
    final data = _data;
    if (data == null) {
      return Center(
        child: _error == null
            ? const CircularProgressIndicator()
            : Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  EmptyNote('$_error'),
                  OutlinedButton(
                    onPressed: () {
                      setState(() => _error = null);
                      reload();
                    },
                    child: const Text('Coba lagi'),
                  ),
                ],
              ),
      );
    }
    return RefreshIndicator(
      onRefresh: reload,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: widget.padding,
        children: [
          for (final (index, child) in widget.builder(context, data).indexed)
            _Entrance(index: index, child: child),
        ],
      ),
    );
  }
}

/// Isi halaman naik bergantian saat pertama tampil.
class _Entrance extends StatelessWidget {
  const _Entrance({required this.index, required this.child});

  final int index;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.disableAnimationsOf(context)) return child;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: 380 + 70 * index.clamp(0, 6)),
      curve: Curves.easeOutCubic,
      child: child,
      builder: (_, value, child) => Opacity(
        opacity: value,
        child: Transform.translate(
          offset: Offset(0, 28 * (1 - value)),
          child: child,
        ),
      ),
    );
  }
}
