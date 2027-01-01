import 'package:flutter_test/flutter_test.dart';
import 'package:zarwinto_app/models/reward_account.dart';
import 'package:zarwinto_app/models/reward_transaction.dart';

void main() {
  group('RewardSummary', () {
    test('coinProgress clamps between 0 and coinsForReward', () {
      final summary = RewardSummary(
        account: RewardAccount(
          id: '1',
          userId: 'u1',
          currentCoinBalance: 150,
          totalCoinsEarned: 200,
          totalRewardsRedeemed: 0,
          activeCycleStart: DateTime(2026, 1, 1),
          activeCycleEnd: DateTime(2026, 4, 1),
          createdAt: DateTime(2026, 1, 1),
          updatedAt: DateTime(2026, 1, 1),
        ),
        coinsPerShoe: 20,
        coinsForReward: 100,
        cycleDays: 90,
        maxFreeShoeValue: 2000,
        campaignEnabled: true,
        pendingRedemptions: 0,
        transactions: [],
      );

      expect(summary.coinProgress, 100);
      expect(summary.progressPercent, 1.0);
      expect(summary.canRedeem, true);
    });

    test('canRedeem is false when coins are insufficient', () {
      final summary = RewardSummary(
        account: RewardAccount(
          id: '1',
          userId: 'u1',
          currentCoinBalance: 80,
          totalCoinsEarned: 80,
          totalRewardsRedeemed: 0,
          activeCycleStart: DateTime(2026, 1, 1),
          activeCycleEnd: DateTime(2026, 4, 1),
          createdAt: DateTime(2026, 1, 1),
          updatedAt: DateTime(2026, 1, 1),
        ),
        coinsPerShoe: 20,
        coinsForReward: 100,
        cycleDays: 90,
        maxFreeShoeValue: 2000,
        campaignEnabled: true,
        pendingRedemptions: 0,
        transactions: [],
      );

      expect(summary.canRedeem, false);
      expect(summary.coinsRemainingToReward, 20);
    });

    test('canRedeem is false when campaign is disabled', () {
      final summary = RewardSummary(
        account: RewardAccount(
          id: '1',
          userId: 'u1',
          currentCoinBalance: 150,
          totalCoinsEarned: 150,
          totalRewardsRedeemed: 0,
          activeCycleStart: DateTime(2026, 1, 1),
          activeCycleEnd: DateTime(2026, 4, 1),
          createdAt: DateTime(2026, 1, 1),
          updatedAt: DateTime(2026, 1, 1),
        ),
        coinsPerShoe: 20,
        coinsForReward: 100,
        cycleDays: 90,
        maxFreeShoeValue: 2000,
        campaignEnabled: false,
        pendingRedemptions: 0,
        transactions: [],
      );

      expect(summary.canRedeem, false);
    });

    test('shoesRemainingToReward calculates correctly', () {
      final summary = RewardSummary(
        account: RewardAccount(
          id: '1',
          userId: 'u1',
          currentCoinBalance: 80,
          totalCoinsEarned: 80,
          totalRewardsRedeemed: 0,
          activeCycleStart: DateTime(2026, 1, 1),
          activeCycleEnd: DateTime(2026, 4, 1),
          createdAt: DateTime(2026, 1, 1),
          updatedAt: DateTime(2026, 1, 1),
        ),
        coinsPerShoe: 20,
        coinsForReward: 100,
        cycleDays: 90,
        maxFreeShoeValue: 2000,
        campaignEnabled: true,
        pendingRedemptions: 0,
        transactions: [],
      );

      // 80 coins = 4 shoes purchased. Need 1 more shoe (20 coins) to reach 100.
      expect(summary.shoesRemainingToReward, 1);
    });

    test('fiveStepProgress tracks 5-step progress', () {
      final summary = RewardSummary(
        account: RewardAccount(
          id: '1',
          userId: 'u1',
          currentCoinBalance: 100,
          totalCoinsEarned: 100,
          totalRewardsRedeemed: 0,
          activeCycleStart: DateTime(2026, 1, 1),
          activeCycleEnd: DateTime(2026, 4, 1),
          createdAt: DateTime(2026, 1, 1),
          updatedAt: DateTime(2026, 1, 1),
        ),
        coinsPerShoe: 20,
        coinsForReward: 100,
        cycleDays: 90,
        maxFreeShoeValue: 2000,
        campaignEnabled: true,
        pendingRedemptions: 0,
        transactions: [],
      );

      expect(summary.fiveStepProgress, 5);
    });

    test('isCycleExpired detects expired cycles', () {
      final summary = RewardSummary(
        account: RewardAccount(
          id: '1',
          userId: 'u1',
          currentCoinBalance: 50,
          totalCoinsEarned: 50,
          totalRewardsRedeemed: 0,
          activeCycleStart: DateTime(2025, 1, 1),
          activeCycleEnd: DateTime(2025, 4, 1), // Past
          createdAt: DateTime(2025, 1, 1),
          updatedAt: DateTime(2025, 1, 1),
        ),
        coinsPerShoe: 20,
        coinsForReward: 100,
        cycleDays: 90,
        maxFreeShoeValue: 2000,
        campaignEnabled: true,
        pendingRedemptions: 0,
        transactions: [],
      );

      expect(summary.isCycleExpired, true);
    });
  });

  group('RewardTransaction', () {
    test('coinsDisplay formats positive correctly', () {
      final tx = RewardTransaction(
        id: '1',
        userId: 'u1',
        type: RewardTransactionType.earned,
        coins: 20,
        description: 'Earned coins',
        createdAt: DateTime(2026, 1, 1),
      );

      expect(tx.coinsDisplay, '+20');
      expect(tx.isPositive, true);
    });

    test('coinsDisplay formats negative correctly', () {
      final tx = RewardTransaction(
        id: '1',
        userId: 'u1',
        type: RewardTransactionType.reversed,
        coins: -20,
        description: 'Reversed coins',
        createdAt: DateTime(2026, 1, 1),
      );

      expect(tx.coinsDisplay, '-20');
      expect(tx.isPositive, false);
    });

    test('type fromString parses correctly', () {
      expect(RewardTransactionType.fromString('earned'), RewardTransactionType.earned);
      expect(RewardTransactionType.fromString('reversed'), RewardTransactionType.reversed);
      expect(RewardTransactionType.fromString('redeemed'), RewardTransactionType.redeemed);
      expect(RewardTransactionType.fromString('expired'), RewardTransactionType.expired);
      expect(RewardTransactionType.fromString('adjustment'), RewardTransactionType.adjustment);
      expect(RewardTransactionType.fromString('unknown_value'), RewardTransactionType.unknown);
    });
  });

  group('RewardRedemption', () {
    test('isAvailable when status is available and not expired', () {
      final r = RewardRedemption(
        id: '1',
        userId: 'u1',
        rewardCode: 'ZRW-ABC123',
        coinsSpent: 100,
        status: 'available',
        expiresAt: DateTime.now().add(const Duration(days: 7)),
        createdAt: DateTime.now(),
      );

      expect(r.isAvailable, true);
      expect(r.isRedeemed, false);
    });

    test('isRedeemed when status is redeemed', () {
      final r = RewardRedemption(
        id: '1',
        userId: 'u1',
        rewardCode: 'ZRW-ABC123',
        coinsSpent: 100,
        status: 'redeemed',
        expiresAt: DateTime.now().add(const Duration(days: 7)),
        createdAt: DateTime.now(),
      );

      expect(r.isRedeemed, true);
      expect(r.isAvailable, false);
    });

    test('isExpired when expiry date has passed', () {
      final r = RewardRedemption(
        id: '1',
        userId: 'u1',
        rewardCode: 'ZRW-ABC123',
        coinsSpent: 100,
        status: 'available',
        expiresAt: DateTime.now().subtract(const Duration(days: 1)),
        createdAt: DateTime.now().subtract(const Duration(days: 8)),
      );

      expect(r.isExpired, true);
      expect(r.isAvailable, false);
    });
  });
}