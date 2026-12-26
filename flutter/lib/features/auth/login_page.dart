import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/config/app_config.dart';
import '../../core/theme/app_theme.dart';
import '../home/coffee_cup.dart';
import 'session_controller.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _code = TextEditingController();
  final _pin = TextEditingController();
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _code.dispose();
    _pin.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_code.text.trim().isEmpty || _pin.text.length != 6) {
      setState(() => _error = 'Isi kode karyawan dan 6 angka PIN.');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await SessionScope.of(context).signIn(_code.text.trim(), _pin.text);
      TextInput.finishAutofillContext();
    } on Exception catch (error) {
      if (!mounted) return;
      _pin.clear();
      setState(() {
        _busy = false;
        _error = '$error';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return AnnotatedRegion(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: AppColors.brand,
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: AutofillGroup(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Center(child: CoffeeCup(level: .8, size: 150)),
                      const SizedBox(height: 12),
                      Text(
                        'Swasana',
                        textAlign: TextAlign.center,
                        style: AppText.script.copyWith(
                          fontSize: 52,
                          color: Colors.white,
                        ),
                      ),
                      const Text(
                        'Aplikasi tim Warkop Swasana',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: AppColors.rose),
                      ),
                      const SizedBox(height: 32),
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: AppColors.card,
                          borderRadius: BorderRadius.circular(28),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            TextField(
                              controller: _code,
                              textCapitalization: TextCapitalization.characters,
                              autocorrect: false,
                              textInputAction: TextInputAction.next,
                              autofillHints: const [AutofillHints.username],
                              decoration: const InputDecoration(
                                labelText: 'Kode karyawan',
                                hintText: 'SW001',
                              ),
                            ),
                            const SizedBox(height: 14),
                            TextField(
                              controller: _pin,
                              obscureText: true,
                              keyboardType: TextInputType.number,
                              autofillHints: const [AutofillHints.password],
                              inputFormatters: [
                                FilteringTextInputFormatter.digitsOnly,
                                LengthLimitingTextInputFormatter(6),
                              ],
                              onSubmitted: (_) => _submit(),
                              decoration: const InputDecoration(
                                labelText: 'PIN 6 angka',
                              ),
                            ),
                            if (_error != null)
                              Padding(
                                padding: const EdgeInsets.only(top: 12),
                                child: Semantics(
                                  liveRegion: true,
                                  child: Text(
                                    _error!,
                                    style: AppText.strong.copyWith(
                                      color: AppColors.brand,
                                      fontSize: 14,
                                    ),
                                  ),
                                ),
                              ),
                            const SizedBox(height: 18),
                            FilledButton(
                              onPressed: _busy ? null : _submit,
                              child: Text(_busy ? 'Memeriksa…' : 'Masuk'),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      const Text(
                        'Belum punya kode atau lupa PIN? Hubungi admin.',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: AppColors.rose, fontSize: 13),
                      ),
                      if (AppConfig.needsInstallHint) const _InstallHint(),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Aplikasi di layar utama menyimpan sesi sendiri, jadi dipasang sebelum masuk.
class _InstallHint extends StatelessWidget {
  const _InstallHint();

  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(top: 18),
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(
      border: Border.all(color: AppColors.rose),
      borderRadius: BorderRadius.circular(20),
    ),
    child: const Text(
      'Pasang dulu di iPhone: buka di Safari, sentuh tombol Bagikan, lalu pilih '
      '“Tambah ke Layar Utama”. Setelah itu buka dari ikonnya.',
      textAlign: TextAlign.center,
      style: TextStyle(color: Colors.white, fontSize: 14),
    ),
  );
}
