import 'package:flutter/material.dart';

class AchizzyTheme {
  static const Color darkCanvas = Color(0xFF0B120E);
  static const Color cardSurface = Color(0xFF121C16);
  static const Color elevatedSurface = Color(0xFF18241D);
  static const Color primaryGold = Color(0xFFE5B94C);
  static const Color primaryGoldHover = Color(0xFFF3D06B);
  static const Color candlestickEmerald = Color(0xFF22C55E);
  static const Color bearishCrimson = Color(0xFFEF4444);
  static const Color textPrimary = Color(0xFFF8FAFC);
  static const Color textSecondary = Color(0xFFCBD5E1);
  static const Color textMuted = Color(0xFF94A3B8);

  static const BorderSide goldBorder = BorderSide(
    color: Color.fromRGBO(229, 185, 76, 0.22),
    width: 1.0,
  );

  static const BorderSide subtleHairline = BorderSide(
    color: Color.fromRGBO(255, 255, 255, 0.08),
    width: 1.0,
  );

  static ThemeData get darkTheme {
    return ThemeData.dark().copyWith(
      scaffoldBackgroundColor: darkCanvas,
      primaryColor: primaryGold,
      colorScheme: const ColorScheme.dark(
        primary: primaryGold,
        surface: cardSurface,
        background: darkCanvas,
        error: bearishCrimson,
      ),
      cardTheme: CardTheme(
        color: cardSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: goldBorder,
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: cardSurface,
        selectedItemColor: primaryGold,
        unselectedItemColor: textMuted,
      ),
    );
  }
}
