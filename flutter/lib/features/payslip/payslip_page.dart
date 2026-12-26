import 'package:flutter/material.dart';

import '../../core/format.dart';
import '../../core/theme/app_theme.dart';
import '../../models/hris.dart';
import '../../shared/widgets.dart';
import '../auth/session_controller.dart';

class PayslipPage extends StatelessWidget {
  const PayslipPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Slip gaji')),
    body: DataView<List<Payslip>>(
      load: SessionScope.of(context).hris.payslips,
      builder: (_, slips) => slips.isEmpty
          ? const [
              EmptyNote(
                'Slip gaji muncul di sini setelah admin menandai gajimu sudah dibayar.',
              ),
            ]
          : [
              for (final (index, slip) in slips.indexed)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: _PayslipCard(slip, isLatest: index == 0),
                ),
            ],
    ),
  );
}

class _PayslipCard extends StatelessWidget {
  const _PayslipCard(this.slip, {required this.isLatest});

  final Payslip slip;
  final bool isLatest;

  @override
  Widget build(BuildContext context) => PaperCard(
    highlighted: isLatest,
    padding: EdgeInsets.zero,
    child: Theme(
      data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
      child: ExpansionTile(
        initiallyExpanded: isLatest,
        tilePadding: const EdgeInsets.fromLTRB(18, 8, 14, 8),
        childrenPadding: const EdgeInsets.fromLTRB(18, 0, 18, 18),
        title: Text(formatMonth(slip.month), style: AppText.small),
        subtitle: Text(
          formatRupiah(slip.total),
          style: AppText.display.copyWith(fontSize: 26, color: AppColors.brand),
        ),
        children: [
          ValueRow(
            slip.isDaily
                ? '${slip.daysPresent} hari × ${formatRupiah(slip.payAmount)}'
                : 'Gaji pokok',
            formatRupiah(slip.base),
          ),
          if (slip.bonus > 0)
            ValueRow('Bonus atau lembur', formatRupiah(slip.bonus)),
          if (slip.lateDeduction > 0)
            ValueRow(
              'Telat ${slip.lateMinutes} menit',
              formatRupiah(-slip.lateDeduction),
            ),
          if (slip.deduction > 0)
            ValueRow('Potongan lain', formatRupiah(-slip.deduction)),
          const Divider(color: AppColors.line, height: 20),
          ValueRow('Hadir', '${slip.daysPresent} hari'),
          ValueRow('Dibayar', formatDay(toDay(toWib(slip.paidAt)))),
          if (slip.note.isNotEmpty) ValueRow('Catatan', slip.note),
        ],
      ),
    ),
  );
}
