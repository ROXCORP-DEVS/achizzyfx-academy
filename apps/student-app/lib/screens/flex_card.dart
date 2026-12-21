import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class WhatsAppFlexCardScreen extends StatelessWidget {
  const WhatsAppFlexCardScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AchizzyTheme.cardSurface,
        elevation: 0,
        title: const Text("WHATSAPP STATUS FLEX CARD", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 14, fontWeight: FontWeight.bold)),
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: RepaintBoundary(
            child: Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AchizzyTheme.cardSurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AchizzyTheme.primaryGold, width: 2),
                boxShadow: [
                  BoxShadow(
                    color: AchizzyTheme.primaryGold.withOpacity(0.2),
                    blurRadius: 20,
                    spreadRadius: 2,
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text("ACHIZZYFX ACADEMY", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 12, fontWeight: FontWeight.extrabold, fontFamily: 'monospace')),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: AchizzyTheme.candlestickEmerald.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: const Text("DISCIPLINE VERIFIED", style: TextStyle(color: AchizzyTheme.candlestickEmerald, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),

                  const CircleAvatar(
                    radius: 30,
                    backgroundColor: AchizzyTheme.elevatedSurface,
                    child: Icon(Icons.verified_user, color: AchizzyTheme.primaryGold, size: 36),
                  ),
                  const SizedBox(height: 10),
                  const Text("Ibrahim Musa", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 18, fontWeight: FontWeight.bold)),
                  const Text("CHART_SCOUT · PHASE 1 PASSED", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 11)),

                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AchizzyTheme.darkCanvas,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        Column(
                          children: [
                            Text("DISCIPLINE", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 9)),
                            Text("94%", style: TextStyle(color: AchizzyTheme.candlestickEmerald, fontSize: 18, fontWeight: FontWeight.bold)),
                          ],
                        ),
                        Column(
                          children: [
                            Text("STREAK", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 9)),
                            Text("5 Days 🔥", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 18, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text("Learn → Verify → Execute · achizzyfx.com", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 10, fontFamily: 'monospace')),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
