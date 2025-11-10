-- ===== 1) DATABASE
CREATE DATABASE IF NOT EXISTS game_catalog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE game_catalog;

-- ===== 2) GAMES
CREATE TABLE games (
  id CHAR(36) NOT NULL,
  auto_idx BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(16) NOT NULL,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY (code),
  UNIQUE KEY (slug),
  UNIQUE KEY (auto_idx)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER $$
CREATE TRIGGER games_bi BEFORE INSERT ON games
FOR EACH ROW
BEGIN
  IF NEW.id IS NULL OR NEW.id = '' THEN
    SET NEW.id = UUID();
  END IF;
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    SET NEW.slug = LOWER(REPLACE(TRIM(NEW.name), ' ', '-'));
  END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER games_ai AFTER INSERT ON games
FOR EACH ROW
BEGIN
  UPDATE games SET code = CONCAT('G', LPAD(NEW.auto_idx, 3, '0')) WHERE id = NEW.id;
END$$
DELIMITER ;

-- ===== 3) CATEGORIES
CREATE TABLE categories (
  id CHAR(36) NOT NULL,
  auto_idx BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  game_id CHAR(36) NOT NULL,
  code VARCHAR(16) NOT NULL,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  UNIQUE KEY (game_id, slug),
  UNIQUE KEY (code),
  UNIQUE KEY (auto_idx)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER $$
CREATE TRIGGER categories_bi BEFORE INSERT ON categories
FOR EACH ROW
BEGIN
  IF NEW.id IS NULL OR NEW.id = '' THEN
    SET NEW.id = UUID();
  END IF;
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    SET NEW.slug = LOWER(REPLACE(TRIM(NEW.name), ' ', '-'));
  END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER categories_ai AFTER INSERT ON categories
FOR EACH ROW
BEGIN
  UPDATE categories SET code = CONCAT('C', LPAD(NEW.auto_idx, 3, '0')) WHERE id = NEW.id;
END$$
DELIMITER ;

-- ===== 4) ITEMS (tanpa difficulty)
CREATE TABLE items (
  id CHAR(36) NOT NULL,
  auto_idx BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id CHAR(36) NOT NULL,
  code VARCHAR(16) NOT NULL,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL,
  description TEXT NULL,
  price DECIMAL(13,2) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 0,
  is_available TINYINT(1) AS (IF(price IS NULL, 0, IF(is_active=1, 1, 0))) STORED,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  UNIQUE KEY (category_id, slug),
  UNIQUE KEY (code),
  UNIQUE KEY (auto_idx),
  INDEX idx_category (category_id),
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER $$
CREATE TRIGGER items_bi BEFORE INSERT ON items
FOR EACH ROW
BEGIN
  IF NEW.id IS NULL OR NEW.id = '' THEN
    SET NEW.id = UUID();
  END IF;
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    SET NEW.slug = LOWER(REPLACE(TRIM(NEW.name), ' ', '-'));
  END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER items_ai AFTER INSERT ON items
FOR EACH ROW
BEGIN
  UPDATE items SET code = CONCAT('I', LPAD(NEW.auto_idx, 4, '0')) WHERE id = NEW.id;
END$$
DELIMITER ;

-- ===== 5) PURCHASES (pelacakan pembelian)
CREATE TABLE purchases (
  id CHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  item_id CHAR(36) NOT NULL,
  qty INT UNSIGNED NOT NULL DEFAULT 1,
  price_at_purchase DECIMAL(13,2) NOT NULL,
  buyer_info JSON NULL,
  source VARCHAR(100) NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE RESTRICT,
  INDEX idx_item_time (item_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER $$
CREATE TRIGGER purchases_bi BEFORE INSERT ON purchases
FOR EACH ROW
BEGIN
  IF NEW.id IS NULL OR NEW.id = '' THEN
    SET NEW.id = UUID();
  END IF;
END$$
DELIMITER ;

-- ===== 6) ITEM PRICE HISTORY
CREATE TABLE item_price_history (
  id CHAR(36) NOT NULL,
  item_id CHAR(36) NOT NULL,
  old_price DECIMAL(13,2) NULL,
  new_price DECIMAL(13,2) NULL,
  changed_by VARCHAR(100) NULL,
  changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER $$
CREATE TRIGGER item_price_change AFTER UPDATE ON items
FOR EACH ROW
BEGIN
  IF (OLD.price <=> NEW.price) = 0 THEN
    INSERT INTO item_price_history(id, item_id, old_price, new_price, changed_by)
    VALUES (UUID(), NEW.id, OLD.price, NEW.price, NULL);
  END IF;
END$$
DELIMITER ;

-- ===== 7) AUDIT LOG
CREATE TABLE audit_log (
  id CHAR(36) NOT NULL,
  entity VARCHAR(80) NOT NULL,
  entity_id CHAR(36) NOT NULL,
  action VARCHAR(50) NOT NULL,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER $$
CREATE TRIGGER generic_audit_items_update AFTER UPDATE ON items
FOR EACH ROW
BEGIN
  INSERT INTO audit_log(id, entity, entity_id, action, metadata)
  VALUES (UUID(), 'items', NEW.id, 'update', JSON_OBJECT('old_price', OLD.price, 'new_price', NEW.price));
END$$
DELIMITER ;
