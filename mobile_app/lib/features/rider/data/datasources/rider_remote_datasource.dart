import 'package:intl/intl.dart';
import '../../../../core/network/dio_client.dart';
import '../models/rider_models.dart';

class RiderRemoteDataSource {
  final DioClient _dio;
  const RiderRemoteDataSource(this._dio);

  Future<List<RiderDeliveryModel>> getActiveOrders() async {
    final data = await _dio.get('/operations/orders/active') as List;
    return data
        .whereType<Map>()
        .map((m) => RiderDeliveryModel.fromJson(Map<String, dynamic>.from(m)))
        .where((o) => o.orderType == 'DELIVERY')
        .toList();
  }

  Future<List<RiderDeliveryModel>> getTodayCompletedOrders() async {
    final today = DateFormat('yyyy-MM-dd').format(DateTime.now());
    final data = await _dio.get(
      '/operations/orders/history',
      queryParameters: {
        'date': today,
        'status': 'COMPLETED',
        'limit': 50,
      },
    ) as List;
    return data
        .whereType<Map>()
        .map((m) => RiderDeliveryModel.fromJson(Map<String, dynamic>.from(m)))
        .where((o) => o.orderType == 'DELIVERY')
        .toList();
  }

  Future<RiderDeliveryModel> assignRider(String orderId, String riderId) async {
    final data = await _dio.patch(
      '/operations/orders/$orderId/assign-rider',
      data: {'riderId': riderId},
    );
    return RiderDeliveryModel.fromJson(Map<String, dynamic>.from(data as Map));
  }

  Future<RiderDeliveryModel> verifyDelivery(String orderId, String otp) async {
    final data = await _dio.post(
      '/operations/orders/$orderId/verify-delivery',
      data: {'otp': otp},
    );
    return RiderDeliveryModel.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
