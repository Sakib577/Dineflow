import 'dart:async';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../data/datasources/kds_remote_datasource.dart';
import '../../data/repositories/kds_repository_impl.dart';
import '../../domain/entities/kds_order.dart';
import '../../domain/repositories/kds_repository.dart';
import '../../domain/usecases/kds_usecases.dart';

class KdsState {
  final bool loading;
  final String? errorMessage;
  final List<KdsOrderEntity> orders;
  final Set<String> highlightedOrderIds;
  final String statusFilter;

  const KdsState({
    this.loading = true,
    this.errorMessage,
    this.orders = const [],
    this.highlightedOrderIds = const {},
    this.statusFilter = 'ALL',
  });

  KdsState copyWith({
    bool? loading,
    String? errorMessage,
    bool clearError = false,
    List<KdsOrderEntity>? orders,
    Set<String>? highlightedOrderIds,
    String? statusFilter,
  }) {
    return KdsState(
      loading: loading ?? this.loading,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      orders: orders ?? this.orders,
      highlightedOrderIds: highlightedOrderIds ?? this.highlightedOrderIds,
      statusFilter: statusFilter ?? this.statusFilter,
    );
  }
}

class KdsNotifier extends StateNotifier<KdsState> {
  final LoadActiveKdsOrdersUseCase _loadOrders;
  final AdvanceOrderStatusUseCase _advanceStatus;
  final ToggleDishPreparedUseCase _toggleDish;
  final KdsRepository _repo;

  final List<StreamSubscription<dynamic>> _subs = [];

  KdsNotifier({
    required LoadActiveKdsOrdersUseCase loadOrders,
    required AdvanceOrderStatusUseCase advanceStatus,
    required ToggleDishPreparedUseCase toggleDish,
    required KdsRepository repo,
  })  : _loadOrders = loadOrders,
        _advanceStatus = advanceStatus,
        _toggleDish = toggleDish,
        _repo = repo,
        super(const KdsState()) {
    _listenRealtime();
    load();
  }

  static const _kdsVisibleStatuses = {'PENDING', 'COOKING', 'READY'};

  void _listenRealtime() {
    _subs.add(
      _repo.onOrderNew.listen((order) {
        if (!_kdsVisibleStatuses.contains(order.status)) return;
        SystemSound.play(SystemSoundType.alert);

        final exists = state.orders.any((o) => o.id == order.id);
        final nextOrders = exists
            ? state.orders.map((o) => o.id == order.id ? order : o).toList()
            : [...state.orders, order];

        final nextHighlighted = {...state.highlightedOrderIds, order.id};
        state = state.copyWith(
          orders: nextOrders,
          highlightedOrderIds: nextHighlighted,
        );

        Future.delayed(const Duration(seconds: 6), () {
          if (!mounted) return;
          final trimmed = {...state.highlightedOrderIds}..remove(order.id);
          state = state.copyWith(highlightedOrderIds: trimmed);
        });
      }),
    );

    _subs.add(
      _repo.onOrderUpdated.listen((order) {
        if (!_kdsVisibleStatuses.contains(order.status)) {
          state = state.copyWith(
            orders: state.orders.where((o) => o.id != order.id).toList(),
          );
          return;
        }
        final exists = state.orders.any((o) => o.id == order.id);
        state = state.copyWith(
          orders: exists
              ? state.orders.map((o) => o.id == order.id ? order : o).toList()
              : [...state.orders, order],
        );
      }),
    );
  }

  Future<void> load() async {
    state = state.copyWith(loading: true, clearError: true);
    try {
      final all = await _loadOrders();
      final filtered =
          all.where((o) => _kdsVisibleStatuses.contains(o.status)).toList();
      state = state.copyWith(loading: false, orders: filtered);
    } catch (e) {
      state = state.copyWith(loading: false, errorMessage: e.toString());
    }
  }

  void setFilter(String filter) {
    state = state.copyWith(statusFilter: filter);
  }

  Future<void> advanceStatus(String orderId, String nextStatus) async {
    try {
      final updated = await _advanceStatus(orderId, nextStatus);
      if (!_kdsVisibleStatuses.contains(updated.status)) {
        state = state.copyWith(
          orders: state.orders.where((o) => o.id != orderId).toList(),
        );
      } else {
        state = state.copyWith(
          orders: state.orders
              .map((o) => o.id == orderId ? updated : o)
              .toList(),
        );
      }
    } catch (e) {
      state = state.copyWith(errorMessage: e.toString());
    }
  }

  Future<void> toggleDish(String orderId, String itemId) async {
    try {
      final updated = await _toggleDish(orderId, itemId);
      state = state.copyWith(
        orders:
            state.orders.map((o) => o.id == orderId ? updated : o).toList(),
      );
    } catch (e) {
      state = state.copyWith(errorMessage: e.toString());
    }
  }

  @override
  void dispose() {
    for (final s in _subs) {
      s.cancel();
    }
    super.dispose();
  }
}

final kdsRepositoryProvider = Provider<KdsRepository>((ref) {
  return KdsRepositoryImpl(
    remote: KdsRemoteDataSource(ref.watch(dioClientProvider)),
    socket: ref.watch(socketServiceProvider),
  );
});

final kdsProvider = StateNotifierProvider<KdsNotifier, KdsState>((ref) {
  final repo = ref.watch(kdsRepositoryProvider);
  return KdsNotifier(
    loadOrders: LoadActiveKdsOrdersUseCase(repo),
    advanceStatus: AdvanceOrderStatusUseCase(repo),
    toggleDish: ToggleDishPreparedUseCase(repo),
    repo: repo,
  );
});
