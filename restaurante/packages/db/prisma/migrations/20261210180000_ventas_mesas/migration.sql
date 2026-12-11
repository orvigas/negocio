-- Mesas y cuentas de E2 (REQ-F-058, PR 1: DT-58-1). Revisada a mano.
-- Aditiva: tablas nuevas y dos columnas de `sale` que admiten NULL (la imagen anterior sigue escribiendo ventas
-- directas). Ningún dato se reescribe: las ventas existentes quedan sin cuenta (CA-58-17). Una instalación nueva
-- arranca sin mesas (PC-58-2). `dining_table.open_tab_id` es la ocupación de la mesa (DT-58-3) y
-- `sale.tab_diner_id` UNIQUE garantiza una venta por comensal (RN-58-3).
-- Colación de cada tabla fijada a mano en utf8mb4_es_0900_as_cs (Prisma escribe utf8mb4_unicode_ci).
-- AlterTable
ALTER TABLE `sale` ADD COLUMN `tab_diner_id` INTEGER NULL,
    ADD COLUMN `tab_id` INTEGER NULL;

-- CreateTable
CREATE TABLE `dining_table` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(20) NOT NULL,
    `name_key` VARCHAR(24) NOT NULL,
    `position` INTEGER NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `open_tab_id` INTEGER NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by_id` INTEGER NULL,
    `updated_by_name` VARCHAR(60) NOT NULL,

    UNIQUE INDEX `dining_table_name_key_key`(`name_key`),
    INDEX `dining_table_open_tab_id_idx`(`open_tab_id`),
    INDEX `dining_table_active_position_idx`(`active`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `dining_table_change` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `table_id` INTEGER NOT NULL,
    `action` VARCHAR(16) NOT NULL,
    `before` VARCHAR(20) NULL,
    `after` VARCHAR(20) NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NULL,
    `actor_name` VARCHAR(60) NOT NULL,

    INDEX `dining_table_change_table_id_id_idx`(`table_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `tab` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `business` ENUM('molotes', 'birria') NOT NULL,
    `status` VARCHAR(16) NOT NULL,
    `business_date` DATE NOT NULL,
    `opened_at` DATETIME(3) NOT NULL,
    `opened_by_id` INTEGER NOT NULL,
    `opened_by_name` VARCHAR(60) NOT NULL,
    `closed_at` DATETIME(3) NULL,
    `cancelled_at` DATETIME(3) NULL,
    `cancelled_by_id` INTEGER NULL,
    `cancelled_by_name` VARCHAR(60) NULL,
    `cancel_reason` VARCHAR(400) NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `idempotency_key` VARCHAR(120) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,

    UNIQUE INDEX `tab_idempotency_key_key`(`idempotency_key`),
    INDEX `tab_status_business_date_idx`(`status`, `business_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `tab_table` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tab_id` INTEGER NOT NULL,
    `table_id` INTEGER NOT NULL,
    `added_at` DATETIME(3) NOT NULL,
    `added_by_id` INTEGER NOT NULL,
    `added_by_name` VARCHAR(60) NOT NULL,
    `released_at` DATETIME(3) NULL,
    `released_by_id` INTEGER NULL,
    `released_by_name` VARCHAR(60) NULL,

    INDEX `tab_table_tab_id_released_at_idx`(`tab_id`, `released_at`),
    INDEX `tab_table_table_id_idx`(`table_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `tab_diner` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tab_id` INTEGER NOT NULL,
    `position` INTEGER NOT NULL,
    `name` VARCHAR(40) NULL,
    `status` VARCHAR(16) NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `sale_id` INTEGER NULL,

    UNIQUE INDEX `tab_diner_sale_id_key`(`sale_id`),
    UNIQUE INDEX `tab_diner_tab_id_position_key`(`tab_id`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `tab_line` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tab_id` INTEGER NOT NULL,
    `diner_id` INTEGER NOT NULL,
    `unit_key` VARCHAR(64) NOT NULL,
    `product_id` INTEGER NOT NULL,
    `unit_kind` VARCHAR(16) NOT NULL,
    `product_name` VARCHAR(80) NOT NULL,
    `unit_label` VARCHAR(48) NULL,
    `variant_item_id` INTEGER NULL,
    `variant_name` VARCHAR(80) NULL,
    `quantity` INTEGER NOT NULL,
    `price_cents` INTEGER NOT NULL,
    `amount_cents` INTEGER NOT NULL,
    `status` VARCHAR(16) NOT NULL,
    `added_at` DATETIME(3) NOT NULL,
    `added_by_id` INTEGER NOT NULL,
    `added_by_name` VARCHAR(60) NOT NULL,
    `removed_at` DATETIME(3) NULL,
    `removed_by_id` INTEGER NULL,
    `removed_by_name` VARCHAR(60) NULL,
    `remove_reason` VARCHAR(400) NULL,

    INDEX `tab_line_tab_id_id_idx`(`tab_id`, `id`),
    INDEX `tab_line_diner_id_status_idx`(`diner_id`, `status`),
    INDEX `tab_line_product_id_idx`(`product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `tab_event` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tab_id` INTEGER NOT NULL,
    `action` VARCHAR(24) NOT NULL,
    `line_id` INTEGER NULL,
    `diner_id` INTEGER NULL,
    `from_diner_id` INTEGER NULL,
    `to_diner_id` INTEGER NULL,
    `table_id` INTEGER NULL,
    `from_table_id` INTEGER NULL,
    `reason` VARCHAR(400) NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NOT NULL,
    `actor_name` VARCHAR(60) NOT NULL,

    INDEX `tab_event_tab_id_id_idx`(`tab_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `sale_table` (
    `sale_id` INTEGER NOT NULL,
    `table_id` INTEGER NOT NULL,

    INDEX `sale_table_table_id_idx`(`table_id`),
    PRIMARY KEY (`sale_id`, `table_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateIndex
CREATE UNIQUE INDEX `sale_tab_diner_id_key` ON `sale`(`tab_diner_id`);

-- CreateIndex
CREATE INDEX `sale_tab_id_idx` ON `sale`(`tab_id`);

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_tab_id_fkey` FOREIGN KEY (`tab_id`) REFERENCES `tab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_tab_diner_id_fkey` FOREIGN KEY (`tab_diner_id`) REFERENCES `tab_diner`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dining_table` ADD CONSTRAINT `dining_table_open_tab_id_fkey` FOREIGN KEY (`open_tab_id`) REFERENCES `tab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dining_table_change` ADD CONSTRAINT `dining_table_change_table_id_fkey` FOREIGN KEY (`table_id`) REFERENCES `dining_table`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab` ADD CONSTRAINT `tab_opened_by_id_fkey` FOREIGN KEY (`opened_by_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_table` ADD CONSTRAINT `tab_table_tab_id_fkey` FOREIGN KEY (`tab_id`) REFERENCES `tab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_table` ADD CONSTRAINT `tab_table_table_id_fkey` FOREIGN KEY (`table_id`) REFERENCES `dining_table`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_diner` ADD CONSTRAINT `tab_diner_tab_id_fkey` FOREIGN KEY (`tab_id`) REFERENCES `tab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_line` ADD CONSTRAINT `tab_line_tab_id_fkey` FOREIGN KEY (`tab_id`) REFERENCES `tab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_line` ADD CONSTRAINT `tab_line_diner_id_fkey` FOREIGN KEY (`diner_id`) REFERENCES `tab_diner`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_line` ADD CONSTRAINT `tab_line_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tab_event` ADD CONSTRAINT `tab_event_tab_id_fkey` FOREIGN KEY (`tab_id`) REFERENCES `tab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_table` ADD CONSTRAINT `sale_table_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sale`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_table` ADD CONSTRAINT `sale_table_table_id_fkey` FOREIGN KEY (`table_id`) REFERENCES `dining_table`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

