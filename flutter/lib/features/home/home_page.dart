import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/format.dart';
import '../../core/theme/app_theme.dart';
import '../../models/hris.dart';
import '../../shared/widgets.dart';
import '../auth/session_controller.dart';
import '../profile/profile_page.dart';
import 'coffee_cup.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final _view = GlobalKey<DataViewState<HomeData>>();

  @override
  Widget build(BuildContext context) {
    return AnnotatedRegion(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        body: DataView<HomeData>(
          key: _view,
          load: SessionScope.of(context).hris.home,
          padding: const EdgeInsets.only(bottom: 28),
          builder: (context, data) => [
            _ShiftPanel(
              data: data,
              onChanged: () => _view.currentState!.reload(),
            ),
            const SizedBox(height: 22),
            _WeekSchedule(data: data),
            const SizedBox(height: 22),
            _MonthSummary(data: data),
            for (final item in data.announcements)
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 14, 18, 0),
                child: PaperCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item.title, style: AppText.strong),
                      const SizedBox(height: 4),
                      Text(item.body),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

String _greeting(DateTime now) => switch (toWib(now).hour) {
  < 4 => 'Malam',
  < 11 => 'Pagi',
  < 15 => 'Siang',
  < 18 => 'Sore',
  _ => 'Malam',
};

/// Panel merah berisi cangkir dan tombol absen.
class _ShiftPanel extends StatefulWidget {
  const _ShiftPanel({required this.data, required this.onChanged});

  final HomeData data;
  final Future<void> Function() onChanged;

  @override
  State<_ShiftPanel> createState() => _ShiftPanelState();
}

class _ShiftPanelState extends State<_ShiftPanel> {
  late final Timer _timer;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    // Lama kerja dan isi cangkir bergerak setiap menit.
    _timer = Timer.periodic(
      const Duration(seconds: 30),
      (_) => setState(() {}),
    );
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  Future<void> _clock({required bool isIn}) async {
    final session = SessionScope.of(context);
    if (!isIn && !await _confirmOut()) return;
    setState(() => _busy = true);
    String message;
    try {
      final evidence = await session.evidence.collect();
      if (evidence == null) return;
      await session.hris.clock(isIn: isIn, evidence: evidence);
      unawaited(HapticFeedback.mediumImpact());
      message = isIn
          ? 'Absen masuk tercatat. Selamat bekerja!'
          : 'Absen pulang tercatat. Hati-hati di jalan!';
      await widget.onChanged();
    } on Exception catch (error) {
      message = '$error';
    } finally {
      if (mounted) setState(() => _busy = false);
    }
    if (mounted) showMessage(context, message);
  }

  Future<bool> _confirmOut() async =>
      await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('Absen pulang sekarang?'),
          content: const Text(
            'Setelah absen pulang, kamu tidak bisa absen masuk lagi hari ini.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Belum'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Ya, pulang'),
            ),
          ],
        ),
      ) ??
      false;

  @override
  Widget build(BuildContext context) {
    final data = widget.data;
    final attendance = data.attendance;
    final now = DateTime.now();
    final shift = data.scheduleOn(attendance?.day ?? data.today);
    final length = shift?.length ?? const Duration(hours: 8);
    final worked = attendance?.worked(now) ?? Duration.zero;
    final isWorking = attendance?.isWorking ?? false;

    final (title, detail) = switch (attendance) {
      null when shift == null => (
        'Kamu libur hari ini',
        'Tidak ada jadwal kerja.',
      ),
      null => ('Shift ${shift!.name}', 'Jam ${shift.hours}'),
      Attendance(isWorking: true) => (
        formatDuration(worked),
        'Masuk ${formatClock(attendance.clockIn)}'
            '${attendance.lateMinutes > 0 ? ', telat ${attendance.lateMinutes} menit' : ''}'
            '${shift == null ? '' : ' · pulang ${shift.end.replaceFirst(':', '.')}'}',
      ),
      _ => (
        'Kerja hari ini selesai',
        '${formatClock(attendance.clockIn)} – ${formatClock(attendance.clockOut!)}'
            ' · ${formatDuration(worked)}',
      ),
    };

    return Container(
      decoration: const BoxDecoration(
        color: AppColors.brand,
        borderRadius: BorderRadius.vertical(bottom: Radius.circular(36)),
      ),
      padding: EdgeInsets.fromLTRB(
        22,
        MediaQuery.paddingOf(context).top + 14,
        22,
        26,
      ),
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  '${_greeting(now)}, ${data.employee.firstName}',
                  style: AppText.script.copyWith(
                    fontSize: 30,
                    color: Colors.white,
                  ),
                ),
              ),
              IconButton(
                tooltip: 'Profil',
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.brandDeep,
                  foregroundColor: Colors.white,
                  minimumSize: const Size(48, 48),
                ),
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => ProfilePage(employee: data.employee),
                  ),
                ),
                icon: const Icon(Icons.person_outline_rounded),
              ),
            ],
          ),
          const SizedBox(height: 8),
          CoffeeCup(
            level: worked.inSeconds / length.inSeconds.clamp(1, 1 << 31),
            isSteaming: isWorking,
          ),
          const SizedBox(height: 14),
          Text(
            title,
            textAlign: TextAlign.center,
            style: AppText.display.copyWith(fontSize: 28, color: Colors.white),
          ),
          const SizedBox(height: 6),
          Text(
            detail,
            textAlign: TextAlign.center,
            style: const TextStyle(color: AppColors.rose),
          ),
          if (attendance == null || isWorking) ...[
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.paper,
                  foregroundColor: AppColors.brand,
                  disabledBackgroundColor: AppColors.rose,
                  disabledForegroundColor: AppColors.brandDeep,
                  minimumSize: const Size(0, 62),
                  textStyle: AppText.display.copyWith(fontSize: 19),
                ),
                onPressed: _busy ? null : () => _clock(isIn: !isWorking),
                child: Text(
                  _busy
                      ? 'Mengecek foto dan lokasi…'
                      : isWorking
                      ? 'Absen pulang'
                      : 'Absen masuk',
                ),
              ),
            ),
            const SizedBox(height: 10),
            const Text(
              'Butuh selfie dan harus berada di toko.',
              style: TextStyle(color: AppColors.rose, fontSize: 13),
            ),
          ],
        ],
      ),
    );
  }
}

class _WeekSchedule extends StatelessWidget {
  const _WeekSchedule({required this.data});

  final HomeData data;

  @override
  Widget build(BuildContext context) {
    final first = parseDay(data.today);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Padding(
          padding: EdgeInsets.symmetric(horizontal: 22),
          child: Text('Jadwal 14 hari', style: AppText.strong),
        ),
        const SizedBox(height: 10),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 18),
          child: Row(
            children: [
              for (var i = 0; i < 14; i++)
                _DayTile(
                  day: toDay(first.add(Duration(days: i))),
                  isToday: i == 0,
                  schedule: data.scheduleOn(
                    toDay(first.add(Duration(days: i))),
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

class _DayTile extends StatelessWidget {
  const _DayTile({
    required this.day,
    required this.isToday,
    required this.schedule,
  });

  final String day;
  final bool isToday;
  final Schedule? schedule;

  @override
  Widget build(BuildContext context) {
    final isOff = schedule == null;
    return Container(
      constraints: const BoxConstraints(minWidth: 104),
      margin: const EdgeInsets.only(right: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: isOff ? Colors.transparent : AppColors.card,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isToday ? AppColors.brand : AppColors.line,
          width: 2,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(isToday ? 'Hari ini' : weekday(day), style: AppText.small),
          Text(
            '${parseDay(day).day}',
            style: AppText.display.copyWith(
              fontSize: 26,
              color: isOff ? AppColors.muted : AppColors.brand,
            ),
          ),
          const SizedBox(height: 4),
          Text(schedule?.name ?? 'Libur', style: AppText.strong),
          Text(schedule?.hours ?? '', style: AppText.small),
        ],
      ),
    );
  }
}

class _MonthSummary extends StatelessWidget {
  const _MonthSummary({required this.data});

  final HomeData data;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(horizontal: 18),
    child: PaperCard(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final (value, label) in [
            (data.present, 'hari hadir bulan ini'),
            (data.lateDays, 'hari telat bulan ini'),
            (data.leaveBalance, 'hari sisa cuti'),
          ])
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(right: 8),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '$value',
                      style: AppText.display.copyWith(
                        fontSize: 28,
                        color: AppColors.brand,
                      ),
                    ),
                    Text(label, style: AppText.small),
                  ],
                ),
              ),
            ),
        ],
      ),
    ),
  );
}
