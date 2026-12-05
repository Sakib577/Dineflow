import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../providers/waiter_provider.dart';

class ReadyAlertsTab extends ConsumerWidget {
  const ReadyAlertsTab({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final waiterState = ref.watch(waiterProvider);
    final readyOrders = waiterState.readyOrders;

    if (waiterState.loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (readyOrders.isEmpty) {
      return RefreshIndicator(
        onRefresh: () => ref.read(waiterProvider.notifier).loadAll(),
        child: ListView(
          children: const [
            SizedBox(height: 160),
            Center(
              child: Text(
                'No orders waiting to be served right now.',
                style: TextStyle(color: AppColors.darkMuted),
              ),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () => ref.read(waiterProvider.notifier).loadAll(),
      child: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: readyOrders.length,
        separatorBuilder: (_, _) => const SizedBox(height: 12),
        itemBuilder: (_, idx) {
          final order = readyOrders[idx];
          return Card(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
              side: BorderSide(
                color: AppColors.emerald.withValues(alpha: 0.6),
                width: 1.5,
              ),
            ),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        order.orderNumber,
                        style: AppTheme.tabularMono.copyWith(
                          fontWeight: FontWeight.w800,
                          fontSize: 16,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.emerald.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          order.tableNumber != null
                              ? 'TABLE ${order.tableNumber}'
                              : order.orderType,
                          style: const TextStyle(
                            color: AppColors.emerald,
                            fontWeight: FontWeight.w800,
                            fontSize: 12,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  ...order.items.map(
                    (it) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      child: Text(
                        '• ${it.quantity}x ${it.name}',
                        style: const TextStyle(fontSize: 14),
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.emerald,
                      foregroundColor: const Color(0xFF0A140E),
                    ),
                    onPressed: () => ref
                        .read(waiterProvider.notifier)
                        .markServed(order.id),
                    icon: const Icon(Icons.check_circle_outline),
                    label: const Text('MARK SERVED'),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
