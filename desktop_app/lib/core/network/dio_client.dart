import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../constants/api_constants.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;
  final String? errorCode;
  final bool isNetworkError;

  const ApiException({
    required this.message,
    this.statusCode,
    this.errorCode,
    this.isNetworkError = false,
  });

  @override
  String toString() => message;
}

class DioClient {
  late final Dio _dio;
  String? _accessToken;
  String? _refreshToken;
  void Function(String newAccessToken)? onTokenRefreshed;

  DioClient() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.apiBaseUrl,
        connectTimeout: const Duration(seconds: 8),
        receiveTimeout: const Duration(seconds: 12),
        headers: {'Content-Type': 'application/json'},
      ),
    );

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          if (_accessToken != null && _accessToken!.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $_accessToken';
          }
          handler.next(options);
        },
        onError: (error, handler) async {
          final status = error.response?.statusCode;
          final alreadyRetried = error.requestOptions.extra['retried'] == true;
          if (status == 401 &&
              !alreadyRetried &&
              _refreshToken != null &&
              _refreshToken!.isNotEmpty &&
              !error.requestOptions.path.contains('/auth/refresh')) {
            try {
              final refreshRes = await _dio.post(
                '/auth/refresh',
                data: {'refreshToken': _refreshToken},
              );
              final newAccess =
                  refreshRes.data?['data']?['accessToken'] as String?;
              if (newAccess != null && newAccess.isNotEmpty) {
                _accessToken = newAccess;
                onTokenRefreshed?.call(newAccess);
                error.requestOptions.extra['retried'] = true;
                error.requestOptions.headers['Authorization'] =
                    'Bearer $newAccess';
                final cloned = await _dio.fetch(error.requestOptions);
                return handler.resolve(cloned);
              }
            } catch (_) {
              // Fall through to original error
            }
          }
          handler.next(error);
        },
      ),
    );
  }

  void setTokens({String? accessToken, String? refreshToken}) {
    _accessToken = accessToken;
    _refreshToken = refreshToken;
  }

  void clearTokens() {
    _accessToken = null;
    _refreshToken = null;
  }

  String? get accessToken => _accessToken;

  Future<dynamic> get(
    String path, {
    Map<String, dynamic>? queryParameters,
  }) async {
    try {
      final response = await _dio.get(path, queryParameters: queryParameters);
      return _unwrap(response.data);
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  Future<dynamic> post(String path, {dynamic data}) async {
    try {
      final response = await _dio.post(path, data: data);
      return _unwrap(response.data);
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  Future<dynamic> patch(String path, {dynamic data}) async {
    try {
      final response = await _dio.patch(path, data: data);
      return _unwrap(response.data);
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  dynamic _unwrap(dynamic body) {
    if (body is Map<String, dynamic> && body.containsKey('data')) {
      return body['data'];
    }
    return body;
  }

  ApiException _mapDioError(DioException e) {
    final isNetwork = e.type == DioExceptionType.connectionError ||
        e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout ||
        e.type == DioExceptionType.sendTimeout;

    final data = e.response?.data;
    String message = 'Request failed';
    String? errorCode;
    if (data is Map<String, dynamic>) {
      message = (data['message'] ?? message).toString();
      errorCode = data['errorCode']?.toString();
    } else if (isNetwork) {
      message = 'Network connection unavailable';
    } else if (e.message != null) {
      message = e.message!;
    }

    return ApiException(
      message: message,
      statusCode: e.response?.statusCode,
      errorCode: errorCode,
      isNetworkError: isNetwork,
    );
  }
}

final dioClientProvider = Provider<DioClient>((ref) {
  return DioClient();
});
