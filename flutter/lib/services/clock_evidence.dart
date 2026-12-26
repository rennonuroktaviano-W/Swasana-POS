import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';

/// Masalah izin atau perangkat yang pesannya aman ditampilkan.
class DeviceException implements Exception {
  const DeviceException(this.message);
  final String message;

  @override
  String toString() => message;
}

abstract interface class ClockEvidence {
  /// Foto dan lokasi untuk absen. Null jika pengguna membatalkan foto.
  Future<Map<String, Object>?> collect();
}

class DeviceClockEvidence implements ClockEvidence {
  const DeviceClockEvidence();

  @override
  Future<Map<String, Object>?> collect() async {
    // Izin lokasi dicek dulu supaya tidak percuma berfoto. Di web tidak, karena
    // Safari hanya membuka kamera langsung setelah tombol disentuh.
    if (!kIsWeb) await _checkLocationAccess();
    final photo = await _takePhoto();
    if (photo == null) return null;
    final position = await _locate();
    return {
      'photo': base64Encode(photo),
      'lat': position.latitude,
      'lng': position.longitude,
      'accuracy': position.accuracy,
      'mocked': position.isMocked,
    };
  }

  Future<void> _checkLocationAccess() async {
    if (!await Geolocator.isLocationServiceEnabled()) {
      throw const DeviceException('Nyalakan GPS di HP-mu, lalu coba lagi.');
    }
    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      throw const DeviceException('Izin lokasi dibutuhkan untuk absen.');
    }
    if (permission == LocationPermission.deniedForever) {
      throw const DeviceException(
        'Izin lokasi ditolak. Buka pengaturan HP dan izinkan lokasi untuk aplikasi ini.',
      );
    }
  }

  Future<Uint8List?> _takePhoto() async {
    try {
      final file = await ImagePicker().pickImage(
        source: ImageSource.camera,
        preferredCameraDevice: CameraDevice.front,
        maxWidth: 480,
        maxHeight: 640,
        imageQuality: 65,
      );
      return await file?.readAsBytes();
    } on PlatformException {
      throw const DeviceException(
        'Kamera tidak bisa dibuka. Izinkan kamera untuk aplikasi ini.',
      );
    }
  }

  Future<Position> _locate() async {
    try {
      return await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.best,
          timeLimit: Duration(seconds: 20),
        ),
      );
    } on PermissionDeniedException {
      throw const DeviceException(
        'Izin lokasi ditolak. Izinkan lokasi untuk aplikasi ini di pengaturan HP, lalu coba lagi.',
      );
    } on PositionUpdateException {
      throw const DeviceException(
        'Lokasi tidak terbaca. Nyalakan layanan lokasi di HP-mu.',
      );
    } on TimeoutException {
      throw const DeviceException(
        'Lokasi belum terbaca. Coba di dekat jendela atau luar ruangan.',
      );
    }
  }
}
