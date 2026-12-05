import '../../../../core/network/dio_client.dart';
import '../models/waiter_models.dart';

class WaiterRemoteDataSource {
  final DioClient _dio;
  const WaiterRemoteDataSource(this._dio);

  Future<List<WaiterTableModel>> getTables() async {
    final data = await _dio.get('/operations/tables') as List;
    return data
        .whereType<Map>()
        .map((m) => WaiterTableModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<List<WaiterCategoryModel>> getMenu() async {
    final data = await _dio.get('/operations/menu') as List;
    return data
        .whereType<Map>()
        .map((m) => WaiterCategoryModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<List<WaiterOrderModel>> getActiveOrders() async {
    final data = await _dio.get('/operations/orders/active') as List;
    return data
        .whereType<Map>()
        .map((m) => WaiterOrderModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<WaiterOrderModel> createOrder(Map<String, dynamic> payload) async {
    final data = await _dio.post('/operations/orders/pos', data: payload);
    return WaiterOrderModel.fromJson(Map<String, dynamic>.from(data as Map));
  }

  Future<WaiterOrderModel> updateOrderStatus(
    String orderId,
    String status,
  ) async {
    final data = await _dio.patch(
      '/operations/orders/$orderId/status',
      data: {'status': status},
    );
    return WaiterOrderModel.fromJson(Map<String, dynamic>.from(data as Map));
  }

  Future<WaiterTableModel> updateTableStatus(
    String tableId,
    String status,
  ) async {
    final data = await _dio.patch(
      '/operations/tables/$tableId/status',
      data: {'status': status},
    );
    return WaiterTableModel.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
