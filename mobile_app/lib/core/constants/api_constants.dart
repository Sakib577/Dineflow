class ApiConstants {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://192.168.110.154:4000/api',
  );

  static const String socketUrl = String.fromEnvironment(
    'SOCKET_URL',
    defaultValue: 'http://192.168.110.154:4000/realtime',
  );

  static const String eventOrderNew = 'order:new';
  static const String eventOrderUpdated = 'order:updated';
  static const String eventTableUpdated = 'table:updated';
  static const String eventMenuAvailabilityChanged =
      'menu:availability_changed';

  static const String authBoxName = 'auth_session';
}
