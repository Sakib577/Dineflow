import 'dart:async';
import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive_flutter/hive_flutter.dart';
import '../constants/api_constants.dart';

class HiveOfflineQueueService {
  final _countController = StreamController<int>.broadcast();

  Box<String> get _box => Hive.box<String>(ApiConstants.offlineOrdersBoxName);

  int get count => _box.length;

  Stream<int> get onCountChanged => _countController.stream;

  Future<void> enqueueOrder(Map<String, dynamic> orderPayload) async {
    final uuid = orderPayload['offlineClientUuid'] as String;
    await _box.put(uuid, jsonEncode(orderPayload));
    _countController.add(_box.length);
  }

  List<Map<String, dynamic>> getQueuedOrders() {
    return _box.values
        .map((raw) => Map<String, dynamic>.from(jsonDecode(raw) as Map))
        .toList();
  }

  Future<void> removeOrder(String offlineClientUuid) async {
    await _box.delete(offlineClientUuid);
    _countController.add(_box.length);
  }

  Future<int> flushQueue(
    Future<List<Map<String, dynamic>>> Function(
      List<Map<String, dynamic>> orders,
    ) syncFn,
  ) async {
    final queued = getQueuedOrders();
    if (queued.isEmpty) return 0;

    final results = await syncFn(queued);
    var syncedCount = 0;

    for (final res in results) {
      final status = res['status']?.toString();
      final uuid = res['offlineClientUuid']?.toString();
      if (uuid != null &&
          (status == 'SYNCED' || status == 'DUPLICATE_SKIPPED')) {
        await _box.delete(uuid);
        syncedCount++;
      }
    }

    _countController.add(_box.length);
    return syncedCount;
  }

  void dispose() {
    _countController.close();
  }
}

final offlineQueueServiceProvider = Provider<HiveOfflineQueueService>((ref) {
  final service = HiveOfflineQueueService();
  ref.onDispose(service.dispose);
  return service;
});
