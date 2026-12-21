import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class SliderRiskLabWidget extends StatefulWidget {
  final double accountBalanceUsd;
  final double stopLossPips;
  final double maxSafeRiskPercent;
  final String prompt;
  final String blowupSimulationMessage;

  const SliderRiskLabWidget({
    Key? key,
    required this.accountBalanceUsd,
    required this.stopLossPips,
    required this.maxSafeRiskPercent,
    required this.prompt,
    required this.blowupSimulationMessage,
  }) : super(key: key);

  @override
  State<SliderRiskLabWidget> createState() => _SliderRiskLabWidgetState();
}

class _SliderRiskLabWidgetState extends State<SliderRiskLabWidget> {
  double _selectedLot = 0.01;

  @override
  Widget build(BuildContext context) {
    // 0.01 lot = $0.10/pip on Gold. Risk = lot * 10 * stopLossPips
    final dollarAtRisk = _selectedLot * 10.0 * widget.stopLossPips;
    final riskPercent = (dollarAtRisk / widget.accountBalanceUsd) * 100.0;
    final isUnsafe = riskPercent > widget.maxSafeRiskPercent;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AchizzyTheme.cardSurface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isUnsafe ? AchizzyTheme.bearishCrimson : AchizzyTheme.primaryGold.withOpacity(0.3),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                "NIGERIAN SMALL-ACCOUNT RISK LAB",
                style: TextStyle(
                  color: AchizzyTheme.primaryGold,
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  fontFamily: 'monospace',
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: isUnsafe ? AchizzyTheme.bearishCrimson.withOpacity(0.2) : AchizzyTheme.candlestickEmerald.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  "${riskPercent.toStringAsFixed(1)}% RISK",
                  style: TextStyle(
                    color: isUnsafe ? AchizzyTheme.bearishCrimson : AchizzyTheme.candlestickEmerald,
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),

          Text(
            widget.prompt,
            style: const TextStyle(color: AchizzyTheme.textPrimary, fontSize: 13),
          ),
          const SizedBox(height: 12),

          // Balance & Risk Metrics
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AchizzyTheme.darkCanvas,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text("LOT SIZE", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 10)),
                    Text(
                      _selectedLot.toStringAsFixed(2),
                      style: const TextStyle(color: AchizzyTheme.primaryGold, fontSize: 18, fontWeight: FontWeight.bold, fontFamily: 'monospace'),
                    ),
                  ],
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    const Text("DOLLAR AT RISK", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 10)),
                    Text(
                      "\$${dollarAtRisk.toStringAsFixed(2)}",
                      style: TextStyle(
                        color: isUnsafe ? AchizzyTheme.bearishCrimson : AchizzyTheme.candlestickEmerald,
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        fontFamily: 'monospace',
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Lot Size Slider
          Slider(
            value: _selectedLot,
            min: 0.01,
            max: 0.20,
            divisions: 19,
            activeColor: isUnsafe ? AchizzyTheme.bearishCrimson : AchizzyTheme.primaryGold,
            onChanged: (val) {
              setState(() {
                _selectedLot = double.parse(val.toStringAsFixed(2));
              });
            },
          ),

          if (isUnsafe)
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AchizzyTheme.bearishCrimson.withOpacity(0.12),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AchizzyTheme.bearishCrimson.withOpacity(0.4)),
              ),
              child: Text(
                widget.blowupSimulationMessage,
                style: const TextStyle(color: AchizzyTheme.bearishCrimson, fontSize: 11, fontWeight: FontWeight.w600),
              ),
            ),
        ],
      ),
    );
  }
}
