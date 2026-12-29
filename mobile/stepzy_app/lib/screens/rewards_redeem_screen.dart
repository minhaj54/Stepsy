import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:hugeicons/hugeicons.dart';
import 'package:shimmer/shimmer.dart';
import '../core/theme.dart';
import '../models/product.dart';
import '../models/product_variant.dart';
import '../models/reward_account.dart';
import '../providers/zarwinto_store.dart';
import '../widgets/common.dart';
import '../widgets/product_card.dart';

class RewardsRedeemScreen extends StatefulWidget {
  const RewardsRedeemScreen({super.key});

  @override
  State<RewardsRedeemScreen> createState() => _RewardsRedeemScreenState();
}

class _RewardsRedeemScreenState extends State<RewardsRedeemScreen> {
  String? _selectedProductId;
  String? _selectedVariantId;
  bool _redeeming = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final store = ZarwintoScope.of(context, listen: false);
      store.loadRewardEligibleProducts();
    });
  }

  Future<void> _selectProduct(Product product) async {
    if (product.variants.isEmpty) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('No available variants for this product')),
        );
      }
      return;
    }

    // Find first in-stock variant
    ProductVariant? selectedVariant;
    for (final v in product.variants) {
      if (v.stockQuantity > 0) {
        selectedVariant = v;
        break;
      }
    }

    if (selectedVariant == null) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('This product is out of stock')),
        );
      }
      return;
    }

    setState(() {
      _selectedProductId = product.id;
      _selectedVariantId = selectedVariant!.id;
    });
  }

  Future<void> _redeem() async {
    if (_selectedProductId == null || _selectedVariantId == null) return;
    if (_redeeming) return;

    setState(() => _redeeming = true);

    try {
      final store = ZarwintoScope.of(context);
      final result = await store.redeemReward(
        productId: _selectedProductId!,
        variantId: _selectedVariantId,
      );

      if (!mounted) return;

      if (result != null && result['success'] == true) {
        final rewardCode = result['reward_code'] as String? ?? 'ZRW-REWARD';
        final coinsRemaining = result['coins_remaining'] as int? ?? 0;
        final expiresAt = result['expires_at'] as String? ?? '';

        // Show success dialog
        await showDialog(
          context: context,
          barrierDismissible: false,
          builder: (ctx) => _RewardSuccessDialog(
            rewardCode: rewardCode,
            coinsRemaining: coinsRemaining,
            expiresAt: expiresAt,
            onClose: () {
              Navigator.pop(ctx);
              // Add the free product to cart
              _addFreeRewardToCart(store);
            },
          ),
        );

        if (!mounted) return;
        Navigator.of(context).pop();
      } else {
        final error = result?['error'] as String? ?? 'Failed to redeem reward';
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(error),
              backgroundColor: ZarwintoColors.error,
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error: $e'),
            backgroundColor: ZarwintoColors.error,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _redeeming = false);
      }
    }
  }

  void _addFreeRewardToCart(ZarwintoStore store) {
    final product = store.rewardEligibleProducts
        .where((p) => p.id == _selectedProductId)
        .firstOrNull;
    if (product == null) return;

    final variant = product.variants
        .where((v) => v.id == _selectedVariantId)
        .firstOrNull;
    if (variant == null) return;

    // Add to cart with quantity 1
    store.addToCart(product, variant, quantity: 1);
    _selectedProductId = null;
    _selectedVariantId = null;
  }

  @override
  Widget build(BuildContext context) {
    final store = ZarwintoScope.of(context);
    final summary = store.rewardSummary;

    return Scaffold(
      backgroundColor: ZarwintoColors.background,
      appBar: AppBar(
        title: const Text(
          'Choose Your Free Shoe',
          style: TextStyle(fontWeight: FontWeight.w800),
        ),
        backgroundColor: ZarwintoColors.background,
        foregroundColor: ZarwintoColors.foreground,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      body: Column(
        children: [
          if (summary != null && !summary.canRedeem)
            _InsufficientCoinsBanner(summary: summary)
          else if (summary != null && summary.canRedeem)
            _EligibleBanner(summary: summary)
          else
            const SizedBox(height: 8),

          Expanded(
            child: store.loadingRewardProducts
                ? _EligibleProductsShimmer()
                : store.rewardEligibleProducts.isEmpty
                    ? _EmptyProductsView()
                    : _ProductGrid(
                        products: store.rewardEligibleProducts,
                        selectedProductId: _selectedProductId,
                        onSelect: _selectProduct,
                      ),
          ),

          if (_selectedProductId != null)
            _RedeemBottomBar(
              selectedProduct: store.rewardEligibleProducts
                  .where((p) => p.id == _selectedProductId)
                  .firstOrNull,
              redeeming: _redeeming,
              canRedeem: summary?.canRedeem ?? false,
              onRedeem: _redeem,
              onCancel: () {
                setState(() {
                  _selectedProductId = null;
                  _selectedVariantId = null;
                });
              },
            ),
        ],
      ),
    );
  }
}

class _EligibleBanner extends StatelessWidget {
  const _EligibleBanner({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(18, 8, 18, 4),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [ZarwintoColors.success, Color(0xFF16A34A)],
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
        ),
        borderRadius: ZarwintoRadius.all16,
      ),
      child: Row(
        children: [
          const Icon(Icons.card_giftcard_rounded, color: Colors.white, size: 28),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Free Shoe Unlocked!',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  'You have ${summary.account.currentCoinBalance} coins. Choose a product below to redeem.',
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: 0.9),
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _InsufficientCoinsBanner extends StatelessWidget {
  const _InsufficientCoinsBanner({required this.summary});

  final RewardSummary summary;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(18, 8, 18, 4),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: ZarwintoColors.warning.withValues(alpha: 0.1),
        borderRadius: ZarwintoRadius.all16,
        border: Border.all(color: ZarwintoColors.warning.withValues(alpha: 0.3)),
      ),
      child: Row(
        children: [
          const Icon(Icons.info_rounded, color: ZarwintoColors.warning, size: 24),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Not Enough Coins',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: ZarwintoColors.warning,
                  ),
                ),
                Text(
                  'You need ${summary.coinsRemainingToReward} more coins to unlock a free shoe.',
                  style: const TextStyle(
                    fontSize: 12,
                    color: ZarwintoColors.muted,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ProductGrid extends StatelessWidget {
  const _ProductGrid({
    required this.products,
    required this.selectedProductId,
    required this.onSelect,
  });

  final List<Product> products;
  final String? selectedProductId;
  final void Function(Product) onSelect;

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      padding: const EdgeInsets.fromLTRB(18, 12, 18, 120),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 0.72,
      ),
      itemCount: products.length,
      itemBuilder: (context, index) {
        final product = products[index];
        final isSelected = product.id == selectedProductId;

        return GestureDetector(
          onTap: () => onSelect(product),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            decoration: BoxDecoration(
              color: ZarwintoColors.card,
              borderRadius: ZarwintoRadius.all16,
              border: Border.all(
                color: isSelected
                    ? ZarwintoColors.success
                    : ZarwintoColors.border,
                width: isSelected ? 2 : 1,
              ),
              boxShadow: isSelected
                  ? [
                      BoxShadow(
                        color: ZarwintoColors.success.withValues(alpha: 0.2),
                        blurRadius: 12,
                        offset: const Offset(0, 4),
                      ),
                    ]
                  : null,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      ClipRRect(
                        borderRadius: const BorderRadius.vertical(
                          top: Radius.circular(15),
                        ),
                        child: product.images.isNotEmpty
                            ? CachedNetworkImage(
                                imageUrl: product.images.first,
                                fit: BoxFit.cover,
                                placeholder: (ctx, url) => Container(
                                  color: ZarwintoColors.background,
                                ),
                                errorWidget: (ctx, url, err) => Container(
                                  color: ZarwintoColors.background,
                                  child: const Icon(
                                    Icons.image_not_supported,
                                    color: ZarwintoColors.border,
                                  ),
                                ),
                              )
                            : Container(
                                color: ZarwintoColors.background,
                                child: const Icon(
                                  Icons.image_not_supported,
                                  color: ZarwintoColors.border,
                                ),
                              ),
                      ),
                      if (isSelected)
                        Positioned(
                          top: 8,
                          right: 8,
                          child: Container(
                            width: 24,
                            height: 24,
                            decoration: const BoxDecoration(
                              color: ZarwintoColors.success,
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(
                              Icons.check,
                              color: Colors.white,
                              size: 16,
                            ),
                          ),
                        ),
                      // Free badge
                      Positioned(
                        top: 8,
                        left: 8,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 6, vertical: 3),
                          decoration: BoxDecoration(
                            color: ZarwintoColors.success,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: const Text(
                            'FREE',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 8,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        product.brandName,
                        style: const TextStyle(
                          fontSize: 10,
                          color: ZarwintoColors.muted,
                          fontWeight: FontWeight.w600,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        product.title,
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          Text(
                            '\u{20B9}${product.price.toStringAsFixed(0)}',
                            style: const TextStyle(
                              fontSize: 11,
                              color: ZarwintoColors.muted,
                              decoration: TextDecoration.lineThrough,
                            ),
                          ),
                          const SizedBox(width: 6),
                          const Text(
                            'FREE',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                              color: ZarwintoColors.success,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _RedeemBottomBar extends StatelessWidget {
  const _RedeemBottomBar({
    required this.selectedProduct,
    required this.redeeming,
    required this.canRedeem,
    required this.onRedeem,
    required this.onCancel,
  });

  final Product? selectedProduct;
  final bool redeeming;
  final bool canRedeem;
  final VoidCallback onRedeem;
  final VoidCallback onCancel;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(
        18,
        14,
        18,
        MediaQuery.of(context).padding.bottom + 14,
      ),
      decoration: const BoxDecoration(
        color: ZarwintoColors.card,
        border: Border(top: BorderSide(color: ZarwintoColors.border)),
      ),
      child: Row(
        children: [
          if (selectedProduct != null) ...[
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    selectedProduct!.title,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                  Row(
                    children: [
                      Text(
                        '\u{20B9}${selectedProduct!.price.toStringAsFixed(0)}',
                        style: const TextStyle(
                          fontSize: 11,
                          color: ZarwintoColors.muted,
                          decoration: TextDecoration.lineThrough,
                        ),
                      ),
                      const SizedBox(width: 6),
                      const Text(
                        'FREE',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w800,
                          color: ZarwintoColors.success,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
          ],
          SizedBox(
            height: 48,
            child: FilledButton(
              onPressed: canRedeem && !redeeming ? onRedeem : null,
              style: FilledButton.styleFrom(
                backgroundColor: ZarwintoColors.success,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: redeeming
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : Text(
                      canRedeem ? 'Redeem Free Shoe' : 'Need More Coins',
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        fontSize: 13,
                      ),
                    ),
            ),
          ),
          if (selectedProduct != null) ...[
            const SizedBox(width: 8),
            SizedBox(
              height: 48,
              child: OutlinedButton(
                onPressed: redeeming ? null : onCancel,
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: ZarwintoColors.border),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: const Text('Cancel'),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _RewardSuccessDialog extends StatelessWidget {
  const _RewardSuccessDialog({
    required this.rewardCode,
    required this.coinsRemaining,
    required this.expiresAt,
    required this.onClose,
  });

  final String rewardCode;
  final int coinsRemaining;
  final String expiresAt;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
      ),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 72,
            height: 72,
            decoration: BoxDecoration(
              color: ZarwintoColors.success.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(24),
            ),
            child: const Icon(
              Icons.card_giftcard_rounded,
              color: ZarwintoColors.success,
              size: 36,
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Free Shoe Unlocked!',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Your reward code: $rewardCode',
            style: const TextStyle(
              fontSize: 13,
              color: ZarwintoColors.muted,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: ZarwintoColors.primary.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              'Coins remaining: $coinsRemaining',
              style: const TextStyle(
                fontSize: 12,
                color: ZarwintoColors.primary,
                fontWeight: FontWeight.w700,
              ),
            ),
          ),
          const SizedBox(height: 12),
          Text(
            expiresAt.isNotEmpty ? 'Valid until: $expiresAt' : '',
            style: const TextStyle(
              fontSize: 11,
              color: ZarwintoColors.muted,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: onClose,
              style: FilledButton.styleFrom(
                backgroundColor: ZarwintoColors.success,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: const Text(
                'Add to Cart',
                style: TextStyle(fontWeight: FontWeight.w800),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyProductsView extends StatelessWidget {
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
                Icons.shopping_bag_rounded,
                color: ZarwintoColors.primary,
                size: 40,
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'No Products Available',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'There are no eligible products for free reward redemption right now.\nPlease check back later.',
              style: TextStyle(
                color: ZarwintoColors.muted,
                fontSize: 13,
                height: 1.5,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

class _EligibleProductsShimmer extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      padding: const EdgeInsets.fromLTRB(18, 12, 18, 120),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 0.72,
      ),
      itemCount: 6,
      itemBuilder: (context, index) {
        return Shimmer.fromColors(
          baseColor: ZarwintoColors.card,
          highlightColor: ZarwintoColors.background,
          child: Container(
            decoration: BoxDecoration(
              color: ZarwintoColors.card,
              borderRadius: ZarwintoRadius.all16,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Container(
                    decoration: const BoxDecoration(
                      color: ZarwintoColors.background,
                      borderRadius: BorderRadius.vertical(
                        top: Radius.circular(15),
                      ),
                    ),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 60,
                        height: 10,
                        decoration: BoxDecoration(
                          color: ZarwintoColors.background,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                      const SizedBox(height: 6),
                      Container(
                        width: 80,
                        height: 10,
                        decoration: BoxDecoration(
                          color: ZarwintoColors.background,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}