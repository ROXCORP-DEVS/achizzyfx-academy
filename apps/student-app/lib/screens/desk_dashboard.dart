import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class DeskDashboardScreen extends StatelessWidget {
  const DeskDashboardScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AchizzyTheme.cardSurface,
        elevation: 0,
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AchizzyTheme.elevatedSurface,
                border: Border.all(color: AchizzyTheme.primaryGold),
              ),
              child: const Icon(Icons.shield, color: AchizzyTheme.primaryGold, size: 18),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("ACHIZZYFX DESK", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 14, fontWeight: FontWeight.bold)),
                Text("DISCIPLINE-FIRST TRAINING", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 9, fontFamily: 'monospace')),
              ],
            ),
          ],
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Desk Rank & Telemetry Header
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AchizzyTheme.cardSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.3)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text("DESK RANK", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 10, fontFamily: 'monospace')),
                      SizedBox(height: 2),
                      Text("CHART_SCOUT", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 18, fontWeight: FontWeight.extrabold)),
                      SizedBox(height: 4),
                      Text("5-Day Streak 🔥 · 350 XP", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 11)),
                    ],
                  ),

                  // Discipline Ring
                  Container(
                    width: 64,
                    height: 64,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: AchizzyTheme.candlestickEmerald, width: 4),
                    ),
                    child: const Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text("94", style: TextStyle(color: AchizzyTheme.candlestickEmerald, fontSize: 16, fontWeight: FontWeight.bold)),
                          Text("DISCIPLINE", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 7, fontFamily: 'monospace')),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Resume Learning Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AchizzyTheme.elevatedSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AchizzyTheme.candlestickEmerald.withOpacity(0.4)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: AchizzyTheme.primaryGold.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: const Text("CONTINUE LEARNING", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 9, fontFamily: 'monospace', fontWeight: FontWeight.bold)),
                      ),
                      const Text("Module 1.1", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 11)),
                    ],
                  ),
                  const SizedBox(height: 10),
                  const Text("Why 0.10 Lots on Gold Kills a \$50 Account", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 15, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  const Text("Learn exact 0.01 micro lot sizing before risking live capital.", style: TextStyle(color: AchizzyTheme.textSecondary, fontSize: 12)),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.pushNamed(context, '/lesson-player');
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AchizzyTheme.primaryGold,
                        foregroundColor: AchizzyTheme.darkCanvas,
                      ),
                      child: const Text("RESUME LESSON DRILL", style: TextStyle(fontWeight: FontWeight.bold)),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
