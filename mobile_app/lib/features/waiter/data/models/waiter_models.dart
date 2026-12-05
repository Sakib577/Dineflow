import '../../domain/entities/waiter_entities.dart';

class WaiterTableModel extends WaiterTableEntity {
  const WaiterTableModel({
    required super.id,
    required super.tableNumber,
    required super.floorName,
    required super.capacity,
    required super.status,
  });

  factory WaiterTableModel.fromJson(Map<String, dynamic> json) {
    return WaiterTableModel(
      id: json['id'].toString(),
      tableNumber: (json['tableNumber'] ?? '').toString(),
      floorName: (json['floorName'] ?? 'Ground Floor').toString(),
      capacity: int.tryParse((json['capacity'] ?? 4).toString()) ?? 4,
      status: (json['status'] ?? 'AVAILABLE').toString(),
    );
  }
}

class WaiterMenuItemModel extends WaiterMenuItemEntity {
  const WaiterMenuItemModel({
    required super.id,
    required super.categoryId,
    required super.name,
    super.description,
    super.imageUrl,
    required super.price,
    required super.isVeg,
    required super.isAvailable,
    required super.prepTimeMins,
    required super.variants,
    required super.addons,
  });

  factory WaiterMenuItemModel.fromJson(Map<String, dynamic> json) {
    final rawVariants = (json['variants'] as List?) ?? const [];
    final rawAddons = (json['addons'] as List?) ?? const [];
    return WaiterMenuItemModel(
      id: json['id'].toString(),
      categoryId: (json['categoryId'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      description: json['description']?.toString(),
      imageUrl: json['imageUrl']?.toString(),
      price: double.tryParse((json['price'] ?? 0).toString()) ?? 0,
      isVeg: json['isVeg'] == true,
      isAvailable: json['isAvailable'] != false,
      prepTimeMins: int.tryParse((json['prepTimeMins'] ?? 15).toString()) ?? 15,
      variants: rawVariants.whereType<Map>().map((v) {
        return WaiterVariantEntity(
          name: (v['name'] ?? '').toString(),
          priceDelta: double.tryParse((v['priceDelta'] ?? 0).toString()) ?? 0,
        );
      }).toList(),
      addons: rawAddons.whereType<Map>().map((a) {
        return WaiterAddonEntity(
          name: (a['name'] ?? '').toString(),
          price: double.tryParse((a['price'] ?? 0).toString()) ?? 0,
        );
      }).toList(),
    );
  }
}

class WaiterCategoryModel extends WaiterCategoryEntity {
  const WaiterCategoryModel({
    required super.id,
    required super.name,
    required super.sortOrder,
    required super.items,
  });

  factory WaiterCategoryModel.fromJson(Map<String, dynamic> json) {
    final rawItems = (json['menuItems'] as List?) ?? const [];
    return WaiterCategoryModel(
      id: json['id'].toString(),
      name: (json['name'] ?? '').toString(),
      sortOrder: int.tryParse((json['sortOrder'] ?? 0).toString()) ?? 0,
      items: rawItems
          .whereType<Map>()
          .map(
            (m) => WaiterMenuItemModel.fromJson(Map<String, dynamic>.from(m)),
          )
          .toList(),
    );
  }
}

class WaiterOrderModel extends WaiterOrderEntity {
  const WaiterOrderModel({
    required super.id,
    required super.orderNumber,
    required super.orderType,
    required super.status,
    super.tableId,
    super.tableNumber,
    required super.totalAmount,
    required super.createdAt,
    required super.items,
  });

  factory WaiterOrderModel.fromJson(Map<String, dynamic> json) {
    final table = json['table'] is Map
        ? Map<String, dynamic>.from(json['table'] as Map)
        : null;
    final rawItems = (json['items'] as List?) ?? const [];

    return WaiterOrderModel(
      id: json['id'].toString(),
      orderNumber: (json['orderNumber'] ?? '').toString(),
      orderType: (json['orderType'] ?? 'DINE_IN').toString(),
      status: (json['status'] ?? 'PENDING').toString(),
      tableId: json['tableId']?.toString(),
      tableNumber: table?['tableNumber']?.toString(),
      totalAmount: double.tryParse((json['totalAmount'] ?? 0).toString()) ?? 0,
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
        return WaiterOrderItemEntity(
          id: item['id'].toString(),
          name: (item['itemNameSnapshot'] ?? '').toString(),
          quantity: int.tryParse((item['quantity'] ?? 1).toString()) ?? 1,
          unitPrice: double.tryParse((item['unitPrice'] ?? 0).toString()) ?? 0,
          variantName: variant,
          addonNames: addons,
          isPrepared: item['isPrepared'] == true,
        );
      }).toList(),
    );
  }
}
