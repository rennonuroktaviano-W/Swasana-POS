import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/format.dart';
import '../../core/theme/app_theme.dart';
import '../../models/hris.dart';
import '../../shared/widgets.dart';
import '../auth/session_controller.dart';

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key, required this.employee});

  final Employee employee;

  @override
  Widget build(BuildContext context) {
    final joined = parseDay(employee.joinedOn);
    return Scaffold(
      appBar: AppBar(title: const Text('Profil')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(18, 4, 18, 28),
        children: [
          PaperCard(
            highlighted: true,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  employee.name,
                  style: AppText.display.copyWith(
                    fontSize: 24,
                    color: AppColors.brand,
                  ),
                ),
                Text(employee.position),
                const Divider(color: AppColors.line, height: 24),
                ValueRow('Kode karyawan', employee.code),
                if (employee.phone.isNotEmpty)
                  ValueRow('Nomor HP', employee.phone),
                ValueRow(
                  'Bergabung',
                  '${joined.day} ${formatMonth(employee.joinedOn.substring(0, 7))}',
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          const _PinForm(),
          const SizedBox(height: 14),
          OutlinedButton(
            onPressed: () {
              Navigator.of(context).popUntil((route) => route.isFirst);
              SessionScope.of(context).signOut();
            },
            child: const Text('Keluar'),
          ),
        ],
      ),
    );
  }
}

class _PinForm extends StatefulWidget {
  const _PinForm();

  @override
  State<_PinForm> createState() => _PinFormState();
}

class _PinFormState extends State<_PinForm> {
  final _old = TextEditingController();
  final _new = TextEditingController();
  bool _busy = false;

  @override
  void dispose() {
    _old.dispose();
    _new.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_old.text.length != 6 || _new.text.length != 6) {
      showMessage(context, 'PIN harus 6 angka.');
      return;
    }
    setState(() => _busy = true);
    try {
      await SessionScope.of(context).changePin(_old.text, _new.text);
      _old.clear();
      _new.clear();
      if (mounted) showMessage(context, 'PIN sudah diganti.');
    } on Exception catch (error) {
      if (mounted) showMessage(context, '$error');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Widget _field(TextEditingController controller, String label) => TextField(
    controller: controller,
    obscureText: true,
    keyboardType: TextInputType.number,
    inputFormatters: [
      FilteringTextInputFormatter.digitsOnly,
      LengthLimitingTextInputFormatter(6),
    ],
    decoration: InputDecoration(labelText: label),
  );

  @override
  Widget build(BuildContext context) => PaperCard(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text('Ganti PIN', style: AppText.strong),
        const SizedBox(height: 12),
        _field(_old, 'PIN lama'),
        const SizedBox(height: 10),
        _field(_new, 'PIN baru'),
        const SizedBox(height: 14),
        FilledButton(
          onPressed: _busy ? null : _submit,
          child: Text(_busy ? 'Menyimpan…' : 'Simpan PIN baru'),
        ),
      ],
    ),
  );
}
