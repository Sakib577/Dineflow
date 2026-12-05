import 'package:flutter_test/flutter_test.dart';
import 'package:dineflow_mobile/core/constants/api_constants.dart';

void main() {
  test('Mobile ApiConstants defaults are configured', () {
    expect(ApiConstants.apiBaseUrl, contains('4000'));
    expect(ApiConstants.socketUrl, contains('/realtime'));
  });
}
