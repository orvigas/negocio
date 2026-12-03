-- Índices de los reportes del inventario (REQ-F-053, T5, DT-T5-4). Revisada a mano.
-- Aditiva: solo índices secundarios, creados en línea (InnoDB, ALGORITHM=INPLACE, LOCK=NONE) sin bloquear
-- las escrituras del Kardex. La imagen anterior no los usa ni los necesita. No toca la colación.

-- CreateIndex
CREATE INDEX `inventory_document_type_occurred_on_idx` ON `inventory_document`(`type`, `occurred_on`) ALGORITHM=INPLACE LOCK=NONE;

-- CreateIndex
CREATE INDEX `inventory_movement_recorded_at_id_idx` ON `inventory_movement`(`recorded_at`, `id`) ALGORITHM=INPLACE LOCK=NONE;

-- CreateIndex
CREATE INDEX `inventory_movement_item_id_recorded_at_idx` ON `inventory_movement`(`item_id`, `recorded_at`) ALGORITHM=INPLACE LOCK=NONE;
