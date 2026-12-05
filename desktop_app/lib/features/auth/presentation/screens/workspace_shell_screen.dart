import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../kds/presentation/screens/kds_board_screen.dart';
import '../../../pos/presentation/providers/pos_provider.dart';
import '../../../pos/presentation/screens/pos_terminal_screen.dart';
import '../providers/auth_provider.dart';

class WorkspaceShellScreen extends ConsumerStatefulWidget {
  final VoidCallback onToggleTheme;
  final ThemeMode themeMode;

  const WorkspaceShellScreen({
    super.key,
    required this.onToggleTheme,
    required this.themeMode,
  });

  @override
  ConsumerState<WorkspaceShellScreen> createState() =>
      _WorkspaceShellScreenState();
}

class _WorkspaceShellScreenState extends ConsumerState<WorkspaceShellScreen> {
  int _selectedIndex = 0;

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);
    final session = authState.session!;
    final role = session.user.role;
    final restaurantName = session.restaurant?.name ?? 'DineFlow';
    final wsConnected = ref.watch(socketConnectedProvider).valueOrNull ?? false;
    final offlineCount = ref.watch(posProvider).offlineQueueCount;

    final isChefOnly = role == 'CHEF';
    final isCashierOnly = role == 'CASHIER';
    final canSwitch = !isChefOnly && !isCashierOnly;

    final activeIndex = isChefOnly
        ? 1
        : isCashierOnly
            ? 0
            : _selectedIndex;

    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        titleSpacing: 16,
        title: Row(
          children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.primary,
                borderRadius: BorderRadius.circular(7),
              ),
              alignment: Alignment.center,
              child: Text(
                'DF',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onPrimary,
                  fontWeight: FontWeight.w800,
                  fontSize: 12,
                ),
              ),
            ),
            const SizedBox(width: 10),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  restaurantName,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 15,
                  ),
                ),
                Text(
                  '${session.user.name} · $role',
                  style: const TextStyle(
                    fontSize: 11,
                    color: AppColors.darkMuted,
                  ),
                ),
              ],
            ),
            if (canSwitch) ...[
              const SizedBox(width: 24),
              SegmentedButton<int>(
                segments: const [
                  ButtonSegment(
                    value: 0,
                    icon: Icon(Icons.point_of_sale, size: 16),
                    label: Text('POS Terminal'),
                  ),
                  ButtonSegment(
                    value: 1,
                    icon: Icon(Icons.kitchen, size: 16),
                    label: Text('Kitchen Display (KDS)'),
                  ),
                ],
                selected: {_selectedIndex},
                onSelectionChanged: (sel) {
                  setState(() => _selectedIndex = sel.first);
                },
              ),
            ],
          ],
        ),
        actions: [
          if (offlineCount > 0)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ActionChip(
                backgroundColor: AppColors.amberDark.withValues(alpha: 0.16),
                label: Text(
                  'Offline Queue: $offlineCount',
                  style: const TextStyle(
                    color: AppColors.amberDark,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                onPressed: () =>
                    ref.read(posProvider.notifier).flushOfflineQueue(),
              ),
            ),
          Container(
            margin: const EdgeInsets.symmetric(vertical: 12, horizontal: 6),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: (wsConnected ? AppColors.emerald : AppColors.crimson)
                  .withValues(alpha: 0.14),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: (wsConnected ? AppColors.emerald : AppColors.crimson)
                    .withValues(alpha: 0.4),
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  Icons.circle,
                  size: 8,
                  color: wsConnected ? AppColors.emerald : AppColors.crimson,
                ),
                const SizedBox(width: 6),
                Text(
                  wsConnected ? 'LIVE' : 'OFFLINE',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: wsConnected ? AppColors.emerald : AppColors.crimson,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            tooltip: 'Toggle Light / Dark Theme',
            onPressed: widget.onToggleTheme,
            icon: Icon(
              widget.themeMode == ThemeMode.dark
                  ? Icons.light_mode_outlined
                  : Icons.dark_mode_outlined,
            ),
          ),
          IconButton(
            tooltip: 'Sign Out',
            onPressed: () => ref.read(authProvider.notifier).logout(),
            icon: const Icon(Icons.logout),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: activeIndex == 1
          ? const KdsBoardScreen()
          : const PosTerminalScreen(),
    );
  }
}
