import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../data/datasources/auth_local_datasource.dart';
import '../../data/datasources/auth_remote_datasource.dart';
import '../../data/repositories/auth_repository_impl.dart';
import '../../domain/entities/auth_session.dart';
import '../../domain/repositories/auth_repository.dart';
import '../../domain/usecases/auth_usecases.dart';

class AuthState {
  final bool initializing;
  final bool loading;
  final AuthSessionEntity? session;
  final String? errorMessage;

  const AuthState({
    this.initializing = true,
    this.loading = false,
    this.session,
    this.errorMessage,
  });

  AuthState copyWith({
    bool? initializing,
    bool? loading,
    AuthSessionEntity? session,
    bool clearSession = false,
    String? errorMessage,
  }) {
    return AuthState(
      initializing: initializing ?? this.initializing,
      loading: loading ?? this.loading,
      session: clearSession ? null : (session ?? this.session),
      errorMessage: errorMessage,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final LoginUseCase _loginUseCase;
  final RestoreSessionUseCase _restoreSessionUseCase;
  final LogoutUseCase _logoutUseCase;

  AuthNotifier({
    required LoginUseCase loginUseCase,
    required RestoreSessionUseCase restoreSessionUseCase,
    required LogoutUseCase logoutUseCase,
  })  : _loginUseCase = loginUseCase,
        _restoreSessionUseCase = restoreSessionUseCase,
        _logoutUseCase = logoutUseCase,
        super(const AuthState()) {
    restore();
  }

  Future<void> restore() async {
    state = state.copyWith(initializing: true, errorMessage: null);
    final session = await _restoreSessionUseCase();
    state = state.copyWith(
      initializing: false,
      session: session,
      clearSession: session == null,
    );
  }

  Future<void> login(String email, String password) async {
    state = state.copyWith(loading: true, errorMessage: null);
    try {
      final session = await _loginUseCase(email: email, password: password);
      if (session.user.role == 'SUPER_ADMIN' ||
          session.user.role == 'WAITER' ||
          session.user.role == 'RIDER') {
        await _logoutUseCase();
        state = state.copyWith(
          loading: false,
          clearSession: true,
          errorMessage:
              'Desktop terminal is for Cashier, Chef, Manager, or Owner accounts.',
        );
        return;
      }
      state = state.copyWith(
        loading: false,
        session: session,
        errorMessage: null,
      );
    } catch (e) {
      state = state.copyWith(
        loading: false,
        errorMessage: e.toString(),
      );
    }
  }

  Future<void> logout() async {
    await _logoutUseCase();
    state = const AuthState(initializing: false);
  }
}

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepositoryImpl(
    remote: AuthRemoteDataSource(ref.watch(dioClientProvider)),
    local: AuthLocalDataSource(),
    dio: ref.watch(dioClientProvider),
    socket: ref.watch(socketServiceProvider),
  );
});

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  final repo = ref.watch(authRepositoryProvider);
  return AuthNotifier(
    loginUseCase: LoginUseCase(repo),
    restoreSessionUseCase: RestoreSessionUseCase(repo),
    logoutUseCase: LogoutUseCase(repo),
  );
});

final socketConnectedProvider = StreamProvider<bool>((ref) {
  final socket = ref.watch(socketServiceProvider);
  return socket.onConnectionState;
});
