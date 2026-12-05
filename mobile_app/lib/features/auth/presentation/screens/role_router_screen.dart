import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../rider/presentation/screens/rider_shell_screen.dart';
import '../../../waiter/presentation/screens/waiter_shell_screen.dart';
import '../providers/auth_provider.dart';

class RoleRouterScreen extends ConsumerStatefulWidget {
  const RoleRouterScreen({super.key});

  @override
  ConsumerState<RoleRouterScreen> createState() => _RoleRouterScreenState();
}

class _RoleRouterScreenState extends ConsumerState<RoleRouterScreen> {
  bool _ownerInRiderView = false;

  @override
  Widget build(BuildContext context) {
    final role = ref.watch(authProvider).session?.user.role ?? 'WAITER';

    if (role == 'RIDER') {
      return const RiderShellScreen();
    }

    if (role == 'WAITER') {
      return const WaiterShellScreen();
    }

    // OWNER or MANAGER can toggle between Waiter and Rider mobile workspaces
    if (_ownerInRiderView) {
      return RiderShellScreen(
        onSwitchWorkspace: () => setState(() => _ownerInRiderView = false),
      );
    }

    return WaiterShellScreen(
      onSwitchToRider: () => setState(() => _ownerInRiderView = true),
    );
  }
}
