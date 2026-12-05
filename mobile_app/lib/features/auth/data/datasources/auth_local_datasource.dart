import 'package:hive_flutter/hive_flutter.dart';
import '../../../../core/constants/api_constants.dart';

class AuthLocalDataSource {
  Box<String> get _box => Hive.box<String>(ApiConstants.authBoxName);

  Future<void> saveTokens({
    required String accessToken,
    required String refreshToken,
  }) async {
    await _box.put('accessToken', accessToken);
    await _box.put('refreshToken', refreshToken);
  }

  Future<void> updateAccessToken(String accessToken) async {
    await _box.put('accessToken', accessToken);
  }

  ({String accessToken, String refreshToken})? readTokens() {
    final access = _box.get('accessToken');
    final refresh = _box.get('refreshToken');
    if (access == null || access.isEmpty || refresh == null) {
      return null;
    }
    return (accessToken: access, refreshToken: refresh);
  }

  Future<void> clearTokens() async {
    await _box.delete('accessToken');
    await _box.delete('refreshToken');
  }
}
