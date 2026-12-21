import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class RiskCalculatorScreen extends StatefulWidget {
  const RiskCalculatorScreen({Key? key}) : super(key: key);

  @override
  State<RiskCalculatorScreen> createState() => _RiskCalculatorScreenState();
}

class _RiskCalculatorScreenState extends State<RiskCalculatorScreen> {
  final TextEditingController _balanceController = TextEditingController(text: "100");
  final TextEditingController _riskController = TextEditingController(text: "1.0");
  final TextEditingController _slController = TextEditingController(text: "20");
  String _selectedPair = "XAU/USD";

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
        backgroundColor: AchizzyTheme.cardSurface,
        elevation: 0,
        title: const Text("POSITION SIZE CALCULATOR", style: TextStyle(color: AchizzyTheme.textPrimary, fontSize: 14, fontWeight: FontWeight.bold)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AchizzyTheme.cardSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.3)),
              ),
              child: Column(
                children: [
                  TextField(
                    controller: _balanceController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: AchizzyTheme.textPrimary),
                    decoration: const InputDecoration(labelText: "Account Balance (\$USD)"),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _riskController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: AchizzyTheme.textPrimary),
                    decoration: const InputDecoration(labelText: "Risk %"),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _slController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: AchizzyTheme.textPrimary),
                    decoration: const InputDecoration(labelText: "Stop Loss Distance (Pips)"),
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Output Box
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AchizzyTheme.elevatedSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AchizzyTheme.candlestickEmerald),
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text("RECOMMENDED LOTS:", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 11)),
                      Text("${standardLots.toStringAsFixed(2)} Lots", style: const TextStyle(color: AchizzyTheme.primaryGold, fontSize: 18, fontWeight: FontWeight.bold, fontFamily: 'monospace')),
                    ],
                  ),
                  const Divider(color: Colors.white10, height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text("MAX DOLLAR RISK:", style: TextStyle(color: AchizzyTheme.textMuted, fontSize: 11)),
                      Text("\$${dollarRisk.toStringAsFixed(2)} (₦${nairaRisk.toStringAsFixed(0)})", style: const TextStyle(color: AchizzyTheme.candlestickEmerald, fontSize: 14, fontWeight: FontWeight.bold)),
                    ],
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
