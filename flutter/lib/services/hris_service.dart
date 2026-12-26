import '../models/hris.dart';
import 'api_client.dart';

/// Semua permintaan data karyawan ke server.
class HrisService {
  const HrisService(this._api);

  final ApiClient _api;

  Future<HomeData> home() async =>
      HomeData.fromJson(await _api.get('/api/karyawan/beranda') as Json);

  Future<void> clock({
    required bool isIn,
    required Map<String, Object> evidence,
  }) => _api.post('/api/karyawan/absensi', {
    'kind': isIn ? 'masuk' : 'pulang',
    ...evidence,
  });

  Future<List<Attendance>> attendance(String month) async => parseList(
    await _api.get('/api/karyawan/absensi?month=$month'),
    Attendance.fromJson,
  );

  Future<List<Leave>> leaves() async =>
      parseList(await _api.get('/api/karyawan/cuti'), Leave.fromJson);

  Future<void> requestLeave({
    required LeaveType type,
    required String startDay,
    required String endDay,
    required String reason,
  }) => _api.post('/api/karyawan/cuti', {
    'type': type.name,
    'startDay': startDay,
    'endDay': endDay,
    'reason': reason,
  });

  Future<void> cancelLeave(String id) => _api.delete('/api/karyawan/cuti/$id');

  Future<List<Payslip>> payslips() async =>
      parseList(await _api.get('/api/karyawan/gaji'), Payslip.fromJson);
}
