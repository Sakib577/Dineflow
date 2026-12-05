class PosTableEntity {
  final String id;
  final String tableNumber;
  final String floorName;
  final int capacity;
  final String status;

  const PosTableEntity({
    required this.id,
    required this.tableNumber,
    required this.floorName,
    required this.capacity,
    required this.status,
  });

  PosTableEntity copyWith({String? status}) {
    return PosTableEntity(
      id: id,
      tableNumber: tableNumber,
      floorName: floorName,
      capacity: capacity,
      status: status ?? this.status,
    );
  }
}

class MenuVariantEntity {
  final String name;
  final double priceDelta;

  const MenuVariantEntity({required this.name, required this.priceDelta});

  Map<String, dynamic> toJson() => {'name': name, 'priceDelta': priceDelta};
}

class MenuAddonEntity {
  final String name;
  final double price;

  const MenuAddonEntity({required this.name, required this.price});

  Map<String, dynamic> toJson() => {'name': name, 'price': price};
}

class PosMenuItemEntity {
  final String id;
  final String categoryId;
  final String name;
  final String? description;
  final String? imageUrl;
  final double price;
  final bool isVeg;
  final bool isAvailable;
  final int prepTimeMins;
  final List<MenuVariantEntity> variants;
  final List<MenuAddonEntity> addons;

  const PosMenuItemEntity({
    required this.id,
    required this.categoryId,
    required this.name,
    this.description,
    this.imageUrl,
    required this.price,
    required this.isVeg,
    required this.isAvailable,
    required this.prepTimeMins,
    required this.variants,
    required this.addons,
  });

  PosMenuItemEntity copyWith({bool? isAvailable}) {
    return PosMenuItemEntity(
      id: id,
      categoryId: categoryId,
      name: name,
      description: description,
      imageUrl: imageUrl,
      price: price,
      isVeg: isVeg,
      isAvailable: isAvailable ?? this.isAvailable,
      prepTimeMins: prepTimeMins,
      variants: variants,
      addons: addons,
    );
  }
}

class PosCategoryEntity {
  final String id;
  final String name;
  final int sortOrder;
  final List<PosMenuItemEntity> items;

  const PosCategoryEntity({
    required this.id,
    required this.name,
    required this.sortOrder,
    required this.items,
  });
}

class CartLineEntity {
  final String key;
  final PosMenuItemEntity menuItem;
  final int quantity;
  final MenuVariantEntity? selectedVariant;
  final List<MenuAddonEntity> selectedAddons;
  final String specialNotes;

  const CartLineEntity({
    required this.key,
    required this.menuItem,
    required this.quantity,
    this.selectedVariant,
    required this.selectedAddons,
    this.specialNotes = '',
  });

  double get unitPrice {
    final vDelta = selectedVariant?.priceDelta ?? 0;
    final aDelta = selectedAddons.fold<double>(0, (s, a) => s + a.price);
    return menuItem.price + vDelta + aDelta;
  }

  double get lineTotal => unitPrice * quantity;

  CartLineEntity copyWith({int? quantity}) {
    return CartLineEntity(
      key: key,
      menuItem: menuItem,
      quantity: quantity ?? this.quantity,
      selectedVariant: selectedVariant,
      selectedAddons: selectedAddons,
      specialNotes: specialNotes,
    );
  }
}

class ActiveOrderItemEntity {
  final String id;
  final String name;
  final int quantity;
  final double unitPrice;
  final String? variantName;
  final List<String> addonNames;

  const ActiveOrderItemEntity({
    required this.id,
    required this.name,
    required this.quantity,
    required this.unitPrice,
    this.variantName,
    required this.addonNames,
  });
}

class ActiveOrderEntity {
  final String id;
  final String orderNumber;
  final String orderType;
  final String status;
  final String paymentStatus;
  final String? tableId;
  final String? tableNumber;
  final double subtotal;
  final double discountAmount;
  final double vatAmount;
  final double deliveryFee;
  final double totalAmount;
  final DateTime createdAt;
  final List<ActiveOrderItemEntity> items;

  const ActiveOrderEntity({
    required this.id,
    required this.orderNumber,
    required this.orderType,
    required this.status,
    required this.paymentStatus,
    this.tableId,
    this.tableNumber,
    required this.subtotal,
    required this.discountAmount,
    required this.vatAmount,
    required this.deliveryFee,
    required this.totalAmount,
    required this.createdAt,
    required this.items,
  });
}

class PosSubmitResult {
  final ActiveOrderEntity? order;
  final bool queuedOffline;

  const PosSubmitResult({this.order, required this.queuedOffline});
}

class CashSettlementResult {
  final ActiveOrderEntity order;
  final double changeDue;

  const CashSettlementResult({required this.order, required this.changeDue});
}
