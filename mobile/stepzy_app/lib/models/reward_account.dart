import 'reward_transaction.dart';

class RewardAccount {
  const RewardAccount({
    required this.id,
    required this.userId,
    required this.currentCoinBalance,
    required this.totalCoinsEarned,
    required this.totalRewardsRedeemed,
    required this.createdAt,
    required this.updatedAt,
    this.activeCycleStart,
    this.activeCycleEnd,
  });

  factory RewardAccount.fromJson(Map<String, dynamic> json) => RewardAccount(
    id: json['id'] as String,
    userId: json['user_id'] as String,
    currentCoinBalance: (json['current_coin_balance'] as num?)?.toInt() ?? 0,
    totalCoinsEarned: (json['total_coins_earned'] as num?)?.toInt() ?? 0,
    totalRewardsRedeemed: (json['total_rewards_redeemed'] as num?)?.toInt() ?? 0,
    activeCycleStart: json['active_cycle_start'] != null
        ? DateTime.tryParse(json['active_cycle_start'] as String)
        : null,
    activeCycleEnd: json['active_cycle_end'] != null
        ? DateTime.tryParse(json['active_cycle_end'] as String)
        : null,
    createdAt: DateTime.tryParse(json['created_at'] as String? ?? '') ?? DateTime.now(),
    updatedAt: DateTime.tryParse(json['updated_at'] as String? ?? '') ?? DateTime.now(),
  );

  final String id;
  final String userId;
  final int currentCoinBalance;
  final int totalCoinsEarned;
  final int totalRewardsRedeemed;
  final DateTime? activeCycleStart;
  final DateTime? activeCycleEnd;
  final DateTime createdAt;
  final DateTime updatedAt;
}

class RewardSummary {
  const RewardSummary({
    required this.account,
    required this.coinsPerShoe,
    required this.coinsForReward,
    required this.cycleDays,
    required this.maxFreeShoeValue,
    required this.campaignEnabled,
    required this.pendingRedemptions,
    required this.transactions,
  });

  factory RewardSummary.fromJson(Map<String, dynamic> json) {
    final txList = (json['transactions'] as List<dynamic>?) ?? [];
    return RewardSummary(
      account: RewardAccount.fromJson(json),
      coinsPerShoe: (json['coins_per_shoe'] as num?)?.toInt() ?? 20,
      coinsForReward: (json['coins_for_reward'] as num?)?.toInt() ?? 100,
      cycleDays: 90,
      maxFreeShoeValue: (json['max_free_shoe_value'] as num?)?.toDouble() ?? 2000.0,
      campaignEnabled: json['campaign_enabled'] as bool? ?? true,
      pendingRedemptions: (json['pending_redemptions'] as num?)?.toInt() ?? 0,
      transactions: txList
          .map((t) => RewardTransaction.fromJson(t as Map<String, dynamic>))
          .toList(),
    );
  }

  final RewardAccount account;
  final int coinsPerShoe;
  final int coinsForReward;
  final int cycleDays;
  final double maxFreeShoeValue;
  final bool campaignEnabled;
  final int pendingRedemptions;
  final List<RewardTransaction> transactions;

  int get coinProgress => account.currentCoinBalance.clamp(0, coinsForReward);
  double get progressPercent =>
      coinsForReward > 0 ? (coinProgress / coinsForReward).clamp(0.0, 1.0) : 0.0;

  /// Number of eligible shoes purchased in current cycle.
  int get shoesPurchased {
    if (coinsPerShoe <= 0) return 0;
    return account.totalCoinsEarned ~/ coinsPerShoe;
  }

  /// Shoes remaining until next reward unlock.
  int get shoesRemainingToReward {
    final remainder = account.currentCoinBalance % coinsForReward;
    if (coinsPerShoe <= 0) return 0;
    return (coinsForReward - remainder) ~/ coinsPerShoe;
  }

  /// Coins remaining until next reward unlock.
  int get coinsRemainingToReward => coinsForReward - coinProgress;

  bool get canRedeem =>
      campaignEnabled && account.currentCoinBalance >= coinsForReward;

  /// Whether the cycle has expired (needs refresh).
  bool get isCycleExpired =>
      account.activeCycleEnd != null &&
      account.activeCycleEnd!.isBefore(DateTime.now());

  String get cycleEndDisplay {
    final end = account.activeCycleEnd;
    if (end == null) return 'No active cycle';
    return '${end.day}/${end.month}/${end.year}';
  }

  String get cycleStartDisplay {
    final start = account.activeCycleStart;
    if (start == null) return 'No active cycle';
    return '${start.day}/${start.month}/${start.year}';
  }

  /// Five-step progress (each step = coinsPerShoe).
  int get fiveStepProgress {
    if (coinsPerShoe <= 0) return 0;
    return (account.currentCoinBalance / coinsPerShoe).floor().clamp(0, 5);
  }
}

class RewardRedemption {
  const RewardRedemption({
    required this.id,
    required this.userId,
    required this.rewardCode,
    required this.coinsSpent,
    required this.status,
    required this.expiresAt,
    required this.createdAt,
    this.freeProductId,
    this.relatedOrderId,
    this.redeemedAt,
  });

  factory RewardRedemption.fromJson(Map<String, dynamic> json) =>
      RewardRedemption(
        id: json['id'] as String,
        userId: json['user_id'] as String,
        rewardCode: json['reward_code'] as String? ?? '',
        coinsSpent: (json['coins_spent'] as num?)?.toInt() ?? 100,
        freeProductId: json['free_product_id'] as String?,
        relatedOrderId: json['related_order_id'] as String?,
        status: json['status'] as String? ?? 'available',
        expiresAt: DateTime.tryParse(json['expires_at'] as String? ?? '') ??
            DateTime.now(),
        redeemedAt: json['redeemed_at'] != null
            ? DateTime.tryParse(json['redeemed_at'] as String)
            : null,
        createdAt: DateTime.tryParse(json['created_at'] as String? ?? '') ??
            DateTime.now(),
      );

  final String id;
  final String userId;
  final String rewardCode;
  final int coinsSpent;
  final String? freeProductId;
  final String? relatedOrderId;
  final String status;
  final DateTime expiresAt;
  final DateTime? redeemedAt;
  final DateTime createdAt;

  bool get isAvailable => status == 'available' && expiresAt.isAfter(DateTime.now());
  bool get isRedeemed => status == 'redeemed';
  bool get isExpired => status == 'expired' || (!isAvailable && !isRedeemed);
}

class RewardSettings {
  const RewardSettings({
    required this.coinsPerShoe,
    required this.coinsForReward,
    required this.cycleDays,
    required this.maxFreeShoeValue,
    required this.returnWindowDays,
    required this.campaignEnabled,
    required this.rewardValidDays,
    this.eligibleCategories = const [],
  });

  factory RewardSettings.fromJson(Map<String, dynamic> json) => RewardSettings(
    coinsPerShoe: (json['coins_per_shoe'] as num?)?.toInt() ?? 20,
    coinsForReward: (json['coins_for_reward'] as num?)?.toInt() ?? 100,
    cycleDays: (json['cycle_days'] as num?)?.toInt() ?? 90,
    maxFreeShoeValue: (json['max_free_shoe_value'] as num?)?.toDouble() ?? 2000.0,
    returnWindowDays: (json['return_window_days'] as num?)?.toInt() ?? 7,
    campaignEnabled: json['campaign_enabled'] as bool? ?? true,
    rewardValidDays: (json['reward_valid_days'] as num?)?.toInt() ?? 7,
    eligibleCategories: (json['eligible_categories'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList() ??
        const [],
  );

  final int coinsPerShoe;
  final int coinsForReward;
  final int cycleDays;
  final double maxFreeShoeValue;
  final int returnWindowDays;
  final bool campaignEnabled;
  final int rewardValidDays;
  final List<String> eligibleCategories;
}