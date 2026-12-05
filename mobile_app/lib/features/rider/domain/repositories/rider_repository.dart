import '../entities/rider_delivery.dart';

abstract class RiderRepository {
  Future<List<RiderDeliveryEntity>> getActiveDeliveries();
  Future<List<RiderDeliveryEntity>> getTodayCompletedDeliveries();
  Future<RiderDeliveryEntity> claimDelivery(String orderId, String riderId);
  Future<RiderDeliveryEntity> verifyDeliveryOtp(String orderId, String otp);

  Stream<RiderDeliveryEntity> get onOrderNew;
  Stream<RiderDeliveryEntity> get onOrderUpdated;
}
