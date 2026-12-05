import '../../../../core/realtime/socket_service.dart';
import '../../domain/entities/rider_delivery.dart';
import '../../domain/repositories/rider_repository.dart';
import '../datasources/rider_remote_datasource.dart';
import '../models/rider_models.dart';

class RiderRepositoryImpl implements RiderRepository {
  final RiderRemoteDataSource _remote;
  final SocketService _socket;

  const RiderRepositoryImpl({
    required RiderRemoteDataSource remote,
    required SocketService socket,
  })  : _remote = remote,
        _socket = socket;

  @override
  Future<List<RiderDeliveryEntity>> getActiveDeliveries() =>
      _remote.getActiveOrders();

  @override
  Future<List<RiderDeliveryEntity>> getTodayCompletedDeliveries() =>
      _remote.getTodayCompletedOrders();

  @override
  Future<RiderDeliveryEntity> claimDelivery(String orderId, String riderId) {
    return _remote.assignRider(orderId, riderId);
  }

  @override
  Future<RiderDeliveryEntity> verifyDeliveryOtp(String orderId, String otp) {
    return _remote.verifyDelivery(orderId, otp);
  }

  @override
  Stream<RiderDeliveryEntity> get onOrderNew => _socket.onOrderNew
      .map(RiderDeliveryModel.fromJson)
      .where((o) => o.orderType == 'DELIVERY');

  @override
  Stream<RiderDeliveryEntity> get onOrderUpdated => _socket.onOrderUpdated
      .map(RiderDeliveryModel.fromJson)
      .where((o) => o.orderType == 'DELIVERY');
}
