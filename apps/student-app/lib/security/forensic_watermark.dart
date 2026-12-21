import 'dart:async';
import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class ForensicWatermarkOverlay extends StatefulWidget {
  final String userEmail;
  final String userPhone;
  final Widget child;

  const ForensicWatermarkOverlay({
    Key? key,
    required this.userEmail,
    required this.userPhone,
    required this.child,
  }) : super(key: key);

  @override
  State<ForensicWatermarkOverlay> createState() => _ForensicWatermarkOverlayState();
}

class _ForensicWatermarkOverlayState extends State<ForensicWatermarkOverlay> {
  double _top = 80;
  double _left = 20;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    // Reposition watermark every 15 seconds to deter cropping
    _timer = Timer.periodic(const Duration(seconds: 15), (timer) {
      if (mounted) {
        setState(() {
          _top = (_top + 120) % 500 + 40;
          _left = (_left + 90) % 220 + 20;
        });
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        widget.child,
        AnimatedPositioned(
          duration: const Duration(seconds: 2),
          curve: Curves.easeInOut,
          top: _top,
          left: _left,
          child: IgnorePointer(
            child: Opacity(
              opacity: 0.18,
              child: Transform.rotate(
                angle: -0.2,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AchizzyTheme.darkCanvas.withOpacity(0.5),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.3)),
                  ),
                  child: Text(
                    "${widget.userEmail} · ${widget.userPhone.isNotEmpty ? widget.userPhone : 'ACHIZZYFX'}",
                    style: const TextStyle(
                      color: AchizzyTheme.primaryGold,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                      fontFamily: 'monospace',
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
