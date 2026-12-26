import 'package:flutter/material.dart';

import '../attendance/attendance_page.dart';
import '../home/home_page.dart';
import '../leave/leave_page.dart';
import '../payslip/payslip_page.dart';

class ShellPage extends StatefulWidget {
  const ShellPage({super.key});

  @override
  State<ShellPage> createState() => _ShellPageState();
}

class _ShellPageState extends State<ShellPage> {
  int _index = 0;

  @override
  Widget build(BuildContext context) => Scaffold(
    // Halaman dibuat ulang saat dibuka supaya datanya selalu baru.
    body: AnimatedSwitcher(
      duration: const Duration(milliseconds: 220),
      child: KeyedSubtree(
        key: ValueKey(_index),
        child: const [
          HomePage(),
          AttendancePage(),
          LeavePage(),
          PayslipPage(),
        ][_index],
      ),
    ),
    bottomNavigationBar: NavigationBar(
      selectedIndex: _index,
      onDestinationSelected: (index) => setState(() => _index = index),
      destinations: const [
        NavigationDestination(
          icon: Icon(Icons.coffee_outlined),
          selectedIcon: Icon(Icons.coffee_rounded),
          label: 'Beranda',
        ),
        NavigationDestination(
          icon: Icon(Icons.fact_check_outlined),
          label: 'Absensi',
        ),
        NavigationDestination(
          icon: Icon(Icons.event_available_outlined),
          label: 'Cuti',
        ),
        NavigationDestination(
          icon: Icon(Icons.payments_outlined),
          label: 'Gaji',
        ),
      ],
    ),
  );
}
