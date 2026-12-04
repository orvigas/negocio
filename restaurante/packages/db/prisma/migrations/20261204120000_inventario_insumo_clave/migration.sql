-- Marca «Insumo clave» por artículo (REQ-F-053, T5, RF-T5-7 y DT-T5-9). Revisada a mano.
-- Aditiva y solo de metadatos (ALGORITHM=INSTANT): una columna NOT NULL con valor por defecto que la imagen
-- anterior no lee ni escribe (sus altas toman el valor por defecto).

-- AlterTable
ALTER TABLE `inventory_item` ADD COLUMN `key_input` BOOLEAN NOT NULL DEFAULT false, ALGORITHM=INSTANT;
