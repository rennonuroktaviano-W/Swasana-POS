import 'package:flutter/material.dart';

abstract final class AppColors {
  static const brand = Color(0xFFA30F1A);
  static const brandDeep = Color(0xFF7A0A12);
  static const paper = Color(0xFFF1EEE5);
  static const card = Color(0xFFFBF9F3);
  static const ink = Color(0xFF3A2A28);
  static const muted = Color(0xFF6B5A56);
  static const rose = Color(0xFFECC9C6);
  static const line = Color(0xFFD9D2C3);
  static const coffee = Color(0xFF4A2618);
}

abstract final class AppText {
  static const display = TextStyle(fontFamily: 'Archivo Black', height: 1.1);
  static const script = TextStyle(fontFamily: 'Kaushan Script', height: 1.15);
  static const strong = TextStyle(fontWeight: FontWeight.w600);
  static const small = TextStyle(fontSize: 13, color: AppColors.muted);
}

abstract final class AppTheme {
  static final light = _build();

  static ThemeData _build() {
    const scheme = ColorScheme.light(
      primary: AppColors.brand,
      onPrimary: Colors.white,
      secondary: AppColors.rose,
      onSecondary: AppColors.brandDeep,
      surface: AppColors.card,
      onSurface: AppColors.ink,
      onSurfaceVariant: AppColors.muted,
      outline: AppColors.line,
      error: AppColors.brand,
    );
    final border = OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: const BorderSide(color: AppColors.line, width: 1.5),
    );
    const buttonText = TextStyle(
      fontFamily: 'Poppins',
      fontSize: 16,
      fontWeight: FontWeight.w600,
    );
    return ThemeData(
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.paper,
      fontFamily: 'Poppins',
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.paper,
        surfaceTintColor: Colors.transparent,
        foregroundColor: AppColors.brand,
        titleTextStyle: TextStyle(
          fontFamily: 'Archivo Black',
          fontSize: 24,
          color: AppColors.brand,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        border: border,
        enabledBorder: border,
        focusedBorder: border.copyWith(
          borderSide: const BorderSide(color: AppColors.brand, width: 2),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size(64, 54),
          textStyle: buttonText,
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(64, 50),
          foregroundColor: AppColors.brand,
          side: const BorderSide(color: AppColors.brand, width: 1.5),
          textStyle: buttonText.copyWith(fontSize: 14),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: AppColors.card,
        indicatorColor: AppColors.rose,
        labelTextStyle: WidgetStateProperty.resolveWith(
          (states) => TextStyle(
            fontFamily: 'Poppins',
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: states.contains(WidgetState.selected)
                ? AppColors.brand
                : AppColors.muted,
          ),
        ),
        iconTheme: WidgetStateProperty.resolveWith(
          (states) => IconThemeData(
            color: states.contains(WidgetState.selected)
                ? AppColors.brand
                : AppColors.muted,
          ),
        ),
      ),
      snackBarTheme: const SnackBarThemeData(
        backgroundColor: AppColors.ink,
        behavior: SnackBarBehavior.floating,
        contentTextStyle: TextStyle(fontFamily: 'Poppins', color: Colors.white),
      ),
    );
  }
}
