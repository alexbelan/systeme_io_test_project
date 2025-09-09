"use client";
import { DataTable } from "@components/DataTable";
import { type CmsPage } from "@shared/entities";
import { Modal } from "@components/Modal";
import { Button } from "@ui/Button";
import { ListTemplate } from "@templates/ListTemplate";
import { FiltersBar } from "@components/FiltersBar";
import { usePagesPage } from "@features/pages/usePagesPage";
import {
  PAGES_COLUMNS,
  PAGES_FILTERS,
  PAGES_EDIT_FIELDS,
} from "@features/pages/config";
import { EditForm } from "@components/EditForm";

export default function PagesPage() {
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
  } = usePagesPage();

  function onSaveLocal(updated: CmsPage) {
    onSave(updated);
  }

  return (
    <ListTemplate title="Pages">
      <FiltersBar config={PAGES_FILTERS} onChange={setFilters} />
      <DataTable
        rows={rows}
        columns={PAGES_COLUMNS}
        loading={loading}
        isRowEditable={(r) => (r as CmsPage).active !== false}
        onEdit={(_, i) => openEdit(i)}
      />
      <Modal
        open={editIndex != null}
        onClose={() => onCancel()}
        title={`Edit page ${draft?.id ?? ""}`}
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
            onChange={(next) => setDraft(next as CmsPage)}
            fields={PAGES_EDIT_FIELDS}
          />
        )}
      </Modal>
    </ListTemplate>
  );
}
