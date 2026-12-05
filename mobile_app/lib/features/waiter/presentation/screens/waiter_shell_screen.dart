import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../providers/waiter_provider.dart';
import '../widgets/floor_tables_tab.dart';
import '../widgets/quick_order_tab.dart';
import '../widgets/ready_alerts_tab.dart';

class WaiterShellScreen extends ConsumerStatefulWidget {
  final VoidCallback? onSwitchToRider;

  const WaiterShellScreen({super.key, this.onSwitchToRider});

  @override
  ConsumerState<WaiterShellScreen> createState() => _WaiterShellScreenState();
}

class _WaiterShellScreenState extends ConsumerState<WaiterShellScreen> {
  int _tabIndex = 0;

  @override
  Widget build(BuildContext context) {
    final session = ref.watch(authProvider).session!;
    final wsConnected = ref.watch(socketConnectedProvider).valueOrNull ?? false;
    final waiterState = ref.watch(waiterProvider);
    final readyCount = waiterState.readyOrders.length;

    ref.listen<WaiterState>(waiterProvider, (prev, next) {
      if (next.lastReadyAlertOrder != null &&
          next.lastReadyAlertOrder != prev?.lastReadyAlertOrder) {
        HapticFeedback.heavyImpact();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: AppColors.emeraldMuted,
            content: Text(
              'Order ${next.lastReadyAlertOrder} is READY to serve!',
            ),
            action: SnackBarAction(
              label: 'VIEW',
              textColor: Colors.white,
              onPressed: () => setState(() => _tabIndex = 2),
            ),
          ),
        );
        ref.read(waiterProvider.notifier).clearReadyAlert();
      }
    });

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              session.restaurant?.name ?? 'DineFlow',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
            ),
            Text(
              '${session.user.name} · WAITER',
              style: const TextStyle(fontSize: 11, color: AppColors.darkMuted),
            ),
          ],
        ),
        actions: [
          Container(
            margin: const EdgeInsets.symmetric(vertical: 14, horizontal: 4),
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: (wsConnected ? AppColors.emerald : AppColors.crimson)
                  .withValues(alpha: 0.14),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Center(
              child: Text(
                wsConnected ? 'LIVE' : 'OFFLINE',
                style: TextStyle(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color: wsConnected ? AppColors.emerald : AppColors.crimson,
                ),
              ),
            ),
          ),
          if (widget.onSwitchToRider != null)
            IconButton(
              tooltip: 'Switch to Rider Workspace',
              onPressed: widget.onSwitchToRider,
              icon: const Icon(Icons.delivery_dining_outlined),
            ),
          IconButton(
            tooltip: 'Sign Out',
            onPressed: () => ref.read(authProvider.notifier).logout(),
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: IndexedStack(
        index: _tabIndex,
        children: [
          FloorTablesTab(
            onNavigateToOrderTab: () => setState(() => _tabIndex = 1),
          ),
          const QuickOrderTab(),
          const ReadyAlertsTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.table_restaurant_outlined),
            selectedIcon: Icon(Icons.table_restaurant),
            label: 'Floor',
          ),
          const NavigationDestination(
            icon: Icon(Icons.restaurant_menu_outlined),
            selectedIcon: Icon(Icons.restaurant_menu),
            label: 'Quick Order',
          ),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: readyCount > 0,
              label: Text('$readyCount'),
              child: const Icon(Icons.notifications_active_outlined),
            ),
            selectedIcon: Badge(
              isLabelVisible: readyCount > 0,
              label: Text('$readyCount'),
              child: const Icon(Icons.notifications_active),
            ),
            label: 'Ready',
          ),
        ],
      ),
    );
  }
}
