import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../data/datasources/rider_remote_datasource.dart';
import '../../data/repositories/rider_repository_impl.dart';
import '../../domain/entities/rider_delivery.dart';
import '../../domain/repositories/rider_repository.dart';
import '../../domain/usecases/rider_usecases.dart';

class RiderState {
  final bool loading;
  final String? errorMessage;
  final List<RiderDeliveryEntity> activeDeliveries;
  final List<RiderDeliveryEntity> completedDeliveries;

  const RiderState({
    this.loading = true,
    this.errorMessage,
    this.activeDeliveries = const [],
    this.completedDeliveries = const [],
  });

  List<RiderDeliveryEntity> myAssignedOrders(String userId, String role) {
    return activeDeliveries
        .where(
          (o) =>
              o.status == 'OUT_FOR_DELIVERY' &&
              (o.riderId == userId || role == 'OWNER' || role == 'MANAGER'),
        )
        .toList();
  }

  List<RiderDeliveryEntity> get claimableReadyOrders => activeDeliveries
      .where((o) => o.status == 'READY' && o.riderId == null)
      .toList();

  List<RiderDeliveryEntity> myCompletedToday(String userId, String role) {
    return completedDeliveries
        .where((o) => o.riderId == userId || role == 'OWNER' || role == 'MANAGER')
        .toList();
  }

  double todayCashCollected(String userId, String role) {
    return myCompletedToday(userId, role)
        .where((o) => o.paymentMethod == 'CASH')
        .fold<double>(0, (sum, o) => sum + o.totalAmount);
  }

  RiderState copyWith({
    bool? loading,
    String? errorMessage,
    bool clearError = false,
    List<RiderDeliveryEntity>? activeDeliveries,
    List<RiderDeliveryEntity>? completedDeliveries,
  }) {
    return RiderState(
      loading: loading ?? this.loading,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      activeDeliveries: activeDeliveries ?? this.activeDeliveries,
      completedDeliveries: completedDeliveries ?? this.completedDeliveries,
    );
  }
}

class RiderNotifier extends StateNotifier<RiderState> {
  final LoadRiderDeliveriesUseCase _loadDeliveries;
  final ClaimDeliveryUseCase _claimDelivery;
  final VerifyDeliveryOtpUseCase _verifyOtp;
  final RiderRepository _repo;
  final String _userId;
  final String _role;
  final List<StreamSubscription<dynamic>> _subs = [];

  RiderNotifier({
    required LoadRiderDeliveriesUseCase loadDeliveries,
    required ClaimDeliveryUseCase claimDelivery,
    required VerifyDeliveryOtpUseCase verifyOtp,
    required RiderRepository repo,
    required String userId,
    required String role,
  })  : _loadDeliveries = loadDeliveries,
        _claimDelivery = claimDelivery,
        _verifyOtp = verifyOtp,
        _repo = repo,
        _userId = userId,
        _role = role,
        super(const RiderState()) {
    _listenRealtime();
    load();
  }

  List<RiderDeliveryEntity> get myAssignedOutForDelivery =>
      state.myAssignedOrders(_userId, _role);

  List<RiderDeliveryEntity> get readyToClaimDeliveries =>
      state.claimableReadyOrders;

  List<RiderDeliveryEntity> get myCompletedToday =>
      state.myCompletedToday(_userId, _role);

  double get todayCashCollected => state.todayCashCollected(_userId, _role);

  void _listenRealtime() {
    _subs.add(
      _repo.onOrderNew.listen((order) {
        final exists = state.activeDeliveries.any((o) => o.id == order.id);
        if (!exists) {
          state = state.copyWith(
            activeDeliveries: [...state.activeDeliveries, order],
          );
        }
      }),
    );

    _subs.add(
      _repo.onOrderUpdated.listen((order) {
        if (order.status == 'COMPLETED') {
          final existsCompleted =
              state.completedDeliveries.any((o) => o.id == order.id);
          state = state.copyWith(
            activeDeliveries:
                state.activeDeliveries.where((o) => o.id != order.id).toList(),
            completedDeliveries: existsCompleted
                ? state.completedDeliveries
                : [order, ...state.completedDeliveries],
          );
          return;
        }
        if (order.status == 'CANCELLED') {
          state = state.copyWith(
            activeDeliveries:
                state.activeDeliveries.where((o) => o.id != order.id).toList(),
          );
          return;
        }
        final exists = state.activeDeliveries.any((o) => o.id == order.id);
        state = state.copyWith(
          activeDeliveries: exists
              ? state.activeDeliveries
                  .map((o) => o.id == order.id ? order : o)
                  .toList()
              : [...state.activeDeliveries, order],
        );
      }),
    );
  }

  Future<void> load() async {
    state = state.copyWith(loading: true, clearError: true);
    try {
      final data = await _loadDeliveries();
      state = state.copyWith(
        loading: false,
        activeDeliveries: data.active,
        completedDeliveries: data.completed,
      );
    } catch (e) {
      state = state.copyWith(loading: false, errorMessage: e.toString());
    }
  }

  Future<void> claimOrder(String orderId) async {
    if (_userId.isEmpty) return;
    try {
      final updated = await _claimDelivery(orderId, _userId);
      state = state.copyWith(
        activeDeliveries: state.activeDeliveries
            .map((o) => o.id == orderId ? updated : o)
            .toList(),
      );
    } catch (e) {
      state = state.copyWith(errorMessage: e.toString());
    }
  }

  Future<void> verifyOtp(String orderId, String otp) async {
    final completed = await _verifyOtp(orderId, otp);
    state = state.copyWith(
      activeDeliveries:
          state.activeDeliveries.where((o) => o.id != orderId).toList(),
      completedDeliveries: [completed, ...state.completedDeliveries],
    );
  }

  @override
  void dispose() {
    for (final s in _subs) {
      s.cancel();
    }
    super.dispose();
  }
}

final riderRepositoryProvider = Provider<RiderRepository>((ref) {
  return RiderRepositoryImpl(
    remote: RiderRemoteDataSource(ref.watch(dioClientProvider)),
    socket: ref.watch(socketServiceProvider),
  );
});

final riderProvider = StateNotifierProvider<RiderNotifier, RiderState>((ref) {
  final session = ref.watch(authProvider).session;
  final repo = ref.watch(riderRepositoryProvider);
  return RiderNotifier(
    loadDeliveries: LoadRiderDeliveriesUseCase(repo),
    claimDelivery: ClaimDeliveryUseCase(repo),
    verifyOtp: VerifyDeliveryOtpUseCase(repo),
    repo: repo,
    userId: session?.user.id ?? '',
    role: session?.user.role ?? '',
  );
});
