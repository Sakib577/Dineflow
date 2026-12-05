import 'package:flutter/material.dart';
import '../../../../core/constants/app_theme.dart';
import '../../domain/entities/pos_entities.dart';

class VariantAddonSelection {
  final MenuVariantEntity? variant;
  final List<MenuAddonEntity> addons;
  final String notes;

  const VariantAddonSelection({
    this.variant,
    required this.addons,
    required this.notes,
  });
}

class VariantAddonDialog extends StatefulWidget {
  final PosMenuItemEntity item;
  final String currencySymbol;

  const VariantAddonDialog({
    super.key,
    required this.item,
    required this.currencySymbol,
  });

  @override
  State<VariantAddonDialog> createState() => _VariantAddonDialogState();
}

class _VariantAddonDialogState extends State<VariantAddonDialog> {
  MenuVariantEntity? _selectedVariant;
  final Set<String> _selectedAddonNames = {};
  final TextEditingController _notesCtrl = TextEditingController();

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

  double get _computedPrice {
    final vDelta = _selectedVariant?.priceDelta ?? 0;
    final aDelta = widget.item.addons
        .where((a) => _selectedAddonNames.contains(a.name))
        .fold<double>(0, (s, a) => s + a.price);
    return widget.item.price + vDelta + aDelta;
  }

  @override
  Widget build(BuildContext context) {
    final cur = widget.currencySymbol;

    return AlertDialog(
      title: Text(widget.item.name),
      content: SizedBox(
        width: 420,
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              if (widget.item.variants.isNotEmpty) ...[
                const Text(
                  'Size / Variant',
                  style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                ),
                const SizedBox(height: 6),
                ...widget.item.variants.map((v) {
                  return ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    leading: Icon(
                      _selectedVariant?.name == v.name
                          ? Icons.radio_button_checked
                          : Icons.radio_button_off,
                      color: _selectedVariant?.name == v.name
                          ? Theme.of(context).colorScheme.primary
                          : null,
                    ),
                    title: Text(v.name),
                    trailing: Text(
                      v.priceDelta > 0
                          ? '+$cur${v.priceDelta.toStringAsFixed(0)}'
                          : 'Included',
                      style: AppTheme.tabularMono.copyWith(fontSize: 12),
                    ),
                    onTap: () => setState(() => _selectedVariant = v),
                  );
                }),
                const SizedBox(height: 12),
              ],
              if (widget.item.addons.isNotEmpty) ...[
                const Text(
                  'Addons / Extras',
                  style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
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
                      style: AppTheme.tabularMono.copyWith(fontSize: 12),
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
                  labelText: 'Kitchen Notes (optional)',
                  hintText: 'Less spicy, no onions...',
                ),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            final chosenAddons = widget.item.addons
                .where((a) => _selectedAddonNames.contains(a.name))
                .toList();
            Navigator.of(context).pop(
              VariantAddonSelection(
                variant: _selectedVariant,
                addons: chosenAddons,
                notes: _notesCtrl.text.trim(),
              ),
            );
          },
          child: Text('Add · $cur${_computedPrice.toStringAsFixed(2)}'),
        ),
      ],
    );
  }
}
