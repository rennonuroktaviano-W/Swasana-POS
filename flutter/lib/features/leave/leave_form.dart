import 'package:flutter/material.dart';

import '../../core/format.dart';
import '../../core/theme/app_theme.dart';
import '../../models/hris.dart';
import '../auth/session_controller.dart';

class LeaveForm extends StatefulWidget {
  const LeaveForm({super.key});

  @override
  State<LeaveForm> createState() => _LeaveFormState();
}

class _LeaveFormState extends State<LeaveForm> {
  final _reason = TextEditingController();
  LeaveType _type = LeaveType.cuti;
  DateTimeRange? _range;
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _reason.dispose();
    super.dispose();
  }

  Future<void> _pickRange() async {
    final now = toWib(DateTime.now());
    final today = DateTime(now.year, now.month, now.day);
    final range = await showDateRangePicker(
      context: context,
      // Sakit boleh diajukan sampai 7 hari ke belakang.
      firstDate: today.subtract(const Duration(days: 7)),
      lastDate: DateTime(today.year + 1, today.month, today.day),
      initialDateRange: _range,
      helpText: 'Pilih tanggal',
      saveText: 'Pilih',
      cancelText: 'Batal',
      confirmText: 'Pilih',
    );
    if (range != null) setState(() => _range = range);
  }

  Future<void> _submit() async {
    final range = _range;
    if (range == null || _reason.text.trim().isEmpty) {
      setState(() => _error = 'Pilih tanggal dan tulis alasannya.');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await SessionScope.of(context).hris.requestLeave(
        type: _type,
        startDay: toDay(range.start),
        endDay: toDay(range.end),
        reason: _reason.text.trim(),
      );
      if (mounted) Navigator.pop(context, true);
    } on Exception catch (error) {
      if (!mounted) return;
      setState(() {
        _busy = false;
        _error = '$error';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final range = _range;
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(
        22,
        0,
        22,
        24 + MediaQuery.viewInsetsOf(context).bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Ajukan cuti atau izin',
            style: AppText.display.copyWith(
              fontSize: 22,
              color: AppColors.brand,
            ),
          ),
          const SizedBox(height: 18),
          SegmentedButton<LeaveType>(
            showSelectedIcon: false,
            style: SegmentedButton.styleFrom(
              selectedBackgroundColor: AppColors.brand,
              selectedForegroundColor: Colors.white,
              foregroundColor: AppColors.brand,
              side: const BorderSide(color: AppColors.brand, width: 1.5),
              minimumSize: const Size(0, 48),
            ),
            segments: [
              for (final type in LeaveType.values)
                ButtonSegment(value: type, label: Text(type.label)),
            ],
            selected: {_type},
            onSelectionChanged: (value) => setState(() => _type = value.first),
          ),
          const SizedBox(height: 14),
          OutlinedButton.icon(
            onPressed: _pickRange,
            icon: const Icon(Icons.calendar_month_rounded),
            label: Text(
              range == null
                  ? 'Pilih tanggal'
                  : '${formatDay(toDay(range.start))} – ${formatDay(toDay(range.end))}'
                        ' (${range.duration.inDays + 1} hari)',
            ),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _reason,
            maxLength: 300,
            minLines: 2,
            maxLines: 4,
            textCapitalization: TextCapitalization.sentences,
            decoration: const InputDecoration(labelText: 'Alasan'),
          ),
          if (_error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(
                _error!,
                style: AppText.strong.copyWith(color: AppColors.brand),
              ),
            ),
          FilledButton(
            onPressed: _busy ? null : _submit,
            child: Text(_busy ? 'Mengirim…' : 'Kirim pengajuan'),
          ),
        ],
      ),
    );
  }
}
