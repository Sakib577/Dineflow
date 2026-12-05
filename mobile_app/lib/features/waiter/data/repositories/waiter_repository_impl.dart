import '../../../../core/realtime/socket_service.dart';
import '../../domain/entities/waiter_entities.dart';
import '../../domain/repositories/waiter_repository.dart';
import '../datasources/waiter_remote_datasource.dart';
import '../models/waiter_models.dart';

class WaiterRepositoryImpl implements WaiterRepository {
  final WaiterRemoteDataSource _remote;
  final SocketService _socket;

  const WaiterRepositoryImpl({
    required WaiterRemoteDataSource remote,
    required SocketService socket,
  })  : _remote = remote,
        _socket = socket;

  @override
  Future<List<WaiterTableEntity>> getTables() => _remote.getTables();

  @override
  Future<List<WaiterCategoryEntity>> getMenu() => _remote.getMenu();

  @override
  Future<List<WaiterOrderEntity>> getActiveOrders() =>
      _remote.getActiveOrders();

  @override
  Future<WaiterOrderEntity> fireOrderToKitchen({
    required String orderType,
    String? tableId,
    String? existingOrderId,
    String? kitchenNotes,
    required List<WaiterCartLineEntity> items,
  }) {
    final payload = <String, dynamic>{
      'orderType': orderType,
      'tableId': ?tableId,
      'existingOrderId': ?existingOrderId,
      'paymentMethod': 'CASH',
      if (kitchenNotes != null && kitchenNotes.isNotEmpty)
        'kitchenNotes': kitchenNotes,
      'items': items.map((line) {
        return {
          'menuItemId': line.menuItem.id,
          'quantity': line.quantity,
          if (line.selectedVariant != null)
            'selectedVariant': line.selectedVariant!.toJson(),
          'selectedAddons':
              line.selectedAddons.map((a) => a.toJson()).toList(),
          if (line.specialNotes.isNotEmpty) 'specialNotes': line.specialNotes,
        };
      }).toList(),
    };
    return _remote.createOrder(payload);
  }

  @override
  Future<WaiterOrderEntity> markOrderServed(String orderId) {
    return _remote.updateOrderStatus(orderId, 'SERVED');
  }

  @override
  Future<WaiterTableEntity> updateTableStatus(String tableId, String status) {
    return _remote.updateTableStatus(tableId, status);
  }

  @override
  Stream<WaiterTableEntity> get onTableUpdated =>
      _socket.onTableUpdated.map(WaiterTableModel.fromJson);

  @override
  Stream<WaiterOrderEntity> get onOrderNew =>
      _socket.onOrderNew.map(WaiterOrderModel.fromJson);

  @override
  Stream<WaiterOrderEntity> get onOrderUpdated =>
      _socket.onOrderUpdated.map(WaiterOrderModel.fromJson);

  @override
  Stream<({String id, bool isAvailable})> get onMenuAvailabilityChanged =>
      _socket.onMenuAvailabilityChanged.map((json) {
        return (
          id: json['id'].toString(),
          isAvailable: json['isAvailable'] != false,
        );
      });
}
