import '../entities/waiter_entities.dart';

abstract class WaiterRepository {
  Future<List<WaiterTableEntity>> getTables();
  Future<List<WaiterCategoryEntity>> getMenu();
  Future<List<WaiterOrderEntity>> getActiveOrders();

  Future<WaiterOrderEntity> fireOrderToKitchen({
    required String orderType,
    String? tableId,
    String? existingOrderId,
    String? kitchenNotes,
    required List<WaiterCartLineEntity> items,
  });

  Future<WaiterOrderEntity> markOrderServed(String orderId);
  Future<WaiterTableEntity> updateTableStatus(String tableId, String status);

  Stream<WaiterTableEntity> get onTableUpdated;
  Stream<WaiterOrderEntity> get onOrderNew;
  Stream<WaiterOrderEntity> get onOrderUpdated;
  Stream<({String id, bool isAvailable})> get onMenuAvailabilityChanged;
}
