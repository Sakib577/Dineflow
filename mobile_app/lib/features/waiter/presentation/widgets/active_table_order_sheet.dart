import 'package:flutter/material.dart';
import '../../../../core/constants/app_theme.dart';
import '../../domain/entities/waiter_entities.dart';

class ActiveTableOrderSheet extends StatelessWidget {
  final WaiterTableEntity table;
  final WaiterOrderEntity? order;
  final String currencySymbol;
  final VoidCallback onAddMoreItems;

  const ActiveTableOrderSheet({
    super.key,
    required this.table,
    this.order,
    required this.currencySymbol,
    required this.onAddMoreItems,
  });

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Table ${table.tableNumber}',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.w800,
                          ),
                    ),
                    Text(
                      '${table.floorName} · ${table.capacity} seats',
                      style: const TextStyle(
                        fontSize: 12.5,
                        color: AppColors.darkMuted,
                      ),
                    ),
                  ],
                ),
                if (order != null)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.amberDark.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      order!.status,
                      style: const TextStyle(
                        color: AppColors.amberDark,
                        fontWeight: FontWeight.w700,
                        fontSize: 12,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 16),
            if (order == null)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 16),
                child: Text(
                  'This table is occupied, with no active open ticket loaded.',
                  style: TextStyle(color: AppColors.darkMuted),
                ),
              )
            else ...[
              Text(
                'Ticket ${order!.orderNumber}',
                style: AppTheme.tabularMono.copyWith(
                  fontWeight: FontWeight.w700,
                  fontSize: 13,
                ),
              ),
              const SizedBox(height: 8),
              ConstrainedBox(
                constraints: const BoxConstraints(maxHeight: 240),
                child: ListView.separated(
                  shrinkWrap: true,
                  itemCount: order!.items.length,
                  separatorBuilder: (_, _) => const Divider(height: 12),
                  itemBuilder: (_, idx) {
                    final item = order!.items[idx];
                    return Row(
                      children: [
                        Icon(
                          item.isPrepared
                              ? Icons.check_circle
                              : Icons.schedule,
                          size: 18,
                          color: item.isPrepared
                              ? AppColors.emerald
                              : AppColors.darkMuted,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                '${item.quantity}x ${item.name}',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              if (item.variantName != null ||
                                  item.addonNames.isNotEmpty)
                                Text(
                                  [
                                    if (item.variantName != null)
                                      item.variantName!,
                                    ...item.addonNames,
                                  ].join(', '),
                                  style: const TextStyle(
                                    fontSize: 11.5,
                                    color: AppColors.darkMuted,
                                  ),
                                ),
                            ],
                          ),
                        ),
                        Text(
                          '$currencySymbol${(item.unitPrice * item.quantity).toStringAsFixed(2)}',
                          style: AppTheme.tabularMono.copyWith(fontSize: 12.5),
                        ),
                      ],
                    );
                  },
                ),
              ),
              const Divider(height: 20),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Current Total',
                    style: TextStyle(fontWeight: FontWeight.w700),
                  ),
                  Text(
                    '$currencySymbol${order!.totalAmount.toStringAsFixed(2)}',
                    style: AppTheme.tabularMono.copyWith(
                      fontWeight: FontWeight.w800,
                      fontSize: 16,
                    ),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 18),
            ElevatedButton.icon(
              onPressed: () {
                Navigator.of(context).pop();
                onAddMoreItems();
              },
              icon: const Icon(Icons.add_shopping_cart),
              label: const Text('Add Items to Table'),
            ),
          ],
        ),
      ),
    );
  }
}
