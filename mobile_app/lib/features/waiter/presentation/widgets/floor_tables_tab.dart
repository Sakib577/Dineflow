import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/entities/waiter_entities.dart';
import '../providers/waiter_provider.dart';
import 'active_table_order_sheet.dart';

class FloorTablesTab extends ConsumerWidget {
  final VoidCallback onNavigateToOrderTab;

  const FloorTablesTab({super.key, required this.onNavigateToOrderTab});

  Color _statusColor(String status) {
    switch (status) {
      case 'AVAILABLE':
        return AppColors.emerald;
      case 'OCCUPIED':
        return AppColors.amberDark;
      case 'NEEDS_CLEANING':
        return AppColors.crimson;
      default:
        return AppColors.darkMuted;
    }
  }

  void _onTapTable(
    BuildContext context,
    WidgetRef ref,
    WaiterTableEntity table,
    WaiterState waiterState,
    String currency,
  ) {
    if (table.status == 'NEEDS_CLEANING') {
      ref.read(waiterProvider.notifier).markTableAvailable(table.id);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${table.tableNumber} marked AVAILABLE')),
      );
      return;
    }

    if (table.status == 'OCCUPIED') {
      final order = waiterState.openOrderForTable(table.id);
      showModalBottomSheet(
        context: context,
        showDragHandle: true,
        isScrollControlled: true,
        builder: (_) => ActiveTableOrderSheet(
          table: table,
          order: order,
          currencySymbol: currency,
          onAddMoreItems: () {
            ref.read(waiterProvider.notifier).selectTable(table.id);
            onNavigateToOrderTab();
          },
        ),
      );
      return;
    }

    ref.read(waiterProvider.notifier).selectTable(table.id);
    onNavigateToOrderTab();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final waiterState = ref.watch(waiterProvider);
    final currency =
        ref.watch(authProvider).session?.restaurant?.currencySymbol ?? '৳';

    if (waiterState.loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (waiterState.errorMessage != null && waiterState.tables.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(waiterState.errorMessage!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              ElevatedButton(
                onPressed: () => ref.read(waiterProvider.notifier).loadAll(),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    if (waiterState.tables.isEmpty) {
      return const Center(
        child: Text('No dining tables configured for this restaurant.'),
      );
    }

    return RefreshIndicator(
      onRefresh: () => ref.read(waiterProvider.notifier).loadAll(),
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Row(
            children: [
              _legendDot(AppColors.emerald, 'Available'),
              const SizedBox(width: 14),
              _legendDot(AppColors.amberDark, 'Occupied'),
              const SizedBox(width: 14),
              _legendDot(AppColors.crimson, 'Needs Cleaning'),
            ],
          ),
          const SizedBox(height: 14),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: waiterState.tables.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: 1.25,
            ),
            itemBuilder: (_, idx) {
              final table = waiterState.tables[idx];
              final color = _statusColor(table.status);
              final isSelected = waiterState.selectedTableId == table.id;

              return InkWell(
                borderRadius: BorderRadius.circular(14),
                onTap: () =>
                    _onTapTable(context, ref, table, waiterState, currency),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(14),
                    color: color.withValues(alpha: 0.1),
                    border: Border.all(
                      color: isSelected
                          ? Theme.of(context).colorScheme.primary
                          : color.withValues(alpha: 0.5),
                      width: isSelected ? 2 : 1,
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            table.tableNumber,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            '${table.capacity}p',
                            style: AppTheme.tabularMono.copyWith(
                              fontSize: 12,
                              color: AppColors.darkMuted,
                            ),
                          ),
                        ],
                      ),
                      Text(
                        table.floorName,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.darkMuted,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: color.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          table.status.replaceAll('_', ' '),
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: color,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _legendDot(Color color, String label) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 6),
        Text(label, style: const TextStyle(fontSize: 12)),
      ],
    );
  }
}
