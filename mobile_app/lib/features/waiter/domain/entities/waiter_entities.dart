class WaiterTableEntity {
  final String id;
  final String tableNumber;
  final String floorName;
  final int capacity;
  final String status;

  const WaiterTableEntity({
    required this.id,
    required this.tableNumber,
    required this.floorName,
    required this.capacity,
    required this.status,
  });
}

class WaiterVariantEntity {
  final String name;
  final double priceDelta;

  const WaiterVariantEntity({required this.name, required this.priceDelta});

  Map<String, dynamic> toJson() => {'name': name, 'priceDelta': priceDelta};
}

class WaiterAddonEntity {
  final String name;
  final double price;

  const WaiterAddonEntity({required this.name, required this.price});

  Map<String, dynamic> toJson() => {'name': name, 'price': price};
}

class WaiterMenuItemEntity {
  final String id;
  final String categoryId;
  final String name;
  final String? description;
  final String? imageUrl;
  final double price;
  final bool isVeg;
  final bool isAvailable;
  final int prepTimeMins;
  final List<WaiterVariantEntity> variants;
  final List<WaiterAddonEntity> addons;

  const WaiterMenuItemEntity({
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

  WaiterMenuItemEntity copyWith({bool? isAvailable}) {
    return WaiterMenuItemEntity(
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

class WaiterCategoryEntity {
  final String id;
  final String name;
  final int sortOrder;
  final List<WaiterMenuItemEntity> items;

  const WaiterCategoryEntity({
    required this.id,
    required this.name,
    required this.sortOrder,
    required this.items,
  });
}

class WaiterCartLineEntity {
  final String key;
  final WaiterMenuItemEntity menuItem;
  final int quantity;
  final WaiterVariantEntity? selectedVariant;
  final List<WaiterAddonEntity> selectedAddons;
  final String specialNotes;

  const WaiterCartLineEntity({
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

  WaiterCartLineEntity copyWith({int? quantity}) {
    return WaiterCartLineEntity(
      key: key,
      menuItem: menuItem,
      quantity: quantity ?? this.quantity,
      selectedVariant: selectedVariant,
      selectedAddons: selectedAddons,
      specialNotes: specialNotes,
    );
  }
}

class WaiterOrderItemEntity {
  final String id;
  final String name;
  final int quantity;
  final double unitPrice;
  final String? variantName;
  final List<String> addonNames;
  final bool isPrepared;

  const WaiterOrderItemEntity({
    required this.id,
    required this.name,
    required this.quantity,
    required this.unitPrice,
    this.variantName,
    required this.addonNames,
    required this.isPrepared,
  });
}

class WaiterOrderEntity {
  final String id;
  final String orderNumber;
  final String orderType;
  final String status;
  final String? tableId;
  final String? tableNumber;
  final double totalAmount;
  final DateTime createdAt;
  final List<WaiterOrderItemEntity> items;

  const WaiterOrderEntity({
    required this.id,
    required this.orderNumber,
    required this.orderType,
    required this.status,
    this.tableId,
    this.tableNumber,
    required this.totalAmount,
    required this.createdAt,
    required this.items,
  });
}
