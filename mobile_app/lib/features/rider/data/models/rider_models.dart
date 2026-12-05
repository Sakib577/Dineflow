import '../../domain/entities/rider_delivery.dart';

class RiderDeliveryModel extends RiderDeliveryEntity {
  const RiderDeliveryModel({
    required super.id,
    required super.orderNumber,
    required super.orderType,
    required super.status,
    required super.paymentMethod,
    required super.paymentStatus,
    super.riderId,
    super.customerName,
    super.customerPhone,
    super.deliveryAddress,
    required super.totalAmount,
    required super.createdAt,
    required super.items,
  });

  factory RiderDeliveryModel.fromJson(Map<String, dynamic> json) {
    final rawItems = (json['items'] as List?) ?? const [];
    return RiderDeliveryModel(
      id: json['id'].toString(),
      orderNumber: (json['orderNumber'] ?? '').toString(),
      orderType: (json['orderType'] ?? 'DELIVERY').toString(),
      status: (json['status'] ?? 'PENDING').toString(),
      paymentMethod: (json['paymentMethod'] ?? 'CASH').toString(),
      paymentStatus: (json['paymentStatus'] ?? 'UNPAID').toString(),
      riderId: json['riderId']?.toString(),
      customerName: json['customerName']?.toString(),
      customerPhone: json['customerPhone']?.toString(),
      deliveryAddress: json['deliveryAddress']?.toString(),
      totalAmount: double.tryParse((json['totalAmount'] ?? 0).toString()) ?? 0,
      createdAt:
          DateTime.tryParse((json['createdAt'] ?? '').toString()) ??
              DateTime.now(),
      items: rawItems.whereType<Map>().map((raw) {
        final item = Map<String, dynamic>.from(raw);
        return RiderDeliveryItemEntity(
          id: item['id'].toString(),
          name: (item['itemNameSnapshot'] ?? '').toString(),
          quantity: int.tryParse((item['quantity'] ?? 1).toString()) ?? 1,
        );
      }).toList(),
    );
  }
}
