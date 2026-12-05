class RiderDeliveryItemEntity {
  final String id;
  final String name;
  final int quantity;

  const RiderDeliveryItemEntity({
    required this.id,
    required this.name,
    required this.quantity,
  });
}

class RiderDeliveryEntity {
  final String id;
  final String orderNumber;
  final String orderType;
  final String status;
  final String paymentMethod;
  final String paymentStatus;
  final String? riderId;
  final String? customerName;
  final String? customerPhone;
  final String? deliveryAddress;
  final double totalAmount;
  final DateTime createdAt;
  final List<RiderDeliveryItemEntity> items;

  const RiderDeliveryEntity({
    required this.id,
    required this.orderNumber,
    required this.orderType,
    required this.status,
    required this.paymentMethod,
    required this.paymentStatus,
    this.riderId,
    this.customerName,
    this.customerPhone,
    this.deliveryAddress,
    required this.totalAmount,
    required this.createdAt,
    required this.items,
  });

  bool get isCodUnpaid =>
      paymentMethod == 'CASH' && paymentStatus != 'PAID';

  double get codAmountToCollect => isCodUnpaid ? totalAmount : 0;
}
