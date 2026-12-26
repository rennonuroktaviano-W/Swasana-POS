import 'package:flutter/material.dart';

import '../../core/format.dart';
import '../../core/theme/app_theme.dart';
import '../../models/hris.dart';
import '../../shared/widgets.dart';
import '../auth/session_controller.dart';

class AttendancePage extends StatefulWidget {
  const AttendancePage({super.key});

  @override
  State<AttendancePage> createState() => _AttendancePageState();
}

class _AttendancePageState extends State<AttendancePage> {
  late final DateTime _thisMonth = _monthOf(toWib(DateTime.now()));
  late DateTime _month = _thisMonth;

  static DateTime _monthOf(DateTime date) =>
      DateTime.utc(date.year, date.month);

  void _move(int amount) =>
      setState(() => _month = DateTime.utc(_month.year, _month.month + amount));

  @override
  Widget build(BuildContext context) {
    final month = toDay(_month).substring(0, 7);
    return Scaffold(
      appBar: AppBar(title: const Text('Absensi')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10),
            child: Row(
              children: [
                IconButton(
                  tooltip: 'Bulan sebelumnya',
                  onPressed: () => _move(-1),
                  icon: const Icon(Icons.chevron_left_rounded, size: 30),
                ),
                Expanded(
                  child: Text(
                    formatMonth(month),
                    textAlign: TextAlign.center,
                    style: AppText.strong.copyWith(fontSize: 16),
                  ),
                ),
                IconButton(
                  tooltip: 'Bulan berikutnya',
                  onPressed: _month.isBefore(_thisMonth)
                      ? () => _move(1)
                      : null,
                  icon: const Icon(Icons.chevron_right_rounded, size: 30),
                ),
              ],
            ),
          ),
          Expanded(
            child: DataView<List<Attendance>>(
              key: ValueKey(month),
              load: () => SessionScope.of(context).hris.attendance(month),
              builder: (_, rows) => rows.isEmpty
                  ? const [EmptyNote('Belum ada absensi di bulan ini.')]
                  : [for (final row in rows) _AttendanceTile(row)],
            ),
          ),
        ],
      ),
    );
  }
}

class _AttendanceTile extends StatelessWidget {
  const _AttendanceTile(this.row);

  final Attendance row;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: PaperCard(
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(formatDay(row.day), style: AppText.strong),
                Text(
                  '${formatClock(row.clockIn)} – '
                  '${row.clockOut == null ? 'belum pulang' : formatClock(row.clockOut!)}',
                ),
                if (row.clockOut != null)
                  Text(
                    formatDuration(row.worked(row.clockOut!)),
                    style: AppText.small,
                  ),
              ],
            ),
          ),
          row.lateMinutes > 0
              ? Pill('Telat ${row.lateMinutes} menit', isAlert: true)
              : const Pill('Tepat waktu'),
        ],
      ),
    ),
  );
}
