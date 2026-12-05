import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'core/constants/api_constants.dart';
import 'core/constants/app_theme.dart';
import 'features/auth/presentation/providers/auth_provider.dart';
import 'features/auth/presentation/screens/login_screen.dart';
import 'features/auth/presentation/screens/workspace_shell_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  await Future.wait([
    Hive.openBox<String>(ApiConstants.authBoxName),
    Hive.openBox<String>(ApiConstants.offlineOrdersBoxName),
  ]);

  runApp(const ProviderScope(child: DineFlowDesktopApp()));
}

class DineFlowDesktopApp extends ConsumerStatefulWidget {
  const DineFlowDesktopApp({super.key});

  @override
  ConsumerState<DineFlowDesktopApp> createState() => _DineFlowDesktopAppState();
}

class _DineFlowDesktopAppState extends ConsumerState<DineFlowDesktopApp> {
  ThemeMode _themeMode = ThemeMode.dark;

  void _toggleTheme() {
    setState(() {
      _themeMode =
          _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    });
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    Widget home;
    if (authState.initializing) {
      home = const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    } else if (authState.session == null) {
      home = const LoginScreen();
    } else {
      home = WorkspaceShellScreen(
        onToggleTheme: _toggleTheme,
        themeMode: _themeMode,
      );
    }

    return MaterialApp(
      title: 'DineFlow Desktop',
      debugShowCheckedModeBanner: false,
      themeMode: _themeMode,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      home: home,
    );
  }
}
