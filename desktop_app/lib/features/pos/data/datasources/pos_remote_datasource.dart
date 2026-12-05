import '../../../../core/network/dio_client.dart';
import '../../domain/entities/pos_entities.dart';
import '../models/pos_models.dart';

class PosRemoteDataSource {
  final DioClient _dio;
  const PosRemoteDataSource(this._dio);

  Future<List<PosTableModel>> getTables() async {
    final data = await _dio.get('/operations/tables') as List;
    return data
        .whereType<Map>()
        .map((m) => PosTableModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<List<PosCategoryModel>> getMenu() async {
    final data = await _dio.get('/operations/menu') as List;
    return data
        .whereType<Map>()
        .map((m) => PosCategoryModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<List<ActiveOrderModel>> getActiveOrders() async {
    final data = await _dio.get('/operations/orders/active') as List;
    return data
        .whereType<Map>()
        .map((m) => ActiveOrderModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<ActiveOrderModel> createPosOrder(Map<String, dynamic> payload) async {
    final data = await _dio.post('/operations/orders/pos', data: payload);
    return ActiveOrderModel.fromJson(
      Map<String, dynamic>.from(data as Map),
    );
  }

  Future<List<Map<String, dynamic>>> syncOfflineOrders(
    List<Map<String, dynamic>> orders,
  ) async {
    final data = await _dio.post(
      '/operations/orders/offline-sync',
      data: {'orders': orders},
    ) as List;
    return data
        .whereType<Map>()
        .map((m) => Map<String, dynamic>.from(m))
        .toList();
  }

  Future<CashSettlementResult> settleCash({
    required String orderId,
    double? discountAmount,
    required double amountTendered,
  }) async {
    final data = await _dio.post(
      '/operations/orders/$orderId/settle-cash',
      data: {
        'discountAmount': ?discountAmount,
        'amountTendered': amountTendered,
      },
    );
    final map = Map<String, dynamic>.from(data as Map);
    return CashSettlementResult(
      order: ActiveOrderModel.fromJson(
        Map<String, dynamic>.from(map['order'] as Map),
      ),
      changeDue: double.tryParse((map['changeDue'] ?? 0).toString()) ?? 0,
    );
  }

  Future<PosTableModel> updateTableStatus({
    required String tableId,
    required String status,
  }) async {
    final data = await _dio.patch(
      '/operations/tables/$tableId/status',
      data: {'status': status},
    );
    return PosTableModel.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
