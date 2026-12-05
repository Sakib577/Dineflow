import '../../../../core/network/dio_client.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../domain/entities/auth_session.dart';
import '../../domain/repositories/auth_repository.dart';
import '../datasources/auth_local_datasource.dart';
import '../datasources/auth_remote_datasource.dart';

class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource _remote;
  final AuthLocalDataSource _local;
  final DioClient _dio;
  final SocketService _socket;

  AuthRepositoryImpl({
    required AuthRemoteDataSource remote,
    required AuthLocalDataSource local,
    required DioClient dio,
    required SocketService socket,
  })  : _remote = remote,
        _local = local,
        _dio = dio,
        _socket = socket {
    _dio.onTokenRefreshed = (newToken) {
      _local.updateAccessToken(newToken);
      _socket.connect(newToken);
    };
  }

  @override
  Future<AuthSessionEntity> login({
    required String email,
    required String password,
  }) async {
    final session = await _remote.login(email: email, password: password);
    await _local.saveTokens(
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    );
    _dio.setTokens(
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    );
    _socket.connect(session.accessToken);
    return session;
  }

  @override
  Future<AuthSessionEntity?> restoreSession() async {
    final tokens = _local.readTokens();
    if (tokens == null) return null;

    _dio.setTokens(
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    );

    try {
      final session = await _remote.getMe(
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      );
      _socket.connect(session.accessToken);
      return session;
    } catch (_) {
      await logout();
      return null;
    }
  }

  @override
  Future<void> logout() async {
    _socket.disconnect();
    _dio.clearTokens();
    await _local.clearTokens();
  }
}
