class KdsOrderItemEntity {
  final String id;
  final String name;
  final int quantity;
  final String? variantName;
  final List<String> addonNames;
  final String? specialNotes;
  final int prepTimeMins;
  final bool isPrepared;

  const KdsOrderItemEntity({
    required this.id,
    required this.name,
    required this.quantity,
    this.variantName,
    required this.addonNames,
    this.specialNotes,
    required this.prepTimeMins,
    required this.isPrepared,
  });
}

class KdsOrderEntity {
  final String id;
  final String orderNumber;
  final String orderType;
  final String status;
  final String? tableNumber;
  final String? kitchenNotes;
  final DateTime createdAt;
  final List<KdsOrderItemEntity> items;

  const KdsOrderEntity({
    required this.id,
    required this.orderNumber,
    required this.orderType,
    required this.status,
    this.tableNumber,
    this.kitchenNotes,
    required this.createdAt,
    required this.items,
  });

  int get targetPrepMins {
    if (items.isEmpty) return 15;
    return items.fold<int>(
      15,
      (max, item) => item.prepTimeMins > max ? item.prepTimeMins : max,
    );
  }
}
