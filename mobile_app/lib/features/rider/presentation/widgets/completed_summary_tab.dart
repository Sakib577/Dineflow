import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../providers/rider_provider.dart';

class CompletedSummaryTab extends ConsumerWidget {
  const CompletedSummaryTab({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final riderState = ref.watch(riderProvider);
    final notifier = ref.read(riderProvider.notifier);
    final currency =
        ref.watch(authProvider).session?.restaurant?.currencySymbol ?? '৳';

    final completed = notifier.myCompletedToday;
    final codTotal = notifier.todayCashCollected;
    final timeFmt = DateFormat('hh:mm a');

    if (riderState.loading) {
      return const Center(child: CircularProgressIndicator());
    }

    return RefreshIndicator(
      onRefresh: () => notifier.load(),
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          Row(
            children: [
              Expanded(
                child: Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Cash Collected Today',
                          style: TextStyle(
                            fontSize: 12,
                            color: AppColors.darkMuted,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '$currency${codTotal.toStringAsFixed(2)}',
                          style: AppTheme.tabularMono.copyWith(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                            color: AppColors.amberDark,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Completed Drops',
                          style: TextStyle(
                            fontSize: 12,
                            color: AppColors.darkMuted,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${completed.length}',
                          style: AppTheme.tabularMono.copyWith(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                            color: AppColors.emerald,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          const Text(
            "TODAY'S COMPLETED DELIVERIES",
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              letterSpacing: 0.8,
              color: AppColors.darkMuted,
            ),
          ),
          const SizedBox(height: 10),
          if (completed.isEmpty)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 48),
              child: Center(
                child: Text(
                  'No completed deliveries today yet.',
                  style: TextStyle(color: AppColors.darkMuted),
                ),
              ),
            )
          else
            ...completed.map((d) {
              return Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: ListTile(
                  title: Text(
                    '${d.orderNumber} · ${d.customerName ?? 'Customer'}',
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 14,
                    ),
                  ),
                  subtitle: Text(
                    '${timeFmt.format(d.createdAt.toLocal())} · ${d.paymentMethod}',
                    style: const TextStyle(fontSize: 12),
                  ),
                  trailing: Text(
                    '$currency${d.totalAmount.toStringAsFixed(2)}',
                    style: AppTheme.tabularMono.copyWith(
                      fontWeight: FontWeight.w700,
                      fontSize: 14,
                    ),
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
