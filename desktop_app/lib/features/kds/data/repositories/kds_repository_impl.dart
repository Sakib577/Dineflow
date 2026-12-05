import '../../../../core/realtime/socket_service.dart';
import '../../domain/entities/kds_order.dart';
import '../../domain/repositories/kds_repository.dart';
import '../datasources/kds_remote_datasource.dart';
import '../models/kds_models.dart';

class KdsRepositoryImpl implements KdsRepository {
  final KdsRemoteDataSource _remote;
  final SocketService _socket;

  const KdsRepositoryImpl({
    required KdsRemoteDataSource remote,
    required SocketService socket,
  })  : _remote = remote,
        _socket = socket;

  @override
  Future<List<KdsOrderEntity>> getActiveOrders() => _remote.getActiveOrders();

  @override
  Future<KdsOrderEntity> updateOrderStatus(String orderId, String nextStatus) {
    return _remote.updateOrderStatus(orderId, nextStatus);
  }

  @override
  Future<KdsOrderEntity> toggleDishPrepared(String orderId, String itemId) {
    return _remote.toggleDishPrepared(orderId, itemId);
  }

  @override
  Stream<KdsOrderEntity> get onOrderNew =>
      _socket.onOrderNew.map(KdsOrderModel.fromJson);

  @override
  Stream<KdsOrderEntity> get onOrderUpdated =>
      _socket.onOrderUpdated.map(KdsOrderModel.fromJson);
}
