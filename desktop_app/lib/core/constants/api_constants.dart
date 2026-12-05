class ApiConstants {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://dineflow-i16d.onrender.com/api',
  );

  static const String socketUrl = String.fromEnvironment(
    'SOCKET_URL',
    defaultValue: 'https://dineflow-i16d.onrender.com/realtime',
  );

  // Socket.io Events
  static const String eventOrderNew = 'order:new';
  static const String eventOrderUpdated = 'order:updated';
  static const String eventTableUpdated = 'table:updated';
  static const String eventMenuAvailabilityChanged =
      'menu:availability_changed';

  // Hive Box Names
  static const String authBoxName = 'auth_session';
  static const String offlineOrdersBoxName = 'offline_pos_orders';
}
