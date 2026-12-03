-- Conteos físicos (REQ-F-052, T4, RF-T4-4, RN-T4-4 y DT-T4-1). Revisada a mano.
-- Aditiva: dos tablas nuevas que la imagen anterior (PR 2) no lee. `open_slot` vale 1 mientras el conteo está
-- abierto y NULL después: su índice único garantiza en la base que solo haya un conteo abierto (PV-T4-4).
-- Colación de cada tabla fijada a mano en utf8mb4_es_0900_as_cs (Prisma escribe utf8mb4_unicode_ci).

-- CreateTable
CREATE TABLE `inventory_count` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `status` VARCHAR(16) NOT NULL,
    `open_slot` TINYINT NULL,
    `category_id` INTEGER NULL,
    `opened_at` DATETIME(3) NOT NULL,
    `opened_by_id` INTEGER NULL,
    `opened_by_name` VARCHAR(60) NOT NULL,
    `closed_at` DATETIME(3) NULL,
    `closed_by_id` INTEGER NULL,
    `closed_by_name` VARCHAR(60) NULL,
    `document_id` INTEGER NULL,
    `version` INTEGER NOT NULL DEFAULT 1,

    UNIQUE INDEX `inventory_count_open_slot_key`(`open_slot`),
    UNIQUE INDEX `inventory_count_document_id_key`(`document_id`),
    INDEX `inventory_count_category_id_idx`(`category_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- CreateTable
CREATE TABLE `inventory_count_line` (
    `count_id` INTEGER NOT NULL,
    `item_id` INTEGER NOT NULL,
    `counted_quantity` DECIMAL(13, 3) NOT NULL,
    `entered_quantity` DECIMAL(13, 3) NOT NULL,
    `entered_unit` VARCHAR(30) NOT NULL,
    `theoretical_quantity` DECIMAL(13, 3) NOT NULL,
    `reason` VARCHAR(32) NULL,
    `note` VARCHAR(400) NULL,
    `captured_at` DATETIME(3) NOT NULL,
    `captured_by_id` INTEGER NULL,
    `captured_by_name` VARCHAR(60) NOT NULL,

    INDEX `inventory_count_line_item_id_idx`(`item_id`),
    PRIMARY KEY (`count_id`, `item_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- AddForeignKey
ALTER TABLE `inventory_count` ADD CONSTRAINT `inventory_count_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `inventory_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_count` ADD CONSTRAINT `inventory_count_document_id_fkey` FOREIGN KEY (`document_id`) REFERENCES `inventory_document`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_count_line` ADD CONSTRAINT `inventory_count_line_count_id_fkey` FOREIGN KEY (`count_id`) REFERENCES `inventory_count`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_count_line` ADD CONSTRAINT `inventory_count_line_item_id_fkey` FOREIGN KEY (`item_id`) REFERENCES `inventory_item`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
