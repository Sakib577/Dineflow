import '../../../../core/network/dio_client.dart';
import '../models/kds_models.dart';

class KdsRemoteDataSource {
  final DioClient _dio;
  const KdsRemoteDataSource(this._dio);

  Future<List<KdsOrderModel>> getActiveOrders() async {
    final data = await _dio.get('/operations/orders/active') as List;
    return data
        .whereType<Map>()
        .map((m) => KdsOrderModel.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  Future<KdsOrderModel> updateOrderStatus(
    String orderId,
    String nextStatus,
  ) async {
    final data = await _dio.patch(
      '/operations/orders/$orderId/status',
      data: {'status': nextStatus},
    );
    return KdsOrderModel.fromJson(Map<String, dynamic>.from(data as Map));
  }

  Future<KdsOrderModel> toggleDishPrepared(
    String orderId,
    String itemId,
  ) async {
    final data = await _dio.patch(
      '/operations/orders/$orderId/items/$itemId/toggle-prepared',
    );
    return KdsOrderModel.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
