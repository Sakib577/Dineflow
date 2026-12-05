import 'dart:async';
import 'package:flutter/material.dart';
import '../../../../core/constants/app_theme.dart';
import '../../domain/entities/kds_order.dart';

class KdsTicketCard extends StatefulWidget {
  final KdsOrderEntity order;
  final bool isNewHighlight;
  final void Function(String itemId) onToggleDish;
  final void Function(String nextStatus) onAdvanceStatus;

  const KdsTicketCard({
    super.key,
    required this.order,
    required this.isNewHighlight,
    required this.onToggleDish,
    required this.onAdvanceStatus,
  });

  @override
  State<KdsTicketCard> createState() => _KdsTicketCardState();
}

class _KdsTicketCardState extends State<KdsTicketCard> {
  late Timer _timer;
  Duration _elapsed = Duration.zero;
  bool _pulseToggle = false;

  @override
  void initState() {
    super.initState();
    _syncElapsed();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      setState(() {
        _syncElapsed();
        _pulseToggle = !_pulseToggle;
      });
    });
  }

  void _syncElapsed() {
    final diff = DateTime.now().difference(widget.order.createdAt);
    _elapsed = diff.isNegative ? Duration.zero : diff;
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  String _formatDuration(Duration d) {
    final mins = d.inMinutes.toString().padLeft(2, '0');
    final secs = (d.inSeconds % 60).toString().padLeft(2, '0');
    return '$mins:$secs';
  }

  @override
  Widget build(BuildContext context) {
    final targetMins = widget.order.targetPrepMins;
    final ratio = _elapsed.inSeconds / (targetMins * 60);

    Color headerColor;
    if (ratio >= 1.0) {
      headerColor = _pulseToggle
          ? AppColors.crimson
          : AppColors.crimson.withValues(alpha: 0.72);
    } else if (ratio >= 0.7) {
      headerColor = AppColors.amberDark;
    } else {
      headerColor = AppColors.emeraldMuted;
    }

    final borderColor = widget.isNewHighlight
        ? AppColors.amberDark
        : Theme.of(context).dividerColor;

    return Container(
      decoration: BoxDecoration(
        color: AppColors.darkCard,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: borderColor,
          width: widget.isNewHighlight ? 2.5 : 1,
        ),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Header with Live Timer
          Container(
            color: headerColor,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          widget.order.orderNumber,
                          style: AppTheme.tabularMono.copyWith(
                            color: Colors.white,
                            fontWeight: FontWeight.w800,
                            fontSize: 14,
                          ),
                        ),
                        if (widget.isNewHighlight) ...[
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.black38,
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Text(
                              'NEW',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                    Text(
                      '${widget.order.orderType}${widget.order.tableNumber != null ? ' · ${widget.order.tableNumber}' : ''}',
                      style: const TextStyle(
                        color: Colors.white70,
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      '${_formatDuration(_elapsed)} / ${targetMins.toString().padLeft(2, '0')}:00',
                      style: AppTheme.tabularMono.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        fontSize: 13.5,
                      ),
                    ),
                    Text(
                      widget.order.status,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          // Dish Checklist
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(12),
              children: [
                if (widget.order.kitchenNotes != null &&
                    widget.order.kitchenNotes!.isNotEmpty)
                  Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppColors.amberDark.withValues(alpha: 0.14),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: AppColors.amberDark.withValues(alpha: 0.4),
                      ),
                    ),
                    child: Text(
                      'Note: ${widget.order.kitchenNotes}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.amberDark,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ...widget.order.items.map((item) {
                  return InkWell(
                    onTap: () => widget.onToggleDish(item.id),
                    borderRadius: BorderRadius.circular(6),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 5),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(
                            item.isPrepared
                                ? Icons.check_box
                                : Icons.check_box_outline_blank,
                            size: 20,
                            color: item.isPrepared
                                ? AppColors.emerald
                                : AppColors.darkMuted,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  '${item.quantity}x ${item.name}',
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600,
                                    color: item.isPrepared
                                        ? AppColors.darkMuted
                                        : AppColors.darkInk,
                                    decoration: item.isPrepared
                                        ? TextDecoration.lineThrough
                                        : TextDecoration.none,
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
                                if (item.specialNotes != null &&
                                    item.specialNotes!.isNotEmpty)
                                  Text(
                                    '“${item.specialNotes}”',
                                    style: const TextStyle(
                                      fontSize: 11.5,
                                      color: AppColors.amberDark,
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                }),
              ],
            ),
          ),

          // Action Button
          Padding(
            padding: const EdgeInsets.all(12),
            child: widget.order.status == 'PENDING'
                ? SizedBox(
                    height: 44,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.amberDark,
                        foregroundColor: const Color(0xFF12100C),
                      ),
                      onPressed: () => widget.onAdvanceStatus('COOKING'),
                      child: const Text('START COOKING'),
                    ),
                  )
                : widget.order.status == 'COOKING'
                    ? SizedBox(
                        height: 44,
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.emerald,
                            foregroundColor: const Color(0xFF0A140E),
                          ),
                          onPressed: () => widget.onAdvanceStatus('READY'),
                          child: const Text('MARK READY'),
                        ),
                      )
                    : Container(
                        height: 40,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: AppColors.emerald.withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Text(
                          'READY FOR PICKUP / SERVING',
                          style: TextStyle(
                            color: AppColors.emerald,
                            fontWeight: FontWeight.w700,
                            fontSize: 12,
                          ),
                        ),
                      ),
          ),
        ],
      ),
    );
  }
}
