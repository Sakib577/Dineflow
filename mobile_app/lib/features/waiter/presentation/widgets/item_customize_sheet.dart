import 'package:flutter/material.dart';
import '../../../../core/constants/app_theme.dart';
import '../../domain/entities/waiter_entities.dart';

class ItemCustomizeResult {
  final WaiterVariantEntity? variant;
  final List<WaiterAddonEntity> addons;
  final String notes;
  final int quantity;

  const ItemCustomizeResult({
    this.variant,
    required this.addons,
    required this.notes,
    required this.quantity,
  });
}

class ItemCustomizeSheet extends StatefulWidget {
  final WaiterMenuItemEntity item;
  final String currencySymbol;

  const ItemCustomizeSheet({
    super.key,
    required this.item,
    required this.currencySymbol,
  });

  @override
  State<ItemCustomizeSheet> createState() => _ItemCustomizeSheetState();
}

class _ItemCustomizeSheetState extends State<ItemCustomizeSheet> {
  WaiterVariantEntity? _selectedVariant;
  final Set<String> _selectedAddonNames = {};
  final TextEditingController _notesCtrl = TextEditingController();
  int _qty = 1;

  @override
  void initState() {
    super.initState();
    if (widget.item.variants.isNotEmpty) {
      _selectedVariant = widget.item.variants.first;
    }
  }

  @override
  void dispose() {
    _notesCtrl.dispose();
    super.dispose();
  }

  double get _unitPrice {
    final vDelta = _selectedVariant?.priceDelta ?? 0;
    final aDelta = widget.item.addons
        .where((a) => _selectedAddonNames.contains(a.name))
        .fold<double>(0, (s, a) => s + a.price);
    return widget.item.price + vDelta + aDelta;
  }

  @override
  Widget build(BuildContext context) {
    final cur = widget.currencySymbol;

    return SafeArea(
      child: Padding(
        padding: EdgeInsets.fromLTRB(
          20,
          4,
          20,
          20 + MediaQuery.of(context).viewInsets.bottom,
        ),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              if (widget.item.imageUrl != null &&
                  widget.item.imageUrl!.isNotEmpty) ...[
                ClipRRect(
                  borderRadius: BorderRadius.circular(14),
                  child: SizedBox(
                    height: 160,
                    width: double.infinity,
                    child: Image.network(
                      widget.item.imageUrl!,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => const SizedBox.shrink(),
                    ),
                  ),
                ),
                const SizedBox(height: 14),
              ],
              Text(
                widget.item.name,
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
              ),
              if (widget.item.description != null) ...[
                const SizedBox(height: 4),
                Text(
                  widget.item.description!,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.darkMuted,
                  ),
                ),
              ],
              const SizedBox(height: 16),
              if (widget.item.variants.isNotEmpty) ...[
                const Text(
                  'SELECT VARIANT',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.7,
                  ),
                ),
                const SizedBox(height: 6),
                ...widget.item.variants.map((v) {
                  final selected = _selectedVariant?.name == v.name;
                  return ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    leading: Icon(
                      selected
                          ? Icons.radio_button_checked
                          : Icons.radio_button_off,
                      color: selected
                          ? Theme.of(context).colorScheme.primary
                          : null,
                    ),
                    title: Text(v.name),
                    trailing: Text(
                      v.priceDelta > 0
                          ? '+$cur${v.priceDelta.toStringAsFixed(0)}'
                          : 'Base',
                      style: AppTheme.tabularMono.copyWith(fontSize: 12.5),
                    ),
                    onTap: () => setState(() => _selectedVariant = v),
                  );
                }),
                const SizedBox(height: 12),
              ],
              if (widget.item.addons.isNotEmpty) ...[
                const Text(
                  'ADDONS',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.7,
                  ),
                ),
                const SizedBox(height: 6),
                ...widget.item.addons.map((a) {
                  final checked = _selectedAddonNames.contains(a.name);
                  return CheckboxListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    value: checked,
                    title: Text(a.name),
                    secondary: Text(
                      '+$cur${a.price.toStringAsFixed(0)}',
                      style: AppTheme.tabularMono.copyWith(fontSize: 12.5),
                    ),
                    onChanged: (val) {
                      setState(() {
                        if (val == true) {
                          _selectedAddonNames.add(a.name);
                        } else {
                          _selectedAddonNames.remove(a.name);
                        }
                      });
                    },
                  );
                }),
                const SizedBox(height: 12),
              ],
              TextField(
                controller: _notesCtrl,
                decoration: const InputDecoration(
                  labelText: 'Special Kitchen Notes',
                  hintText: 'Less spicy, no onions...',
                ),
              ),
              const SizedBox(height: 18),
              Row(
                children: [
                  Container(
                    decoration: BoxDecoration(
                      border: Border.all(
                        color: Theme.of(context).dividerColor,
                      ),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      children: [
                        IconButton(
                          onPressed: () {
                            if (_qty > 1) setState(() => _qty--);
                          },
                          icon: const Icon(Icons.remove),
                        ),
                        Text(
                          '$_qty',
                          style: AppTheme.tabularMono.copyWith(
                            fontWeight: FontWeight.w800,
                            fontSize: 16,
                          ),
                        ),
                        IconButton(
                          onPressed: () => setState(() => _qty++),
                          icon: const Icon(Icons.add),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () {
                        final chosenAddons = widget.item.addons
                            .where((a) => _selectedAddonNames.contains(a.name))
                            .toList();
                        Navigator.of(context).pop(
                          ItemCustomizeResult(
                            variant: _selectedVariant,
                            addons: chosenAddons,
                            notes: _notesCtrl.text.trim(),
                            quantity: _qty,
                          ),
                        );
                      },
                      child: Text(
                        'Add · $cur${(_unitPrice * _qty).toStringAsFixed(2)}',
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
