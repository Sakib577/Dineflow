import '../../domain/entities/kds_order.dart';

class KdsOrderModel extends KdsOrderEntity {
  const KdsOrderModel({
    required super.id,
    required super.orderNumber,
    required super.orderType,
    required super.status,
    super.tableNumber,
    super.kitchenNotes,
    required super.createdAt,
    required super.items,
  });

  factory KdsOrderModel.fromJson(Map<String, dynamic> json) {
    final table = json['table'] is Map
        ? Map<String, dynamic>.from(json['table'] as Map)
        : null;
    final rawItems = (json['items'] as List?) ?? const [];

    return KdsOrderModel(
      id: json['id'].toString(),
      orderNumber: (json['orderNumber'] ?? '').toString(),
      orderType: (json['orderType'] ?? 'DINE_IN').toString(),
      status: (json['status'] ?? 'PENDING').toString(),
      tableNumber: table?['tableNumber']?.toString(),
      kitchenNotes: json['kitchenNotes']?.toString(),
      createdAt:
          DateTime.tryParse((json['createdAt'] ?? '').toString()) ??
              DateTime.now(),
      items: rawItems.whereType<Map>().map((raw) {
        final item = Map<String, dynamic>.from(raw);
        final variant = item['selectedVariant'] is Map
            ? item['selectedVariant']['name']?.toString()
            : null;
        final addons = (item['selectedAddons'] as List?)
                ?.whereType<Map>()
                .map((a) => (a['name'] ?? '').toString())
                .where((s) => s.isNotEmpty)
                .toList() ??
            const <String>[];
        final menuItem = item['menuItem'] is Map
            ? Map<String, dynamic>.from(item['menuItem'] as Map)
            : null;
        return KdsOrderItemEntity(
          id: item['id'].toString(),
          name: (item['itemNameSnapshot'] ?? '').toString(),
          quantity: int.tryParse((item['quantity'] ?? 1).toString()) ?? 1,
          variantName: variant,
          addonNames: addons,
          specialNotes: item['specialNotes']?.toString(),
          prepTimeMins:
              int.tryParse((menuItem?['prepTimeMins'] ?? 15).toString()) ?? 15,
          isPrepared: item['isPrepared'] == true,
        );
      }).toList(),
    );
  }
}
