"use client";
import { DataTable } from "@components/DataTable";
import { type PricePlan } from "@shared/entities";
import { Modal } from "@components/Modal";
import { Button } from "@ui/Button";
import { ListTemplate } from "@templates/ListTemplate";
import { FiltersBar } from "@components/FiltersBar";
import { usePricePlansPage } from "@features/pricePlans/usePricePlansPage";
import {
  PRICE_PLAN_COLUMNS,
  PRICE_PLAN_FILTERS,
  PRICE_PLAN_EDIT_FIELDS,
} from "@features/pricePlans/config";
import { EditForm } from "@components/EditForm";

export default function PricePlansPage() {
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
  } = usePricePlansPage();

  function onSaveLocal(updated: PricePlan) {
    onSave(updated);
  }

  return (
    <ListTemplate title="Price Plans">
      <FiltersBar config={PRICE_PLAN_FILTERS} onChange={setFilters} />
      <DataTable
        rows={rows}
        columns={PRICE_PLAN_COLUMNS}
        loading={loading}
        isRowEditable={(r) => (r as PricePlan).active !== false}
        onEdit={(_, i) => openEdit(i)}
      />
      <Modal
        open={editIndex != null}
        onClose={() => onCancel()}
        title={`Edit plan ${draft?.id ?? ""}`}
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
            onChange={(next) => setDraft(next as PricePlan)}
            fields={PRICE_PLAN_EDIT_FIELDS}
          />
        )}
      </Modal>
    </ListTemplate>
  );
}
