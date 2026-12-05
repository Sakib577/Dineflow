import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../../core/constants/app_theme.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/entities/rider_delivery.dart';
import '../providers/rider_provider.dart';
import 'otp_verify_sheet.dart';

class ActiveDeliveriesTab extends ConsumerWidget {
  const ActiveDeliveriesTab({super.key});

  Future<void> _callCustomer(BuildContext context, String phone) async {
    final uri = Uri(scheme: 'tel', path: phone);
    try {
      final launched = await launchUrl(uri);
      if (!launched && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not open dialer for $phone')),
        );
      }
    } catch (_) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('No phone app available for $phone')),
        );
      }
    }
  }

  Future<void> _openMaps(BuildContext context, String address) async {
    final uri = Uri.https('www.google.com', '/maps/search/', {
      'api': '1',
      'query': address,
    });
    try {
      final launched =
          await launchUrl(uri, mode: LaunchMode.externalApplication);
      if (!launched && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Could not open maps application')),
        );
      }
    } catch (_) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Maps launch unavailable')),
        );
      }
    }
  }

  Future<void> _openOtpModal(
    BuildContext context,
    WidgetRef ref,
    RiderDeliveryEntity delivery,
    String currency,
  ) async {
    final completed = await showModalBottomSheet<bool>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (_) => OtpVerifySheet(
        delivery: delivery,
        currencySymbol: currency,
        onVerify: (otp) =>
            ref.read(riderProvider.notifier).verifyOtp(delivery.id, otp),
      ),
    );
    if (completed == true && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('${delivery.orderNumber} delivered and verified!'),
          backgroundColor: AppColors.emeraldMuted,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final riderState = ref.watch(riderProvider);
    final notifier = ref.read(riderProvider.notifier);
    final currency =
        ref.watch(authProvider).session?.restaurant?.currencySymbol ?? '৳';

    if (riderState.loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (riderState.errorMessage != null &&
        riderState.activeDeliveries.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(riderState.errorMessage!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              ElevatedButton(
                onPressed: () => notifier.load(),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    final assigned = notifier.myAssignedOutForDelivery;
    final claimable = notifier.readyToClaimDeliveries;

    if (assigned.isEmpty && claimable.isEmpty) {
      return RefreshIndicator(
        onRefresh: () => notifier.load(),
        child: ListView(
          children: const [
            SizedBox(height: 140),
            Center(
              child: Column(
                children: [
                  Icon(Icons.delivery_dining_outlined,
                      size: 48, color: AppColors.darkMuted),
                  SizedBox(height: 12),
                  Text(
                    'No active deliveries right now.',
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Ready delivery orders from kitchen will appear here.',
                    style: TextStyle(color: AppColors.darkMuted, fontSize: 13),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () => notifier.load(),
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          if (assigned.isNotEmpty) ...[
            const Text(
              'OUT FOR DELIVERY',
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.8,
                color: AppColors.amberDark,
              ),
            ),
            const SizedBox(height: 10),
            ...assigned.map((delivery) {
              final cod = delivery.codAmountToCollect;
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            delivery.orderNumber,
                            style: AppTheme.tabularMono.copyWith(
                              fontWeight: FontWeight.w800,
                              fontSize: 16,
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: (cod > 0
                                      ? AppColors.amberDark
                                      : AppColors.emerald)
                                  .withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              cod > 0
                                  ? 'COD $currency${cod.toStringAsFixed(2)}'
                                  : 'PAID ONLINE',
                              style: AppTheme.tabularMono.copyWith(
                                fontSize: 12,
                                fontWeight: FontWeight.w800,
                                color: cod > 0
                                    ? AppColors.amberDark
                                    : AppColors.emerald,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Text(
                        delivery.customerName ?? 'Guest Customer',
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 15,
                        ),
                      ),
                      if (delivery.deliveryAddress != null) ...[
                        const SizedBox(height: 4),
                        Text(
                          delivery.deliveryAddress!,
                          style: const TextStyle(
                            color: AppColors.darkMuted,
                            fontSize: 13,
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      Text(
                        delivery.items
                            .map((i) => '${i.quantity}x ${i.name}')
                            .join(', '),
                        style: const TextStyle(fontSize: 12.5),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          if (delivery.customerPhone != null &&
                              delivery.customerPhone!.isNotEmpty) ...[
                            Expanded(
                              child: OutlinedButton.icon(
                                onPressed: () => _callCustomer(
                                  context,
                                  delivery.customerPhone!,
                                ),
                                icon: const Icon(Icons.phone_outlined, size: 18),
                                label: const Text('Call'),
                              ),
                            ),
                            const SizedBox(width: 10),
                          ],
                          if (delivery.deliveryAddress != null &&
                              delivery.deliveryAddress!.isNotEmpty)
                            Expanded(
                              child: OutlinedButton.icon(
                                onPressed: () => _openMaps(
                                  context,
                                  delivery.deliveryAddress!,
                                ),
                                icon: const Icon(Icons.map_outlined, size: 18),
                                label: const Text('Directions'),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      ElevatedButton.icon(
                        onPressed: () => _openOtpModal(
                          context,
                          ref,
                          delivery,
                          currency,
                        ),
                        icon: const Icon(Icons.verified_user_outlined),
                        label: const Text('COMPLETE DELIVERY (OTP)'),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ],
          if (claimable.isNotEmpty) ...[
            const SizedBox(height: 8),
            const Text(
              'READY FOR PICKUP',
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.8,
                color: AppColors.emerald,
              ),
            ),
            const SizedBox(height: 10),
            ...claimable.map((delivery) {
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${delivery.orderNumber} · ${delivery.customerName ?? 'Customer'}',
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                                fontSize: 14,
                              ),
                            ),
                            if (delivery.deliveryAddress != null)
                              Text(
                                delivery.deliveryAddress!,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.darkMuted,
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 10),
                      ElevatedButton(
                        onPressed: () => notifier.claimOrder(delivery.id),
                        child: const Text('Pick Up'),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ],
        ],
      ),
    );
  }
}
