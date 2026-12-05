import '../entities/kds_order.dart';

abstract class KdsRepository {
  Future<List<KdsOrderEntity>> getActiveOrders();
  Future<KdsOrderEntity> updateOrderStatus(String orderId, String nextStatus);
  Future<KdsOrderEntity> toggleDishPrepared(String orderId, String itemId);

  Stream<KdsOrderEntity> get onOrderNew;
  Stream<KdsOrderEntity> get onOrderUpdated;
}
