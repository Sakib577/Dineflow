import '../entities/rider_delivery.dart';
import '../repositories/rider_repository.dart';

class LoadRiderDeliveriesUseCase {
  final RiderRepository _repo;
  const LoadRiderDeliveriesUseCase(this._repo);

  Future<
      ({
        List<RiderDeliveryEntity> active,
        List<RiderDeliveryEntity> completed,
      })> call() async {
    final results = await Future.wait([
      _repo.getActiveDeliveries(),
      _repo.getTodayCompletedDeliveries(),
    ]);
    return (active: results[0], completed: results[1]);
  }
}

class ClaimDeliveryUseCase {
  final RiderRepository _repo;
  const ClaimDeliveryUseCase(this._repo);

  Future<RiderDeliveryEntity> call(String orderId, String riderId) {
    return _repo.claimDelivery(orderId, riderId);
  }
}

class VerifyDeliveryOtpUseCase {
  final RiderRepository _repo;
  const VerifyDeliveryOtpUseCase(this._repo);

  Future<RiderDeliveryEntity> call(String orderId, String otp) {
    return _repo.verifyDeliveryOtp(orderId, otp);
  }
}
