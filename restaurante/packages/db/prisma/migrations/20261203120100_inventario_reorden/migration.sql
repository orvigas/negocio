-- Mínimo y punto de reorden por artículo (REQ-F-052, T4, RF-T4-5 y RN-T4-6). Revisada a mano.
-- Aditiva y solo de metadatos (ALGORITHM=INSTANT): dos columnas NULL que la imagen anterior no lee ni
-- escribe. Cantidades exactas en la unidad base, como el resto del inventario (DECIMAL(13,3)).

-- AlterTable
ALTER TABLE `inventory_item` ADD COLUMN `min_quantity` DECIMAL(13, 3) NULL,
    ADD COLUMN `reorder_point` DECIMAL(13, 3) NULL, ALGORITHM=INSTANT;
