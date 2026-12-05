import '../../domain/entities/pos_entities.dart';

class PosTableModel extends PosTableEntity {
  const PosTableModel({
    required super.id,
    required super.tableNumber,
    required super.floorName,
    required super.capacity,
    required super.status,
  });

  factory PosTableModel.fromJson(Map<String, dynamic> json) {
    return PosTableModel(
      id: json['id'].toString(),
      tableNumber: (json['tableNumber'] ?? '').toString(),
      floorName: (json['floorName'] ?? 'Ground Floor').toString(),
      capacity: int.tryParse((json['capacity'] ?? 4).toString()) ?? 4,
      status: (json['status'] ?? 'AVAILABLE').toString(),
    );
  }
}

class PosMenuItemModel extends PosMenuItemEntity {
  const PosMenuItemModel({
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

  factory PosMenuItemModel.fromJson(Map<String, dynamic> json) {
    final rawVariants = (json['variants'] as List?) ?? const [];
    final rawAddons = (json['addons'] as List?) ?? const [];

    return PosMenuItemModel(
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
        return MenuVariantEntity(
          name: (v['name'] ?? '').toString(),
          priceDelta: double.tryParse((v['priceDelta'] ?? 0).toString()) ?? 0,
        );
      }).toList(),
      addons: rawAddons.whereType<Map>().map((a) {
        return MenuAddonEntity(
          name: (a['name'] ?? '').toString(),
          price: double.tryParse((a['price'] ?? 0).toString()) ?? 0,
        );
      }).toList(),
    );
  }
}

class PosCategoryModel extends PosCategoryEntity {
  const PosCategoryModel({
    required super.id,
    required super.name,
    required super.sortOrder,
    required super.items,
  });

  factory PosCategoryModel.fromJson(Map<String, dynamic> json) {
    final rawItems = (json['menuItems'] as List?) ?? const [];
    return PosCategoryModel(
      id: json['id'].toString(),
      name: (json['name'] ?? '').toString(),
      sortOrder: int.tryParse((json['sortOrder'] ?? 0).toString()) ?? 0,
      items: rawItems
          .whereType<Map>()
          .map((m) => PosMenuItemModel.fromJson(Map<String, dynamic>.from(m)))
          .toList(),
    );
  }
}

class ActiveOrderModel extends ActiveOrderEntity {
  const ActiveOrderModel({
    required super.id,
    required super.orderNumber,
    required super.orderType,
    required super.status,
    required super.paymentStatus,
    super.tableId,
    super.tableNumber,
    required super.subtotal,
    required super.discountAmount,
    required super.vatAmount,
    required super.deliveryFee,
    required super.totalAmount,
    required super.createdAt,
    required super.items,
  });

  factory ActiveOrderModel.fromJson(Map<String, dynamic> json) {
    final rawItems = (json['items'] as List?) ?? const [];
    final table = json['table'] is Map
        ? Map<String, dynamic>.from(json['table'] as Map)
        : null;

    return ActiveOrderModel(
      id: json['id'].toString(),
      orderNumber: (json['orderNumber'] ?? '').toString(),
      orderType: (json['orderType'] ?? 'DINE_IN').toString(),
      status: (json['status'] ?? 'PENDING').toString(),
      paymentStatus: (json['paymentStatus'] ?? 'UNPAID').toString(),
      tableId: json['tableId']?.toString(),
      tableNumber: table?['tableNumber']?.toString(),
      subtotal: double.tryParse((json['subtotal'] ?? 0).toString()) ?? 0,
      discountAmount:
          double.tryParse((json['discountAmount'] ?? 0).toString()) ?? 0,
      vatAmount: double.tryParse((json['vatAmount'] ?? 0).toString()) ?? 0,
      deliveryFee: double.tryParse((json['deliveryFee'] ?? 0).toString()) ?? 0,
      totalAmount: double.tryParse((json['totalAmount'] ?? 0).toString()) ?? 0,
      createdAt:
          DateTime.tryParse((json['createdAt'] ?? '').toString()) ??
              DateTime.now(),
      items: rawItems.whereType<Map>().map((raw) {
        final item = Map<String, dynamic>.from(raw);
        final variant = item['selectedVariant'] is Map
            ? (item['selectedVariant']['name']?.toString())
            : null;
        final addons = (item['selectedAddons'] as List?)
                ?.whereType<Map>()
                .map((a) => (a['name'] ?? '').toString())
                .where((s) => s.isNotEmpty)
                .toList() ??
            const <String>[];
        return ActiveOrderItemEntity(
          id: item['id'].toString(),
          name: (item['itemNameSnapshot'] ?? '').toString(),
          quantity: int.tryParse((item['quantity'] ?? 1).toString()) ?? 1,
          unitPrice: double.tryParse((item['unitPrice'] ?? 0).toString()) ?? 0,
          variantName: variant,
          addonNames: addons,
        );
      }).toList(),
    );
  }
}
