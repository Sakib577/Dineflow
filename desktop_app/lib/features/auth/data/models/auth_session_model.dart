import '../../domain/entities/auth_session.dart';

class UserModel extends UserEntity {
  const UserModel({
    required super.id,
    super.restaurantId,
    required super.name,
    required super.email,
    required super.role,
    required super.isActive,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'].toString(),
      restaurantId: json['restaurantId']?.toString(),
      name: (json['name'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      role: (json['role'] ?? 'CASHIER').toString(),
      isActive: json['isActive'] != false,
    );
  }
}

class RestaurantModel extends RestaurantEntity {
  const RestaurantModel({
    required super.id,
    required super.name,
    required super.slug,
    required super.address,
    required super.phone,
    required super.currencySymbol,
    required super.vatPercentage,
    required super.defaultDeliveryFee,
    required super.subscriptionStatus,
  });

  factory RestaurantModel.fromJson(Map<String, dynamic> json) {
    return RestaurantModel(
      id: json['id'].toString(),
      name: (json['name'] ?? '').toString(),
      slug: (json['slug'] ?? '').toString(),
      address: (json['address'] ?? '').toString(),
      phone: (json['phone'] ?? '').toString(),
      currencySymbol: (json['currencySymbol'] ?? '৳').toString(),
      vatPercentage: double.tryParse(json['vatPercentage'].toString()) ?? 5.0,
      defaultDeliveryFee:
          double.tryParse(json['defaultDeliveryFee'].toString()) ?? 60.0,
      subscriptionStatus: (json['subscriptionStatus'] ?? 'ACTIVE').toString(),
    );
  }
}

class AuthSessionModel extends AuthSessionEntity {
  const AuthSessionModel({
    required super.accessToken,
    required super.refreshToken,
    required super.user,
    super.restaurant,
  });

  factory AuthSessionModel.fromLoginJson(Map<String, dynamic> json) {
    return AuthSessionModel(
      accessToken: (json['accessToken'] ?? '').toString(),
      refreshToken: (json['refreshToken'] ?? '').toString(),
      user: UserModel.fromJson(
        Map<String, dynamic>.from(json['user'] as Map),
      ),
      restaurant: json['restaurant'] is Map
          ? RestaurantModel.fromJson(
              Map<String, dynamic>.from(json['restaurant'] as Map),
            )
          : null,
    );
  }
}
