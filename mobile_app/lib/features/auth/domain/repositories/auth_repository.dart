import '../entities/auth_session.dart';

abstract class AuthRepository {
  Future<AuthSessionEntity> login({
    required String email,
    required String password,
  });

  Future<AuthSessionEntity?> restoreSession();

  Future<void> logout();
}
