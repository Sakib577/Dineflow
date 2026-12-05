import '../entities/kds_order.dart';
import '../repositories/kds_repository.dart';

class LoadActiveKdsOrdersUseCase {
  final KdsRepository _repo;
  const LoadActiveKdsOrdersUseCase(this._repo);

  Future<List<KdsOrderEntity>> call() => _repo.getActiveOrders();
}

class AdvanceOrderStatusUseCase {
  final KdsRepository _repo;
  const AdvanceOrderStatusUseCase(this._repo);

  Future<KdsOrderEntity> call(String orderId, String nextStatus) {
    return _repo.updateOrderStatus(orderId, nextStatus);
  }
}

class ToggleDishPreparedUseCase {
  final KdsRepository _repo;
  const ToggleDishPreparedUseCase(this._repo);

  Future<KdsOrderEntity> call(String orderId, String itemId) {
    return _repo.toggleDishPrepared(orderId, itemId);
  }
}
