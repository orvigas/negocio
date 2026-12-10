-- Caja de E2 T2 (REQ-F-057, PR 1: DT-T2-1 a DT-T2-15). Revisada a mano.
-- Aditiva: tablas nuevas, columnas nuevas de `sale` con valor por defecto (la imagen anterior sigue
-- escribiendo ventas) y llaves foráneas. Ningún dato se reescribe: los pagos de T1 ya guardan los códigos
-- `efectivo`, `tarjeta` y `transferencia`, que la semilla del catálogo crea antes de la llave foránea de
-- `sale_payment.method` (R-T2-3). Las ventas existentes quedan con `cash_assignment` NULL: anteriores a la
-- caja (PT-1).
-- Colación de cada tabla fijada a mano en utf8mb4_es_0900_as_cs (Prisma escribe utf8mb4_unicode_ci).

-- AlterTable
ALTER TABLE `sale` ADD COLUMN `cash_assignment` VARCHAR(16) NULL,
    ADD COLUMN `cash_session_id` INTEGER NULL,
    ADD COLUMN `tip_cents` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `tip_method` VARCHAR(16) NULL;

-- CreateTable
CREATE TABLE `payment_method` (
    `code` VARCHAR(16) NOT NULL,
    `name` VARCHAR(40) NOT NULL,
    `name_key` VARCHAR(48) NOT NULL,
    `count_mode` VARCHAR(16) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `position` INTEGER NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `created_at` DATETIME(3) NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by_id` INTEGER NULL,
    `updated_by_name` VARCHAR(60) NOT NULL,

    UNIQUE INDEX `payment_method_name_key_key`(`name_key`),
    PRIMARY KEY (`code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `payment_method_change` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `method_code` VARCHAR(16) NOT NULL,
    `action` VARCHAR(16) NOT NULL,
    `name_before` VARCHAR(40) NULL,
    `name_after` VARCHAR(40) NOT NULL,
    `mode_before` VARCHAR(16) NULL,
    `mode_after` VARCHAR(16) NOT NULL,
    `active_before` BOOLEAN NULL,
    `active_after` BOOLEAN NOT NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NULL,
    `actor_name` VARCHAR(60) NOT NULL,

    INDEX `payment_method_change_method_code_id_idx`(`method_code`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_setting` (
    `id` TINYINT NOT NULL,
    `suggested_float_cents` INTEGER NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `updated_at` DATETIME(3) NULL,
    `updated_by_id` INTEGER NULL,
    `updated_by_name` VARCHAR(60) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_setting_change` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `before_cents` INTEGER NOT NULL,
    `after_cents` INTEGER NOT NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NULL,
    `actor_name` VARCHAR(60) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_session` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `status` VARCHAR(16) NOT NULL,
    `open_slot` TINYINT NULL,
    `business_date` DATE NOT NULL,
    `opened_at` DATETIME(3) NOT NULL,
    `opened_by_id` INTEGER NOT NULL,
    `opened_by_name` VARCHAR(60) NOT NULL,
    `float_cents` BIGINT NOT NULL,
    `suggested_float_cents` INTEGER NOT NULL,
    `open_note` VARCHAR(400) NULL,
    `idempotency_key` VARCHAR(120) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,
    `closed_at` DATETIME(3) NULL,
    `closed_by_id` INTEGER NULL,
    `closed_by_name` VARCHAR(60) NULL,

    UNIQUE INDEX `cash_session_open_slot_key`(`open_slot`),
    UNIQUE INDEX `cash_session_idempotency_key_key`(`idempotency_key`),
    INDEX `cash_session_opened_at_idx`(`opened_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_count_line` (
    `session_id` INTEGER NOT NULL,
    `stage` VARCHAR(16) NOT NULL,
    `position` TINYINT NOT NULL,
    `kind` VARCHAR(16) NOT NULL,
    `denomination_cents` INTEGER NULL,
    `pieces` SMALLINT NOT NULL,
    `amount_cents` BIGINT NOT NULL,

    PRIMARY KEY (`session_id`, `stage`, `position`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_movement` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `session_id` INTEGER NOT NULL,
    `type` VARCHAR(16) NOT NULL,
    `amount_cents` INTEGER NOT NULL,
    `reason` VARCHAR(400) NOT NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NOT NULL,
    `actor_name` VARCHAR(60) NOT NULL,
    `idempotency_key` VARCHAR(120) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,

    UNIQUE INDEX `cash_movement_idempotency_key_key`(`idempotency_key`),
    INDEX `cash_movement_session_id_id_idx`(`session_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_cut` (
    `session_id` INTEGER NOT NULL,
    `closed_at` DATETIME(3) NOT NULL,
    `closed_by_id` INTEGER NOT NULL,
    `closed_by_name` VARCHAR(60) NOT NULL,
    `idempotency_key` VARCHAR(120) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,
    `float_cents` BIGINT NOT NULL,
    `entries_cents` BIGINT NOT NULL,
    `withdrawals_cents` BIGINT NOT NULL,
    `tip_payouts_cents` BIGINT NOT NULL,
    `sale_count` INTEGER NOT NULL,
    `cancelled_count` INTEGER NOT NULL,
    `cancelled_cents` BIGINT NOT NULL,

    UNIQUE INDEX `cash_cut_idempotency_key_key`(`idempotency_key`),
    PRIMARY KEY (`session_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_cut_line` (
    `session_id` INTEGER NOT NULL,
    `method_code` VARCHAR(16) NOT NULL,
    `position` INTEGER NOT NULL,
    `method_name` VARCHAR(40) NOT NULL,
    `count_mode` VARCHAR(16) NOT NULL,
    `sales_cents` BIGINT NOT NULL,
    `tips_cents` BIGINT NOT NULL,
    `expected_cents` BIGINT NOT NULL,
    `counted_cents` BIGINT NULL,
    `difference_cents` BIGINT NULL,

    INDEX `cash_cut_line_method_code_idx`(`method_code`),
    PRIMARY KEY (`session_id`, `method_code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_cut_breakdown` (
    `session_id` INTEGER NOT NULL,
    `business` ENUM('molotes', 'birria') NOT NULL,
    `actor_id` INTEGER NOT NULL,
    `actor_name` VARCHAR(60) NOT NULL,
    `method_code` VARCHAR(16) NOT NULL,
    `sales_cents` BIGINT NOT NULL,
    `tips_cents` BIGINT NOT NULL,
    `sale_count` INTEGER NOT NULL,

    INDEX `cash_cut_breakdown_method_code_idx`(`method_code`),
    PRIMARY KEY (`session_id`, `business`, `actor_id`, `method_code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `cash_cut_adjustment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `session_id` INTEGER NOT NULL,
    `sale_id` INTEGER NOT NULL,
    `kind` VARCHAR(16) NOT NULL,
    `at` DATETIME(3) NOT NULL,
    `actor_id` INTEGER NOT NULL,
    `actor_name` VARCHAR(60) NOT NULL,

    INDEX `cash_cut_adjustment_session_id_id_idx`(`session_id`, `id`),
    UNIQUE INDEX `cash_cut_adjustment_sale_id_kind_key`(`sale_id`, `kind`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- Catálogo inicial (RF-T2-1). La app lo vuelve a crear si falta (p. ej. tras el TRUNCATE de las pruebas).
INSERT INTO `payment_method` (`code`, `name`, `name_key`, `count_mode`, `active`, `position`, `version`, `created_at`, `updated_at`, `updated_by_id`, `updated_by_name`) VALUES
    ('efectivo', 'Efectivo', 'efectivo', 'denominaciones', true, 1, 1, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3), NULL, 'Sistema'),
    ('tarjeta', 'Tarjeta', 'tarjeta', 'importe', true, 2, 1, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3), NULL, 'Sistema'),
    ('transferencia', 'Transferencia', 'transferencia', 'sin_conteo', true, 3, 1, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3), NULL, 'Sistema'),
    ('vales', 'Vales', 'vales', 'importe', true, 4, 1, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3), NULL, 'Sistema');

-- Fondo sugerido inicial: $0 hasta que lo configuren (PT-6). Sin fila también vale $0.
INSERT INTO `cash_setting` (`id`, `suggested_float_cents`, `version`) VALUES (1, 0, 1);

-- CreateIndex
CREATE INDEX `sale_cash_session_id_cash_assignment_status_idx` ON `sale`(`cash_session_id`, `cash_assignment`, `status`);

-- CreateIndex
CREATE INDEX `sale_cash_assignment_business_date_idx` ON `sale`(`cash_assignment`, `business_date`);

-- CreateIndex
CREATE INDEX `sale_tip_method_idx` ON `sale`(`tip_method`);

-- CreateIndex
CREATE INDEX `sale_payment_method_idx` ON `sale_payment`(`method`);

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_tip_method_fkey` FOREIGN KEY (`tip_method`) REFERENCES `payment_method`(`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale` ADD CONSTRAINT `sale_cash_session_id_fkey` FOREIGN KEY (`cash_session_id`) REFERENCES `cash_session`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_payment` ADD CONSTRAINT `sale_payment_method_fkey` FOREIGN KEY (`method`) REFERENCES `payment_method`(`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payment_method_change` ADD CONSTRAINT `payment_method_change_method_code_fkey` FOREIGN KEY (`method_code`) REFERENCES `payment_method`(`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_count_line` ADD CONSTRAINT `cash_count_line_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `cash_session`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_movement` ADD CONSTRAINT `cash_movement_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `cash_session`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut` ADD CONSTRAINT `cash_cut_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `cash_session`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut_line` ADD CONSTRAINT `cash_cut_line_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `cash_cut`(`session_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut_line` ADD CONSTRAINT `cash_cut_line_method_code_fkey` FOREIGN KEY (`method_code`) REFERENCES `payment_method`(`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut_breakdown` ADD CONSTRAINT `cash_cut_breakdown_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `cash_cut`(`session_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut_breakdown` ADD CONSTRAINT `cash_cut_breakdown_method_code_fkey` FOREIGN KEY (`method_code`) REFERENCES `payment_method`(`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut_adjustment` ADD CONSTRAINT `cash_cut_adjustment_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `cash_session`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cash_cut_adjustment` ADD CONSTRAINT `cash_cut_adjustment_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sale`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
