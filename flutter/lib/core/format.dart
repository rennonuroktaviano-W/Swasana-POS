const _days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const _months = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

String formatRupiah(int amount) {
  final digits = amount.abs().toString().replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+$)'),
    (_) => '.',
  );
  return '${amount < 0 ? '-' : ''}Rp $digits';
}

/// Tanggal server berbentuk `YYYY-MM-DD` dan tidak punya zona waktu.
DateTime parseDay(String day) => DateTime.parse('${day}T00:00:00Z');

String toDay(DateTime date) =>
    '${date.year}-${_two(date.month)}-${_two(date.day)}';

/// Senin sampai Minggu, misalnya `Sab`.
String weekday(String day) => _days[parseDay(day).weekday - 1];

/// Misalnya `Sab, 26 Des`.
String formatDay(String day) {
  final date = parseDay(day);
  return '${weekday(day)}, ${date.day} ${_months[date.month - 1].substring(0, 3)}';
}

/// Misalnya `Desember 2026` dari `2026-12`.
String formatMonth(String month) {
  final date = parseDay('$month-01');
  return '${_months[date.month - 1]} ${date.year}';
}

/// Toko memakai WIB, apa pun zona waktu HP-nya.
DateTime toWib(DateTime time) => time.toUtc().add(const Duration(hours: 7));

String formatClock(DateTime time) {
  final wib = toWib(time);
  return '${_two(wib.hour)}.${_two(wib.minute)}';
}

String formatDuration(Duration duration) =>
    '${duration.inHours} jam ${duration.inMinutes.remainder(60)} menit';

String _two(int value) => '$value'.padLeft(2, '0');
