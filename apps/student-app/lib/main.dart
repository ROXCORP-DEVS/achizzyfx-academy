import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'theme/app_theme.dart';
import 'screens/desk_dashboard.dart';
import 'screens/lesson_player.dart';
import 'screens/risk_calculator.dart';
import 'screens/flex_card.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: AchizzyStudentApp()));
}

class AchizzyStudentApp extends StatelessWidget {
  const AchizzyStudentApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AchizzyFX Academy',
      debugShowCheckedModeBanner: false,
      theme: AchizzyTheme.darkTheme,
      initialRoute: '/',
      routes: {
        '/': (context) => const NavigationShell(),
        '/lesson-player': (context) => const LessonPlayerScreen(),
        '/flex-card': (context) => const WhatsAppFlexCardScreen(),
        '/risk-calculator': (context) => const RiskCalculatorScreen(),
      },
    );
  }
}

class NavigationShell extends StatefulWidget {
  const NavigationShell({Key? key}) : super(key: key);

  @override
  State<NavigationShell> createState() => _NavigationShellState();
}

class _NavigationShellState extends State<NavigationShell> {
  int _currentIndex = 0;

  final List<Widget> _screens = const [
    DeskDashboardScreen(),
    LessonPlayerScreen(),
    RiskCalculatorScreen(),
    WhatsAppFlexCardScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_outlined), activeIcon: Icon(Icons.dashboard), label: 'Desk'),
          BottomNavigationBarItem(icon: Icon(Icons.menu_book_outlined), activeIcon: Icon(Icons.menu_book), label: 'Learn'),
          BottomNavigationBarItem(icon: Icon(Icons.calculate_outlined), activeIcon: Icon(Icons.calculate), label: 'Risk Calc'),
          BottomNavigationBarItem(icon: Icon(Icons.share_outlined), activeIcon: Icon(Icons.share), label: 'Flex Card'),
        ],
      ),
    );
  }
}
