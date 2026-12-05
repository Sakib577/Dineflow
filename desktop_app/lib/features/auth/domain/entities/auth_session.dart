class UserEntity {
  final String id;
  final String? restaurantId;
  final String name;
  final String email;
  final String role;
  final bool isActive;

  const UserEntity({
    required this.id,
    this.restaurantId,
    required this.name,
    required this.email,
    required this.role,
    required this.isActive,
  });
}

class RestaurantEntity {
  final String id;
  final String name;
  final String slug;
  final String address;
  final String phone;
  final String currencySymbol;
  final double vatPercentage;
  final double defaultDeliveryFee;
  final String subscriptionStatus;

  const RestaurantEntity({
    required this.id,
    required this.name,
    required this.slug,
    required this.address,
    required this.phone,
    required this.currencySymbol,
    required this.vatPercentage,
    required this.defaultDeliveryFee,
    required this.subscriptionStatus,
  });
}

class AuthSessionEntity {
  final String accessToken;
  final String refreshToken;
  final UserEntity user;
  final RestaurantEntity? restaurant;

  const AuthSessionEntity({
    required this.accessToken,
    required this.refreshToken,
    required this.user,
    this.restaurant,
  });
}
