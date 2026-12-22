import 'package:flutter/material.dart';

class AchizzyTheme {
  static const Color darkCanvas = Color(0xFF07130D);
  static const Color cardSurface = Color(0xFF0B1C15);
  static const Color elevatedSurface = Color(0xFF12291F);
  static const Color primaryGold = Color(0xFFD4AF37);
  static const Color primaryGoldHover = Color(0xFFF0D98C);
  static const Color candlestickEmerald = Color(0xFF18B76B);
  static const Color bearishCrimson = Color(0xFFEF4444);
  static const Color textPrimary = Color(0xFFFFFFFF);
  static const Color textSecondary = Color(0xFFCFD9D4);
  static const Color textMuted = Color(0xFF93A29B);

  static const BorderSide goldBorder = BorderSide(
    color: Color.fromRGBO(229, 185, 76, 0.22),
    width: 1.0,
  );

  static const BorderSide subtleHairline = BorderSide(
    color: Color.fromRGBO(255, 255, 255, 0.08),
    width: 1.0,
  );

  static ThemeData get darkTheme {
    final baseTheme = ThemeData.dark();
    return baseTheme.copyWith(
      scaffoldBackgroundColor: darkCanvas,
      primaryColor: primaryGold,
      colorScheme: const ColorScheme.dark(
        primary: primaryGold,
        surface: cardSurface,
        error: bearishCrimson,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: darkCanvas,
        foregroundColor: textPrimary,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: textPrimary,
          fontSize: 16,
          fontWeight: FontWeight.w700,
        ),
      ),
      cardTheme: CardThemeData(
        color: cardSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: goldBorder,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primaryGold,
          foregroundColor: darkCanvas,
          disabledBackgroundColor: elevatedSurface,
          disabledForegroundColor: textMuted,
          minimumSize: const Size(48, 48),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w700,
            letterSpacing: 0.2,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: textPrimary,
          minimumSize: const Size(48, 48),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          side: goldBorder,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: elevatedSurface,
        labelStyle: const TextStyle(color: textMuted),
        hintStyle: const TextStyle(color: textMuted),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: subtleHairline,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: subtleHairline,
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: primaryGold, width: 1.5),
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: cardSurface,
        selectedItemColor: primaryGold,
        unselectedItemColor: textMuted,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
        showUnselectedLabels: true,
      ),
      sliderTheme: baseTheme.sliderTheme.copyWith(
        activeTrackColor: primaryGold,
        inactiveTrackColor: elevatedSurface,
        thumbColor: primaryGoldHover,
        overlayColor: primaryGold.withOpacity(0.16),
      ),
    );
  }
}
