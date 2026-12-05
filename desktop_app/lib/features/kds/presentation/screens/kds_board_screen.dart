import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../providers/kds_provider.dart';
import '../widgets/kds_ticket_card.dart';

class KdsBoardScreen extends ConsumerWidget {
  const KdsBoardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final kdsState = ref.watch(kdsProvider);

    final filteredOrders = kdsState.statusFilter == 'ALL'
        ? kdsState.orders
        : kdsState.orders
            .where((o) => o.status == kdsState.statusFilter)
            .toList();

    return Container(
      color: AppColors.darkCanvas,
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            decoration: const BoxDecoration(
              color: AppColors.darkSurface,
              border: Border(
                bottom: BorderSide(color: AppColors.darkHairline),
              ),
            ),
            child: Row(
              children: [
                const Text(
                  'KITCHEN DISPLAY',
                  style: TextStyle(
                    color: AppColors.darkInk,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 0.8,
                  ),
                ),
                const SizedBox(width: 18),
                Wrap(
                  spacing: 8,
                  children: ['ALL', 'PENDING', 'COOKING', 'READY'].map((st) {
                    final count = st == 'ALL'
                        ? kdsState.orders.length
                        : kdsState.orders.where((o) => o.status == st).length;
                    final selected = kdsState.statusFilter == st;
                    return ChoiceChip(
                      label: Text('$st ($count)'),
                      selected: selected,
                      onSelected: (_) =>
                          ref.read(kdsProvider.notifier).setFilter(st),
                    );
                  }).toList(),
                ),
                const Spacer(),
                OutlinedButton.icon(
                  onPressed: () => ref.read(kdsProvider.notifier).load(),
                  icon: const Icon(Icons.refresh, size: 18),
                  label: const Text('Sync Tickets'),
                ),
              ],
            ),
          ),
          if (kdsState.errorMessage != null)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              color: AppColors.crimson.withValues(alpha: 0.14),
              child: Text(
                kdsState.errorMessage!,
                style: const TextStyle(color: AppColors.crimson),
              ),
            ),
          Expanded(
            child: kdsState.loading
                ? const Center(child: CircularProgressIndicator())
                : filteredOrders.isEmpty
                    ? const Center(
                        child: Text(
                          'All caught up — no active kitchen tickets.',
                          style: TextStyle(
                            color: AppColors.darkMuted,
                            fontSize: 15,
                          ),
                        ),
                      )
                    : GridView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: filteredOrders.length,
                        gridDelegate:
                            const SliverGridDelegateWithMaxCrossAxisExtent(
                          maxCrossAxisExtent: 340,
                          mainAxisSpacing: 14,
                          crossAxisSpacing: 14,
                          childAspectRatio: 0.82,
                        ),
                        itemBuilder: (_, idx) {
                          final order = filteredOrders[idx];
                          return KdsTicketCard(
                            key: ValueKey(order.id),
                            order: order,
                            isNewHighlight: kdsState.highlightedOrderIds
                                .contains(order.id),
                            onToggleDish: (itemId) => ref
                                .read(kdsProvider.notifier)
                                .toggleDish(order.id, itemId),
                            onAdvanceStatus: (next) => ref
                                .read(kdsProvider.notifier)
                                .advanceStatus(order.id, next),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
