import 'dart:math';

import 'package:flutter/material.dart';

import '../../core/theme/app_theme.dart';

/// Cangkir yang terisi kopi sejauh jam kerja berjalan. Uapnya naik saat bekerja.
class CoffeeCup extends StatefulWidget {
  const CoffeeCup({
    super.key,
    required this.level,
    this.isSteaming = true,
    this.size = 190,
  });

  /// 0 kosong, 1 penuh.
  final double level;
  final bool isSteaming;
  final double size;

  @override
  State<CoffeeCup> createState() => _CoffeeCupState();
}

class _CoffeeCupState extends State<CoffeeCup>
    with SingleTickerProviderStateMixin {
  late final _motion = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 4),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _motion
        ..stop()
        ..value = .4;
    } else {
      _motion.repeat();
    }
  }

  @override
  void dispose() {
    _motion.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: widget.level.clamp(0, 1)),
        duration: const Duration(milliseconds: 1400),
        curve: Curves.easeInOutCubic,
        builder: (_, level, _) => CustomPaint(
          size: Size(widget.size, widget.size),
          painter: _CupPainter(
            level: level,
            isSteaming: widget.isSteaming,
            motion: _motion,
          ),
        ),
      ),
    );
  }
}

class _CupPainter extends CustomPainter {
  _CupPainter({
    required this.level,
    required this.isSteaming,
    required this.motion,
  }) : super(repaint: motion);

  final double level;
  final bool isSteaming;
  final Animation<double> motion;

  @override
  void paint(Canvas canvas, Size size) {
    // Digambar pada kotak 200 x 200 lalu disesuaikan ukurannya.
    canvas.scale(size.width / 200);
    final stroke = Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..color = AppColors.card
      ..strokeWidth = 11;

    canvas.drawArc(
      const Rect.fromLTWH(130, 88, 50, 52),
      -pi / 2,
      pi,
      false,
      stroke,
    );
    canvas.drawLine(const Offset(38, 187), const Offset(162, 187), stroke);

    final cup = Path()
      ..moveTo(36, 72)
      ..lineTo(156, 72)
      ..cubicTo(156, 140, 142, 172, 116, 172)
      ..lineTo(76, 172)
      ..cubicTo(50, 172, 36, 140, 36, 72)
      ..close();
    canvas.drawPath(cup, Paint()..color = AppColors.card);

    if (level > 0) {
      final inside = Path()
        ..moveTo(44, 80)
        ..lineTo(148, 80)
        ..cubicTo(147, 138, 135, 164, 113, 164)
        ..lineTo(79, 164)
        ..cubicTo(57, 164, 45, 138, 44, 80)
        ..close();
      final surface = 164 - 80 * level;
      final wave = Path()..moveTo(40, 170);
      for (var x = 40.0; x <= 152; x += 4) {
        wave.lineTo(x, surface + 2.4 * sin(x / 14 + motion.value * 2 * pi * 2));
      }
      wave
        ..lineTo(152, 170)
        ..close();
      canvas
        ..save()
        ..clipPath(inside)
        ..drawPath(wave, Paint()..color = AppColors.coffee)
        ..restore();
    }

    if (isSteaming) {
      for (var i = 0; i < 3; i++) {
        final phase = (motion.value + i / 3) % 1;
        final bottom = 62 - 24 * phase;
        final steam = Path();
        for (var step = 0; step <= 12; step++) {
          final x = 72 + 24.0 * i + 5 * sin(step / 2 + i);
          final y = bottom - step * 2.6;
          step == 0 ? steam.moveTo(x, y) : steam.lineTo(x, y);
        }
        canvas.drawPath(
          steam,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeCap = StrokeCap.round
            ..strokeWidth = 5
            ..color = AppColors.rose.withValues(alpha: .75 * sin(phase * pi)),
        );
      }
    }
  }

  @override
  bool shouldRepaint(_CupPainter old) =>
      old.level != level || old.isSteaming != isSteaming;
}
