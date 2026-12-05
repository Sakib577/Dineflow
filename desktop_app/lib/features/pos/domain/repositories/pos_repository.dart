import '../entities/pos_entities.dart';

abstract class PosRepository {
  Future<List<PosTableEntity>> getTables();
  Future<List<PosCategoryEntity>> getMenu();
  Future<List<ActiveOrderEntity>> getActiveOrders();

  Future<PosSubmitResult> submitPosOrder({
    required String orderType,
    String? tableId,
    String? existingOrderId,
    double discountAmount = 0,
    String? customerName,
    String? customerPhone,
    String? deliveryAddress,
    String? kitchenNotes,
    required List<CartLineEntity> items,
  });

  Future<CashSettlementResult> settleCash({
    required String orderId,
    double? discountAmount,
    required double amountTendered,
  });

  Future<PosTableEntity> updateTableStatus({
    required String tableId,
    required String status,
  });

  Future<int> flushOfflineOrders();
  int get queuedOfflineCount;

  Stream<PosTableEntity> get onTableUpdated;
  Stream<({String id, bool isAvailable})> get onMenuAvailabilityChanged;
  Stream<ActiveOrderEntity> get onOrderNew;
  Stream<ActiveOrderEntity> get onOrderUpdated;
  Stream<bool> get onConnectionState;
  Stream<int> get onOfflineCountChanged;
}
