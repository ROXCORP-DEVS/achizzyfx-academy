import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/brand_mark.dart';

class DeskDashboardScreen extends StatelessWidget {
  const DeskDashboardScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('LEARNING DESK'),
        leading: const Padding(
          padding: EdgeInsets.only(left: 16),
          child: BrandMark(size: 38),
        ),
        leadingWidth: 62,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Build your trading discipline.',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    color: AchizzyTheme.textPrimary,
                    fontWeight: FontWeight.w800,
                    height: 1.12,
                  ),
            ),
            const SizedBox(height: 8),
            Text(
              'Learn the plan, practise the risk, then review each decision.',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AchizzyTheme.textSecondary,
                    height: 1.5,
                  ),
            ),
            const SizedBox(height: 24),
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AchizzyTheme.cardSurface,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: AchizzyTheme.primaryGold.withOpacity(0.24)),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'YOUR NEXT LESSON',
                          style: TextStyle(
                            color: AchizzyTheme.primaryGold,
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 1.2,
                          ),
                        ),
                        SizedBox(height: 8),
                        Text(
                          'Start with risk.',
                          style: TextStyle(
                            color: AchizzyTheme.textPrimary,
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        SizedBox(height: 5),
                        Text(
                          'A steadier process begins before you enter a trade.',
                          style: TextStyle(
                            color: AchizzyTheme.textSecondary,
                            fontSize: 13,
                            height: 1.45,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  const BrandMark(size: 76),
                ],
              ),
            ),
            const SizedBox(height: 28),
            Text(
              'Continue learning',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    color: AchizzyTheme.textPrimary,
                    fontWeight: FontWeight.w800,
                  ),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AchizzyTheme.elevatedSurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AchizzyTheme.subtleHairline.color),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'SMALL-ACCOUNT SURVIVAL',
                    style: TextStyle(
                      color: AchizzyTheme.primaryGold,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 1.1,
                    ),
                  ),
                  const SizedBox(height: 10),
                  const Text(
                    'Why 0.10 Lots on Gold Kills a \$50 Account',
                    style: TextStyle(
                      color: AchizzyTheme.textPrimary,
                      fontSize: 17,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Practise lot sizing and understand how position size changes risk.',
                    style: TextStyle(
                      color: AchizzyTheme.textSecondary,
                      fontSize: 13,
                      height: 1.5,
                    ),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () => Navigator.pushNamed(context, '/lesson-player'),
                      icon: const Icon(Icons.play_arrow_rounded),
                      label: const Text('Resume lesson'),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: _DeskTool(
                    icon: Icons.calculate_outlined,
                    label: 'Risk calculator',
                    onTap: () => Navigator.of(context).pushNamed('/risk-calculator'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _DeskTool(
                    icon: Icons.share_outlined,
                    label: 'Flex card',
                    onTap: () => Navigator.of(context).pushNamed('/flex-card'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _DeskTool extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _DeskTool({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onTap,
      style: OutlinedButton.styleFrom(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 16),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, size: 18),
          const SizedBox(width: 7),
          Flexible(child: Text(label, textAlign: TextAlign.center)),
        ],
      ),
    );
  }
}
