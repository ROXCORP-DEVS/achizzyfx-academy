import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/brand_mark.dart';

class RiskCalculatorScreen extends StatefulWidget {
  const RiskCalculatorScreen({Key? key}) : super(key: key);

  @override
  State<RiskCalculatorScreen> createState() => _RiskCalculatorScreenState();
}

class _RiskCalculatorScreenState extends State<RiskCalculatorScreen> {
  final TextEditingController _balanceController = TextEditingController(text: "100");
  final TextEditingController _riskController = TextEditingController(text: "1.0");
  final TextEditingController _slController = TextEditingController(text: "20");

  @override
  Widget build(BuildContext context) {
    final balance = double.tryParse(_balanceController.text) ?? 0.0;
    final riskPct = double.tryParse(_riskController.text) ?? 0.0;
    final slPips = double.tryParse(_slController.text) ?? 1.0;

    final dollarRisk = (balance * riskPct) / 100.0;
    final nairaRisk = dollarRisk * 1600.0;
    final standardLots = dollarRisk / (slPips * 10.0);

    return Scaffold(
      appBar: AppBar(
        leading: const Padding(
          padding: EdgeInsets.only(left: 16),
          child: BrandMark(size: 36),
        ),
        leadingWidth: 62,
        title: const Text("Risk calculator"),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              "Plan the risk before the position.",
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    color: AchizzyTheme.textPrimary,
                    fontWeight: FontWeight.w800,
                    height: 1.15,
                  ),
            ),
            const SizedBox(height: 8),
            const Text(
              "Use the inputs to estimate a position size for your example.",
              style: TextStyle(
                color: AchizzyTheme.textSecondary,
                fontSize: 14,
                height: 1.5,
              ),
            ),
            const SizedBox(height: 22),
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AchizzyTheme.cardSurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.22)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    "TRADE PARAMETERS",
                    style: TextStyle(
                      color: AchizzyTheme.primaryGold,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 1.2,
                    ),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _balanceController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: AchizzyTheme.textPrimary),
                    decoration: const InputDecoration(
                      labelText: "Account balance (USD)",
                      prefixIcon: Icon(Icons.account_balance_wallet_outlined),
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _riskController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: AchizzyTheme.textPrimary),
                    decoration: const InputDecoration(
                      labelText: "Risk per trade (%)",
                      prefixIcon: Icon(Icons.shield_outlined),
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _slController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: AchizzyTheme.textPrimary),
                    decoration: const InputDecoration(
                      labelText: "Stop-loss distance (pips)",
                      prefixIcon: Icon(Icons.straighten),
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AchizzyTheme.elevatedSurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AchizzyTheme.candlestickEmerald.withOpacity(0.45)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    "ESTIMATED POSITION",
                    style: TextStyle(
                      color: AchizzyTheme.candlestickEmerald,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 1.2,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    "${standardLots.toStringAsFixed(2)} lots",
                    style: const TextStyle(
                      color: AchizzyTheme.textPrimary,
                      fontSize: 30,
                      fontWeight: FontWeight.w800,
                      fontFeatures: [FontFeature.tabularFigures()],
                    ),
                  ),
                  const SizedBox(height: 14),
                  const Divider(color: Colors.white10, height: 1),
                  const SizedBox(height: 14),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text("Planned risk", style: TextStyle(color: AchizzyTheme.textSecondary, fontSize: 13)),
                      Text("\$${dollarRisk.toStringAsFixed(2)}", style: const TextStyle(color: AchizzyTheme.candlestickEmerald, fontSize: 15, fontWeight: FontWeight.bold)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    "Approx. NGN equivalent: ₦${nairaRisk.toStringAsFixed(0)}",
                    style: const TextStyle(color: AchizzyTheme.textMuted, fontSize: 12),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            const Text(
              "Illustrative estimate only. The NGN equivalent uses a fixed ₦1,600/USD example, not a live rate. Confirm instrument contract details with your broker; trading involves risk.",
              style: TextStyle(
                color: AchizzyTheme.textMuted,
                fontSize: 11,
                height: 1.5,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
