import 'package:flutter/material.dart';

import '../../core/format.dart';
import '../../core/theme/app_theme.dart';
import '../../models/hris.dart';
import '../../shared/widgets.dart';
import '../auth/session_controller.dart';
import 'leave_form.dart';

class LeavePage extends StatefulWidget {
  const LeavePage({super.key});

  @override
  State<LeavePage> createState() => _LeavePageState();
}

class _LeavePageState extends State<LeavePage> {
  final _view = GlobalKey<DataViewState<List<Leave>>>();

  Future<void> _request() async {
    final isSent = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      backgroundColor: AppColors.card,
      builder: (_) => const LeaveForm(),
    );
    if (isSent != true || !mounted) return;
    showMessage(context, 'Pengajuan terkirim. Tunggu persetujuan admin.');
    await _view.currentState?.reload();
  }

  Future<void> _cancel(Leave leave) async {
    try {
      await SessionScope.of(context).hris.cancelLeave(leave.id);
      if (mounted) showMessage(context, 'Pengajuan dibatalkan.');
    } on Exception catch (error) {
      if (mounted) showMessage(context, '$error');
    }
    await _view.currentState?.reload();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cuti & izin')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _request,
        backgroundColor: AppColors.brand,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Ajukan', style: AppText.strong),
      ),
      body: DataView<List<Leave>>(
        key: _view,
        load: SessionScope.of(context).hris.leaves,
        padding: const EdgeInsets.fromLTRB(18, 4, 18, 96),
        builder: (_, leaves) => leaves.isEmpty
            ? const [
                EmptyNote(
                  'Belum ada pengajuan. Tekan Ajukan untuk cuti, izin, atau sakit.',
                ),
              ]
            : [
                for (final leave in leaves)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: _LeaveCard(leave, onCancel: () => _cancel(leave)),
                  ),
              ],
      ),
    );
  }
}

class _LeaveCard extends StatelessWidget {
  const _LeaveCard(this.leave, {required this.onCancel});

  final Leave leave;
  final VoidCallback onCancel;

  @override
  Widget build(BuildContext context) {
    final isWaiting = leave.status == LeaveStatus.menunggu;
    return PaperCard(
      highlighted: isWaiting,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  leave.type.label,
                  style: AppText.strong.copyWith(fontSize: 17),
                ),
              ),
              Pill(
                leave.status.label,
                isAlert: leave.status == LeaveStatus.ditolak,
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            leave.startDay == leave.endDay
                ? formatDay(leave.startDay)
                : '${formatDay(leave.startDay)} – ${formatDay(leave.endDay)}',
          ),
          Text(leave.reason, style: AppText.small),
          if (leave.note.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text('Catatan admin: ${leave.note}'),
            ),
          if (isWaiting)
            TextButton(
              onPressed: onCancel,
              style: TextButton.styleFrom(padding: EdgeInsets.zero),
              child: const Text('Batalkan pengajuan'),
            ),
        ],
      ),
    );
  }
}
