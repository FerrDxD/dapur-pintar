import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import {
  PANTRY_CATEGORIES,
  PANTRY_CATEGORY_LABELS,
  STORAGE_LOCATIONS,
  STORAGE_LOCATION_LABELS,
  UNITS,
  PantryItemInputSchema,
  type PantryCategory,
  type PantryItem,
  type StorageLocation,
  type Unit,
} from "@dapur-pintar/shared";
import { Button } from "../ui/Button";
import { Input, Select } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { useCreatePantry, useUpdatePantry } from "../../hooks/use-pantry";

type PantryFormState = {
  name: string;
  category: PantryCategory;
  storageLocation: StorageLocation;
  quantity: string;
  unit: Unit;
  minThreshold: string;
  expiryDate: string;
};

const EMPTY_FORM: PantryFormState = {
  name: "",
  category: "VEGETABLE_FRUIT",
  storageLocation: "FRIDGE",
  quantity: "1",
  unit: "pcs",
  minThreshold: "0",
  expiryDate: "",
};

type PantryItemModalProps = {
  open: boolean;
  item: PantryItem | null;
  onClose: () => void;
};

/** The stock sheet for one tag: ruled fields, stamped footer actions. */
export function PantryItemModal({ open, item, onClose }: PantryItemModalProps) {
  const create = useCreatePantry();
  const update = useUpdatePantry();
  const [form, setForm] = useState<PantryFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const pending = create.isPending || update.isPending;

  useEffect(() => {
    if (!open) {
      return;
    }
    setErrors({});
    setForm(
      item
        ? {
            name: item.name,
            category: item.category,
            storageLocation: item.storageLocation,
            quantity: String(item.quantity),
            unit: item.unit,
            minThreshold: String(item.minThreshold),
            expiryDate: item.expiryDate ?? "",
          }
        : EMPTY_FORM,
    );
  }, [open, item]);

  const setField = <K extends keyof PantryFormState>(key: K, value: PantryFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Number(form.quantity);
    const minThreshold = Number(form.minThreshold);
    const nextErrors: Record<string, string> = {};
    if (form.name.trim() === "") {
      nextErrors.name = "Nama bahan wajib diisi";
    }
    if (!Number.isFinite(quantity) || quantity < 0) {
      nextErrors.quantity = "Jumlah harus angka ≥ 0";
    }
    if (!Number.isFinite(minThreshold) || minThreshold < 0) {
      nextErrors.minThreshold = "Batas minimum harus angka ≥ 0";
    }

    const parsed = PantryItemInputSchema.safeParse({
      name: form.name.trim(),
      category: form.category,
      storageLocation: form.storageLocation,
      quantity,
      unit: form.unit,
      minThreshold,
      expiryDate: form.expiryDate === "" ? null : form.expiryDate,
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = "Isian tidak valid";
        }
      }
    }
    setErrors(nextErrors);
    if (!parsed.success || Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      if (item) {
        await update.mutateAsync({ id: item.id, input: parsed.data });
      } else {
        await create.mutateAsync(parsed.data);
      }
    } catch {
      return; // toast already shown by the hook
    }
    onClose();
  }

  return (
    <Modal
      open={open}
      title={item ? "Edit Bahan" : "Tambah Bahan"}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            form="pantry-form"
            className="flex-1"
            disabled={pending}
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {item ? "Simpan" : "Tambah Bahan"}
          </Button>
        </div>
      }
    >
      <form id="pantry-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nama bahan"
          placeholder="Contoh: Telur Ayam"
          value={form.name}
          onChange={(event) => setField("name", event.target.value)}
          error={errors.name}
          maxLength={100}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Kategori"
            value={form.category}
            onChange={(event) => setField("category", event.target.value as PantryCategory)}
            options={PANTRY_CATEGORIES.map((value) => ({
              value,
              label: PANTRY_CATEGORY_LABELS[value],
            }))}
          />
          <Select
            label="Lokasi simpan"
            value={form.storageLocation}
            onChange={(event) =>
              setField("storageLocation", event.target.value as StorageLocation)
            }
            options={STORAGE_LOCATIONS.map((value) => ({
              value,
              label: STORAGE_LOCATION_LABELS[value],
            }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Jumlah"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={form.quantity}
            onChange={(event) => setField("quantity", event.target.value)}
            error={errors.quantity}
          />
          <Select
            label="Satuan"
            value={form.unit}
            onChange={(event) => setField("unit", event.target.value as Unit)}
            options={UNITS.map((value) => ({ value, label: value }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Batas minimum"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={form.minThreshold}
            onChange={(event) => setField("minThreshold", event.target.value)}
            error={errors.minThreshold}
            hint="Peringatan saat stok ≤ nilai ini"
          />
          <Input
            label="Kedaluwarsa"
            type="date"
            value={form.expiryDate}
            onChange={(event) => setField("expiryDate", event.target.value)}
            error={errors.expiryDate}
          />
        </div>
      </form>
    </Modal>
  );
}