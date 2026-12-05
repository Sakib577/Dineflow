import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import '../constants/api_constants.dart';

class SocketService {
  io.Socket? _socket;
  bool _isConnected = false;

  final _connectionController = StreamController<bool>.broadcast();
  final _orderNewController =
      StreamController<Map<String, dynamic>>.broadcast();
  final _orderUpdatedController =
      StreamController<Map<String, dynamic>>.broadcast();
  final _tableUpdatedController =
      StreamController<Map<String, dynamic>>.broadcast();
  final _menuAvailabilityController =
      StreamController<Map<String, dynamic>>.broadcast();

  bool get isConnected => _isConnected;
  Stream<bool> get onConnectionState => _connectionController.stream;
  Stream<Map<String, dynamic>> get onOrderNew => _orderNewController.stream;
  Stream<Map<String, dynamic>> get onOrderUpdated =>
      _orderUpdatedController.stream;
  Stream<Map<String, dynamic>> get onTableUpdated =>
      _tableUpdatedController.stream;
  Stream<Map<String, dynamic>> get onMenuAvailabilityChanged =>
      _menuAvailabilityController.stream;

  void connect(String accessToken) {
    disconnect();

    final socket = io.io(
      ApiConstants.socketUrl,
      io.OptionBuilder()
          .setTransports(['websocket', 'polling'])
          .setAuth({'token': 'Bearer $accessToken'})
          .enableReconnection()
          .setReconnectionDelay(1500)
          .build(),
    );

    socket.onConnect((_) {
      _isConnected = true;
      _connectionController.add(true);
    });

    socket.onDisconnect((_) {
      _isConnected = false;
      _connectionController.add(false);
    });

    socket.onConnectError((_) {
      _isConnected = false;
      _connectionController.add(false);
    });

    socket.on(ApiConstants.eventOrderNew, (data) {
      if (data is Map) {
        _orderNewController.add(Map<String, dynamic>.from(data));
      }
    });

    socket.on(ApiConstants.eventOrderUpdated, (data) {
      if (data is Map) {
        _orderUpdatedController.add(Map<String, dynamic>.from(data));
      }
    });

    socket.on(ApiConstants.eventTableUpdated, (data) {
      if (data is Map) {
        _tableUpdatedController.add(Map<String, dynamic>.from(data));
      }
    });

    socket.on(ApiConstants.eventMenuAvailabilityChanged, (data) {
      if (data is Map) {
        _menuAvailabilityController.add(Map<String, dynamic>.from(data));
      }
    });

    _socket = socket;
  }

  void disconnect() {
    _socket?.dispose();
    _socket = null;
    if (_isConnected) {
      _isConnected = false;
      _connectionController.add(false);
    }
  }

  void dispose() {
    disconnect();
    _connectionController.close();
    _orderNewController.close();
    _orderUpdatedController.close();
    _tableUpdatedController.close();
    _menuAvailabilityController.close();
  }
}

final socketServiceProvider = Provider<SocketService>((ref) {
  final service = SocketService();
  ref.onDispose(service.dispose);
  return service;
});
