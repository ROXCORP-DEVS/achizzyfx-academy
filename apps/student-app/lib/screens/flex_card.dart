import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/brand_mark.dart';

class WhatsAppFlexCardScreen extends StatelessWidget {
  const WhatsAppFlexCardScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: const Padding(
          padding: EdgeInsets.only(left: 16),
          child: BrandMark(size: 36),
        ),
        leadingWidth: 62,
        title: const Text("Learning flex card"),
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: RepaintBoundary(
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(22),
                decoration: BoxDecoration(
                  color: AchizzyTheme.cardSurface,
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.45)),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.24),
                      blurRadius: 28,
                      offset: const Offset(0, 14),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      children: [
                        const BrandMark(size: 42),
                        const SizedBox(width: 12),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                "ACHIZZYFX ACADEMY",
                                style: TextStyle(
                                  color: AchizzyTheme.primaryGoldHover,
                                  fontSize: 12,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 0.6,
                                ),
                              ),
                              SizedBox(height: 3),
                              Text(
                                "LEARN · PRACTISE · REVIEW",
                                style: TextStyle(
                                  color: AchizzyTheme.textMuted,
                                  fontSize: 9,
                                  letterSpacing: 0.7,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
                          decoration: BoxDecoration(
                            color: AchizzyTheme.elevatedSurface,
                            borderRadius: BorderRadius.circular(99),
                            border: Border.all(color: AchizzyTheme.subtleHairline.color),
                          ),
                          child: const Text(
                            "SAMPLE",
                            style: TextStyle(
                              color: AchizzyTheme.textSecondary,
                              fontSize: 9,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.8,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 22),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 16),
                      decoration: BoxDecoration(
                        color: AchizzyTheme.elevatedSurface,
                        borderRadius: BorderRadius.circular(18),
                      ),
                      child: Column(
                        children: [
                          const CircleAvatar(
                            radius: 31,
                            backgroundColor: AchizzyTheme.darkCanvas,
                            child: Icon(Icons.person_outline, color: AchizzyTheme.primaryGold, size: 34),
                          ),
                          const SizedBox(height: 12),
                          const Text(
                            "Student profile",
                            style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 18, fontWeight: FontWeight.w800),
                          ),
                          const SizedBox(height: 4),
                          const Text(
                            "CHART_SCOUT · PHASE 1 PASSED",
                            textAlign: TextAlign.center,
                            style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 10, letterSpacing: 0.5),
                          ),
                          const SizedBox(height: 18),
                          Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              color: AchizzyTheme.darkCanvas,
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: const Row(
                              mainAxisAlignment: MainAxisAlignment.spaceAround,
                              children: [
                                _FlexStat(
                                  label: "DISCIPLINE",
                                  value: "94%",
                                  color: AchizzyTheme.candlestickEmerald,
                                ),
                                SizedBox(width: 12),
                                _FlexStat(
                                  label: "STREAK",
                                  value: "5 days",
                                  color: AchizzyTheme.primaryGoldHover,
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),
                    const Text(
                      "Learn → Verify → Execute",
                      style: TextStyle(
                        color: AchizzyTheme.textSecondary,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 5),
                    const Text(
                      "achizzyfx.com",
                      style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 11),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _FlexStat extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _FlexStat({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          label,
          style: const TextStyle(
            color: AchizzyTheme.textMuted,
            fontSize: 9,
            letterSpacing: 0.8,
          ),
        ),
        const SizedBox(height: 5),
        Text(
          value,
          style: TextStyle(
            color: color,
            fontSize: 18,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }
}
