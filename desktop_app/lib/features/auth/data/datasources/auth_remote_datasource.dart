import '../../../../core/network/dio_client.dart';
import '../models/auth_session_model.dart';

class AuthRemoteDataSource {
  final DioClient _dio;

  const AuthRemoteDataSource(this._dio);

  Future<AuthSessionModel> login({
    required String email,
    required String password,
  }) async {
    final data = await _dio.post(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    return AuthSessionModel.fromLoginJson(
      Map<String, dynamic>.from(data as Map),
    );
  }

  Future<AuthSessionModel> getMe({
    required String accessToken,
    required String refreshToken,
  }) async {
    final data = await _dio.get('/auth/me');
    final map = Map<String, dynamic>.from(data as Map);
    return AuthSessionModel(
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: UserModel.fromJson(Map<String, dynamic>.from(map['user'] as Map)),
      restaurant: map['restaurant'] is Map
          ? RestaurantModel.fromJson(
              Map<String, dynamic>.from(map['restaurant'] as Map),
            )
          : null,
    );
  }
}
