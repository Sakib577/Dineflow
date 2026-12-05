import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/entities/waiter_entities.dart';
import '../providers/waiter_provider.dart';
import 'item_customize_sheet.dart';

class QuickOrderTab extends ConsumerStatefulWidget {
  const QuickOrderTab({super.key});

  @override
  ConsumerState<QuickOrderTab> createState() => _QuickOrderTabState();
}

class _QuickOrderTabState extends ConsumerState<QuickOrderTab> {
  final TextEditingController _searchCtrl = TextEditingController();
  final TextEditingController _notesCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _onTapDish(
    WaiterMenuItemEntity item,
    String currency,
  ) async {
    if (!item.isAvailable) return;

    final result = await showModalBottomSheet<ItemCustomizeResult>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (_) => ItemCustomizeSheet(item: item, currencySymbol: currency),
    );

    if (result != null) {
      ref.read(waiterProvider.notifier).addToCart(
            item: item,
            variant: result.variant,
            addons: result.addons,
            specialNotes: result.notes,
            quantity: result.quantity,
          );
    }
  }

  @override
  Widget build(BuildContext context) {
    final waiterState = ref.watch(waiterProvider);
    final currency =
        ref.watch(authProvider).session?.restaurant?.currencySymbol ?? '৳';

    final selectedTable = waiterState.tables
        .where((t) => t.id == waiterState.selectedTableId)
        .cast<WaiterTableEntity?>()
        .firstOrNull;

    final query = waiterState.searchQuery.trim().toLowerCase();
    final visibleItems = waiterState.categories
        .where(
          (c) =>
              waiterState.selectedCategoryId == 'ALL' ||
              c.id == waiterState.selectedCategoryId,
        )
        .expand((c) => c.items)
        .where(
          (it) =>
              query.isEmpty ||
              it.name.toLowerCase().contains(query) ||
              (it.description ?? '').toLowerCase().contains(query),
        )
        .toList();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 8),
          child: Column(
            children: [
              Row(
                children: [
                  Expanded(
                    child: SegmentedButton<String>(
                      segments: [
                        ButtonSegment(
                          value: 'DINE_IN',
                          label: Text(
                            selectedTable != null
                                ? 'Table ${selectedTable.tableNumber}'
                                : 'Dine-In',
                          ),
                        ),
                        const ButtonSegment(
                          value: 'TAKEAWAY',
                          label: Text('Takeaway'),
                        ),
                      ],
                      selected: {waiterState.selectedOrderType},
                      onSelectionChanged: (sel) => ref
                          .read(waiterProvider.notifier)
                          .setOrderType(sel.first),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _searchCtrl,
                onChanged: (val) =>
                    ref.read(waiterProvider.notifier).setSearchQuery(val),
                decoration: InputDecoration(
                  prefixIcon: const Icon(Icons.search),
                  hintText: 'Quick search dishes...',
                  suffixIcon: _searchCtrl.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear),
                          onPressed: () {
                            _searchCtrl.clear();
                            ref
                                .read(waiterProvider.notifier)
                                .setSearchQuery('');
                          },
                        )
                      : null,
                ),
              ),
              const SizedBox(height: 10),
              SizedBox(
                height: 36,
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        label: const Text('All'),
                        selected: waiterState.selectedCategoryId == 'ALL',
                        onSelected: (_) => ref
                            .read(waiterProvider.notifier)
                            .selectCategory('ALL'),
                      ),
                    ),
                    ...waiterState.categories.map((cat) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(cat.name),
                          selected: waiterState.selectedCategoryId == cat.id,
                          onSelected: (_) => ref
                              .read(waiterProvider.notifier)
                              .selectCategory(cat.id),
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: visibleItems.isEmpty
              ? const Center(child: Text('No matching dishes found.'))
              : ListView.separated(
                  padding: const EdgeInsets.fromLTRB(14, 4, 14, 14),
                  itemCount: visibleItems.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 8),
                  itemBuilder: (_, idx) {
                    final item = visibleItems[idx];
                    return Card(
                      child: ListTile(
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 6,
                        ),
                        leading: ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: SizedBox(
                            width: 56,
                            height: 56,
                            child: item.imageUrl != null &&
                                    item.imageUrl!.isNotEmpty
                                ? Image.network(
                                    item.imageUrl!,
                                    fit: BoxFit.cover,
                                    errorBuilder: (_, _, _) => Container(
                                      color: AppColors.darkSurface,
                                      alignment: Alignment.center,
                                      child: const Icon(
                                        Icons.restaurant,
                                        size: 20,
                                        color: AppColors.darkMuted,
                                      ),
                                    ),
                                  )
                                : Container(
                                    color: AppColors.darkSurface,
                                    alignment: Alignment.center,
                                    child: const Icon(
                                      Icons.restaurant,
                                      size: 20,
                                      color: AppColors.darkMuted,
                                    ),
                                  ),
                          ),
                        ),
                        onTap: item.isAvailable
                            ? () => _onTapDish(item, currency)
                            : null,
                        title: Row(
                          children: [
                            Expanded(
                              child: Text(
                                item.name,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            if (item.isVeg)
                              const Icon(
                                Icons.eco,
                                size: 15,
                                color: AppColors.emerald,
                              ),
                          ],
                        ),
                        subtitle: Text(
                          item.isAvailable
                              ? '${item.prepTimeMins} mins prep'
                              : 'SOLD OUT',
                          style: TextStyle(
                            fontSize: 12,
                            color: item.isAvailable
                                ? AppColors.darkMuted
                                : AppColors.crimson,
                          ),
                        ),
                        trailing: Text(
                          '$currency${item.price.toStringAsFixed(0)}',
                          style: AppTheme.tabularMono.copyWith(
                            fontWeight: FontWeight.w800,
                            fontSize: 14.5,
                          ),
                        ),
                      ),
                    );
                  },
                ),
        ),
        if (waiterState.cart.isNotEmpty)
          Container(
            padding: const EdgeInsets.fromLTRB(14, 10, 14, 14),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.surface,
              border: Border(
                top: BorderSide(color: Theme.of(context).dividerColor),
              ),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                ConstrainedBox(
                  constraints: const BoxConstraints(maxHeight: 110),
                  child: ListView.builder(
                    shrinkWrap: true,
                    itemCount: waiterState.cart.length,
                    itemBuilder: (_, idx) {
                      final line = waiterState.cart[idx];
                      return Row(
                        children: [
                          Expanded(
                            child: Text(
                              '${line.quantity}x ${line.menuItem.name}',
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                              ),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          IconButton(
                            visualDensity: VisualDensity.compact,
                            icon: const Icon(Icons.remove_circle_outline,
                                size: 18),
                            onPressed: () => ref
                                .read(waiterProvider.notifier)
                                .updateCartQty(line.key, -1),
                          ),
                          IconButton(
                            visualDensity: VisualDensity.compact,
                            icon: const Icon(Icons.add_circle_outline,
                                size: 18),
                            onPressed: () => ref
                                .read(waiterProvider.notifier)
                                .updateCartQty(line.key, 1),
                          ),
                        ],
                      );
                    },
                  ),
                ),
                const SizedBox(height: 6),
                TextField(
                  controller: _notesCtrl,
                  onChanged: (val) =>
                      ref.read(waiterProvider.notifier).setKitchenNotes(val),
                  decoration: const InputDecoration(
                    hintText: 'Kitchen note for this order (optional)',
                    isDense: true,
                  ),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: waiterState.submitting
                        ? null
                        : () async {
                            final ok = await ref
                                .read(waiterProvider.notifier)
                                .fireToKitchen();
                            if (ok && context.mounted) {
                              _notesCtrl.clear();
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text('Order fired to kitchen!'),
                                ),
                              );
                            }
                          },
                    icon: const Icon(Icons.local_fire_department_outlined),
                    label: Text(
                      waiterState.submitting
                          ? 'Sending...'
                          : 'Fire to Kitchen · $currency${waiterState.cartSubtotal.toStringAsFixed(2)}',
                    ),
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}
