"use client";
import { DataTable } from "@components/DataTable";
import { type Product } from "@shared/entities";
import { Modal } from "@components/Modal";
import { Button } from "@ui/Button";
import { ListTemplate } from "@templates/ListTemplate";
import { FiltersBar } from "@components/FiltersBar";
import { useProductsPage } from "@features/products/useProductsPage";
import {
  PRODUCT_COLUMNS,
  PRODUCT_FILTERS,
  PRODUCT_EDIT_FIELDS,
} from "@features/products/config";
import { EditForm } from "@components/EditForm";

export default function ProductsPage() {
  const {
    rows,
    loading,

    setFilters,
    editIndex,
    draft,
    setDraft,
    openEdit,
    onSave,
    onCancel,
  } = useProductsPage();

  function onSaveLocal(updated: Product) {
    onSave(updated);
  }

  return (
    <ListTemplate title="Products">
      <FiltersBar config={PRODUCT_FILTERS} onChange={setFilters} />
      <DataTable
        rows={rows}
        columns={PRODUCT_COLUMNS}
        loading={loading}
        isRowEditable={(r) => (r as Product).active !== false}
        onEdit={(_, i) => openEdit(i)}
      />
      <Modal
        open={editIndex != null}
        onClose={() => onCancel()}
        title={`Edit product ${draft?.id ?? ""}`}
        loading={!draft && editIndex != null}
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => onCancel()}>
              Cancel
            </Button>
            {draft && <Button onClick={() => onSaveLocal(draft)}>Save</Button>}
          </div>
        }
      >
        {draft && (
          <EditForm
            value={draft}
            onChange={(next) => setDraft(next as Product)}
            fields={PRODUCT_EDIT_FIELDS}
          />
        )}
      </Modal>
    </ListTemplate>
  );
}
