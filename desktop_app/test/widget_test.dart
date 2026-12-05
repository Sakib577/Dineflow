import 'package:flutter_test/flutter_test.dart';
import 'package:dineflow_desktop/core/constants/api_constants.dart';

void main() {
  test('ApiConstants defaults are configured', () {
    expect(ApiConstants.apiBaseUrl, contains('https://dineflow-i16d.onrender.com/api'));
    expect(ApiConstants.socketUrl, contains('/realtime'));
  });
}
