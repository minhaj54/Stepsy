import 'dart:math';
import 'package:flutter/foundation.dart' hide Category;
import 'package:supabase_flutter/supabase_flutter.dart';
import '../core/phone.dart';
import '../core/otp_rate_limiter.dart';
import '../models/product.dart';
import '../models/category.dart';
import '../models/brand.dart';
import '../models/user_profile.dart';
import '../models/cart_item.dart';
import '../models/shipping_address.dart';
import '../models/order.dart';
import '../models/address.dart';
import '../models/coupon.dart';
import '../models/banner.dart';
import '../models/review.dart';
import '../models/testimonial.dart';
import '../models/reward_account.dart';
import '../data/mock_data.dart';

class ZarwintoRepository {
  ZarwintoRepository(this.client);

  SupabaseClient? client;

  /// Called after Supabase.initialize() completes to inject the live client.
  void setClient(SupabaseClient? newClient) {
    client = newClient;
  }

  Future<CatalogData> loadCatalog({int? productLimit}) async {
    if (client == null) {
      debugPrint('[Zarwinto] loadCatalog() — client is null, returning mock data');
      return CatalogData(mockProducts, mockCategories, mockBrands);
    }

    try {
      debugPrint('[Zarwinto] loadCatalog() — fetching brands...');
      final brandRows = await client!.from('brands').select().order('name');
      debugPrint('[Zarwinto] loadCatalog() — fetched ${brandRows.length} brands');

      debugPrint('[Zarwinto] loadCatalog() — fetching categories...');
      final categoryRows = await client!.from('categories').select().order('name');
      debugPrint('[Zarwinto] loadCatalog() — fetched ${categoryRows.length} categories');

      debugPrint('[Zarwinto] loadCatalog() — fetching products (limit=$productLimit)...');
      var productQuery = client!
          .from('products')
          .select('''
        *,
        brands(name, slug),
        categories(slug),
        product_images(image_url, sort_order),
        product_variants(id, product_id, size, color, stock_quantity)
      ''')
          .eq('status', 'active')
          .order('created_at', ascending: false);
      
      if (productLimit != null) {
        productQuery = productQuery.limit(productLimit);
      }
      
      final productRows = await productQuery;
      debugPrint('[Zarwinto] loadCatalog() — fetched ${productRows.length} products');

      final fetchedProducts = productRows
          .map((row) => Product.fromSupabase(row))
          .toList();
      final fetchedCategories = categoryRows
          .map((row) => Category.fromJson(row))
          .toList();
      final fetchedBrands = brandRows
          .map((row) => Brand.fromJson(row))
          .toList();

      debugPrint('[Zarwinto] loadCatalog() — parsed ${fetchedProducts.length} products, ${fetchedCategories.length} categories, ${fetchedBrands.length} brands');

      return CatalogData(
        fetchedProducts.isNotEmpty ? fetchedProducts : mockProducts,
        fetchedCategories.isNotEmpty ? fetchedCategories : mockCategories,
        fetchedBrands.isNotEmpty ? fetchedBrands : mockBrands,
      );
    } on PostgrestException catch (err) {
      debugPrint('[Zarwinto] loadCatalog() PostgrestException: ${err.message}');
      debugPrint('[Zarwinto] loadCatalog() PostgrestException details: ${err.code} - ${err.hint}');
      return CatalogData(mockProducts, mockCategories, mockBrands);
    } catch (err) {
      debugPrint('[Zarwinto] loadCatalog() error: $err');
      return CatalogData(mockProducts, mockCategories, mockBrands);
    }
  }

  Future<List<Product>> fetchMoreProducts(int offset, int limit, {String? categorySlug, String? brandId, String? gender}) async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] fetchMoreProducts() — offset=$offset limit=$limit cat=$categorySlug brand=$brandId gender=$gender');
      var query = client!
          .from('products')
          .select('''
            *,
            brands(name, slug),
            categories!inner(slug),
            product_images(image_url, sort_order),
            product_variants(id, product_id, size, color, stock_quantity)
          ''')
          .eq('status', 'active');
      
      if (categorySlug != null && categorySlug.isNotEmpty) {
        query = query.eq('categories.slug', categorySlug);
      }
      if (brandId != null && brandId.isNotEmpty) {
        query = query.eq('brand_id', brandId);
      }
      if (gender != null && gender.isNotEmpty) {
        query = query.eq('gender', gender.toLowerCase());
      }

      final productRows = await query
          .order('created_at', ascending: false)
          .range(offset, offset + limit - 1);

      final fetched = productRows
          .map((row) => Product.fromSupabase(row))
          .toList();
      
      debugPrint('[Zarwinto] fetchMoreProducts() — fetched ${fetched.length} more products');
      return fetched;
    } on PostgrestException catch (err) {
      debugPrint('[Zarwinto] fetchMoreProducts() PostgrestException: ${err.message}');
      return [];
    } catch (err) {
      debugPrint('[Zarwinto] fetchMoreProducts() error: $err');
      return [];
    }
  }

  Future<List<Product>> fetchFeaturedProducts({int limit = 5}) async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] fetchFeaturedProducts() — limit=$limit');
      final productRows = await client!
          .from('products')
          .select('''
            *,
            brands(name, slug),
            categories(slug),
            product_images(image_url, sort_order),
            product_variants(id, product_id, size, color, stock_quantity)
          ''')
          .eq('status', 'active')
          .eq('featured', true)
          .order('created_at', ascending: false)
          .limit(limit);

      final fetched = productRows
          .map((row) => Product.fromSupabase(row))
          .toList();
      
      debugPrint('[Zarwinto] fetchFeaturedProducts() — fetched ${fetched.length} products');
      return fetched;
    } on PostgrestException catch (err) {
      debugPrint('[Zarwinto] fetchFeaturedProducts() PostgrestException: ${err.message}');
      return [];
    } catch (err) {
      debugPrint('[Zarwinto] fetchFeaturedProducts() error: $err');
      return [];
    }
  }

  Future<List<Product>> fetchNewArrivals({int limit = 5}) async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] fetchNewArrivals() — limit=$limit');
      final productRows = await client!
          .from('products')
          .select('''
            *,
            brands(name, slug),
            categories(slug),
            product_images(image_url, sort_order),
            product_variants(id, product_id, size, color, stock_quantity)
          ''')
          .eq('status', 'active')
          .eq('new_arrival', true)
          .order('created_at', ascending: false)
          .limit(limit);

      return productRows.map((row) => Product.fromSupabase(row)).toList();
    } catch (e) {
      debugPrint('[Zarwinto] fetchNewArrivals() error: $e');
      return [];
    }
  }

  Future<List<Product>> fetchBestSellers({int limit = 6}) async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] fetchBestSellers() — limit=$limit');
      final productRows = await client!
          .from('products')
          .select('''
            *,
            brands(name, slug),
            categories(slug),
            product_images(image_url, sort_order),
            product_variants(id, product_id, size, color, stock_quantity)
          ''')
          .eq('status', 'active')
          .eq('best_seller', true)
          .order('created_at', ascending: false)
          .limit(limit);

      return productRows.map((row) => Product.fromSupabase(row)).toList();
    } catch (e) {
      debugPrint('[Zarwinto] fetchBestSellers() error: $e');
      return [];
    }
  }

  Future<List<Product>> searchProducts(String query) async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] searchProducts() — query=$query');
      
      // We search across title, brand name, and description using ilike
      // Note: Full text search would be better, but ilike is a safe starting point
      final productRows = await client!
          .from('products')
          .select('''
            *,
            brands(name, slug),
            categories(slug),
            product_images(image_url, sort_order),
            product_variants(id, product_id, size, color, stock_quantity)
          ''')
          .eq('status', 'active')
          .or('title.ilike.%$query%,description.ilike.%$query%,brand_name.ilike.%$query%')
          .order('created_at', ascending: false)
          .limit(20);

      final fetched = productRows
          .map((row) => Product.fromSupabase(row))
          .toList();
      
      debugPrint('[Zarwinto] searchProducts() — fetched ${fetched.length} results');
      return fetched;
    } on PostgrestException catch (err) {
      debugPrint('[Zarwinto] searchProducts() PostgrestException: ${err.message}');
      return [];
    } catch (err) {
      debugPrint('[Zarwinto] searchProducts() error: $err');
      return [];
    }
  }

  Future<List<Product>> fetchProductsByCategory(String categorySlug, {int offset = 0, int limit = 8}) async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] fetchProductsByCategory() — slug=$categorySlug offset=$offset limit=$limit');
      
      // We join categories to filter by slug
      final productRows = await client!
          .from('products')
          .select('''
            *,
            brands(name, slug),
            categories!inner(slug),
            product_images(image_url, sort_order),
            product_variants(id, product_id, size, color, stock_quantity)
          ''')
          .eq('status', 'active')
          .eq('categories.slug', categorySlug)
          .order('created_at', ascending: false)
          .range(offset, offset + limit - 1);

      final fetched = productRows
          .map((row) => Product.fromSupabase(row))
          .toList();
      
      debugPrint('[Zarwinto] fetchProductsByCategory() — fetched ${fetched.length} products');
      return fetched;
    } on PostgrestException catch (err) {
      debugPrint('[Zarwinto] fetchProductsByCategory() PostgrestException: ${err.message}');
      return [];
    } catch (err) {
      debugPrint('[Zarwinto] fetchProductsByCategory() error: $err');
      return [];
    }
  }

  Future<List<Product>> loadAllProducts() async {
    if (client == null) return [];

    try {
      debugPrint('[Zarwinto] loadAllProducts() — fetching ALL products');
      final productRows = await client!
          .from('products')
          .select('''
        *,
        brands(name, slug),
        categories(slug),
        product_images(image_url, sort_order),
        product_variants(id, product_id, size, color, stock_quantity)
      ''')
          .eq('status', 'active')
          .order('created_at', ascending: false);

      final fetched = productRows
          .map((row) => Product.fromSupabase(row))
          .toList();
      
      debugPrint('[Zarwinto] loadAllProducts() — fetched ${fetched.length} products total');
      return fetched;
    } on PostgrestException catch (err) {
      debugPrint('[Zarwinto] loadAllProducts() PostgrestException: ${err.message}');
      return [];
    } catch (err) {
      debugPrint('[Zarwinto] loadAllProducts() error: $err');
      return [];
    }
  }

  Future<UserProfile?> loadProfile() async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return null;

    final row = await client!
        .from('users')
        .select()
        .eq('id', user.id)
        .maybeSingle();
    if (row == null) return null;
    return UserProfile.fromJson(row);
  }

  Future<Set<String>> loadWishlist() async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return {};

    final rows = await client!
        .from('wishlist')
        .select('product_id')
        .eq('user_id', user.id);
    return rows.map<String>((row) => row['product_id'] as String).toSet();
  }

  Future<void> toggleWishlist(String productId, bool remove) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return;

    if (remove) {
      await client!
          .from('wishlist')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
    } else {
      await client!.from('wishlist').insert({
        'user_id': user.id,
        'product_id': productId,
      });
    }
  }

  Future<String?> signIn(String email, String password) async {
    if (client == null) return 'Supabase is not configured for this build.';
    try {
      await client!.auth.signInWithPassword(email: email, password: password);
      return null;
    } on AuthException catch (err) {
      return err.message;
    }
  }

  Future<String?> signUp(String email, String password, String fullName) async {
    if (client == null) return 'Supabase is not configured for this build.';
    try {
      await client!.auth.signUp(
        email: email,
        password: password,
        data: {'full_name': fullName},
      );
      return null;
    } on AuthException catch (err) {
      return err.message;
    }
  }

  Future<void> signOut() async {
    await client?.auth.signOut();
  }

  Future<void> updateProfile({String? fullName, String? phone}) async {
    final user = client?.auth.currentUser;
    if (user == null) return;
    final updates = <String, dynamic>{};
    if (fullName != null) updates['full_name'] = fullName.trim();
    if (phone != null) updates['phone'] = phone.trim();
    if (updates.isNotEmpty) {
      await client!.from('users').update(updates).eq('id', user.id);
    }
    if (fullName != null) {
      await client!.auth.updateUser(UserAttributes(data: {'full_name': fullName.trim()}));
    }
  }

  Future<bool> checkUserExists(String phone) async {
    if (client == null) {
      debugPrint('[checkUserExists] client is null');
      return false;
    }
    try {
      final normalizedPhone = normalizePhone(phone);
      final digits = phone.replaceAll(RegExp(r'\D'), '');
      final noPlus = normalizedPhone.replaceFirst('+', '');
      final trimmed = phone.trim();

      final candidates = <String>{
        normalizedPhone,
        noPlus,
        '+$digits',
        digits,
        trimmed,
        phone,
        if (digits.length == 10) digits,
        if (digits.startsWith('91') && digits.length == 12) digits.substring(2),
        if (digits.startsWith('0') && digits.length == 11) digits.substring(1),
        if (digits.length == 12 && digits.startsWith('91')) digits,
        if (noPlus.length == 12 && noPlus.startsWith('91')) noPlus,
      };

      for (final candidate in candidates) {
        if (candidate.isEmpty) continue;
        try {
          final result = await client!.rpc(
            'check_user_registered',
            params: {'p_phone': candidate},
          );
          final exists = (result as bool?) ?? false;
          debugPrint('[checkUserExists] RPC candidate=$candidate => exists=$exists');
          if (exists) return true;
        } on PostgrestException catch (e) {
          debugPrint('[checkUserExists] RPC PostgrestException candidate=$candidate: ${e.message}');
          continue;
        }
      }

      return false;
    } catch (e) {
      debugPrint('[checkUserExists] unexpected error: $e');
      return false;
    }
  }

  Future<(String?, bool)> sendOtp(String phone, {String? fullName}) async {
    if (client == null) {
      return ('Supabase is not configured for this build.', false);
    }
    try {
      final normalizedPhone = normalizePhone(phone);

      final resendCheck = OtpRateLimiter.canResendOtp(normalizedPhone);
      if (!resendCheck.allowed) {
        final remainingSeconds = (resendCheck.remainingMs / 1000).ceil();
        return ('Please wait $remainingSeconds seconds before requesting a new OTP.', false);
      }

      final attemptCheck = OtpRateLimiter.recordOtpAttempt(normalizedPhone);
      if (!attemptCheck.allowed) {
        final lockoutMinutes = ((attemptCheck.lockedUntil ?? 0) - DateTime.now().millisecondsSinceEpoch) ~/ 60000;
        return ('Too many failed attempts. Please try again in $lockoutMinutes minutes.', false);
      }

      final existingUser = await client!
          .from('users')
          .select('id, full_name')
          .eq('phone', normalizedPhone)
          .maybeSingle();
      final isNewUser = existingUser == null;

      try {
        await client!.auth.signInWithOtp(
          phone: normalizedPhone,
          shouldCreateUser: true,
          data: fullName != null && fullName.isNotEmpty ? {'full_name': fullName.trim()} : {},
        );
      } on AuthException catch (e) {
        return (e.message, false);
      }

      OtpRateLimiter.recordOtpSend(normalizedPhone);
      OtpRateLimiter.clearOtpAttempts(normalizedPhone);

      return (null, isNewUser);
    } on AuthException catch (err) {
      return (err.message, false);
    } catch (e) {
      return ('Network error. Please try again.', false);
    }
  }

  Future<(String?, int)> verifyOtp(
    String phone,
    String code, {
    String? fullName,
  }) async {
    if (client == null) {
      return ('Supabase is not configured for this build.', 0);
    }
    try {
      final normalizedPhone = normalizePhone(phone);

      final attemptCheck = OtpRateLimiter.recordOtpAttempt(normalizedPhone);
      if (!attemptCheck.allowed) {
        final lockoutMinutes = (attemptCheck.lockedUntil! - DateTime.now().millisecondsSinceEpoch) ~/ 60000;
        return ('Too many failed attempts. Please try again in $lockoutMinutes minutes.', 0);
      }

      final response = await client!.auth.verifyOTP(
        phone: normalizedPhone,
        token: code.trim(),
        type: OtpType.sms,
      );

      if (response.session == null) {
        final remaining = attemptCheck.remaining - 1;
        if (remaining <= 0) {
          return ('Too many failed attempts. Your account has been temporarily locked.', 0);
        }
        return ('Invalid OTP. $remaining attempts remaining.', remaining);
      }

      OtpRateLimiter.clearOtpAttempts(normalizedPhone);

      final updates = <String, dynamic>{'phone': normalizedPhone};
      if (fullName != null && fullName.isNotEmpty) {
        updates['full_name'] = fullName.trim();
        await client!.auth.updateUser(UserAttributes(data: {'full_name': fullName.trim()}));
      }

      await client!.from('users').update(updates).eq('id', response.user!.id);

      return (null, attemptCheck.remaining);
    } on AuthException catch (err) {
      final remaining = OtpRateLimiter.recordOtpAttempt(normalizePhone(phone)).remaining;
      return (err.message, remaining);
    } on ArgumentError catch (err) {
      return (err.message?.toString() ?? 'Invalid phone number.', 0);
    } catch (_) {
      return ('Network error. Please try again.', 0);
    }
  }

  String _generateOrderId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    final random = Random();
    final suffix = List.generate(9, (_) => chars[random.nextInt(chars.length)]).join();
    return 'ord_$suffix';
  }

  Future<String?> _createOrder({
    required List<CartItem> cart,
    required ShippingAddress address,
    required String paymentMethod,
    String? couponCode,
    double discountAmount = 0,
    String? initialStatus,
    String? initialPaymentStatus,
  }) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return null;
    if (cart.isEmpty) return null;

    final orderId = _generateOrderId();
    final isOnline = paymentMethod != 'cod';
    final internalPaymentMethod = paymentMethod.startsWith('cashfree')
        ? paymentMethod
        : (paymentMethod == 'cod' ? 'cod' : 'prepaid');

    final orderTotal = cart.fold<double>(
      0,
      (sum, item) => sum + item.product.currentPrice * item.quantity,
    );

    final status = initialStatus ?? (isOnline ? 'pending' : 'processing');
    final paymentStatus = initialPaymentStatus ?? (isOnline
        ? 'unpaid'
        : (paymentMethod == 'cod' ? 'cod_pending' : 'paid'));

    try {
      await _saveAddressIfNeeded(user.id, address);

      await client!.from('orders').insert({
        'id': orderId,
        'user_id': user.id,
        'status': status,
        'payment_status': paymentStatus,
        'payment_method': internalPaymentMethod,
        'total_amount': orderTotal - discountAmount,
        'shipping_address': address.toJson(),
        'coupon_code': couponCode,
        'discount_amount': discountAmount,
      });

      await client!.from('order_items').insert(
        cart
            .map(
              (item) => {
                'order_id': orderId,
                'product_id': item.product.id,
                'variant_id': item.variant.id,
                'quantity': item.quantity,
                'price': item.product.currentPrice,
                'color': item.color ?? item.variant.color,
              },
            )
            .toList(),
      );

      for (final item in cart) {
        final variantRow = await client!
            .from('product_variants')
            .select('stock_quantity')
            .eq('id', item.variant.id)
            .maybeSingle();
        if (variantRow != null) {
          final currentStock = variantRow['stock_quantity'] as int? ?? 0;
          await client!
              .from('product_variants')
              .update({'stock_quantity': max(0, currentStock - item.quantity)})
              .eq('id', item.variant.id);
        }
      }

      return orderId;
    } on PostgrestException catch (err) {
      debugPrint('[Repository] createOrder error: ${err.message}');
      return null;
    }
  }

  Future<void> _saveAddressIfNeeded(String userId, ShippingAddress address) async {
    final existing = await client!
        .from('addresses')
        .select('id')
        .eq('user_id', userId)
        .eq('full_name', address.fullName)
        .eq('address_line1', address.addressLine1)
        .eq('city', address.city)
        .eq('pincode', address.pincode);

    if (existing.isNotEmpty) return;

    final countRows = await client!
        .from('addresses')
        .select('id')
        .eq('user_id', userId);

    await client!.from('addresses').insert({
      'user_id': userId,
      'full_name': address.fullName,
      'phone': address.phone,
      'address_line1': address.addressLine1,
      'city': address.city,
      'state': address.state,
      'pincode': address.pincode,
      'is_default': countRows.isEmpty,
    });
  }

  Future<String?> placeOrder(
    List<CartItem> cart,
    ShippingAddress address, {
    String paymentMethod = 'cod',
    String? couponCode,
    double discountAmount = 0,
  }) async {
    return _createOrder(
      cart: cart,
      address: address,
      paymentMethod: paymentMethod,
      couponCode: couponCode,
      discountAmount: discountAmount,
    );
  }

  Future<String?> createPendingOrder(
    List<CartItem> cart,
    ShippingAddress address, {
    required String paymentMethod,
    String? couponCode,
    double discountAmount = 0,
  }) async {
    return _createOrder(
      cart: cart,
      address: address,
      paymentMethod: paymentMethod,
      couponCode: couponCode,
      discountAmount: discountAmount,
    );
  }

  Future<String?> createConfirmedOrder(
    List<CartItem> cart,
    ShippingAddress address, {
    required String paymentMethod,
    String? couponCode,
    double discountAmount = 0,
  }) async {
    return _createOrder(
      cart: cart,
      address: address,
      paymentMethod: paymentMethod,
      couponCode: couponCode,
      discountAmount: discountAmount,
      initialStatus: 'processing',
      initialPaymentStatus: 'paid',
    );
  }

  Future<Order?> fetchOrder(String orderId) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return null;

    final row = await client!
        .from('orders')
        .select('''
          *,
          order_items(
            *,
            products(title, price, sale_price),
            product_variants(size, color)
          )
        ''')
        .eq('id', orderId)
        .eq('user_id', user.id)
        .maybeSingle();

    if (row == null) return null;
    return Order.fromJson(row);
  }

  Future<void> updateOrderPaymentStatus(String orderId, String paymentStatus) async {
    if (client == null) return;
    final updates = <String, dynamic>{'payment_status': paymentStatus};
    if (paymentStatus.toLowerCase() == 'paid') {
      updates['status'] = 'processing';
    }
    await client!.from('orders').update(updates).eq('id', orderId);
  }

  /* Shiprocket integration disabled
  Future<void> updateOrderShiprocketIds(
    String orderId,
    int shiprocketOrderId,
    int shipmentId,
  ) async {
    if (client == null) return;
    await client!
        .from('orders')
        .update({
          'shiprocket_order_id': shiprocketOrderId,
          'shipment_id': shipmentId,
        })
        .eq('id', orderId);
  }
  */

  Future<void> cancelOrder(String orderId, String reason) async {
    if (client == null) return;
    await client!
        .from('orders')
        .update({
          'status': 'cancelled',
          'cancel_reason': reason,
        })
        .eq('id', orderId);
  }

  // Orders
  Future<List<Order>> loadOrders() async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return [];

    final orders = await client!
        .from('orders')
        .select('''
          *,
          order_items(
            *,
            products(title, price, sale_price, product_images(image_url)),
            product_variants(size, color)
          )
        ''')
        .eq('user_id', user.id)
        .order('created_at', ascending: false);

    return orders.map<Order>((row) => Order.fromJson(row)).toList();
  }

  Future<List<Order>> loadOrdersPage({int page = 1, int pageSize = 10}) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return [];

    final start = (page - 1) * pageSize;
    final end = start + pageSize - 1;

    final orders = await client!
        .from('orders')
        .select('''
          *,
          order_items(
            *,
            products(title, price, sale_price, product_images(image_url)),
            product_variants(size, color)
          )
        ''')
        .eq('user_id', user.id)
        .order('created_at', ascending: false)
        .range(start, end);

    return orders.map<Order>((row) => Order.fromJson(row)).toList();
  }

  // Addresses
  Future<List<Address>> loadAddresses() async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return [];

    final rows = await client!
        .from('addresses')
        .select()
        .eq('user_id', user.id)
        .order('is_default', ascending: false);

    return rows.map<Address>((row) => Address.fromJson(row)).toList();
  }

  Future<Address?> addAddress(Address address) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return null;

    if (address.isDefault) {
      await client!
          .from('addresses')
          .update({'is_default': false})
          .eq('user_id', user.id);
    }

    final row = await client!
        .from('addresses')
        .insert(address.toJson())
        .select()
        .single();

    return Address.fromJson(row);
  }

  Future<void> updateAddress(Address address) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return;

    if (address.isDefault) {
      await client!
          .from('addresses')
          .update({'is_default': false})
          .eq('user_id', user.id)
          .neq('id', address.id);
    }

    await client!
        .from('addresses')
        .update(address.toJson())
        .eq('id', address.id)
        .eq('user_id', user.id);
  }

  Future<void> deleteAddress(String addressId) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return;

    await client!
        .from('addresses')
        .delete()
        .eq('id', addressId)
        .eq('user_id', user.id);
  }

  // Coupons
  Future<List<Coupon>> loadCoupons() async {
    if (client == null) return [];

    final rows = await client!
        .from('coupons')
        .select()
        .eq('active', true)
        .gte('end_date', DateTime.now().toIso8601String());

    return rows.map<Coupon>((row) => Coupon.fromJson(row)).toList();
  }

  Future<Coupon?> validateCoupon(String code, double subtotal) async {
    final rows = await client!
        .from('coupons')
        .select()
        .eq('code', code.toUpperCase())
        .eq('active', true)
        .gte('end_date', DateTime.now().toIso8601String())
        .maybeSingle();

    if (rows == null) return null;
    final coupon = Coupon.fromJson(rows);
    return coupon.isValid && coupon.calculateDiscount(subtotal) > 0 ? coupon : null;
  }

  // Banners
  Future<List<BannerModel>> loadBanners() async {
    if (client == null) return [];

    final rows = await client!
        .from('home_banners')
        .select()
        .order('sort_order', ascending: true);

    return rows.map<BannerModel>((row) => BannerModel.fromJson(row)).toList();
  }

  // Colors
  Future<Map<String, String>> fetchColors() async {
    if (client == null) return {};
    try {
      final rows = await client!
          .from('colors')
          .select()
          .order('sort_order', ascending: true);
      final map = <String, String>{};
      for (final row in rows) {
        final name = (row['name'] ??
            row['color_name'] ??
            row['color'] ??
            row['label']) as String?;
        final hex = (row['hex'] ??
            row['hex_code'] ??
            row['code'] ??
            row['color_code'] ??
            row['value']) as String?;
        if (name != null && hex != null) map[name] = hex;
      }
      debugPrint('[Repository] fetchColors() — loaded ${map.length} colors');
      return map;
    } on PostgrestException catch (err) {
      debugPrint('[Repository] fetchColors() PostgrestException: ${err.message}');
      return {};
    } catch (err) {
      debugPrint('[Repository] fetchColors() error: $err');
      return {};
    }
  }

  // Reviews
  Future<List<Review>> loadProductReviews(String productId) async {
    if (client == null) return [];

    final rows = await client!
        .from('reviews')
        .select('''
          *,
          users(full_name)
        ''')
        .eq('product_id', productId)
        .order('created_at', ascending: false);

    return rows.map<Review>((row) => Review.fromJson(row)).toList();
  }

  Future<void> addReview(Review review) async {
    final user = client?.auth.currentUser;
    if (client == null || user == null) return;

    await client!.from('reviews').insert({
      'user_id': user.id,
      'product_id': review.productId,
      'rating': review.rating,
      'review_text': review.reviewText,
      'images': review.images,
      'approved': true,
    });
  }

  // Testimonials
  Future<List<Testimonial>> loadTestimonials() async {
    if (client == null) return [];

    final rows = await client!
        .from('testimonials')
        .select()
        .order('sort_order', ascending: true)
        .order('created_at', ascending: false);

    return rows.map<Testimonial>((row) => Testimonial.fromJson(row)).toList();
  }

  // ============================================================
  // Zarwinto Rewards
  // ============================================================

  /// Fetch reward summary for the current user (balance, cycle, history).
  Future<RewardSummary?> fetchRewardSummary() async {
    if (client == null) return null;
    final user = client!.auth.currentUser;
    if (user == null) return null;

    try {
      debugPrint('[Repository] fetchRewardSummary()');
      final result = await client!.rpc(
        'get_reward_summary',
      ) as Map<String, dynamic>?;

      if (result == null || result['success'] != true) {
        debugPrint('[Repository] fetchRewardSummary() failed: $result');
        return null;
      }
      return RewardSummary.fromJson(result);
    } catch (err) {
      debugPrint('[Repository] fetchRewardSummary() error: $err');
      return null;
    }
  }

  /// Fetch eligible products for reward redemption.
  Future<List<Product>> fetchRewardEligibleProducts() async {
    if (client == null) return [];

    try {
      debugPrint('[Repository] fetchRewardEligibleProducts()');
      final result = await client!.rpc(
        'get_reward_eligible_products',
      ) as Map<String, dynamic>?;

      if (result == null || result['success'] != true) {
        debugPrint('[Repository] fetchRewardEligibleProducts() failed: $result');
        return [];
      }

      final productsList = (result['products'] as List<dynamic>?) ?? [];
      return productsList
          .map((p) => Product.fromSupabase(p as Map<String, dynamic>))
          .toList();
    } catch (err) {
      debugPrint('[Repository] fetchRewardEligibleProducts() error: $err');
      return [];
    }
  }

  /// Redeem coins for a free shoe. Returns the redemption result.
  Future<Map<String, dynamic>?> redeemReward({
    required String productId,
    String? variantId,
  }) async {
    if (client == null) return null;
    final user = client!.auth.currentUser;
    if (user == null) return null;

    try {
      debugPrint('[Repository] redeemReward() product=$productId');
      final result = await client!.rpc(
        'redeem_reward',
        params: {
          'p_user_id': user.id,
          'p_product_id': productId,
          'p_variant_id': variantId,
        },
      ) as Map<String, dynamic>?;

      return result;
    } catch (err) {
      debugPrint('[Repository] redeemReward() error: $err');
      return {'success': false, 'error': err.toString()};
    }
  }

  /// Confirm a redemption after order is placed.
  Future<bool> confirmRewardRedemption({
    required String redemptionId,
    required String orderId,
  }) async {
    if (client == null) return false;

    try {
      debugPrint('[Repository] confirmRewardRedemption() redemption=$redemptionId order=$orderId');
      final result = await client!.rpc(
        'confirm_reward_redemption',
        params: {
          'p_redemption_id': redemptionId,
          'p_order_id': orderId,
        },
      ) as Map<String, dynamic>?;

      return result != null && result['success'] == true;
    } catch (err) {
      debugPrint('[Repository] confirmRewardRedemption() error: $err');
      return false;
    }
  }

  /// Trigger batch processing of reward earnings (for testing/admin use).
  Future<Map<String, dynamic>?> batchProcessRewards() async {
    if (client == null) return null;

    try {
      debugPrint('[Repository] batchProcessRewards()');
      final result = await client!.rpc(
        'batch_process_reward_earnings',
      ) as Map<String, dynamic>?;

      return result;
    } catch (err) {
      debugPrint('[Repository] batchProcessRewards() error: $err');
      return null;
    }
  }
}
