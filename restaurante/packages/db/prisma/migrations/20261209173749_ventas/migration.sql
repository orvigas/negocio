-- Ventas T1 (REQ-F-056, E2): rol Cajero, venta con líneas y pagos, enlaces de las unidades de venta con su
-- historial y el contador del folio. Revisada a mano.
-- Aditiva: el rol va al final del ENUM `user.role` (sin reconstruir la tabla; la imagen anterior arranca con
-- DATABASE_ALLOW_NEWER_SCHEMA mientras no haya usuarios Cajero, ver despliegue.md §6) y las tablas `sale*`
-- son nuevas: la imagen anterior no las lee. Colación de cada tabla fijada a mano en utf8mb4_es_0900_as_cs
-- (Prisma escribe utf8mb4_unicode_ci).

-- AlterTable
ALTER TABLE `user` MODIFY `role` ENUM('admin', 'editor', 'gerente', 'cocina', 'cajero') NOT NULL;

-- CreateTable
CREATE TABLE `sale` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `folio` INTEGER NOT NULL,
    `business` ENUM('molotes', 'birria') NOT NULL,
    `status` VARCHAR(16) NOT NULL,
    `sold_at` DATETIME(3) NOT NULL,
    `recorded_at` DATETIME(3) NOT NULL,
    `business_date` DATE NOT NULL,
    `total_cents` INTEGER NOT NULL,
    `cost_total` DECIMAL(19, 4) NOT NULL,
    `cost_incomplete` BOOLEAN NOT NULL DEFAULT false,
    `no_discount` BOOLEAN NOT NULL DEFAULT false,
    `late_note` VARCHAR(400) NULL,
    `document_id` INTEGER NULL,
    `idempotency_key` VARCHAR(120) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,
    `actor_id` INTEGER NOT NULL,
    `actor_name` VARCHAR(60) NOT NULL,
    `cancelled_at` DATETIME(3) NULL,
    `cancel_reason` VARCHAR(400) NULL,
    `cancelled_by_id` INTEGER NULL,
    `cancelled_by_name` VARCHAR(60) NULL,
    `cancel_document_id` INTEGER NULL,

    UNIQUE INDEX `sale_folio_key`(`folio`),
    UNIQUE INDEX `sale_document_id_key`(`document_id`),
    UNIQUE INDEX `sale_idempotency_key_key`(`idempotency_key`),
    UNIQUE INDEX `sale_cancel_document_id_key`(`cancel_document_id`),
    INDEX `sale_business_date_id_idx`(`business_date`, `id`),
    INDEX `sale_business_business_date_idx`(`business`, `business_date`),
    INDEX `sale_actor_id_id_idx`(`actor_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `sale_line` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sale_id` INTEGER NOT NULL,
    `line` INTEGER NOT NULL,
    `product_id` INTEGER NOT NULL,
    `unit_key` VARCHAR(64) NOT NULL,
    `product_name` VARCHAR(80) NOT NULL,
    `unit_label` VARCHAR(48) NULL,
    `unit_price_cents` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL,
    `amount_cents` INTEGER NOT NULL,
    `item_id` INTEGER NULL,
    `link_quantity` DECIMAL(13, 3) NULL,
    `variant_item_id` INTEGER NULL,
    `recipe_version_id` INTEGER NULL,
    `cost_value` DECIMAL(19, 4) NULL,
    `cost_incomplete` BOOLEAN NOT NULL DEFAULT false,
    `no_discount_reason` VARCHAR(24) NULL,

    INDEX `sale_line_product_id_idx`(`product_id`),
    INDEX `sale_line_no_discount_reason_sale_id_idx`(`no_discount_reason`, `sale_id`),
    UNIQUE INDEX `sale_line_sale_id_line_key`(`sale_id`, `line`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `sale_payment` (
    `sale_id` INTEGER NOT NULL,
    `position` INTEGER NOT NULL,
    `method` VARCHAR(16) NOT NULL,
    `amount_cents` INTEGER NOT NULL,

    PRIMARY KEY (`sale_id`, `position`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `sale_link` (
    `unit_key` VARCHAR(64) NOT NULL,
    `business` ENUM('molotes', 'birria') NOT NULL,
    `product_id` INTEGER NOT NULL,
    `item_id` INTEGER NOT NULL,
    `quantity` DECIMAL(13, 3) NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by_id` INTEGER NULL,
    `updated_by_name` VARCHAR(60) NOT NULL,

    INDEX `sale_link_business_idx`(`business`),
    INDEX `sale_link_item_id_idx`(`item_id`),
    PRIMARY KEY (`unit_key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `sale_link_change` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `unit_key` VARCHAR(64) NOT NULL,
    `business` ENUM('molotes', 'birria') NOT NULL,
    `product_id` INTEGER NOT NULL,
    `unit_label` VARCHAR(130) NOT NULL,
    `action` VARCHAR(16) NOT NULL,
    `item_id_before` INTEGER NULL,
    `item_name_before` VARCHAR(80) NULL,
    `quantity_before` DECIMAL(13, 3) NULL,
    `item_id_after` INTEGER NULL,
    `item_name_after` VARCHAR(80) NULL,
    `quantity_after` DECIMAL(13, 3) NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NULL,
    `actor_name` VARCHAR(60) NOT NULL,

    INDEX `sale_link_change_unit_key_id_idx`(`unit_key`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `sale_folio` (
    `id` TINYINT NOT NULL,
    `last` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- Fila única del contador del folio (DT-1). La app la crea también si falta (INSERT … ON DUPLICATE KEY UPDATE).
INSERT INTO `sale_folio` (`id`, `last`) VALUES (1, 0);

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_document_id_fkey` FOREIGN KEY (`document_id`) REFERENCES `inventory_document`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_cancel_document_id_fkey` FOREIGN KEY (`cancel_document_id`) REFERENCES `inventory_document`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_line` ADD CONSTRAINT `sale_line_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sale`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_line` ADD CONSTRAINT `sale_line_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_payment` ADD CONSTRAINT `sale_payment_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sale`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_link` ADD CONSTRAINT `sale_link_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_link` ADD CONSTRAINT `sale_link_item_id_fkey` FOREIGN KEY (`item_id`) REFERENCES `inventory_item`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
