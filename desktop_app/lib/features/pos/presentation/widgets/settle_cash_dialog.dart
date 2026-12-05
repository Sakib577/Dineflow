import 'package:flutter/material.dart';
import '../../../../core/constants/app_theme.dart';
import '../../domain/entities/pos_entities.dart';

class SettleCashInput {
  final double discountAmount;
  final double amountTendered;

  const SettleCashInput({
    required this.discountAmount,
    required this.amountTendered,
  });
}

class SettleCashDialog extends StatefulWidget {
  final ActiveOrderEntity order;
  final double vatPercentage;
  final String currencySymbol;

  const SettleCashDialog({
    super.key,
    required this.order,
    required this.vatPercentage,
    required this.currencySymbol,
  });

  @override
  State<SettleCashDialog> createState() => _SettleCashDialogState();
}

class _SettleCashDialogState extends State<SettleCashDialog> {
  late final TextEditingController _discountCtrl;
  late final TextEditingController _tenderedCtrl;

  @override
  void initState() {
    super.initState();
    _discountCtrl = TextEditingController(
      text: widget.order.discountAmount.toStringAsFixed(2),
    );
    _tenderedCtrl = TextEditingController(
      text: widget.order.totalAmount.toStringAsFixed(2),
    );
  }

  @override
  void dispose() {
    _discountCtrl.dispose();
    _tenderedCtrl.dispose();
    super.dispose();
  }

  double get _discount {
    final raw = double.tryParse(_discountCtrl.text) ?? 0;
    return raw.clamp(0, widget.order.subtotal).toDouble();
  }

  double get _totalDue {
    final taxable = widget.order.subtotal - _discount;
    final vat = (taxable * (widget.vatPercentage / 100));
    return ((taxable + vat + widget.order.deliveryFee) * 100).round() / 100;
  }

  double get _tendered => double.tryParse(_tenderedCtrl.text) ?? 0;

  double get _change => _tendered - _totalDue;

  @override
  Widget build(BuildContext context) {
    final cur = widget.currencySymbol;
    final canSubmit = _tendered >= _totalDue;

    return AlertDialog(
      title: Text('Settle Cash · ${widget.order.orderNumber}'),
      content: SizedBox(
        width: 400,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Subtotal'),
                Text(
                  '$cur${widget.order.subtotal.toStringAsFixed(2)}',
                  style: AppTheme.tabularMono,
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _discountCtrl,
              keyboardType:
                  const TextInputType.numberWithOptions(decimal: true),
              decoration: InputDecoration(labelText: 'Discount ($cur)'),
              onChanged: (_) => setState(() {}),
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Net Total Due',
                  style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                ),
                Text(
                  '$cur${_totalDue.toStringAsFixed(2)}',
                  style: AppTheme.tabularMono.copyWith(
                    fontWeight: FontWeight.w800,
                    fontSize: 18,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _tenderedCtrl,
              keyboardType:
                  const TextInputType.numberWithOptions(decimal: true),
              decoration: InputDecoration(labelText: 'Amount Tendered ($cur)'),
              onChanged: (_) => setState(() {}),
            ),
            const SizedBox(height: 10),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Change Due'),
                Text(
                  canSubmit
                      ? '$cur${_change.toStringAsFixed(2)}'
                      : 'Insufficient cash',
                  style: AppTheme.tabularMono.copyWith(
                    fontWeight: FontWeight.w700,
                    color: canSubmit ? AppColors.emerald : AppColors.crimson,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
        ElevatedButton.icon(
          onPressed: canSubmit
              ? () {
                  Navigator.of(context).pop(
                    SettleCashInput(
                      discountAmount: _discount,
                      amountTendered: _tendered,
                    ),
                  );
                }
              : null,
          icon: const Icon(Icons.print_outlined, size: 18),
          label: const Text('Confirm & Print Receipt'),
        ),
      ],
    );
  }
}
