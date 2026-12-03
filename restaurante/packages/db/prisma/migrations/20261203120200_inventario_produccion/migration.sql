-- Lotes de producción (REQ-F-052, T4, RF-T4-1, RN-T4-1 y RN-T4-2). Revisada a mano.
-- Aditiva: la imagen anterior (T3) no lee `cost_incomplete` ni `inventory_production`, e inserta sus
-- documentos con el valor por defecto. La marca de la columna es solo de metadatos (ALGORITHM=INSTANT).
-- Colación de la tabla fijada a mano en utf8mb4_es_0900_as_cs (Prisma escribe utf8mb4_unicode_ci).

-- AlterTable
ALTER TABLE `inventory_document` ADD COLUMN `cost_incomplete` BOOLEAN NOT NULL DEFAULT false, ALGORITHM=INSTANT;

-- CreateTable
CREATE TABLE `inventory_production` (
    `document_id` INTEGER NOT NULL,
    `item_id` INTEGER NOT NULL,
    `recipe_version_id` INTEGER NOT NULL,
    `batches` DECIMAL(13, 3) NOT NULL,
    `expected_quantity` DECIMAL(13, 3) NOT NULL,
    `actual_quantity` DECIMAL(13, 3) NOT NULL,

    INDEX `inventory_production_item_id_idx`(`item_id`),
    INDEX `inventory_production_recipe_version_id_idx`(`recipe_version_id`),
    PRIMARY KEY (`document_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs;

-- AddForeignKey
ALTER TABLE `inventory_production` ADD CONSTRAINT `inventory_production_document_id_fkey` FOREIGN KEY (`document_id`) REFERENCES `inventory_document`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_production` ADD CONSTRAINT `inventory_production_item_id_fkey` FOREIGN KEY (`item_id`) REFERENCES `inventory_item`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_production` ADD CONSTRAINT `inventory_production_recipe_version_id_fkey` FOREIGN KEY (`recipe_version_id`) REFERENCES `inventory_recipe_version`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
