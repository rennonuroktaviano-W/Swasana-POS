typedef Json = Map<String, dynamic>;

List<T> parseList<T>(Object? data, T Function(Json) parse) => [
  for (final item in data! as List) parse(item as Json),
];

class Employee {
  Employee.fromJson(Json json)
    : code = json['code'] as String,
      name = json['name'] as String,
      position = json['position'] as String,
      phone = json['phone'] as String,
      joinedOn = json['joinedOn'] as String;

  final String code;
  final String name;
  final String position;
  final String phone;
  final String joinedOn;

  String get firstName => name.split(' ').first;
}

class Schedule {
  Schedule.fromJson(Json json)
    : day = json['day'] as String,
      name = json['name'] as String,
      start = json['start'] as String,
      end = json['end'] as String;

  final String day;
  final String name;
  final String start;
  final String end;

  String get hours =>
      '${start.replaceFirst(':', '.')}–${end.replaceFirst(':', '.')}';

  Duration get length {
    int minutes(String clock) {
      final parts = clock.split(':');
      return int.parse(parts[0]) * 60 + int.parse(parts[1]);
    }

    // Shift malam selesai di hari berikutnya.
    return Duration(minutes: (minutes(end) - minutes(start)) % (24 * 60));
  }
}

class Attendance {
  Attendance.fromJson(Json json)
    : day = json['day'] as String,
      clockIn = DateTime.parse(json['clockIn'] as String),
      clockOut = DateTime.tryParse(json['clockOut'] as String? ?? ''),
      lateMinutes = json['lateMinutes'] as int;

  final String day;
  final DateTime clockIn;
  final DateTime? clockOut;
  final int lateMinutes;

  bool get isWorking => clockOut == null;
  Duration worked(DateTime now) => (clockOut ?? now).difference(clockIn);
}

class Announcement {
  Announcement.fromJson(Json json)
    : title = json['title'] as String,
      body = json['body'] as String;

  final String title;
  final String body;
}

class HomeData {
  HomeData.fromJson(Json json)
    : today = json['today'] as String,
      employee = Employee.fromJson(json['employee'] as Json),
      attendance = json['attendance'] == null
          ? null
          : Attendance.fromJson(json['attendance'] as Json),
      schedules = parseList(json['schedules'], Schedule.fromJson),
      announcements = parseList(json['announcements'], Announcement.fromJson),
      leaveBalance = json['leaveBalance'] as int,
      present = (json['month'] as Json)['present'] as int,
      lateDays = (json['month'] as Json)['lateDays'] as int;

  final String today;
  final Employee employee;
  final Attendance? attendance;
  final List<Schedule> schedules;
  final List<Announcement> announcements;
  final int leaveBalance;
  final int present;
  final int lateDays;

  Schedule? scheduleOn(String day) {
    for (final schedule in schedules) {
      if (schedule.day == day) return schedule;
    }
    return null;
  }
}

enum LeaveType {
  cuti('Cuti'),
  izin('Izin'),
  sakit('Sakit');

  const LeaveType(this.label);
  final String label;
}

enum LeaveStatus {
  menunggu('Menunggu'),
  disetujui('Disetujui'),
  ditolak('Ditolak');

  const LeaveStatus(this.label);
  final String label;
}

class Leave {
  Leave.fromJson(Json json)
    : id = json['id'] as String,
      type = LeaveType.values.byName(json['type'] as String),
      startDay = json['startDay'] as String,
      endDay = json['endDay'] as String,
      reason = json['reason'] as String,
      status = LeaveStatus.values.byName(json['status'] as String),
      note = json['note'] as String;

  final String id;
  final LeaveType type;
  final String startDay;
  final String endDay;
  final String reason;
  final LeaveStatus status;
  final String note;
}

class Payslip {
  Payslip.fromJson(Json json)
    : month = json['month'] as String,
      isDaily = json['payType'] == 'harian',
      payAmount = json['payAmount'] as int,
      daysPresent = json['daysPresent'] as int,
      lateMinutes = json['lateMinutes'] as int,
      base = json['base'] as int,
      lateDeduction = json['lateDeduction'] as int,
      bonus = json['bonus'] as int,
      deduction = json['deduction'] as int,
      note = json['note'] as String,
      total = json['total'] as int,
      paidAt = DateTime.parse(json['paidAt'] as String);

  final String month;
  final bool isDaily;
  final int payAmount;
  final int daysPresent;
  final int lateMinutes;
  final int base;
  final int lateDeduction;
  final int bonus;
  final int deduction;
  final String note;
  final int total;
  final DateTime paidAt;
}
