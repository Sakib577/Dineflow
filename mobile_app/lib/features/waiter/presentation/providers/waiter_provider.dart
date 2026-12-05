import 'dart:async';
import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/realtime/socket_service.dart';
import '../../data/datasources/waiter_remote_datasource.dart';
import '../../data/repositories/waiter_repository_impl.dart';
import '../../domain/entities/waiter_entities.dart';
import '../../domain/repositories/waiter_repository.dart';
import '../../domain/usecases/waiter_usecases.dart';

class WaiterState {
  final bool loading;
  final bool submitting;
  final String? errorMessage;
  final String? statusMessage;
  final List<WaiterTableEntity> tables;
  final List<WaiterCategoryEntity> categories;
  final List<WaiterOrderEntity> activeOrders;
  final String selectedOrderType;
  final String? selectedTableId;
  final String selectedCategoryId;
  final String searchQuery;
  final List<WaiterCartLineEntity> cart;
  final String kitchenNotes;
  final String? lastReadyAlertOrder;

  const WaiterState({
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
    this.kitchenNotes = '',
    this.lastReadyAlertOrder,
  });

  List<WaiterOrderEntity> get readyOrders =>
      activeOrders.where((o) => o.status == 'READY').toList();

  double get cartSubtotal =>
      cart.fold<double>(0, (sum, line) => sum + line.lineTotal);

  WaiterOrderEntity? openOrderForTable(String tableId) {
    for (final o in activeOrders) {
      if (o.tableId == tableId &&
          o.orderType == 'DINE_IN' &&
          o.status != 'COMPLETED' &&
          o.status != 'CANCELLED') {
        return o;
      }
    }
    return null;
  }

  WaiterState copyWith({
    bool? loading,
    bool? submitting,
    String? errorMessage,
    bool clearError = false,
    String? statusMessage,
    bool clearStatus = false,
    List<WaiterTableEntity>? tables,
    List<WaiterCategoryEntity>? categories,
    List<WaiterOrderEntity>? activeOrders,
    String? selectedOrderType,
    String? selectedTableId,
    bool clearTable = false,
    String? selectedCategoryId,
    String? searchQuery,
    List<WaiterCartLineEntity>? cart,
    String? kitchenNotes,
    String? lastReadyAlertOrder,
    bool clearReadyAlert = false,
  }) {
    return WaiterState(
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
      kitchenNotes: kitchenNotes ?? this.kitchenNotes,
      lastReadyAlertOrder: clearReadyAlert
          ? null
          : (lastReadyAlertOrder ?? this.lastReadyAlertOrder),
    );
  }
}

class WaiterNotifier extends StateNotifier<WaiterState> {
  final LoadWaiterWorkspaceUseCase _loadWorkspace;
  final FireOrderToKitchenUseCase _fireOrder;
  final MarkOrderServedUseCase _markServed;
  final UpdateWaiterTableStatusUseCase _updateTable;
  final WaiterRepository _repo;
  final List<StreamSubscription<dynamic>> _subs = [];

  WaiterNotifier({
    required LoadWaiterWorkspaceUseCase loadWorkspace,
    required FireOrderToKitchenUseCase fireOrder,
    required MarkOrderServedUseCase markServed,
    required UpdateWaiterTableStatusUseCase updateTable,
    required WaiterRepository repo,
  })  : _loadWorkspace = loadWorkspace,
        _fireOrder = fireOrder,
        _markServed = markServed,
        _updateTable = updateTable,
        _repo = repo,
        super(const WaiterState()) {
    _listenRealtime();
    loadAll();
  }

  void _listenRealtime() {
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
          return WaiterCategoryEntity(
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
          state = state.copyWith(activeOrders: [...state.activeOrders, order]);
        }
      }),
    );

    _subs.add(
      _repo.onOrderUpdated.listen((order) {
        final prevOrder = state.activeOrders
            .where((o) => o.id == order.id)
            .cast<WaiterOrderEntity?>()
            .firstOrNull;
        final becameReady =
            order.status == 'READY' && prevOrder?.status != 'READY';

        if (order.status == 'COMPLETED' || order.status == 'CANCELLED') {
          state = state.copyWith(
            activeOrders:
                state.activeOrders.where((o) => o.id != order.id).toList(),
          );
          return;
        }

        final exists = state.activeOrders.any((o) => o.id == order.id);
        state = state.copyWith(
          activeOrders: exists
              ? state.activeOrders
                  .map((o) => o.id == order.id ? order : o)
                  .toList()
              : [...state.activeOrders, order],
          lastReadyAlertOrder:
              becameReady ? order.orderNumber : state.lastReadyAlertOrder,
        );
      }),
    );
  }

  Future<void> loadAll() async {
    state = state.copyWith(loading: true, clearError: true);
    try {
      final data = await _loadWorkspace();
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

  void clearReadyAlert() {
    state = state.copyWith(clearReadyAlert: true);
  }

  void selectTable(String tableId) {
    state = state.copyWith(
      selectedOrderType: 'DINE_IN',
      selectedTableId: tableId,
      clearError: true,
    );
  }

  void setOrderType(String orderType) {
    state = state.copyWith(selectedOrderType: orderType);
  }

  void selectCategory(String categoryId) {
    state = state.copyWith(selectedCategoryId: categoryId);
  }

  void setSearchQuery(String query) {
    state = state.copyWith(searchQuery: query);
  }

  void setKitchenNotes(String notes) {
    state = state.copyWith(kitchenNotes: notes);
  }

  void addToCart({
    required WaiterMenuItemEntity item,
    WaiterVariantEntity? variant,
    List<WaiterAddonEntity> addons = const [],
    String specialNotes = '',
    int quantity = 1,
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
      updated[idx] =
          updated[idx].copyWith(quantity: updated[idx].quantity + quantity);
      state = state.copyWith(cart: updated, clearStatus: true);
    } else {
      state = state.copyWith(
        cart: [
          ...state.cart,
          WaiterCartLineEntity(
            key: key,
            menuItem: item,
            quantity: quantity,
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

  Future<bool> fireToKitchen() async {
    if (state.cart.isEmpty) return false;
    if (state.selectedOrderType == 'DINE_IN' && state.selectedTableId == null) {
      state = state.copyWith(errorMessage: 'Select a dining table first.');
      return false;
    }

    state = state.copyWith(submitting: true, clearError: true, clearStatus: true);
    try {
      final existing =
          state.selectedOrderType == 'DINE_IN' && state.selectedTableId != null
              ? state.openOrderForTable(state.selectedTableId!)
              : null;

      final order = await _fireOrder(
        orderType: state.selectedOrderType,
        tableId:
            state.selectedOrderType == 'DINE_IN' ? state.selectedTableId : null,
        existingOrderId: existing?.id,
        kitchenNotes: state.kitchenNotes.trim(),
        items: state.cart,
      );

      state = state.copyWith(
        submitting: false,
        cart: [],
        kitchenNotes: '',
        statusMessage: 'Fired ${order.orderNumber} to kitchen.',
      );
      await loadAll();
      return true;
    } catch (e) {
      state = state.copyWith(submitting: false, errorMessage: e.toString());
      return false;
    }
  }

  Future<void> markServed(String orderId) async {
    try {
      final updated = await _markServed(orderId);
      state = state.copyWith(
        activeOrders: state.activeOrders
            .map((o) => o.id == orderId ? updated : o)
            .toList(),
        statusMessage: '${updated.orderNumber} marked as SERVED.',
      );
    } catch (e) {
      state = state.copyWith(errorMessage: e.toString());
    }
  }

  Future<void> markTableAvailable(String tableId) async {
    try {
      final updated = await _updateTable(tableId, 'AVAILABLE');
      state = state.copyWith(
        tables:
            state.tables.map((t) => t.id == tableId ? updated : t).toList(),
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

final waiterRepositoryProvider = Provider<WaiterRepository>((ref) {
  return WaiterRepositoryImpl(
    remote: WaiterRemoteDataSource(ref.watch(dioClientProvider)),
    socket: ref.watch(socketServiceProvider),
  );
});

final waiterProvider = StateNotifierProvider<WaiterNotifier, WaiterState>((ref) {
  final repo = ref.watch(waiterRepositoryProvider);
  return WaiterNotifier(
    loadWorkspace: LoadWaiterWorkspaceUseCase(repo),
    fireOrder: FireOrderToKitchenUseCase(repo),
    markServed: MarkOrderServedUseCase(repo),
    updateTable: UpdateWaiterTableStatusUseCase(repo),
    repo: repo,
  );
});
