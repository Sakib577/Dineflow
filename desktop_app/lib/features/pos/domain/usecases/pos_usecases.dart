import '../entities/pos_entities.dart';
import '../repositories/pos_repository.dart';

class LoadPosDataUseCase {
  final PosRepository _repo;
  const LoadPosDataUseCase(this._repo);

  Future<
      ({
        List<PosTableEntity> tables,
        List<PosCategoryEntity> categories,
        List<ActiveOrderEntity> activeOrders,
      })> call() async {
    final results = await Future.wait([
      _repo.getTables(),
      _repo.getMenu(),
      _repo.getActiveOrders(),
    ]);
    return (
      tables: results[0] as List<PosTableEntity>,
      categories: results[1] as List<PosCategoryEntity>,
      activeOrders: results[2] as List<ActiveOrderEntity>,
    );
  }
}

class SubmitPosOrderUseCase {
  final PosRepository _repo;
  const SubmitPosOrderUseCase(this._repo);

  Future<PosSubmitResult> call({
    required String orderType,
    String? tableId,
    String? existingOrderId,
    double discountAmount = 0,
    String? customerName,
    String? customerPhone,
    String? deliveryAddress,
    String? kitchenNotes,
    required List<CartLineEntity> items,
  }) {
    return _repo.submitPosOrder(
      orderType: orderType,
      tableId: tableId,
      existingOrderId: existingOrderId,
      discountAmount: discountAmount,
      customerName: customerName,
      customerPhone: customerPhone,
      deliveryAddress: deliveryAddress,
      kitchenNotes: kitchenNotes,
      items: items,
    );
  }
}

class SettleCashUseCase {
  final PosRepository _repo;
  const SettleCashUseCase(this._repo);

  Future<CashSettlementResult> call({
    required String orderId,
    double? discountAmount,
    required double amountTendered,
  }) {
    return _repo.settleCash(
      orderId: orderId,
      discountAmount: discountAmount,
      amountTendered: amountTendered,
    );
  }
}

class UpdateTableStatusUseCase {
  final PosRepository _repo;
  const UpdateTableStatusUseCase(this._repo);

  Future<PosTableEntity> call({
    required String tableId,
    required String status,
  }) {
    return _repo.updateTableStatus(tableId: tableId, status: status);
  }
}

class SyncOfflineOrdersUseCase {
  final PosRepository _repo;
  const SyncOfflineOrdersUseCase(this._repo);

  Future<int> call() => _repo.flushOfflineOrders();
}
