import 'package:uuid/uuid.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/offline/hive_offline_queue_service.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../domain/entities/pos_entities.dart';
import '../../domain/repositories/pos_repository.dart';
import '../datasources/pos_remote_datasource.dart';
import '../models/pos_models.dart';

class PosRepositoryImpl implements PosRepository {
  final PosRemoteDataSource _remote;
  final HiveOfflineQueueService _offlineQueue;
  final SocketService _socket;
  final Uuid _uuid = const Uuid();

  PosRepositoryImpl({
    required PosRemoteDataSource remote,
    required HiveOfflineQueueService offlineQueue,
    required SocketService socket,
  })  : _remote = remote,
        _offlineQueue = offlineQueue,
        _socket = socket;

  @override
  Future<List<PosTableEntity>> getTables() => _remote.getTables();

  @override
  Future<List<PosCategoryEntity>> getMenu() => _remote.getMenu();

  @override
  Future<List<ActiveOrderEntity>> getActiveOrders() =>
      _remote.getActiveOrders();

  @override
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
  }) async {
    final payload = <String, dynamic>{
      'orderType': orderType,
      'tableId': ?tableId,
      'existingOrderId': ?existingOrderId,
      'discountAmount': discountAmount,
      'paymentMethod': 'CASH',
      if (customerName != null && customerName.isNotEmpty)
        'customerName': customerName,
      if (customerPhone != null && customerPhone.isNotEmpty)
        'customerPhone': customerPhone,
      if (deliveryAddress != null && deliveryAddress.isNotEmpty)
        'deliveryAddress': deliveryAddress,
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

    try {
      final created = await _remote.createPosOrder(payload);
      return PosSubmitResult(order: created, queuedOffline: false);
    } on ApiException catch (e) {
      if (e.isNetworkError) {
        final offlinePayload = Map<String, dynamic>.from(payload)
          ..['offlineClientUuid'] = _uuid.v4()
          ..['createdAt'] = DateTime.now().toUtc().toIso8601String();
        await _offlineQueue.enqueueOrder(offlinePayload);
        return const PosSubmitResult(order: null, queuedOffline: true);
      }
      rethrow;
    }
  }

  @override
  Future<CashSettlementResult> settleCash({
    required String orderId,
    double? discountAmount,
    required double amountTendered,
  }) {
    return _remote.settleCash(
      orderId: orderId,
      discountAmount: discountAmount,
      amountTendered: amountTendered,
    );
  }

  @override
  Future<PosTableEntity> updateTableStatus({
    required String tableId,
    required String status,
  }) {
    return _remote.updateTableStatus(tableId: tableId, status: status);
  }

  @override
  Future<int> flushOfflineOrders() {
    return _offlineQueue.flushQueue(_remote.syncOfflineOrders);
  }

  @override
  int get queuedOfflineCount => _offlineQueue.count;

  @override
  Stream<PosTableEntity> get onTableUpdated =>
      _socket.onTableUpdated.map(PosTableModel.fromJson);

  @override
  Stream<({String id, bool isAvailable})> get onMenuAvailabilityChanged =>
      _socket.onMenuAvailabilityChanged.map((json) {
        return (
          id: json['id'].toString(),
          isAvailable: json['isAvailable'] != false,
        );
      });

  @override
  Stream<ActiveOrderEntity> get onOrderNew =>
      _socket.onOrderNew.map(ActiveOrderModel.fromJson);

  @override
  Stream<ActiveOrderEntity> get onOrderUpdated =>
      _socket.onOrderUpdated.map(ActiveOrderModel.fromJson);

  @override
  Stream<bool> get onConnectionState => _socket.onConnectionState;

  @override
  Stream<int> get onOfflineCountChanged => _offlineQueue.onCountChanged;
}
