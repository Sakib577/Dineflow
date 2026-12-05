import '../entities/waiter_entities.dart';
import '../repositories/waiter_repository.dart';

class LoadWaiterWorkspaceUseCase {
  final WaiterRepository _repo;
  const LoadWaiterWorkspaceUseCase(this._repo);

  Future<
      ({
        List<WaiterTableEntity> tables,
        List<WaiterCategoryEntity> categories,
        List<WaiterOrderEntity> activeOrders,
      })> call() async {
    final results = await Future.wait([
      _repo.getTables(),
      _repo.getMenu(),
      _repo.getActiveOrders(),
    ]);
    return (
      tables: results[0] as List<WaiterTableEntity>,
      categories: results[1] as List<WaiterCategoryEntity>,
      activeOrders: results[2] as List<WaiterOrderEntity>,
    );
  }
}

class FireOrderToKitchenUseCase {
  final WaiterRepository _repo;
  const FireOrderToKitchenUseCase(this._repo);

  Future<WaiterOrderEntity> call({
    required String orderType,
    String? tableId,
    String? existingOrderId,
    String? kitchenNotes,
    required List<WaiterCartLineEntity> items,
  }) {
    return _repo.fireOrderToKitchen(
      orderType: orderType,
      tableId: tableId,
      existingOrderId: existingOrderId,
      kitchenNotes: kitchenNotes,
      items: items,
    );
  }
}

class MarkOrderServedUseCase {
  final WaiterRepository _repo;
  const MarkOrderServedUseCase(this._repo);

  Future<WaiterOrderEntity> call(String orderId) {
    return _repo.markOrderServed(orderId);
  }
}

class UpdateWaiterTableStatusUseCase {
  final WaiterRepository _repo;
  const UpdateWaiterTableStatusUseCase(this._repo);

  Future<WaiterTableEntity> call(String tableId, String status) {
    return _repo.updateTableStatus(tableId, status);
  }
}
