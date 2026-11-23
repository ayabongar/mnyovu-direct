-- Mnyovu Direct production MVP migration draft.
-- Review against the selected production database before applying.
CREATE TABLE IF NOT EXISTS business_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  businessName VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  phone VARCHAR(32),
  logoUrl TEXT,
  openingHours TEXT,
  acceptingOrders TINYINT NOT NULL DEFAULT 1,
  currency VARCHAR(3) NOT NULL DEFAULT 'ZAR',
  serviceAreaConfig TEXT,
  deliveryFeeRules TEXT,
  minimumOrderCents INT NOT NULL DEFAULT 0,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  displayOrder INT NOT NULL DEFAULT 0,
  active TINYINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS menu_products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  categoryId INT NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  priceCents INT NOT NULL,
  imageUrl TEXT,
  active TINYINT NOT NULL DEFAULT 1,
  available TINYINT NOT NULL DEFAULT 1,
  displayOrder INT NOT NULL DEFAULT 0,
  dietaryMetadata TEXT,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_menu_products_category (categoryId)
);

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  mobile VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  publicReference VARCHAR(40) NOT NULL UNIQUE,
  capabilityTokenHash VARCHAR(128) NOT NULL,
  customerId INT,
  customerName VARCHAR(160) NOT NULL,
  customerMobile VARCHAR(32) NOT NULL,
  fulfilmentType ENUM('delivery','collection') NOT NULL,
  address TEXT,
  area VARCHAR(160),
  landmark VARCHAR(160),
  notes TEXT,
  subtotalCents INT NOT NULL,
  deliveryFeeCents INT NOT NULL,
  totalCents INT NOT NULL,
  orderStatus VARCHAR(32) NOT NULL DEFAULT 'NEW',
  paymentStatus VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  idempotencyKey VARCHAR(128) NOT NULL UNIQUE,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  acceptedAt TIMESTAMP NULL,
  preparingAt TIMESTAMP NULL,
  readyAt TIMESTAMP NULL,
  collectedAt TIMESTAMP NULL,
  deliveredAt TIMESTAMP NULL,
  rejectedAt TIMESTAMP NULL,
  INDEX idx_orders_status_created (orderStatus, createdAt)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL,
  productId INT NULL,
  productNameSnapshot VARCHAR(160) NOT NULL,
  unitPriceCentsSnapshot INT NOT NULL,
  quantity INT NOT NULL,
  lineTotalCents INT NOT NULL,
  selectedOptionsSnapshot TEXT,
  INDEX idx_order_items_order (orderId)
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL,
  method VARCHAR(16) NOT NULL,
  provider VARCHAR(80),
  providerReference VARCHAR(160),
  amountCents INT NOT NULL,
  status VARCHAR(32) NOT NULL,
  verifiedBy INT NULL,
  verifiedAt TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_payments_order (orderId)
);

CREATE TABLE IF NOT EXISTS riders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  displayName VARCHAR(100) NOT NULL,
  authUserId INT NULL,
  active TINYINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS delivery_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL UNIQUE,
  riderId INT NOT NULL,
  assignedBy INT NOT NULL,
  assignedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  collectedAt TIMESTAMP NULL,
  deliveredAt TIMESTAMP NULL,
  failureReason TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'ASSIGNED',
  INDEX idx_assignments_rider_status (riderId, status)
);

CREATE TABLE IF NOT EXISTS delivery_areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  active TINYINT NOT NULL DEFAULT 1,
  boundaryConfig TEXT,
  feeCents INT NOT NULL,
  estimatedMinutes INT NULL,
  sortOrder INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS order_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL,
  actorUserId INT NULL,
  eventType VARCHAR(80) NOT NULL,
  oldValue TEXT,
  newValue TEXT,
  reason TEXT,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_order_events_order_created (orderId, createdAt)
);
