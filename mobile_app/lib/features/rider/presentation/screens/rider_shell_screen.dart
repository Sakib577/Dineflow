import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../providers/rider_provider.dart';
import '../widgets/active_deliveries_tab.dart';
import '../widgets/completed_summary_tab.dart';

class RiderShellScreen extends ConsumerStatefulWidget {
  final VoidCallback? onSwitchWorkspace;

  const RiderShellScreen({super.key, this.onSwitchWorkspace});

  @override
  ConsumerState<RiderShellScreen> createState() => _RiderShellScreenState();
}

class _RiderShellScreenState extends ConsumerState<RiderShellScreen> {
  int _tabIndex = 0;

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final restaurantName = auth.session?.restaurant?.name ?? 'DineFlow';
    final wsConnected = ref.watch(socketConnectedProvider).valueOrNull ?? false;

    ref.watch(riderProvider);
    final activeCount =
        ref.read(riderProvider.notifier).myAssignedOutForDelivery.length +
            ref.read(riderProvider.notifier).readyToClaimDeliveries.length;

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              restaurantName,
              style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16),
            ),
            Text(
              '${auth.session?.user.name ?? ''} · RIDER',
              style: const TextStyle(fontSize: 11, color: AppColors.darkMuted),
            ),
          ],
        ),
        actions: [
          if (widget.onSwitchWorkspace != null)
            IconButton(
              tooltip: 'Switch to Waiter View',
              onPressed: widget.onSwitchWorkspace,
              icon: const Icon(Icons.swap_horiz),
            ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 6),
            child: Icon(
              Icons.circle,
              size: 10,
              color: wsConnected ? AppColors.emerald : AppColors.crimson,
            ),
          ),
          IconButton(
            tooltip: 'Sign Out',
            onPressed: () => ref.read(authProvider.notifier).logout(),
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: _tabIndex == 0
          ? const ActiveDeliveriesTab()
          : const CompletedSummaryTab(),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: [
          NavigationDestination(
            icon: Badge(
              isLabelVisible: activeCount > 0,
              label: Text('$activeCount'),
              child: const Icon(Icons.delivery_dining_outlined),
            ),
            label: 'Deliveries',
          ),
          const NavigationDestination(
            icon: Icon(Icons.account_balance_wallet_outlined),
            label: 'Cash & History',
          ),
        ],
      ),
    );
  }
}
