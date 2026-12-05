import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../../core/constants/app_theme.dart';
import '../../domain/entities/rider_delivery.dart';

class OtpVerifySheet extends StatefulWidget {
  final RiderDeliveryEntity delivery;
  final String currencySymbol;
  final Future<void> Function(String otp) onVerify;

  const OtpVerifySheet({
    super.key,
    required this.delivery,
    required this.currencySymbol,
    required this.onVerify,
  });

  @override
  State<OtpVerifySheet> createState() => _OtpVerifySheetState();
}

class _OtpVerifySheetState extends State<OtpVerifySheet> {
  String _otp = '';
  bool _submitting = false;
  String? _error;

  void _appendDigit(String digit) {
    if (_otp.length >= 4 || _submitting) return;
    HapticFeedback.lightImpact();
    setState(() {
      _otp += digit;
      _error = null;
    });
  }

  void _backspace() {
    if (_otp.isEmpty || _submitting) return;
    HapticFeedback.selectionClick();
    setState(() {
      _otp = _otp.substring(0, _otp.length - 1);
      _error = null;
    });
  }

  void _clear() {
    if (_submitting) return;
    setState(() {
      _otp = '';
      _error = null;
    });
  }

  Future<void> _submit() async {
    if (_otp.length != 4) return;
    setState(() {
      _submitting = true;
      _error = null;
    });
    try {
      await widget.onVerify(_otp);
      if (mounted) {
        Navigator.of(context).pop(true);
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _submitting = false;
          _error = e.toString();
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final cur = widget.currencySymbol;
    final cod = widget.delivery.codAmountToCollect;

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'Complete ${widget.delivery.orderNumber}',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
            ),
            const SizedBox(height: 4),
            Text(
              cod > 0
                  ? 'Collect COD $cur${cod.toStringAsFixed(2)} and enter customer 4-digit OTP.'
                  : 'Order already paid online. Enter customer 4-digit OTP to confirm.',
              style: const TextStyle(color: AppColors.darkMuted, fontSize: 13),
            ),
            const SizedBox(height: 18),
            // 4-Digit PIN Slots
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(4, (idx) {
                final char = idx < _otp.length ? _otp[idx] : '';
                final active = idx == _otp.length;
                return Container(
                  width: 56,
                  height: 60,
                  margin: const EdgeInsets.symmetric(horizontal: 6),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(12),
                    color: AppColors.darkSurface,
                    border: Border.all(
                      color: active
                          ? Theme.of(context).colorScheme.primary
                          : Theme.of(context).dividerColor,
                      width: active ? 2 : 1,
                    ),
                  ),
                  child: Text(
                    char,
                    style: AppTheme.tabularMono.copyWith(
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                );
              }),
            ),
            if (_error != null) ...[
              const SizedBox(height: 12),
              Text(
                _error!,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  color: AppColors.crimson,
                  fontWeight: FontWeight.w600,
                  fontSize: 13,
                ),
              ),
            ],
            const SizedBox(height: 18),
            // Custom 3x4 PIN Pad
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 3,
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 1.85,
              children: [
                ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
                  (d) => _padButton(label: d, onTap: () => _appendDigit(d)),
                ),
                _padButton(
                  label: 'CLR',
                  onTap: _clear,
                  muted: true,
                ),
                _padButton(label: '0', onTap: () => _appendDigit('0')),
                _padButton(
                  icon: Icons.backspace_outlined,
                  onTap: _backspace,
                  muted: true,
                ),
              ],
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _otp.length == 4 && !_submitting ? _submit : null,
              child: Text(
                _submitting ? 'Verifying OTP...' : 'Verify & Complete Delivery',
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _padButton({
    String? label,
    IconData? icon,
    required VoidCallback onTap,
    bool muted = false,
  }) {
    return Material(
      color: muted ? Colors.transparent : AppColors.darkSurface,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          alignment: Alignment.center,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Theme.of(context).dividerColor),
          ),
          child: icon != null
              ? Icon(icon, size: 22)
              : Text(
                  label ?? '',
                  style: AppTheme.tabularMono.copyWith(
                    fontSize: muted ? 13 : 20,
                    fontWeight: FontWeight.w700,
                    color: muted ? AppColors.darkMuted : null,
                  ),
                ),
        ),
      ),
    );
  }
}
