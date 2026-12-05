import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../../core/printing/thermal_receipt_pdf_service.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/entities/pos_entities.dart';
import '../providers/pos_provider.dart';
import '../widgets/settle_cash_dialog.dart';
import '../widgets/variant_addon_dialog.dart';

class PosTerminalScreen extends ConsumerStatefulWidget {
  const PosTerminalScreen({super.key});

  @override
  ConsumerState<PosTerminalScreen> createState() => _PosTerminalScreenState();
}

class _PosTerminalScreenState extends ConsumerState<PosTerminalScreen> {
  final FocusNode _searchFocus = FocusNode();
  final TextEditingController _searchCtrl = TextEditingController();
  final TextEditingController _discountCtrl = TextEditingController(text: '0');
  bool _showOpenBills = false;

  @override
  void dispose() {
    _searchFocus.dispose();
    _searchCtrl.dispose();
    _discountCtrl.dispose();
    super.dispose();
  }

  Future<void> _onTapMenuItem(
    PosMenuItemEntity item,
    String currency,
  ) async {
    if (!item.isAvailable) return;
    if (item.variants.isEmpty && item.addons.isEmpty) {
      ref.read(posProvider.notifier).addToCart(item: item);
      return;
    }

    final selection = await showDialog<VariantAddonSelection>(
      context: context,
      builder: (_) => VariantAddonDialog(item: item, currencySymbol: currency),
    );

    if (selection != null) {
      ref.read(posProvider.notifier).addToCart(
            item: item,
            variant: selection.variant,
            addons: selection.addons,
            specialNotes: selection.notes,
          );
    }
  }

  Future<void> _settleOrder(ActiveOrderEntity order) async {
    final restaurant = ref.read(authProvider).session?.restaurant;
    if (restaurant == null) return;

    final input = await showDialog<SettleCashInput>(
      context: context,
      builder: (_) => SettleCashDialog(
        order: order,
        vatPercentage: restaurant.vatPercentage,
        currencySymbol: restaurant.currencySymbol,
      ),
    );
    if (input == null) return;

    final settled = await ref.read(posProvider.notifier).settleOrderCash(
          orderId: order.id,
          discountAmount: input.discountAmount,
          amountTendered: input.amountTendered,
        );
    if (settled == null || !mounted) return;

    await ref.read(thermalReceiptServiceProvider).printReceipt(
          ThermalReceiptData(
            restaurantName: restaurant.name,
            restaurantAddress: restaurant.address,
            restaurantPhone: restaurant.phone,
            currencySymbol: restaurant.currencySymbol,
            orderNumber: settled.order.orderNumber,
            orderType: settled.order.orderType,
            tableLabel: settled.order.tableNumber,
            createdAt: settled.order.createdAt,
            lines: settled.order.items
                .map(
                  (it) => ReceiptLineData(
                    name: it.name,
                    quantity: it.quantity,
                    unitPrice: it.unitPrice,
                    details: [
                      if (it.variantName != null) it.variantName!,
                      ...it.addonNames,
                    ].join(', '),
                  ),
                )
                .toList(),
            subtotal: settled.order.subtotal,
            discountAmount: settled.order.discountAmount,
            vatAmount: settled.order.vatAmount,
            deliveryFee: settled.order.deliveryFee,
            totalAmount: settled.order.totalAmount,
            paymentMethod: 'CASH',
            amountTendered: input.amountTendered,
            changeDue: settled.changeDue,
          ),
        );
  }

  Future<void> _sendCartAndSettle() async {
    final res = await ref.read(posProvider.notifier).sendToKitchen();
    if (res == null || res.queuedOffline || res.order == null) return;
    if (!mounted) return;
    await _settleOrder(res.order!);
  }

  Color _tableColor(String status) {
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

  @override
  Widget build(BuildContext context) {
    final posState = ref.watch(posProvider);
    final restaurant = ref.watch(authProvider).session?.restaurant;
    final currency = restaurant?.currencySymbol ?? '৳';
    final vatPct = restaurant?.vatPercentage ?? 5.0;
    final deliveryFee =
        posState.selectedOrderType == 'DELIVERY'
            ? (restaurant?.defaultDeliveryFee ?? 60.0)
            : 0.0;

    final subtotal = posState.cartSubtotal;
    final discount = posState.discountAmount.clamp(0.0, subtotal).toDouble();
    final taxable = subtotal - discount;
    final vatAmount = (taxable * (vatPct / 100) * 100).round() / 100;
    final total = ((taxable + vatAmount + deliveryFee) * 100).round() / 100;

    final query = posState.searchQuery.trim().toLowerCase();
    final visibleItems = posState.categories
        .where(
          (c) =>
              posState.selectedCategoryId == 'ALL' ||
              c.id == posState.selectedCategoryId,
        )
        .expand((c) => c.items)
        .where(
          (it) =>
              query.isEmpty ||
              it.name.toLowerCase().contains(query) ||
              (it.description ?? '').toLowerCase().contains(query),
        )
        .toList();

    if (posState.loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (posState.errorMessage != null && posState.categories.isEmpty) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(posState.errorMessage!),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: () => ref.read(posProvider.notifier).loadAll(),
              child: const Text('Retry'),
            ),
          ],
        ),
      );
    }

    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.keyF, control: true): () {
          _searchFocus.requestFocus();
        },
      },
      child: Focus(
        autofocus: true,
        child: Column(
          children: [
            if (posState.errorMessage != null || posState.statusMessage != null)
              Container(
                width: double.infinity,
                padding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                color: posState.errorMessage != null
                    ? AppColors.crimson.withValues(alpha: 0.14)
                    : AppColors.emerald.withValues(alpha: 0.14),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        posState.errorMessage ?? posState.statusMessage ?? '',
                        style: TextStyle(
                          fontSize: 13,
                          color: posState.errorMessage != null
                              ? AppColors.crimson
                              : AppColors.emerald,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    if (posState.offlineQueueCount > 0)
                      TextButton(
                        onPressed: () => ref
                            .read(posProvider.notifier)
                            .flushOfflineQueue(),
                        child: Text(
                          'Sync ${posState.offlineQueueCount} Offline',
                        ),
                      ),
                  ],
                ),
              ),
            Expanded(
              child: Row(
                children: [
                  // LEFT PANE: Order Type, Tables, Categories
                  Container(
                    width: 240,
                    decoration: BoxDecoration(
                      border: Border(
                        right: BorderSide(
                          color: Theme.of(context).dividerColor,
                        ),
                      ),
                    ),
                    child: ListView(
                      padding: const EdgeInsets.all(12),
                      children: [
                        const Text(
                          'ORDER TYPE',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.8,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: ['DINE_IN', 'TAKEAWAY', 'DELIVERY']
                              .map((type) {
                            final selected =
                                posState.selectedOrderType == type;
                            return ChoiceChip(
                              label: Text(
                                type.replaceAll('_', ' '),
                                style: const TextStyle(fontSize: 11),
                              ),
                              selected: selected,
                              onSelected: (_) => ref
                                  .read(posProvider.notifier)
                                  .setOrderType(type),
                            );
                          }).toList(),
                        ),
                        if (posState.selectedOrderType == 'DINE_IN') ...[
                          const SizedBox(height: 16),
                          const Text(
                            'FLOOR TABLES',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.8,
                            ),
                          ),
                          const SizedBox(height: 8),
                          GridView.builder(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: posState.tables.length,
                            gridDelegate:
                                const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              mainAxisSpacing: 8,
                              crossAxisSpacing: 8,
                              childAspectRatio: 1.45,
                            ),
                            itemBuilder: (_, idx) {
                              final tbl = posState.tables[idx];
                              final selected =
                                  posState.selectedTableId == tbl.id;
                              final dotColor = _tableColor(tbl.status);
                              return InkWell(
                                borderRadius: BorderRadius.circular(8),
                                onTap: () {
                                  if (tbl.status == 'NEEDS_CLEANING') {
                                    ref
                                        .read(posProvider.notifier)
                                        .markTableAvailable(tbl.id);
                                  }
                                  ref
                                      .read(posProvider.notifier)
                                      .selectTable(tbl.id);
                                },
                                child: Container(
                                  padding: const EdgeInsets.all(8),
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(8),
                                    border: Border.all(
                                      color: selected
                                          ? Theme.of(context)
                                              .colorScheme
                                              .primary
                                          : dotColor.withValues(alpha: 0.5),
                                      width: selected ? 2 : 1,
                                    ),
                                    color: dotColor.withValues(alpha: 0.08),
                                  ),
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(
                                        tbl.tableNumber,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w700,
                                          fontSize: 13,
                                        ),
                                      ),
                                      Text(
                                        tbl.status == 'NEEDS_CLEANING'
                                            ? 'CLEAN'
                                            : tbl.status,
                                        style: TextStyle(
                                          fontSize: 9.5,
                                          fontWeight: FontWeight.w600,
                                          color: dotColor,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                        ],
                        const SizedBox(height: 18),
                        const Text(
                          'CATEGORIES',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.8,
                          ),
                        ),
                        const SizedBox(height: 8),
                        ListTile(
                          dense: true,
                          selected: posState.selectedCategoryId == 'ALL',
                          title: const Text('All Dishes'),
                          onTap: () => ref
                              .read(posProvider.notifier)
                              .selectCategory('ALL'),
                        ),
                        ...posState.categories.map((cat) {
                          return ListTile(
                            dense: true,
                            selected: posState.selectedCategoryId == cat.id,
                            title: Text(cat.name),
                            trailing: Text('${cat.items.length}'),
                            onTap: () => ref
                                .read(posProvider.notifier)
                                .selectCategory(cat.id),
                          );
                        }),
                      ],
                    ),
                  ),

                  // CENTER PANE: Search + Menu Grid
                  Expanded(
                    flex: 3,
                    child: Column(
                      children: [
                        Padding(
                          padding: const EdgeInsets.all(12),
                          child: Row(
                            children: [
                              Expanded(
                                child: TextField(
                                  controller: _searchCtrl,
                                  focusNode: _searchFocus,
                                  onChanged: (val) => ref
                                      .read(posProvider.notifier)
                                      .setSearchQuery(val),
                                  decoration: InputDecoration(
                                    prefixIcon: const Icon(Icons.search),
                                    hintText:
                                        'Search menu items (Ctrl+F)...',
                                    suffixIcon: _searchCtrl.text.isNotEmpty
                                        ? IconButton(
                                            icon: const Icon(Icons.clear),
                                            onPressed: () {
                                              _searchCtrl.clear();
                                              ref
                                                  .read(posProvider.notifier)
                                                  .setSearchQuery('');
                                            },
                                          )
                                        : null,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 10),
                              OutlinedButton.icon(
                                onPressed: () => ref
                                    .read(posProvider.notifier)
                                    .loadAll(),
                                icon: const Icon(Icons.refresh, size: 18),
                                label: const Text('Refresh'),
                              ),
                            ],
                          ),
                        ),
                        Expanded(
                          child: visibleItems.isEmpty
                              ? const Center(
                                  child: Text('No menu items match search.'),
                                )
                              : GridView.builder(
                                  padding: const EdgeInsets.fromLTRB(
                                      12, 0, 12, 12),
                                  itemCount: visibleItems.length,
                                  gridDelegate:
                                      const SliverGridDelegateWithMaxCrossAxisExtent(
                                    maxCrossAxisExtent: 230,
                                    mainAxisSpacing: 10,
                                    crossAxisSpacing: 10,
                                    childAspectRatio: 0.95,
                                  ),
                                  itemBuilder: (_, idx) {
                                    final item = visibleItems[idx];
                                    return Card(
                                      clipBehavior: Clip.antiAlias,
                                      child: InkWell(
                                        borderRadius:
                                            BorderRadius.circular(12),
                                        onTap: item.isAvailable
                                            ? () =>
                                                _onTapMenuItem(item, currency)
                                            : null,
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            SizedBox(
                                              height: 92,
                                              width: double.infinity,
                                              child: item.imageUrl != null &&
                                                      item.imageUrl!.isNotEmpty
                                                  ? Image.network(
                                                      item.imageUrl!,
                                                      fit: BoxFit.cover,
                                                      errorBuilder:
                                                          (_, _, _) =>
                                                              _fallbackDishArt(),
                                                    )
                                                  : _fallbackDishArt(),
                                            ),
                                            Expanded(
                                              child: Padding(
                                                padding:
                                                    const EdgeInsets.all(10),
                                                child: Column(
                                                  crossAxisAlignment:
                                                      CrossAxisAlignment.start,
                                                  mainAxisAlignment:
                                                      MainAxisAlignment
                                                          .spaceBetween,
                                                  children: [
                                                    Column(
                                                      crossAxisAlignment:
                                                          CrossAxisAlignment
                                                              .start,
                                                      children: [
                                                        Row(
                                                          children: [
                                                            Expanded(
                                                              child: Text(
                                                                item.name,
                                                                maxLines: 2,
                                                                overflow:
                                                                    TextOverflow
                                                                        .ellipsis,
                                                                style:
                                                                    const TextStyle(
                                                                  fontWeight:
                                                                      FontWeight
                                                                          .w700,
                                                                  fontSize: 13,
                                                                ),
                                                              ),
                                                            ),
                                                            if (item.isVeg)
                                                              const Icon(
                                                                Icons.eco,
                                                                size: 14,
                                                                color: AppColors
                                                                    .emerald,
                                                              ),
                                                          ],
                                                        ),
                                                        const SizedBox(
                                                            height: 3),
                                                        Text(
                                                          item.isAvailable
                                                              ? '${item.prepTimeMins}m prep'
                                                              : 'SOLD OUT',
                                                          style: TextStyle(
                                                            fontSize: 11,
                                                            color: item
                                                                    .isAvailable
                                                                ? AppColors
                                                                    .darkMuted
                                                                : AppColors
                                                                    .crimson,
                                                            fontWeight:
                                                                FontWeight.w600,
                                                          ),
                                                        ),
                                                      ],
                                                    ),
                                                    Row(
                                                      mainAxisAlignment:
                                                          MainAxisAlignment
                                                              .spaceBetween,
                                                      children: [
                                                        Text(
                                                          '$currency${item.price.toStringAsFixed(2)}',
                                                          style: AppTheme
                                                              .tabularMono
                                                              .copyWith(
                                                            fontWeight:
                                                                FontWeight.w700,
                                                            fontSize: 13.5,
                                                          ),
                                                        ),
                                                        if (item.variants
                                                                .isNotEmpty ||
                                                            item.addons
                                                                .isNotEmpty)
                                                          const Icon(
                                                            Icons.tune,
                                                            size: 15,
                                                          ),
                                                      ],
                                                    ),
                                                  ],
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    );
                                  },
                                ),
                        ),
                      ],
                    ),
                  ),

                  // RIGHT PANE: Cart / Active Bills
                  Container(
                    width: 340,
                    decoration: BoxDecoration(
                      border: Border(
                        left: BorderSide(
                          color: Theme.of(context).dividerColor,
                        ),
                      ),
                    ),
                    child: Column(
                      children: [
                        Padding(
                          padding: const EdgeInsets.all(12),
                          child: Row(
                            children: [
                              Expanded(
                                child: SegmentedButton<bool>(
                                  segments: [
                                    ButtonSegment(
                                      value: false,
                                      label: Text(
                                        'Cart (${posState.cart.length})',
                                      ),
                                    ),
                                    ButtonSegment(
                                      value: true,
                                      label: Text(
                                        'Bills (${posState.activeOrders.length})',
                                      ),
                                    ),
                                  ],
                                  selected: {_showOpenBills},
                                  onSelectionChanged: (sel) {
                                    setState(() => _showOpenBills = sel.first);
                                  },
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Divider(height: 1),
                        if (_showOpenBills)
                          Expanded(
                            child: posState.activeOrders.isEmpty
                                ? const Center(
                                    child: Text('No active open bills.'),
                                  )
                                : ListView.separated(
                                    padding: const EdgeInsets.all(12),
                                    itemCount: posState.activeOrders.length,
                                    separatorBuilder: (_, _) =>
                                        const SizedBox(height: 8),
                                    itemBuilder: (_, idx) {
                                      final ord = posState.activeOrders[idx];
                                      return Card(
                                        child: Padding(
                                          padding: const EdgeInsets.all(12),
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Row(
                                                mainAxisAlignment:
                                                    MainAxisAlignment
                                                        .spaceBetween,
                                                children: [
                                                  Text(
                                                    ord.orderNumber,
                                                    style: AppTheme.tabularMono
                                                        .copyWith(
                                                      fontWeight:
                                                          FontWeight.w700,
                                                    ),
                                                  ),
                                                  Text(
                                                    ord.status,
                                                    style: TextStyle(
                                                      fontSize: 11,
                                                      fontWeight:
                                                          FontWeight.w700,
                                                      color: Theme.of(context)
                                                          .colorScheme
                                                          .primary,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                '${ord.orderType}${ord.tableNumber != null ? ' · ${ord.tableNumber}' : ''} · ${ord.items.length} items',
                                                style: const TextStyle(
                                                  fontSize: 12,
                                                  color: AppColors.darkMuted,
                                                ),
                                              ),
                                              const SizedBox(height: 8),
                                              Row(
                                                mainAxisAlignment:
                                                    MainAxisAlignment
                                                        .spaceBetween,
                                                children: [
                                                  Text(
                                                    '$currency${ord.totalAmount.toStringAsFixed(2)}',
                                                    style: AppTheme.tabularMono
                                                        .copyWith(
                                                      fontWeight:
                                                          FontWeight.w700,
                                                      fontSize: 15,
                                                    ),
                                                  ),
                                                  ElevatedButton(
                                                    onPressed:
                                                        ord.paymentStatus ==
                                                                'PAID'
                                                            ? null
                                                            : () =>
                                                                _settleOrder(
                                                                    ord),
                                                    child: Text(
                                                      ord.paymentStatus ==
                                                              'PAID'
                                                          ? 'PAID'
                                                          : 'Settle Cash',
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ],
                                          ),
                                        ),
                                      );
                                    },
                                  ),
                          )
                        else ...[
                          Expanded(
                            child: posState.cart.isEmpty
                                ? const Center(
                                    child: Text(
                                      'Tap dishes to add to ticket.',
                                    ),
                                  )
                                : ListView.separated(
                                    padding: const EdgeInsets.all(12),
                                    itemCount: posState.cart.length,
                                    separatorBuilder: (_, _) =>
                                        const Divider(height: 12),
                                    itemBuilder: (_, idx) {
                                      final line = posState.cart[idx];
                                      return Row(
                                        children: [
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  line.menuItem.name,
                                                  style: const TextStyle(
                                                    fontWeight: FontWeight.w600,
                                                    fontSize: 13,
                                                  ),
                                                ),
                                                if (line.selectedVariant !=
                                                        null ||
                                                    line.selectedAddons
                                                        .isNotEmpty)
                                                  Text(
                                                    [
                                                      if (line
                                                              .selectedVariant !=
                                                          null)
                                                        line.selectedVariant!
                                                            .name,
                                                      ...line.selectedAddons
                                                          .map((a) => a.name),
                                                    ].join(', '),
                                                    style: const TextStyle(
                                                      fontSize: 11,
                                                      color:
                                                          AppColors.darkMuted,
                                                    ),
                                                  ),
                                                Text(
                                                  '$currency${line.lineTotal.toStringAsFixed(2)}',
                                                  style: AppTheme.tabularMono
                                                      .copyWith(fontSize: 12),
                                                ),
                                              ],
                                            ),
                                          ),
                                          IconButton(
                                            icon: const Icon(
                                              Icons.remove_circle_outline,
                                              size: 18,
                                            ),
                                            onPressed: () => ref
                                                .read(posProvider.notifier)
                                                .updateCartQty(line.key, -1),
                                          ),
                                          Text(
                                            '${line.quantity}',
                                            style: AppTheme.tabularMono,
                                          ),
                                          IconButton(
                                            icon: const Icon(
                                              Icons.add_circle_outline,
                                              size: 18,
                                            ),
                                            onPressed: () => ref
                                                .read(posProvider.notifier)
                                                .updateCartQty(line.key, 1),
                                          ),
                                        ],
                                      );
                                    },
                                  ),
                          ),
                          const Divider(height: 1),
                          Padding(
                            padding: const EdgeInsets.all(12),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                TextField(
                                  controller: _discountCtrl,
                                  keyboardType:
                                      const TextInputType.numberWithOptions(
                                    decimal: true,
                                  ),
                                  decoration: InputDecoration(
                                    labelText: 'Discount ($currency)',
                                    isDense: true,
                                  ),
                                  onChanged: (val) => ref
                                      .read(posProvider.notifier)
                                      .setDiscount(double.tryParse(val) ?? 0),
                                ),
                                const SizedBox(height: 10),
                                _totalRow('Subtotal', subtotal, currency),
                                _totalRow(
                                  'VAT (${vatPct.toStringAsFixed(0)}%)',
                                  vatAmount,
                                  currency,
                                ),
                                if (deliveryFee > 0)
                                  _totalRow('Delivery', deliveryFee, currency),
                                const Divider(height: 12),
                                _totalRow('Total', total, currency, bold: true),
                                const SizedBox(height: 12),
                                SizedBox(
                                  height: 42,
                                  child: OutlinedButton(
                                    onPressed: posState.submitting ||
                                            posState.cart.isEmpty
                                        ? null
                                        : () => ref
                                            .read(posProvider.notifier)
                                            .sendToKitchen(),
                                    child: const Text('Send to Kitchen'),
                                  ),
                                ),
                                const SizedBox(height: 8),
                                SizedBox(
                                  height: 44,
                                  child: ElevatedButton.icon(
                                    onPressed: posState.submitting ||
                                            posState.cart.isEmpty
                                        ? null
                                        : _sendCartAndSettle,
                                    icon: const Icon(
                                      Icons.receipt_long,
                                      size: 18,
                                    ),
                                    label: const Text(
                                      'Settle Cash & Print Receipt',
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _totalRow(
    String label,
    double amount,
    String currency, {
    bool bold = false,
  }) {
    final style = AppTheme.tabularMono.copyWith(
      fontSize: bold ? 16 : 12.5,
      fontWeight: bold ? FontWeight.w800 : FontWeight.w500,
    );
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 1.5),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              fontSize: bold ? 14 : 12.5,
              fontWeight: bold ? FontWeight.w700 : FontWeight.w400,
            ),
          ),
          Text('$currency${amount.toStringAsFixed(2)}', style: style),
        ],
      ),
    );
  }

  Widget _fallbackDishArt() {
    return Container(
      color: AppColors.darkSurface,
      alignment: Alignment.center,
      child: const Icon(
        Icons.restaurant,
        color: AppColors.darkMuted,
        size: 26,
      ),
    );
  }
}
