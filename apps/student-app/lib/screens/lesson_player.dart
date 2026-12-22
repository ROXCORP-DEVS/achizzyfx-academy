import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../security/forensic_watermark.dart';
import '../widgets/candle_replay_widget.dart';
import '../widgets/slider_risk_lab_widget.dart';
import '../widgets/brand_mark.dart';

class LessonPlayerScreen extends StatefulWidget {
  const LessonPlayerScreen({Key? key}) : super(key: key);

  @override
  State<LessonPlayerScreen> createState() => _LessonPlayerScreenState();
}

class _LessonPlayerScreenState extends State<LessonPlayerScreen> {
  final PageController _pageController = PageController();
  int _currentPage = 0;

  @override
  Widget build(BuildContext context) {
    return ForensicWatermarkOverlay(
      userEmail: "ibrahim.musa@achizzyfx.com",
      userPhone: "+2348012345678",
      child: Scaffold(
        appBar: AppBar(
          leading: const Padding(
            padding: EdgeInsets.only(left: 16),
            child: BrandMark(size: 36),
          ),
          leadingWidth: 62,
          title: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text("LESSON 1.1", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 10, fontWeight: FontWeight.w700, letterSpacing: 1)),
              Text("Gold Lot Sizing & Risk Lab", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 14, fontWeight: FontWeight.bold)),
            ],
          ),
        ),
        body: Column(
          children: [
            // Page Indicator
            LinearProgressIndicator(
              value: (_currentPage + 1) / 3.0,
              backgroundColor: AchizzyTheme.darkCanvas,
              color: AchizzyTheme.primaryGold,
              minHeight: 4,
            ),

            Expanded(
              child: PageView(
                controller: _pageController,
                onPageChanged: (idx) {
                  setState(() {
                    _currentPage = idx;
                  });
                },
                children: [
                  // Block 1: Micro Concept
                  SingleChildScrollView(
                    padding: const EdgeInsets.all(16),
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AchizzyTheme.cardSurface,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.3)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                            decoration: BoxDecoration(
                              color: AchizzyTheme.primaryGold.withOpacity(0.15),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text("SMALL ACCOUNT SURVIVAL", style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 9, fontFamily: 'monospace', fontWeight: FontWeight.bold)),
                          ),
                          const SizedBox(height: 10),
                          const Text("Why 0.10 Lots on Gold Kills a \$50 Account", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 16, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 8),
                          const Text(
                            "Spot Gold (XAU/USD) is exceptionally volatile. One \$1.00 move in Gold price equals 10 pips (\$10.00 per standard lot). Opening 0.10 lots means you are exposed to \$1.00 per pip. A 30-pip market fluctuation wipes \$30 (60% of a \$50 account) in seconds.",
                            style: TextStyle(color: AchizzyTheme.textSecondary, fontSize: 13, height: 1.5),
                          ),
                          const SizedBox(height: 12),
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: AchizzyTheme.elevatedSurface,
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.4)),
                            ),
                            child: const Text(
                              "Rule #1: On accounts under \$100 (₦160k), strictly stick to 0.01 micro lots!",
                              style: TextStyle(color: AchizzyTheme.primaryGold, fontSize: 12, fontWeight: FontWeight.bold),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  // Block 2: Interactive Slider Risk Lab
                  const SingleChildScrollView(
                    padding: EdgeInsets.all(16),
                    child: SliderRiskLabWidget(
                      accountBalanceUsd: 50,
                      stopLossPips: 30,
                      maxSafeRiskPercent: 2.0,
                      prompt: "Adjust your lot size slider to survive a 30-pip Gold stop loss within a 2% (\$1.00) risk limit.",
                      blowupSimulationMessage: "At 0.10 lots, one 30-pip wick wipes \$30.00 (60% of your account)!",
                    ),
                  ),

                  // Block 3: Candle Replay
                  SingleChildScrollView(
                    padding: const EdgeInsets.all(16),
                    child: CandleReplayWidget(
                      candles: [
                        CandleData(open: 2640.5, high: 2643.2, low: 2639.1, close: 2642.8),
                        CandleData(open: 2642.8, high: 2645.0, low: 2641.5, close: 2644.2),
                        CandleData(open: 2644.2, high: 2646.8, low: 2643.0, close: 2645.9),
                        CandleData(open: 2645.9, high: 2648.1, low: 2645.0, close: 2647.5),
                        CandleData(open: 2647.5, high: 2649.0, low: 2644.2, close: 2644.8),
                        CandleData(open: 2644.8, high: 2645.5, low: 2641.0, close: 2641.8),
                      ],
                      entryPrice: 2642.5,
                      stopLoss: 2637.0,
                      takeProfit: 2653.5,
                      onTradeExecuted: (action, rr) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text("Executed $action drill with ${rr.toStringAsFixed(2)}R!")),
                        );
                      },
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
