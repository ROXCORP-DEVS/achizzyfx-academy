import 'dart:math';
import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class CandleData {
  final double open;
  final double high;
  final double low;
  final double close;

  CandleData({
    required this.open,
    required this.high,
    required this.low,
    required this.close,
  });
}

class CandleReplayWidget extends StatefulWidget {
  final List<CandleData> candles;
  final int initialVisibleCount;
  final double entryPrice;
  final double stopLoss;
  final double takeProfit;
  final Function(String action, double rr) onTradeExecuted;

  const CandleReplayWidget({
    Key? key,
    required this.candles,
    this.initialVisibleCount = 30,
    required this.entryPrice,
    required this.stopLoss,
    required this.takeProfit,
    required this.onTradeExecuted,
  }) : super(key: key);

  @override
  State<CandleReplayWidget> createState() => _CandleReplayWidgetState();
}

class _CandleReplayWidgetState extends State<CandleReplayWidget> {
  late int _visibleCount;
  bool _isPlaying = false;

  @override
  void initState() {
    super.initState();
    _visibleCount = min(widget.initialVisibleCount, widget.candles.length);
  }

  void _revealNextCandle() {
    if (_visibleCount < widget.candles.length) {
      setState(() {
        _visibleCount++;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final visibleCandles = widget.candles.take(_visibleCount).toList();

    // Calculate Risk-to-Reward Ratio
    final riskDistance = (widget.entryPrice - widget.stopLoss).abs();
    final rewardDistance = (widget.takeProfit - widget.entryPrice).abs();
    final rrRatio = riskDistance > 0 ? (rewardDistance / riskDistance) : 0.0;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AchizzyTheme.cardSurface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                "AEGIS REPLAY DRILL",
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
                  color: AchizzyTheme.candlestickEmerald.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  "R:R ${rrRatio.toStringAsFixed(2)}R",
                  style: const TextStyle(
                    color: AchizzyTheme.candlestickEmerald,
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          // CustomPainter Chart Viewport
          SizedBox(
            height: 200,
            width: double.infinity,
            child: CustomPaint(
              painter: _CandlestickPainter(
                candles: visibleCandles,
                entry: widget.entryPrice,
                sl: widget.stopLoss,
                tp: widget.takeProfit,
              ),
            ),
          ),
          const SizedBox(height: 12),

          // Replay Control Controls
          Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: () {
                    widget.onTradeExecuted("BUY", rrRatio);
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AchizzyTheme.candlestickEmerald,
                    foregroundColor: AchizzyTheme.darkCanvas,
                  ),
                  icon: const Icon(Icons.trending_up, size: 16),
                  label: const Text("EXECUTE BUY", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                ),
              ),
              const SizedBox(width: 8),
              IconButton(
                onPressed: _revealNextCandle,
                icon: const Icon(Icons.skip_next, color: AchizzyTheme.primaryGold),
                tooltip: "Step Next Candle",
              ),
              const SizedBox(width: 8),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () {
                    widget.onTradeExecuted("SKIP", 0.0);
                  },
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AchizzyTheme.primaryGold,
                    side: const BorderSide(color: AchizzyTheme.primaryGold),
                  ),
                  icon: const Icon(Icons.block, size: 16),
                  label: const Text("SKIP TRAP", style: TextStyle(fontSize: 12)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _CandlestickPainter extends CustomPainter {
  final List<CandleData> candles;
  final double entry;
  final double sl;
  final double tp;

  _CandlestickPainter({
    required this.candles,
    required this.entry,
    required this.sl,
    required this.tp,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (candles.isEmpty) return;

    double minP = candles.map((c) => c.low).reduce(min);
    double maxP = candles.map((c) => c.high).reduce(max);
    minP = min(minP, min(sl, entry));
    maxP = max(maxP, max(tp, entry));

    final range = (maxP - minP).clamp(0.001, 10000.0);

    double yForPrice(double p) => size.height - ((p - minP) / range) * size.height;

    // Draw Background Gridlines
    final gridPaint = Paint()
      ..color = Colors.white.withOpacity(0.06)
      ..strokeWidth = 1.0;

    for (int i = 0; i < 4; i++) {
      double y = size.height * (i / 3.0);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    // Draw Reference Lines
    final entryPaint = Paint()..color = AchizzyTheme.primaryGold..strokeWidth = 1.5;
    final slPaint = Paint()..color = AchizzyTheme.bearishCrimson..strokeWidth = 1.5;
    final tpPaint = Paint()..color = AchizzyTheme.candlestickEmerald..strokeWidth = 1.5;

    canvas.drawLine(Offset(0, yForPrice(entry)), Offset(size.width, yForPrice(entry)), entryPaint);
    canvas.drawLine(Offset(0, yForPrice(sl)), Offset(size.width, yForPrice(sl)), slPaint);
    canvas.drawLine(Offset(0, yForPrice(tp)), Offset(size.width, yForPrice(tp)), tpPaint);

    // Draw Candlesticks
    final candleWidth = (size.width / candles.length).clamp(2.0, 12.0);

    for (int i = 0; i < candles.length; i++) {
      final c = candles[i];
      final x = i * candleWidth + candleWidth / 2;

      final isBullish = c.close >= c.open;
      final color = isBullish ? AchizzyTheme.candlestickEmerald : AchizzyTheme.bearishCrimson;

      final paint = Paint()..color = color;
      final wickPaint = Paint()..color = color..strokeWidth = 1.2;

      // Wick
      canvas.drawLine(Offset(x, yForPrice(c.high)), Offset(x, yForPrice(c.low)), wickPaint);

      // Body
      final top = yForPrice(max(c.open, c.close));
      final bottom = yForPrice(min(c.open, c.close));
      final height = (bottom - top).clamp(1.5, size.height);

      canvas.drawRect(Rect.fromLTWH(x - candleWidth * 0.35, top, candleWidth * 0.7, height), paint);
    }
  }

  @override
  bool shouldRepaint(covariant _CandlestickPainter oldDelegate) => true;
}
