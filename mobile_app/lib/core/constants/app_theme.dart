import 'package:flutter/material.dart';

class AppColors {
  static const Color darkCanvas = Color(0xFF0E0F12);
  static const Color darkSurface = Color(0xFF16181D);
  static const Color darkCard = Color(0xFF1C1F26);
  static const Color darkInk = Color(0xFFF5F4F0);
  static const Color darkMuted = Color(0xFFA09D94);
  static const Color darkHairline = Color(0x1FF5F4F0);

  static const Color lightCanvas = Color(0xFFFAF9F6);
  static const Color lightSurface = Color(0xFFF4F3EF);
  static const Color lightCard = Color(0xFFFDFCFA);
  static const Color lightInk = Color(0xFF1A1916);
  static const Color lightMuted = Color(0xFF625F57);
  static const Color lightHairline = Color(0x1C1A1916);

  static const Color amberDark = Color(0xFFF59E0B);
  static const Color amberLight = Color(0xFFD97706);
  static const Color emerald = Color(0xFF22C55E);
  static const Color emeraldMuted = Color(0xFF1A7F4B);
  static const Color crimson = Color(0xFFEF4444);
  static const Color crimsonDark = Color(0xFFC8372D);
}

class AppTheme {
  static const TextStyle tabularMono = TextStyle(
    fontFamily: 'monospace',
    fontFeatures: [FontFeature.tabularFigures()],
  );

  static ThemeData get darkTheme {
    const colorScheme = ColorScheme.dark(
      primary: AppColors.amberDark,
      onPrimary: Color(0xFF12100C),
      secondary: AppColors.amberDark,
      surface: AppColors.darkCard,
      onSurface: AppColors.darkInk,
      error: AppColors.crimson,
      outline: AppColors.darkHairline,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: AppColors.darkCanvas,
      dividerColor: AppColors.darkHairline,
      cardTheme: CardThemeData(
        color: AppColors.darkCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: AppColors.darkHairline),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.darkSurface,
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.darkHairline),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.darkHairline),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.amberDark, width: 1.5),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          minimumSize: const Size(48, 48),
          backgroundColor: AppColors.amberDark,
          foregroundColor: const Color(0xFF12100C),
          elevation: 0,
          textStyle: const TextStyle(fontWeight: FontWeight.w700),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      ),
    );
  }

  static ThemeData get lightTheme {
    const colorScheme = ColorScheme.light(
      primary: AppColors.amberLight,
      onPrimary: Color(0xFFFAF9F6),
      secondary: AppColors.amberLight,
      surface: AppColors.lightCard,
      onSurface: AppColors.lightInk,
      error: AppColors.crimsonDark,
      outline: AppColors.lightHairline,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: AppColors.lightCanvas,
      dividerColor: AppColors.lightHairline,
      cardTheme: CardThemeData(
        color: AppColors.lightCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: AppColors.lightHairline),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.lightSurface,
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.lightHairline),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.lightHairline),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.amberLight, width: 1.5),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          minimumSize: const Size(48, 48),
          backgroundColor: AppColors.amberLight,
          foregroundColor: const Color(0xFFFAF9F6),
          elevation: 0,
          textStyle: const TextStyle(fontWeight: FontWeight.w700),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      ),
    );
  }
}
