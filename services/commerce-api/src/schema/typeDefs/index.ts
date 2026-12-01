export const typeDefs = /* GraphQL */ `
  enum PricingFieldFormatEnum {
    RAW
    FORMATTED
  }

  enum CountriesEnum {
    US
    NZ
    AU
    GB
    CA
    DE
    FR
    JP
    SG
    OTHER
  }

  enum OrderIdTypeEnum {
    DATABASE_ID
    ID
    ORDER_NUMBER
  }

  enum PostIdType {
    SLUG
    DATABASE_ID
    ID
    URI
  }

  enum PageIdType {
    URI
    DATABASE_ID
    ID
  }

  enum LoginProviderEnum {
    PASSWORD
    GOOGLE
    FACEBOOK
    GITHUB
  }

  enum PostStatusEnum {
    PUBLISH
    DRAFT
    PRIVATE
  }

  enum TermObjectsConnectionOrderbyEnum {
    TERM_ORDER
    NAME
    SLUG
    COUNT
  }

  enum OrderEnum {
    ASC
    DESC
  }

  enum ProductVariationOrderByEnum {
    MENU_ORDER
    DATE
    MODIFIED
    ID
  }

  type MediaItem {
    sourceUrl: String
    mediaItemUrl: String
    altText: String
  }

  type MediaItemEdge {
    node: MediaItem
  }

  type ProductThumbnailImage {
    node: MediaItem
  }

  """ACF product_faq repeater row (title + WYSIWYG HTML content)."""
  type ProductFaqItem {
    title: String!
    content: String!
  }

  type ProductAttribute {
    name: String
    label: String
    options: [String]
  }

  type ProductAttributeConnection {
    nodes: [ProductAttribute]
  }

  """WooCommerce variation attribute (e.g. weight=250g). Matches WPGraphQL shape."""
  type VariationAttribute {
    name: String
    label: String
    value: String
  }

  type ProductVariationToVariationAttributeConnection {
    nodes: [VariationAttribute]
  }

  type ProductCategory {
    name: String
    slug: String
    badge: String
  }

  type ProductCategoryConnection {
    nodes: [ProductCategory]
  }

  type MediaItemConnection {
    nodes: [MediaItem]
  }

  type CommentAuthor {
    name: String
  }

  type CommentAuthorEdge {
    node: CommentAuthor
  }

  type Comment {
    id: ID
    databaseId: Int
    date: String
    content: String
    status: String
    karma: Int
    author: CommentAuthorEdge
  }

  type ProductReviewEdge {
    rating: Float
    node: Comment
  }

  type ProductReviews {
    averageRating: Float
    edges: [ProductReviewEdge]
  }

  """WooGraphQL-compatible product review input (commentOn = product databaseId)."""
  input WriteReviewInput {
    clientMutationId: String
    commentOn: Int!
    rating: Int!
    content: String!
    author: String
    authorEmail: String
  }

  type WriteReviewPayload {
    clientMutationId: String
    rating: Float
    review: Comment
  }

  interface Product {
    databaseId: Int
    name: String
    slug: String
    uri: String
    description: String
    shortDescription: String
    """WooCommerce SKU from postmeta _sku (trimmed; empty/missing -> null)."""
    sku: String
    featured: Boolean
    averageRating: Float
    reviewCount: Int
    onSale: Boolean
    image: MediaItem
    thumbnailFields: ThumbnailFields
    productCategories: ProductCategoryConnection
    galleryImages: MediaItemConnection
    reviews: ProductReviews
    title: String
    faq: [ProductFaqItem!]!
  }

  interface ProductWithAttributes {
    attributes: ProductAttributeConnection
  }

  type ProductVariation {
    databaseId: Int
    name: String
    menuOrder: Int
    """WooCommerce SKU from this variation's postmeta _sku (no parent fallback)."""
    sku: String
    price(format: PricingFieldFormatEnum): String
    regularPrice(format: PricingFieldFormatEnum): String
    salePrice(format: PricingFieldFormatEnum): String
    onSale: Boolean
    image: MediaItem
    attributes: ProductVariationToVariationAttributeConnection
  }

  type ProductVariationConnection {
    nodes: [ProductVariation]
  }

  type ProductToProductConnection {
    nodes: [Product]
  }

  type SimpleProduct implements Product & ProductWithAttributes {
    databaseId: Int
    name: String
    slug: String
    uri: String
    description: String
    shortDescription: String
    sku: String
    featured: Boolean
    averageRating: Float
    reviewCount: Int
    onSale: Boolean
    stockStatus: String
    stockQuantity: Int
    manageStock: Boolean
    image: MediaItem
    thumbnailFields: ThumbnailFields
    attributes: ProductAttributeConnection
    productCategories: ProductCategoryConnection
    galleryImages: MediaItemConnection
    reviews: ProductReviews
    title: String
    faq: [ProductFaqItem!]!
    price(format: PricingFieldFormatEnum): String
    regularPrice(format: PricingFieldFormatEnum): String
    salePrice(format: PricingFieldFormatEnum): String
    upsell(first: Int): ProductToProductConnection
    crossSell(first: Int): ProductToProductConnection
  }

  type VariableProduct implements Product & ProductWithAttributes {
    databaseId: Int
    name: String
    slug: String
    uri: String
    description: String
    shortDescription: String
    sku: String
    featured: Boolean
    averageRating: Float
    reviewCount: Int
    onSale: Boolean
    stockStatus: String
    stockQuantity: Int
    manageStock: Boolean
    image: MediaItem
    thumbnailFields: ThumbnailFields
    attributes: ProductAttributeConnection
    productCategories: ProductCategoryConnection
    galleryImages: MediaItemConnection
    reviews: ProductReviews
    title: String
    faq: [ProductFaqItem!]!
    price(format: PricingFieldFormatEnum): String
    regularPrice(format: PricingFieldFormatEnum): String
    salePrice(format: PricingFieldFormatEnum): String
    variations(first: Int, where: ProductVariationQueryInput): ProductVariationConnection
    upsell(first: Int): ProductToProductConnection
    crossSell(first: Int): ProductToProductConnection
  }

  type RootQueryToProductConnection {
    nodes: [Product]
  }

  type MetaData {
    key: String
    value: String
  }

  type CartItemProductEdge {
    node: Product
  }

  type CartItemVariationEdge {
    node: ProductVariation
  }

  """Bundled component on a Woo Product Bundles parent cart line."""
  type CartBundledProduct {
    key: ID
    quantity: Int
    title: String
    image: MediaItem
  }

  type CartItem {
    key: ID
    quantity: Int
    subtotal: String
    extraData: [MetaData]
    """Woo Product Bundles component line (_bundled_by in cart extraData)."""
    isBundledItem: Boolean
    """Parent cart line key when isBundledItem."""
    bundledByCartKey: ID
    """Child products when this line is a bundle container; empty otherwise."""
    bundledProducts: [CartBundledProduct]
    product: CartItemProductEdge
    variation: CartItemVariationEdge
  }

  type CartToCartItemConnection {
    itemCount: Int
    nodes: [CartItem]
  }

  type AppliedCoupon {
    code: String
    description: String
    discountAmount: String
    discountTax: String
    discountType: String
    amount: String
  }

  type ShippingRate {
    cost: String
    id: String
    instanceId: Int
    label: String
    methodId: String
    """Whether this rate's shipping method has the Expedited checkbox enabled."""
    isExpedited: Boolean
  }

  type ShippingPackage {
    packageDetails: String
    rates: [ShippingRate]
  }

  type FreeShippingInfo {
    methodId: String
    instanceId: Int
    label: String
    """WooCommerce requires: '', coupon, min_amount, either, both"""
    requires: String
    minAmount: String
    """Whether the cart currently qualifies for this free shipping method"""
    eligible: Boolean
    """How much cart subtotal (pre-coupon) is still needed; 0 when eligible or no min"""
    amountRemaining: String
  }

  type CartTaxLine {
    productId: Int
    variationId: Int
    quantity: Float
    lineTotal: String
    lineTax: String
    name: String
    taxStatus: String
    taxClass: String
  }

  type CartTaxRateTotal {
    code: String
    label: String
    amount: String
  }

  """Sales tax preview (TaxCloud bridge or WooCommerce DB rates — CART_TAX_PROVIDER)."""
  type CartTaxBreakdown {
    success: Boolean
    provider: String
    taxTotal: String
    contentsTax: String
    shippingTax: String
    feeTax: String
    subtotal: String
    shippingTotal: String
    total: String
    currency: String
    message: String
    taxTotals: [CartTaxRateTotal]
    items: [CartTaxLine]
  }

  type Cart {
    total(format: PricingFieldFormatEnum): String
    subtotal(format: PricingFieldFormatEnum): String
    shippingTotal(format: PricingFieldFormatEnum): String
    """TaxCloud preview when delivery address is complete; 0.00 otherwise."""
    totalTax(format: PricingFieldFormatEnum): String
    """Whether the last tax preview succeeded (null when tax was not run)."""
    taxSuccess: Boolean
    """Debug / error detail from tax preview (null when tax was not run)."""
    taxMessage: String
    appliedCoupons: [AppliedCoupon]
    contents: CartToCartItemConnection
    availableShippingMethods: [ShippingPackage]
    chosenShippingMethods: [String]
    freeShippingInfo: FreeShippingInfo
  }

  type CustomerAddress {
    address1: String
    address2: String
    city: String
    company: String
    country: CountriesEnum
    email: String
    firstName: String
    lastName: String
    phone: String
    postcode: String
    state: String
  }

  type LineItemProductEdge {
    node: Product
  }

  type LineItemVariationEdge {
    node: ProductVariation
  }

  type LineItem {
    databaseId: Int
    productId: Int
    quantity: Int
    subtotal: String
    total: String
    isBundledItem: Boolean
    """Parent order line item id from Woo _bundled_by meta."""
    bundledByLineItemId: Int
    """Subscription cadence from line item meta when valid; null for one-time lines."""
    subscriptionFrequency: String
    product: LineItemProductEdge
    variation: LineItemVariationEdge
  }

  type LineItemConnection {
    nodes: [LineItem]
  }

  type ShippingLine {
    methodTitle: String
    total: String
  }

  type ShippingLineConnection {
    nodes: [ShippingLine]
  }

  type TaxLine {
    label: String
    taxTotal: String
  }

  type TaxLineConnection {
    nodes: [TaxLine]
  }

  type CouponLine {
    code: String
    discount: String
    discountTax: String
  }

  type CouponLineConnection {
    nodes: [CouponLine]
  }

  type AmazonMcfTracking {
    trackingNumber: String
    trackingUrl: String
    carrier: String
    status: String
    estimatedArrival: String
    sentToFbaAt: String
    traNumber: String
  }

  type AmazonMcfTraEventAddress {
    city: String
    state: String
    country: String
    postalCode: String
  }

  type AmazonMcfTraUpdate {
    eventDate: String
    eventCode: String
    eventDescription: String
    eventAddress: AmazonMcfTraEventAddress
    dateHeading: String
    timeLabel: String
    detail: String
    location: String
  }

  type AmazonMcfTraUpdates {
    traNumber: String
    orderId: Int
    packageNumber: Int
    available: Boolean
    currentStatus: String
    currentStatusDescription: String
    trackingNumber: String
    customerTrackingLink: String
    carrierCode: String
    carrierLabel: String
    shipDate: String
    estimatedArrivalDate: String
    updates: [AmazonMcfTraUpdate]
    source: String
    error: String
  }

  type Order {
    id: ID
    databaseId: Int
    orderNumber: String
    orderKey: String
    status: String
    currency: String
    date: String
    datePaid: String
    total: String
    subtotal: String
    shippingTotal: String
    totalTax: String
    paymentMethod: String
    paymentMethodTitle: String
    transactionId: String
    needsPayment: Boolean
    amazonMcfTrackingCode: String
    amazonMcfTracking: AmazonMcfTracking
    amazonMcfTraNumber: String
    """Package tracking timeline for a TRA (cached on the order as _ns_fba_amazon_tra_updates)."""
    amazonMcfTraUpdates(traNumber: String, refresh: Boolean = true): AmazonMcfTraUpdates
    billing: CustomerAddress
    shipping: CustomerAddress
    lineItems: LineItemConnection
    shippingLines: ShippingLineConnection
    taxLines: TaxLineConnection
    couponLines: CouponLineConnection
    """True when any line item includes a subscription frequency."""
    hasSubscriptions: Boolean
    """True when the order was created by subscription renewal (not initial checkout)."""
    isSubscriptionOrder: Boolean
    """True when GA4 purchase was already marked via markOrderGa4Tracked."""
    ga4PurchaseTracked: Boolean
  }

  type OrderConnection {
    nodes: [Order]
  }

  type PaymentToken {
    id: ID
    gateway: String
    token: String
    isDefault: Boolean
    type: String
    """Card brand (visa, mastercard, amex, etc.) for card payment methods."""
    cardType: String
    """Last 4 digits of the card."""
    last4: String
    """Card expiry month (MM)."""
    expiryMonth: String
    """Card expiry year (YYYY)."""
    expiryYear: String
  }

  type Customer {
    id: ID
    databaseId: Int
    email: String
    firstName: String
    lastName: String
    username: String
    sessionToken: String
    """True when the account email has been confirmed."""
    emailConfirmed: Boolean
    """True when guest checkout orders exist for this email (may merge after confirmation)."""
    hasGuestOrders: Boolean
    billing: CustomerAddress
    shipping: CustomerAddress
    orders: OrderConnection
    """Customer's saved payment methods (WooCommerce payment tokens)."""
    paymentTokens: [PaymentToken]
  }

  type User {
    id: ID
    databaseId: Int
    email: String
    firstName: String
    lastName: String
    username: String
    name: String
  }

  type LoginClient {
    authorizationUrl: String
    isEnabled: Boolean
    name: String
    provider: String
  }

  type MielandSubscriptionDiscount {
    frequency: String
    discountPercent: Float
  }

  type MielandSubscriptionSettings {
    discounts: [MielandSubscriptionDiscount]
  }

  type MielandSubscription {
    id: Int
    status: String
    productId: Int
    variationId: Int
    quantity: Int
    frequency: String
    nextPaymentAt: String
    parentOrderId: Int
    lastOrderId: Int
    lastPaymentError: String
    createdAt: String
    cancelledAt: String
  }

  type Category {
    name: String
    slug: String
    description: String
    count: Int
  }

  type CategoryConnection {
    nodes: [Category]
  }

  type Tag {
    name: String
    slug: String
  }

  type TagConnection {
    nodes: [Tag]
  }

  type AuthorNode {
    name: String
  }

  type AuthorEdge {
    node: AuthorNode
  }

  type FeaturedImageEdge {
    node: MediaItem
  }

  type Post {
    databaseId: Int
    id: ID
    slug: String
    title: String
    excerpt: String
    content: String
    date: String
    author: AuthorEdge
    categories: CategoryConnection
    tags: TagConnection
    featuredImage: FeaturedImageEdge
  }

  type RootQueryToPostConnection {
    nodes: [Post]
  }

  interface ContentTemplate {
    templateName: String
  }

  type DefaultTemplate implements ContentTemplate {
    templateName: String
  }

  type AcfLink {
    target: String
    title: String
    url: String
  }

  type AcfContentNode {
    databaseId: Int
  }

  type AcfContentNodeConnection {
    nodes: [AcfContentNode]
  }

  type AcfIconLink {
    icon: String
    link: AcfLink
  }

  type Page {
    databaseId: Int
    title: String
    slug: String
    uri: String
    content: String
    template: ContentTemplate
  }

  type RootQueryToPageConnection {
    nodes: [Page]
  }

  type NavigationFeaturedTile {
    title: String
    link: AcfLink
    image: MediaItemEdge
  }
  type NavigationSubmenuLink {
    link: AcfLink
    linkBadge: [String]
    submenuTitle: String
  }
  type NavigationSubmenuColumn {
    columnTitle: String
    shopAllLink: AcfLink
    links: [NavigationSubmenuLink]
  }
  type NavigationTopLink {
    featuredTitle: String
    featuredTiles: [NavigationFeaturedTile]
    link: AcfLink
    menuTitle: String
    submenuColumns: [NavigationSubmenuColumn]
  }
  type NavigationTopMenu {
    toplinks: [NavigationTopLink]
  }
  type NavigationFooterColumn {
    footerColumnTitle: String
    links: [NavigationSubmenuLink]
  }
  type NavigationSubscriptionBox {
    buttonTitle: String
    disclaimer: String
    fieldGroupName: String
    subtitle: String
    title: String
  }
  type NavigationTrustBadge {
    image: String
    title: String
  }
  type NavigationFooter {
    fdaDisclousure: String
    footerColumns: [NavigationFooterColumn]
    footerCopyright: String
    socialMediaLinks: [AcfIconLink]
    subscriptionBox: NavigationSubscriptionBox
    trustBadges: [NavigationTrustBadge]
  }
  type NavigationFields {
    logoImage: String
    promoText: String
    topMenuCta: AcfLink
  }
  type NavigationLink {
    title: String
    url: String
    target: String
  }
  type Navigation {
    id: ID
    termsOfService: NavigationLink
    privacyPolicy: NavigationLink
    robotsTxt: String
    pageTitle: String
    menuTitle: String
    topMenu: NavigationTopMenu
    footer: NavigationFooter
    navigationFields: NavigationFields
  }

  type LabReport {
    pdfFile: MediaItemEdge
    reportSubtitle: String
    reportTitle: String
  }
  type LabManualProduct {
    productName: String
    productImage: MediaItemEdge
  }
  type LabResultsFields {
    batchNumber: String
    reports: [LabReport]
    bb: String
    dateOfEntry: String
    dha: String
    npa: String
    glyphoseteTracesFree: String
    hmf: String
    honeyType: String
    leptosperin: String
    manualProduct: LabManualProduct
    mfd: String
    mgo: String
    origin: String
  }
  type LabResultAttachedProduct {
    node: Product
  }
  type LabResult {
    title: String
    databaseId: Int
    labResultsFields: LabResultsFields
    attachedProduct: LabResultAttachedProduct
  }
  type LabResultConnection {
    nodes: [LabResult]
  }

  input ProductQueryInput {
    include: [Int]
    status: String
  }

  input ProductVariationOrderbyInput {
    field: ProductVariationOrderByEnum
    order: OrderEnum
  }

  input ProductVariationQueryInput {
    orderby: ProductVariationOrderbyInput
  }

  input RootQueryToCategoryConnectionWhereArgs {
    orderby: TermObjectsConnectionOrderbyEnum
    order: OrderEnum
  }

  input ProductCategoryConnectionWhereArgs {
    hideEmpty: Boolean
  }

  input RootQueryToPostConnectionWhereArgs {
    status: PostStatusEnum
    categoryName: String
  }

  input RootQueryToPageConnectionWhereArgs {
    status: PostStatusEnum
    templateName: String
  }

  input LabResultsWhereArgs {
    status: PostStatusEnum
    title: String
  }

  input MetaDataInput {
    key: String!
    value: String
  }

  input CustomerAddressInput {
    firstName: String
    lastName: String
    company: String
    address1: String
    address2: String
    city: String
    state: String
    postcode: String
    country: CountriesEnum
    phone: String
    email: String
    overwrite: Boolean
  }

  input AddToCartInput {
    clientMutationId: String
    productId: Int!
    quantity: Int
    variationId: Int
    extraData: String
    calculateShippingTax: Boolean
  }

  input CartItemQuantityInput {
    key: ID!
    quantity: Int!
    extraData: String
  }

  input UpdateItemQuantitiesInput {
    clientMutationId: String
    items: [CartItemQuantityInput]
    calculateShippingTax: Boolean
  }

  input RemoveItemsFromCartInput {
    clientMutationId: String
    keys: [ID]
    calculateShippingTax: Boolean
  }

  input UpdateShippingMethodInput {
    clientMutationId: String
    shippingMethods: [String]
  }

  input ApplyCouponInput {
    clientMutationId: String
    code: String!
    """Billing email used to validate email-restricted (personal) coupons."""
    email: String
    calculateShippingTax: Boolean
  }

  input RemoveCouponsInput {
    clientMutationId: String
    codes: [String]
    calculateShippingTax: Boolean
  }

  input CalculateCartTaxInput {
    clientMutationId: String
    """Optional destination override; defaults to cart shipping then billing. Persisted on the cart session when provided."""
    address: CustomerAddressInput
    """Optional shipping cost override; defaults to chosen cart shipping."""
    shippingCost: String
    shippingMethodId: String
  }

  type CalculateCartTaxPayload {
    clientMutationId: String
    tax: CartTaxBreakdown
    """Cart with refreshed totalTax / total after tax preview."""
    cart: Cart
  }

  input CreateOrderInput {
    clientMutationId: String
    customerId: Int!
  }

  """
  Place order from the session cart via WooCommerce REST.
  Non-subscription $0 totals are marked paid immediately (post-create set_paid).
  Subscription $0 totals require a logged-in customer with a saved Stripe card (pm_…);
  otherwise checkout fails with extensions.code ZERO_SUBSCRIPTION_PAYMENT_METHOD_REQUIRED
  and no order is created. With a saved card, Stripe is validated first and set_paid plus
  renewal meta are sent on the WC REST order create so payment_complete runs on create.
  If the commerce cart was $0 but WooCommerce computes a non-zero order total after create,
  checkout fails with extensions.code ZERO_SUBSCRIPTION_TOTAL_MISMATCH: the order is placed
  on-hold, subscription rows for that parent order are cancelled, and the session cart is
  left intact so the customer can retry. When the commerce cart is above $0 but WooCommerce
  still totals $0, existing behavior is unchanged.
  """
  input CheckoutInput {
    clientMutationId: String
    paymentMethod: String
    metaData: [MetaDataInput]
    customerNote: String
    billing: CustomerAddressInput
    shipping: CustomerAddressInput
    shipToDifferentAddress: Boolean
  }

  """
  Pay an existing unpaid order (Stripe PaymentIntent or PayPal capture in commerce-api).
  """
  input ProcessOrderPaymentInput {
    clientMutationId: String
    orderId: Int!
    """Order key (wc_order_…). Optional when the API can load it from MySQL."""
    orderKey: String
    """Guest verification email when the order has no customer account."""
    billingEmail: String
    paymentMethod: String
    """
    Gateway fields from the storefront.
    Stripe: _stripe_source_id or wc-stripe-payment-method (pm_…).
    PayPal (ppcp-gateway): paypal_order_id (+ optional funding_source).
    """
    paymentData: [MetaDataInput]
  }

  input UpdateCustomerInput {
    clientMutationId: String
    id: ID
    firstName: String
    lastName: String
    email: String
    password: String
    billing: CustomerAddressInput
    shipping: CustomerAddressInput
    shippingSameAsBilling: Boolean
  }

  input RegisterCustomerInput {
    clientMutationId: String
    email: String!
    password: String!
    firstName: String
    lastName: String
    authenticate: Boolean
    billing: CustomerAddressInput
    shipping: CustomerAddressInput
  }

  input SendPasswordResetEmailInput {
    clientMutationId: String
    username: String!
  }

  input SendEmailVerificationInput {
    clientMutationId: String
  }

  input ConfirmCustomerEmailInput {
    clientMutationId: String
    """Verification key from the confirmation email."""
    key: String!
    """WordPress user_login (preferred)."""
    login: String
    """Alternate identity when login is absent."""
    email: String
    """WooCommerce-style numeric user id when login is absent."""
    id: ID
  }

  input ResetUserPasswordInput {
    clientMutationId: String
    """Reset key from the lost-password email."""
    key: String!
    """New password (min 8 characters)."""
    password: String!
    """WordPress user_login (preferred)."""
    login: String
    """Alternate identity when login is absent."""
    email: String
    """WooCommerce-style numeric user id when login is absent."""
    id: ID
  }

  type ResetUserPasswordPayload {
    success: Boolean
    login: String
    clientMutationId: String
  }

  input RequestPersonalCouponInput {
    clientMutationId: String
    email: String!
    """WooCommerce shop_coupon post ID to copy discount amount/type from."""
    couponId: Int
  }

  type PersonalCoupon {
    """WooCommerce shop_coupon post ID for the issued personal coupon."""
    id: Int!
    code: String!
    amount: String!
    discountType: String!
    description: String
    email: String!
  }

  type RequestPersonalCouponPayload {
    clientMutationId: String
    coupon: PersonalCoupon
    """True when a new coupon was created; false when an existing one was returned."""
    created: Boolean!
  }

  input PasswordCredentialsInput {
    username: String!
    password: String!
  }

  input OAuthResponseInput {
    code: String!
    state: String
  }

  input LoginInput {
    clientMutationId: String
    provider: LoginProviderEnum!
    credentials: PasswordCredentialsInput
    oauthResponse: OAuthResponseInput
  }

  input RefreshTokenInput {
    clientMutationId: String
    refreshToken: String!
  }

  input UpdateMielandSubscriptionInput {
    clientMutationId: String
    id: Int!
    frequency: String
    quantity: Int
  }

  input CancelMielandSubscriptionInput {
    clientMutationId: String
    id: Int!
  }

  input PauseMielandSubscriptionInput {
    clientMutationId: String
    id: Int!
  }

  input ResumeMielandSubscriptionInput {
    clientMutationId: String
    id: Int!
  }

  input SkipMielandSubscriptionDeliveryInput {
    id: ID!
  }

  input AddPaymentMethodInput {
    clientMutationId: String
    """Stripe PaymentMethod ID (pm_...)."""
    paymentMethodId: String!
    """Payment gateway (default: stripe)."""
    gateway: String
  }

  input DeletePaymentMethodInput {
    clientMutationId: String
    """WooCommerce payment token ID (matches PaymentToken.id)."""
    tokenId: ID!
  }

  input SetDefaultPaymentMethodInput {
    clientMutationId: String
    """WooCommerce payment token ID to set as default (matches PaymentToken.id)."""
    tokenId: ID!
  }

  type AddPaymentMethodPayload {
    clientMutationId: String
    paymentToken: PaymentToken
  }

  type DeletePaymentMethodPayload {
    clientMutationId: String
    success: Boolean
  }

  type SetDefaultPaymentMethodPayload {
    clientMutationId: String
    success: Boolean
  }

  type CartPayload {
    cart: Cart
    clientMutationId: String
  }

  type CreateOrderPayload {
    orderId: Int
    order: Order
    clientMutationId: String
  }

  type CheckoutPayload {
    customer: Customer
    order: Order
    redirect: String
    result: String
    """TaxCloud / SST preview from calculateCart(full) at checkout time."""
    tax: CartTaxBreakdown
    clientMutationId: String
  }

  type ProcessOrderPaymentPayload {
    clientMutationId: String
    order: Order
    """Gateway result: success | failure | pending | error."""
    result: String
    redirect: String
    paymentStatus: String
    paymentDetails: [MetaData]
    """Stripe PaymentIntent client secret for browser confirmation (Stripe.js / Express Checkout)."""
    clientSecret: String
    """Stripe publishable key for browser (pk_test_... or pk_live_...)."""
    publishableKey: String
    """True when Stripe PaymentIntent requires additional action (3DS, etc)."""
    requiresAction: Boolean
  }

  type UpdateCustomerPayload {
    customer: Customer
    clientMutationId: String
  }

  type RegisterCustomerPayload {
    authToken: String
    refreshToken: String
    customer: Customer
    clientMutationId: String
    """URI-encoded WP auth cookie value for cross-origin clients."""
    wpSession: String
    """URI-encoded WP Headless Login refresh token for cross-origin clients."""
    wpRefresh: String
  }

  type SendPasswordResetEmailPayload {
    """Always true — WordPress sends the reset email (no user enumeration)."""
    success: Boolean
    """Unused — reset mail is sent by WordPress."""
    token: String
    """Unused — reset mail is sent by WordPress."""
    login: String
    user: User
    clientMutationId: String
  }

  type SendEmailVerificationPayload {
    success: Boolean
    clientMutationId: String
  }

  type ConfirmCustomerEmailPayload {
    success: Boolean
    login: String
    clientMutationId: String
  }

  type LoginPayload {
    authToken: String
    authTokenExpiration: String
    refreshToken: String
    refreshTokenExpiration: String
    sessionToken: String
    clientMutationId: String
    customer: Customer
    user: User
    """URI-encoded WP auth cookie value for cross-origin clients."""
    wpSession: String
    """URI-encoded WP Headless Login refresh token for cross-origin clients."""
    wpRefresh: String
  }

  type RefreshTokenPayload {
    authToken: String
    authTokenExpiration: String
    refreshToken: String
    refreshTokenExpiration: String
    clientMutationId: String
    success: Boolean
    wpSession: String
    wpRefresh: String
  }

  input SyncWordPressSessionInput {
    clientMutationId: String
  }

  type SyncWordPressSessionPayload {
    clientMutationId: String
    success: Boolean
    wpSession: String
    wpRefresh: String
  }

  type UpdateMielandSubscriptionPayload {
    subscription: MielandSubscription
    clientMutationId: String
  }

  type CancelMielandSubscriptionPayload {
    subscription: MielandSubscription
    clientMutationId: String
  }

  type PauseMielandSubscriptionPayload {
    subscription: MielandSubscription
    clientMutationId: String
  }

  type ResumeMielandSubscriptionPayload {
    subscription: MielandSubscription
    clientMutationId: String
  }

  type SkipMielandSubscriptionDeliveryPayload {
    subscription: MielandSubscription
    clientMutationId: String
  }

  """Public WooCommerce PayPal Payments settings (no secrets)."""
  type PaypalSettings {
    clientId: String
    sandbox: Boolean
    enabled: Boolean
    merchantId: String
  }

  input CreatePayPalOrderInput {
    clientMutationId: String
    """Pay an existing unpaid WC order (pay-for-order). When set, cart is ignored."""
    orderId: Int
    orderKey: String
  }

  type CreatePayPalOrderPayload {
    clientMutationId: String
    """PayPal Orders v2 id — pass to processOrderPayment as paypal_order_id."""
    id: String
    status: String
  }

  type Query {
    cart(recalculateTotals: Boolean, calculateShippingTax: Boolean): Cart
    products(first: Int, where: ProductQueryInput): RootQueryToProductConnection
    customer(id: ID!): Customer
    order(id: ID!, idType: OrderIdTypeEnum): Order
    """
    Load an order for the payment-complete / GA4 purchase page by id + order key.
    Requires an exact orderKey match; customer-owned orders also require that user's JWT.
    Returns null when authorization fails (no hint which check failed).
    """
    orderByKey(orderId: Int!, orderKey: String!, billingEmail: String): Order
    loginClients: [LoginClient]
    mielandSubscriptionSettings: MielandSubscriptionSettings
    mielandSubscriptions(status: String): [MielandSubscription]
    mielandSubscription(id: Int!): MielandSubscription
    """Public PayPal Smart Button settings from WooCommerce PPCP options."""
    paypalSettings: PaypalSettings
    posts(first: Int, where: RootQueryToPostConnectionWhereArgs): RootQueryToPostConnection
    post(id: ID!, idType: PostIdType): Post
    categories(first: Int, where: RootQueryToCategoryConnectionWhereArgs): CategoryConnection
    productCategories(first: Int, where: ProductCategoryConnectionWhereArgs): ProductCategoryConnection
    pages(first: Int, where: RootQueryToPageConnectionWhereArgs): RootQueryToPageConnection
    page(id: ID!, idType: PageIdType): Page
    navigation: Navigation
    labResults(where: LabResultsWhereArgs): LabResultConnection
  }

  type Mutation {
    addToCart(input: AddToCartInput!): CartPayload
    removeItemsFromCart(input: RemoveItemsFromCartInput!): CartPayload
    updateItemQuantities(input: UpdateItemQuantitiesInput!): CartPayload
    updateShippingMethod(input: UpdateShippingMethodInput!): CartPayload
    applyCoupon(input: ApplyCouponInput!): CartPayload
    removeCoupons(input: RemoveCouponsInput!): CartPayload
    """
    Preview TaxCloud sales tax for the session cart (WP mieland/v1/cart-tax).
    Optional address is saved on the cart; returns breakdown plus refreshed cart totals.
    """
    calculateCartTax(input: CalculateCartTaxInput): CalculateCartTaxPayload
    createOrder(input: CreateOrderInput!): CreateOrderPayload
    checkout(input: CheckoutInput!): CheckoutPayload
    processOrderPayment(input: ProcessOrderPaymentInput!): ProcessOrderPaymentPayload
    """
    Create a PayPal Orders v2 order for the current cart total (or an unpaid WC order).
    Pass the returned id to checkout / processOrderPayment as paypal_order_id.
    """
    createPayPalOrder(input: CreatePayPalOrderInput): CreatePayPalOrderPayload
    updateCustomer(input: UpdateCustomerInput!): UpdateCustomerPayload
    registerCustomer(input: RegisterCustomerInput!): RegisterCustomerPayload
    sendPasswordResetEmail(input: SendPasswordResetEmailInput!): SendPasswordResetEmailPayload
    """
    Re-send the account email-confirmation link for the authenticated customer.
    """
    sendEmailVerification(input: SendEmailVerificationInput): SendEmailVerificationPayload
    """
    Confirm the account email using the key from the verification email.
    Provide login, or email, or numeric user id.
    """
    confirmCustomerEmail(input: ConfirmCustomerEmailInput!): ConfirmCustomerEmailPayload
    """
    Set a new password using the key from the lost-password email.
    Provide login, or email, or numeric user id.
    """
    resetUserPassword(input: ResetUserPasswordInput!): ResetUserPasswordPayload
    """
    Get or create a personal one-time WooCommerce coupon for the given email.
    Repeat requests return the same coupon code.
    """
    requestPersonalCoupon(input: RequestPersonalCouponInput!): RequestPersonalCouponPayload
    login(input: LoginInput!): LoginPayload
    refreshToken(input: RefreshTokenInput!): RefreshTokenPayload
    """Renew WP session cookies for cross-origin storefronts (requires JWT)."""
    syncWordPressSession(input: SyncWordPressSessionInput): SyncWordPressSessionPayload
    updateMielandSubscription(input: UpdateMielandSubscriptionInput!): UpdateMielandSubscriptionPayload
    cancelMielandSubscription(input: CancelMielandSubscriptionInput!): CancelMielandSubscriptionPayload
    pauseMielandSubscription(input: PauseMielandSubscriptionInput!): PauseMielandSubscriptionPayload
    resumeMielandSubscription(input: ResumeMielandSubscriptionInput!): ResumeMielandSubscriptionPayload
    """
    Skip the next scheduled subscription delivery by advancing nextPaymentAt one
    billing period from its current value. Requires an active subscription owned
    by the signed-in customer and is not allowed within 24 hours of the next delivery.
    """
    skipMielandSubscriptionDelivery(input: SkipMielandSubscriptionDeliveryInput!): SkipMielandSubscriptionDeliveryPayload
    """
    Add a saved payment method for the authenticated customer. Accepts a Stripe PaymentMethod ID (pm_...).
    The token is saved in WooCommerce payment_tokens for use in My Account and subscription renewals.
    """
    addPaymentMethod(input: AddPaymentMethodInput!): AddPaymentMethodPayload
    """
    Delete a saved payment method. Requires authentication and ownership.
    """
    deletePaymentMethod(input: DeletePaymentMethodInput!): DeletePaymentMethodPayload
    """
    Set the default payment method for subscription renewals. Requires authentication and ownership.
    """
    setDefaultPaymentMethod(input: SetDefaultPaymentMethodInput!): SetDefaultPaymentMethodPayload
    """
    Leave a WooCommerce product review. Requires Authorization Bearer JWT.
    Creates the review via WC REST and associates it with the authenticated user.
    """
    writeReview(input: WriteReviewInput!): WriteReviewPayload
    """
    Mark an order as having fired the storefront GA4 purchase event.
    Returns true only when newly marked; false if already tracked.
    Signed-in owner (orderKey optional) or guest with exact orderKey.
    """
    markOrderGa4Tracked(orderId: Int!, orderKey: String): Boolean
  }
`;
