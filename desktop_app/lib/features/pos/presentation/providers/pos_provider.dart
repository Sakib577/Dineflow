import 'dart:async';
import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/offline/hive_offline_queue_service.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../data/datasources/pos_remote_datasource.dart';
import '../../data/repositories/pos_repository_impl.dart';
import '../../domain/entities/pos_entities.dart';
import '../../domain/repositories/pos_repository.dart';
import '../../domain/usecases/pos_usecases.dart';

class PosState {
  final bool loading;
  final bool submitting;
  final String? errorMessage;
  final String? statusMessage;
  final List<PosTableEntity> tables;
  final List<PosCategoryEntity> categories;
  final List<ActiveOrderEntity> activeOrders;
  final String selectedOrderType;
  final String? selectedTableId;
  final String selectedCategoryId;
  final String searchQuery;
  final List<CartLineEntity> cart;
  final double discountAmount;
  final int offlineQueueCount;

  const PosState({
    this.loading = true,
    this.submitting = false,
    this.errorMessage,
    this.statusMessage,
    this.tables = const [],
    this.categories = const [],
    this.activeOrders = const [],
    this.selectedOrderType = 'DINE_IN',
    this.selectedTableId,
    this.selectedCategoryId = 'ALL',
    this.searchQuery = '',
    this.cart = const [],
    this.discountAmount = 0,
    this.offlineQueueCount = 0,
  });

  double get cartSubtotal =>
      cart.fold<double>(0, (sum, line) => sum + line.lineTotal);

  PosState copyWith({
    bool? loading,
    bool? submitting,
    String? errorMessage,
    bool clearError = false,
    String? statusMessage,
    bool clearStatus = false,
    List<PosTableEntity>? tables,
    List<PosCategoryEntity>? categories,
    List<ActiveOrderEntity>? activeOrders,
    String? selectedOrderType,
    String? selectedTableId,
    bool clearTable = false,
    String? selectedCategoryId,
    String? searchQuery,
    List<CartLineEntity>? cart,
    double? discountAmount,
    int? offlineQueueCount,
  }) {
    return PosState(
      loading: loading ?? this.loading,
      submitting: submitting ?? this.submitting,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      statusMessage: clearStatus ? null : (statusMessage ?? this.statusMessage),
      tables: tables ?? this.tables,
      categories: categories ?? this.categories,
      activeOrders: activeOrders ?? this.activeOrders,
      selectedOrderType: selectedOrderType ?? this.selectedOrderType,
      selectedTableId:
          clearTable ? null : (selectedTableId ?? this.selectedTableId),
      selectedCategoryId: selectedCategoryId ?? this.selectedCategoryId,
      searchQuery: searchQuery ?? this.searchQuery,
      cart: cart ?? this.cart,
      discountAmount: discountAmount ?? this.discountAmount,
      offlineQueueCount: offlineQueueCount ?? this.offlineQueueCount,
    );
  }
}

class PosNotifier extends StateNotifier<PosState> {
  final LoadPosDataUseCase _loadPosData;
  final SubmitPosOrderUseCase _submitOrder;
  final SettleCashUseCase _settleCash;
  final UpdateTableStatusUseCase _updateTableStatus;
  final SyncOfflineOrdersUseCase _syncOffline;
  final PosRepository _repo;

  final List<StreamSubscription<dynamic>> _subs = [];

  PosNotifier({
    required LoadPosDataUseCase loadPosData,
    required SubmitPosOrderUseCase submitOrder,
    required SettleCashUseCase settleCash,
    required UpdateTableStatusUseCase updateTableStatus,
    required SyncOfflineOrdersUseCase syncOffline,
    required PosRepository repo,
  })  : _loadPosData = loadPosData,
        _submitOrder = submitOrder,
        _settleCash = settleCash,
        _updateTableStatus = updateTableStatus,
        _syncOffline = syncOffline,
        _repo = repo,
        super(PosState(offlineQueueCount: repo.queuedOfflineCount)) {
    _listenStreams();
    loadAll();
  }

  void _listenStreams() {
    _subs.add(
      _repo.onTableUpdated.listen((updated) {
        state = state.copyWith(
          tables: state.tables
              .map((t) => t.id == updated.id ? updated : t)
              .toList(),
        );
      }),
    );

    _subs.add(
      _repo.onMenuAvailabilityChanged.listen((change) {
        final nextCats = state.categories.map((cat) {
          return PosCategoryEntity(
            id: cat.id,
            name: cat.name,
            sortOrder: cat.sortOrder,
            items: cat.items
                .map(
                  (it) => it.id == change.id
                      ? it.copyWith(isAvailable: change.isAvailable)
                      : it,
                )
                .toList(),
          );
        }).toList();
        state = state.copyWith(categories: nextCats);
      }),
    );

    _subs.add(
      _repo.onOrderNew.listen((order) {
        final exists = state.activeOrders.any((o) => o.id == order.id);
        if (!exists) {
          state = state.copyWith(
            activeOrders: [...state.activeOrders, order],
          );
        }
      }),
    );

    _subs.add(
      _repo.onOrderUpdated.listen((order) {
        if (order.status == 'COMPLETED' || order.status == 'CANCELLED') {
          state = state.copyWith(
            activeOrders:
                state.activeOrders.where((o) => o.id != order.id).toList(),
          );
        } else {
          final exists = state.activeOrders.any((o) => o.id == order.id);
          state = state.copyWith(
            activeOrders: exists
                ? state.activeOrders
                    .map((o) => o.id == order.id ? order : o)
                    .toList()
                : [...state.activeOrders, order],
          );
        }
      }),
    );

    _subs.add(
      _repo.onOfflineCountChanged.listen((count) {
        state = state.copyWith(offlineQueueCount: count);
      }),
    );

    _subs.add(
      _repo.onConnectionState.listen((connected) {
        if (connected && state.offlineQueueCount > 0) {
          flushOfflineQueue();
        }
      }),
    );
  }

  Future<void> loadAll() async {
    state = state.copyWith(loading: true, clearError: true);
    try {
      final data = await _loadPosData();
      state = state.copyWith(
        loading: false,
        tables: data.tables,
        categories: data.categories,
        activeOrders: data.activeOrders,
        selectedTableId: state.selectedTableId ??
            (data.tables.isNotEmpty ? data.tables.first.id : null),
      );
    } catch (e) {
      state = state.copyWith(loading: false, errorMessage: e.toString());
    }
  }

  void setOrderType(String orderType) {
    state = state.copyWith(selectedOrderType: orderType);
  }

  void selectTable(String tableId) {
    state = state.copyWith(
      selectedOrderType: 'DINE_IN',
      selectedTableId: tableId,
    );
  }

  void selectCategory(String categoryId) {
    state = state.copyWith(selectedCategoryId: categoryId);
  }

  void setSearchQuery(String query) {
    state = state.copyWith(searchQuery: query);
  }

  void setDiscount(double discount) {
    state = state.copyWith(discountAmount: discount < 0 ? 0 : discount);
  }

  void addToCart({
    required PosMenuItemEntity item,
    MenuVariantEntity? variant,
    List<MenuAddonEntity> addons = const [],
    String specialNotes = '',
  }) {
    final addonNames = addons.map((a) => a.name).toList()..sort();
    final key = jsonEncode({
      'id': item.id,
      'v': variant?.name ?? '',
      'a': addonNames,
      'n': specialNotes.trim(),
    });

    final idx = state.cart.indexWhere((c) => c.key == key);
    if (idx >= 0) {
      final updated = [...state.cart];
      updated[idx] = updated[idx].copyWith(quantity: updated[idx].quantity + 1);
      state = state.copyWith(cart: updated, clearStatus: true);
    } else {
      state = state.copyWith(
        cart: [
          ...state.cart,
          CartLineEntity(
            key: key,
            menuItem: item,
            quantity: 1,
            selectedVariant: variant,
            selectedAddons: addons,
            specialNotes: specialNotes.trim(),
          ),
        ],
        clearStatus: true,
      );
    }
  }

  void updateCartQty(String key, int delta) {
    final next = state.cart
        .map((c) => c.key == key ? c.copyWith(quantity: c.quantity + delta) : c)
        .where((c) => c.quantity > 0)
        .toList();
    state = state.copyWith(cart: next);
  }

  void clearCart() {
    state = state.copyWith(cart: [], discountAmount: 0);
  }

  Future<PosSubmitResult?> sendToKitchen({
    String? customerName,
    String? customerPhone,
    String? deliveryAddress,
    String? kitchenNotes,
  }) async {
    if (state.cart.isEmpty) return null;
    if (state.selectedOrderType == 'DINE_IN' && state.selectedTableId == null) {
      state = state.copyWith(
        errorMessage: 'Please select a dining table for Dine-In orders.',
      );
      return null;
    }

    state = state.copyWith(submitting: true, clearError: true, clearStatus: true);
    try {
      final result = await _submitOrder(
        orderType: state.selectedOrderType,
        tableId:
            state.selectedOrderType == 'DINE_IN' ? state.selectedTableId : null,
        discountAmount: state.discountAmount,
        customerName: customerName,
        customerPhone: customerPhone,
        deliveryAddress: deliveryAddress,
        kitchenNotes: kitchenNotes,
        items: state.cart,
      );

      clearCart();
      if (result.queuedOffline) {
        state = state.copyWith(
          submitting: false,
          statusMessage:
              'Offline mode: Order saved locally and will sync automatically.',
        );
      } else {
        state = state.copyWith(
          submitting: false,
          statusMessage:
              'Order ${result.order?.orderNumber ?? ''} sent to kitchen.',
        );
        await loadAll();
      }
      return result;
    } catch (e) {
      state = state.copyWith(submitting: false, errorMessage: e.toString());
      return null;
    }
  }

  Future<CashSettlementResult?> settleOrderCash({
    required String orderId,
    double? discountAmount,
    required double amountTendered,
  }) async {
    state = state.copyWith(submitting: true, clearError: true);
    try {
      final result = await _settleCash(
        orderId: orderId,
        discountAmount: discountAmount,
        amountTendered: amountTendered,
      );
      state = state.copyWith(
        submitting: false,
        statusMessage:
            'Settled ${result.order.orderNumber}. Change due: ${result.changeDue.toStringAsFixed(2)}',
      );
      await loadAll();
      return result;
    } catch (e) {
      state = state.copyWith(submitting: false, errorMessage: e.toString());
      return null;
    }
  }

  Future<void> markTableAvailable(String tableId) async {
    try {
      final updated =
          await _updateTableStatus(tableId: tableId, status: 'AVAILABLE');
      state = state.copyWith(
        tables:
            state.tables.map((t) => t.id == tableId ? updated : t).toList(),
      );
    } catch (e) {
      state = state.copyWith(errorMessage: e.toString());
    }
  }

  Future<void> flushOfflineQueue() async {
    try {
      final synced = await _syncOffline();
      if (synced > 0) {
        state = state.copyWith(
          statusMessage: 'Synced $synced offline order(s) to server.',
        );
        await loadAll();
      }
    } catch (_) {
      // Keep orders queued until next retry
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

final posRepositoryProvider = Provider<PosRepository>((ref) {
  return PosRepositoryImpl(
    remote: PosRemoteDataSource(ref.watch(dioClientProvider)),
    offlineQueue: ref.watch(offlineQueueServiceProvider),
    socket: ref.watch(socketServiceProvider),
  );
});

final posProvider = StateNotifierProvider<PosNotifier, PosState>((ref) {
  final repo = ref.watch(posRepositoryProvider);
  return PosNotifier(
    loadPosData: LoadPosDataUseCase(repo),
    submitOrder: SubmitPosOrderUseCase(repo),
    settleCash: SettleCashUseCase(repo),
    updateTableStatus: UpdateTableStatusUseCase(repo),
    syncOffline: SyncOfflineOrdersUseCase(repo),
    repo: repo,
  );
});
