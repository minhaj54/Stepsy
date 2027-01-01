import 'package:flutter/material.dart';
import 'package:hugeicons/hugeicons.dart';
import '../core/theme.dart';
import '../models/reward_account.dart';
import '../models/reward_transaction.dart';
import '../providers/zarwinto_store.dart';
import 'rewards_redeem_screen.dart';

class RewardsScreen extends StatefulWidget {
  const RewardsScreen({super.key});

  @override
  State<RewardsScreen> createState() => _RewardsScreenState();
}

class _RewardsScreenState extends State<RewardsScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _animController;
  late Animation<double> _coinAnim;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      duration: const Duration(milliseconds: 800),
      vsync: this,
    );
    _coinAnim = CurvedAnimation(
      parent: _animController,
      curve: Curves.easeOutBack,
    );
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final store = ZarwintoScope.of(context, listen: false);
      store.loadRewards();
    });
  }

  @override
  void dispose() {
    _animController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = ZarwintoScope.of(context);

    return Scaffold(
      backgroundColor: ZarwintoColors.background,
      appBar: AppBar(
        title: const Text(
          'Zarwinto Rewards',
          style: TextStyle(fontWeight: FontWeight.w800),
        ),
        backgroundColor: ZarwintoColors.background,
        foregroundColor: ZarwintoColors.foreground,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        actions: [
          IconButton(
            onPressed: store.loadingRewards ? null : store.refreshRewards,
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: store.loadingRewards
          ? const _RewardsShimmer()
          : store.rewardError != null
              ? _ErrorView(
                  message: store.rewardError!,
                  onRetry: store.refreshRewards,
                )
              : store.rewardSummary == null
                  ? _EmptyView(onRetry: store.refreshRewards)
                  : _RewardsContent(summary: store.rewardSummary!),
    );
  }
}

class _RewardsContent extends StatelessWidget {
  const _RewardsContent({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    final store = ZarwintoScope.of(context);
    return RefreshIndicator(
      color: ZarwintoColors.primary,
      onRefresh: store.refreshRewards,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(18, 12, 18, 120),
        children: [
          _CoinBalanceCard(summary: summary),
          const SizedBox(height: 16),
          _CycleCard(summary: summary),
          const SizedBox(height: 16),
          _FiveStepProgress(summary: summary),
          const SizedBox(height: 16),
          if (summary.canRedeem) ...[
            _RedeemCTA(summary: summary),
            const SizedBox(height: 16),
          ],
          _RewardConditions(summary: summary),
          const SizedBox(height: 16),
          _TransactionHistory(summary: summary),
        ],
      ),
    );
  }
}

class _CoinBalanceCard extends StatefulWidget {
  const _CoinBalanceCard({required this.summary});

  final RewardSummary summary;

  @override
  State<_CoinBalanceCard> createState() => _CoinBalanceCardState();
}

class _CoinBalanceCardState extends State<_CoinBalanceCard>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _fadeAnim;
  late Animation<double> _scaleAnim;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 600),
      vsync: this,
    );
    _fadeAnim = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOut),
    );
    _scaleAnim = Tween<double>(begin: 0.8, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOutBack),
    );
    _controller.forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final balance = widget.summary.account.currentCoinBalance;
    final progress = widget.summary.progressPercent;

    return FadeTransition(
      opacity: _fadeAnim,
      child: ScaleTransition(
        scale: _scaleAnim,
        child: Container(
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [ZarwintoColors.primary, ZarwintoColors.primaryDark],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: ZarwintoRadius.all24,
            boxShadow: [
              BoxShadow(
                color: ZarwintoColors.primary.withValues(alpha: 0.3),
                blurRadius: 20,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.2),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.stars_rounded, color: Colors.white, size: 16),
                        SizedBox(width: 6),
                        Text(
                          'Zarwinto Coins',
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.w700,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (widget.summary.canRedeem)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: ZarwintoColors.accent,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Text(
                        'FREE SHOE UNLOCKED!',
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w800,
                          fontSize: 10,
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 20),
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    '$balance',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 48,
                      fontWeight: FontWeight.w900,
                      letterSpacing: -1.5,
                      height: 1.0,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Text(
                      '/ ${widget.summary.coinsForReward}',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.7),
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: progress,
                  backgroundColor: Colors.white.withValues(alpha: 0.2),
                  valueColor: AlwaysStoppedAnimation<Color>(
                    widget.summary.canRedeem
                        ? ZarwintoColors.accent
                        : Colors.white,
                  ),
                  minHeight: 8,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                widget.summary.canRedeem
                    ? 'You have enough coins to unlock a free shoe!'
                    : '${widget.summary.coinsRemainingToReward} more coins to unlock a free shoe',
                style: TextStyle(
                  color: Colors.white.withValues(alpha: 0.9),
                  fontSize: 13,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CycleCard extends StatelessWidget {
  const _CycleCard({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: ZarwintoColors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const HugeIcon(
                    icon: HugeIcons.strokeRoundedCalendar03,
                    color: ZarwintoColors.primary,
                    size: 20,
                  ),
                ),
                const SizedBox(width: 12),
                const Text(
                  'Reward Cycle',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const Spacer(),
                if (summary.isCycleExpired)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: ZarwintoColors.warning.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Text(
                      'Expired',
                      style: TextStyle(
                        color: ZarwintoColors.warning,
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                Expanded(
                  child: _CycleInfo(
                    label: 'Started',
                    value: summary.cycleStartDisplay,
                    icon: Icons.play_arrow_rounded,
                  ),
                ),
                Container(
                  width: 20,
                  height: 1,
                  color: ZarwintoColors.border,
                ),
                Expanded(
                  child: _CycleInfo(
                    label: 'Expires',
                    value: summary.cycleEndDisplay,
                    icon: Icons.flag_rounded,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _CycleInfo extends StatelessWidget {
  const _CycleInfo({
    required this.label,
    required this.value,
    required this.icon,
  });

  final String label;
  final String value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(icon, size: 12, color: ZarwintoColors.muted),
            const SizedBox(width: 4),
            Text(
              label,
              style: const TextStyle(
                color: ZarwintoColors.muted,
                fontSize: 11,
              ),
            ),
          ],
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    );
  }
}

class _FiveStepProgress extends StatelessWidget {
  const _FiveStepProgress({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    final stepProgress = summary.fiveStepProgress;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                HugeIcon(
                  icon: HugeIcons.strokeRoundedShoppingBag01,
                  color: ZarwintoColors.primary,
                  size: 18,
                ),
                SizedBox(width: 8),
                Text(
                  'Purchase Progress',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                Spacer(),
                Text(
                  '5 shoes = 1 reward',
                  style: TextStyle(
                    color: ZarwintoColors.muted,
                    fontSize: 11,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: List.generate(5, (index) {
                final isFilled = index < stepProgress;
                final isNext = index == stepProgress;

                return Expanded(
                  child: Column(
                    children: [
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 300),
                        height: 36,
                        decoration: BoxDecoration(
                          color: isFilled
                              ? ZarwintoColors.primary
                              : isNext
                                  ? ZarwintoColors.primary.withValues(alpha: 0.15)
                                  : ZarwintoColors.background,
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(
                            color: isFilled
                                ? ZarwintoColors.primary
                                : isNext
                                    ? ZarwintoColors.primary.withValues(alpha: 0.4)
                                    : ZarwintoColors.border,
                            width: isNext ? 2 : 1,
                          ),
                        ),
                        child: Center(
                          child: isFilled
                              ? const Icon(
                                  Icons.check_rounded,
                                  color: Colors.white,
                                  size: 18,
                                )
                              : Text(
                                  '${(index + 1) * summary.coinsPerShoe}',
                                  style: TextStyle(
                                    color: isNext
                                        ? ZarwintoColors.primary
                                        : ZarwintoColors.muted,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                        ),
                      ),
                      if (index < 4)
                        Container(
                          height: 2,
                          margin: const EdgeInsets.symmetric(horizontal: 4),
                          color: isFilled
                              ? ZarwintoColors.primary
                              : ZarwintoColors.border,
                        ),
                    ],
                  ),
                );
              }),
            ),
            const SizedBox(height: 10),
            Text(
              summary.canRedeem
                  ? 'You\'ve completed all 5 steps! Redeem your reward below.'
                  : '${summary.shoesRemainingToReward} more eligible shoes to unlock your next reward',
              style: const TextStyle(
                color: ZarwintoColors.muted,
                fontSize: 12,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

class _RedeemCTA extends StatelessWidget {
  const _RedeemCTA({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [ZarwintoColors.accent, Color(0xFFEA580C)],
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
        ),
        borderRadius: ZarwintoRadius.all20,
        boxShadow: [
          BoxShadow(
            color: ZarwintoColors.accent.withValues(alpha: 0.3),
            blurRadius: 16,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () {
            Navigator.of(context).push(
              MaterialPageRoute(
                builder: (_) => const RewardsRedeemScreen(),
              ),
            );
          },
          borderRadius: ZarwintoRadius.all20,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            child: Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.25),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(
                    Icons.card_giftcard_rounded,
                    color: Colors.white,
                    size: 24,
                  ),
                ),
                const SizedBox(width: 16),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Free Shoe Unlocked!',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      SizedBox(height: 2),
                      Text(
                        'Tap to choose your free shoe',
                        style: TextStyle(
                          color: Colors.white70,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                const Icon(
                  Icons.arrow_forward_rounded,
                  color: Colors.white,
                  size: 22,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _RewardConditions extends StatelessWidget {
  const _RewardConditions({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                HugeIcon(
                  icon: HugeIcons.strokeRoundedInformationCircle,
                  color: ZarwintoColors.primary,
                  size: 18,
                ),
                SizedBox(width: 8),
                Text(
                  'How It Works',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            _ConditionRow(
              number: '1',
              title: 'Earn Coins',
              description:
                  'Earn ${summary.coinsPerShoe} coins for every eligible shoe delivered. Coins are added after the return window ends.',
              icon: Icons.monetization_on_rounded,
            ),
            const SizedBox(height: 10),
            _ConditionRow(
              number: '2',
              title: 'Unlock Rewards',
              description:
                  'Collect ${summary.coinsForReward} coins to unlock one free shoe reward.',
              icon: Icons.card_giftcard_rounded,
            ),
            const SizedBox(height: 10),
            _ConditionRow(
              number: '3',
              title: '90-Day Cycle',
              description:
                  'Your coins are valid for ${summary.cycleDays} days from your first eligible purchase. Unused coins expire at cycle end.',
              icon: Icons.schedule_rounded,
            ),
            const SizedBox(height: 10),
            _ConditionRow(
              number: '4',
              title: 'Free Shoe Limit',
              description:
                  'Free shoe rewards are valid for products up to \u{20B9}${summary.maxFreeShoeValue.toStringAsFixed(0)}. Higher-priced items are not eligible.',
              icon: Icons.price_check_rounded,
            ),
            const SizedBox(height: 10),
            _ConditionRow(
              number: '5',
              title: 'No Double Earning',
              description:
                  'Reward items themselves do not earn coins. Each order item can only earn coins once.',
              icon: Icons.verified_rounded,
            ),
          ],
        ),
      ),
    );
  }
}

class _ConditionRow extends StatelessWidget {
  const _ConditionRow({
    required this.number,
    required this.title,
    required this.description,
    required this.icon,
  });

  final String number;
  final String title;
  final String description;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 28,
          height: 28,
          decoration: BoxDecoration(
            color: ZarwintoColors.primary.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Center(
            child: Text(
              number,
              style: const TextStyle(
                color: ZarwintoColors.primary,
                fontWeight: FontWeight.w800,
                fontSize: 12,
              ),
            ),
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(icon, size: 14, color: ZarwintoColors.muted),
                  const SizedBox(width: 4),
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 2),
              Text(
                description,
                style: const TextStyle(
                  fontSize: 11,
                  color: ZarwintoColors.muted,
                  height: 1.4,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _TransactionHistory extends StatelessWidget {
  const _TransactionHistory({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    final transactions = summary.transactions;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const HugeIcon(
                  icon: HugeIcons.strokeRoundedTimeQuarter,
                  color: ZarwintoColors.primary,
                  size: 18,
                ),
                const SizedBox(width: 8),
                const Text(
                  'Transaction History',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const Spacer(),
                Text(
                  '${transactions.length} entries',
                  style: const TextStyle(
                    color: ZarwintoColors.muted,
                    fontSize: 11,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            if (transactions.isEmpty)
              const Center(
                child: Padding(
                  padding: EdgeInsets.symmetric(vertical: 24),
                  child: Column(
                    children: [
                      Icon(
                        Icons.history_rounded,
                        size: 36,
                        color: ZarwintoColors.border,
                      ),
                      SizedBox(height: 8),
                      Text(
                        'No transactions yet',
                        style: TextStyle(
                          color: ZarwintoColors.muted,
                          fontSize: 13,
                        ),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Your coin activity will appear here',
                        style: TextStyle(
                          color: ZarwintoColors.muted,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                ),
              )
            else
              ...transactions.map(
                (tx) => _TransactionTile(transaction: tx),
              ),
          ],
        ),
      ),
    );
  }
}

class _TransactionTile extends StatelessWidget {
  const _TransactionTile({required this.transaction});

  final RewardTransaction transaction;

  @override
  Widget build(BuildContext context) {
    final isPositive = transaction.isPositive;
    final color = isPositive ? ZarwintoColors.success : ZarwintoColors.error;
    final iconData = _getIconForType(transaction.type);
    final iconColor = isPositive
        ? ZarwintoColors.primary
        : transaction.type == RewardTransactionType.expired
            ? ZarwintoColors.warning
            : ZarwintoColors.error;

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: ZarwintoColors.background,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: ZarwintoColors.border.withValues(alpha: 0.5)),
      ),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: iconColor.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(iconData, color: iconColor, size: 18),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  transaction.type.displayName,
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                if (transaction.description.isNotEmpty) ...[
                  const SizedBox(height: 1),
                  Text(
                    transaction.description,
                    style: const TextStyle(
                      color: ZarwintoColors.muted,
                      fontSize: 10,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                transaction.coinsDisplay,
                style: TextStyle(
                  color: color,
                  fontSize: 14,
                  fontWeight: FontWeight.w800,
                ),
              ),
              Text(
                transaction.formattedDate,
                style: const TextStyle(
                  color: ZarwintoColors.muted,
                  fontSize: 9,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  IconData _getIconForType(RewardTransactionType type) {
    switch (type) {
      case RewardTransactionType.earned:
        return Icons.add_circle_rounded;
      case RewardTransactionType.reversed:
        return Icons.remove_circle_rounded;
      case RewardTransactionType.redeemed:
        return Icons.card_giftcard_rounded;
      case RewardTransactionType.expired:
        return Icons.hourglass_empty_rounded;
      case RewardTransactionType.adjustment:
        return Icons.tune_rounded;
      case RewardTransactionType.unknown:
        return Icons.circle_rounded;
    }
  }
}

class _EmptyView extends StatelessWidget {
  const _EmptyView({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: ZarwintoColors.primary.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(24),
              ),
              child: const Icon(
                Icons.stars_rounded,
                color: ZarwintoColors.primary,
                size: 40,
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'Zarwinto Rewards',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Earn coins with every shoe you purchase.\nUnlock free shoes as a reward!',
              style: TextStyle(
                color: ZarwintoColors.muted,
                fontSize: 14,
                height: 1.5,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 20),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Try Again'),
            ),
          ],
        ),
      ),
    );
  }
}

class _ErrorView extends StatelessWidget {
  const _ErrorView({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline_rounded,
              color: ZarwintoColors.error,
              size: 48,
            ),
            const SizedBox(height: 12),
            Text(
              message,
              style: const TextStyle(
                color: ZarwintoColors.error,
                fontSize: 14,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Retry'),
            ),
          ],
        ),
      ),
    );
  }
}

class _RewardsShimmer extends StatelessWidget {
  const _RewardsShimmer();

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 12, 18, 120),
      children: [
        _ShimmerBox(height: 180, radius: 24),
        const SizedBox(height: 16),
        _ShimmerBox(height: 100, radius: 16),
        const SizedBox(height: 16),
        _ShimmerBox(height: 100, radius: 16),
        const SizedBox(height: 16),
        _ShimmerBox(height: 150, radius: 16),
      ],
    );
  }
}

class _ShimmerBox extends StatefulWidget {
  const _ShimmerBox({required this.height, required this.radius});

  final double height;
  final double radius;

  @override
  State<_ShimmerBox> createState() => _ShimmerBoxState();
}

class _ShimmerBoxState extends State<_ShimmerBox>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 1200),
      vsync: this,
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Container(
          height: widget.height,
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                ZarwintoColors.card,
                ZarwintoColors.background,
                ZarwintoColors.card,
              ],
              stops: [
                (_controller.value - 0.3).clamp(0.0, 1.0),
                _controller.value.clamp(0.0, 1.0),
                (_controller.value + 0.3).clamp(0.0, 1.0),
              ],
              begin: Alignment.centerLeft,
              end: Alignment.centerRight,
            ),
            borderRadius: BorderRadius.circular(widget.radius),
          ),
        );
      },
    );
  }
}