enum RewardTransactionType {
  earned,
  reversed,
  redeemed,
  expired,
  adjustment,
  unknown;

  static RewardTransactionType fromString(String value) {
    switch (value) {
      case 'earned':
        return RewardTransactionType.earned;
      case 'reversed':
        return RewardTransactionType.reversed;
      case 'redeemed':
        return RewardTransactionType.redeemed;
      case 'expired':
        return RewardTransactionType.expired;
      case 'adjustment':
        return RewardTransactionType.adjustment;
      default:
        return RewardTransactionType.unknown;
    }
  }

  String get displayName {
    switch (this) {
      case RewardTransactionType.earned:
        return 'Coins Earned';
      case RewardTransactionType.reversed:
        return 'Coins Reversed';
      case RewardTransactionType.redeemed:
        return 'Reward Redeemed';
      case RewardTransactionType.expired:
        return 'Coins Expired';
      case RewardTransactionType.adjustment:
        return 'Adjustment';
      case RewardTransactionType.unknown:
        return 'Other';
    }
  }

  bool get isPositive => this == RewardTransactionType.earned || this == RewardTransactionType.adjustment;
}

class RewardTransaction {
  const RewardTransaction({
    required this.id,
    required this.userId,
    required this.type,
    required this.coins,
    required this.description,
    required this.createdAt,
    this.orderId,
    this.orderItemId,
    this.metadata,
  });

  factory RewardTransaction.fromJson(Map<String, dynamic> json) =>
      RewardTransaction(
        id: json['id'] as String,
        userId: json['user_id'] as String? ?? '',
        type: RewardTransactionType.fromString(json['type'] as String? ?? json['transaction_type'] as String? ?? ''),
        coins: (json['coins'] as num?)?.toInt() ?? 0,
        description: json['description'] as String? ?? '',
        orderId: json['order_id'] as String?,
        orderItemId: json['order_item_id'] as String?,
        createdAt: DateTime.tryParse(json['created_at'] as String? ?? '') ?? DateTime.now(),
        metadata: json['metadata'] as Map<String, dynamic>?,
      );

  final String id;
  final String userId;
  final RewardTransactionType type;
  final int coins;
  final String description;
  final String? orderId;
  final String? orderItemId;
  final DateTime createdAt;
  final Map<String, dynamic>? metadata;

  String get formattedDate {
    return '${createdAt.day}/${createdAt.month}/${createdAt.year}';
  }

  String get coinsDisplay {
    final sign = coins >= 0 ? '+' : '';
    return '$sign$coins';
  }

  bool get isPositive => coins > 0;
}