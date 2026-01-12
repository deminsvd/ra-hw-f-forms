import { useMemo, useState } from "react";
import "./App.css";
import type { TrainingEntry } from "./types";
import { formatRuDate, roundKm } from "./utils";

type EditState = {
  originalDate: string;
} | null;

export default function App() {
  const [items, setItems] = useState<TrainingEntry[]>([
    { date: "2019-07-20", km: 5.7 },
    { date: "2019-07-19", km: 14.2 },
    { date: "2019-07-18", km: 3.4 },
  ]);

  const [formDate, setFormDate] = useState<string>("");
  const [formKm, setFormKm] = useState<string>("");

  const [edit, setEdit] = useState<EditState>(null);

  // ISO сортируется корректно обычным строковым сравнением
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => b.date.localeCompare(a.date));
  }, [items]);

  function resetForm() {
    setFormDate("");
    setFormKm("");
    setEdit(null);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const date = formDate;
    const kmValue = Number(formKm);

    if (!date) return;
    if (!Number.isFinite(kmValue) || kmValue <= 0) return;

    setItems((prev) => {
      let next = [...prev];

      // Редактируем через удаление
      if (edit?.originalDate) {
        next = next.filter((x) => x.date !== edit.originalDate);
      }

      // Если дата повторяется - суммируем пройденное расстояние
      const idx = next.findIndex((x) => x.date === date);
      if (idx >= 0) {
        next[idx] = { ...next[idx], km: roundKm(next[idx].km + kmValue) };
      } else {
        next.push({ date, km: roundKm(kmValue) });
      }

      // Сортировка
      next.sort((a, b) => b.date.localeCompare(a.date));
      return next;
    });

    resetForm();
  }

  function onDelete(date: string) {
    setItems((prev) => prev.filter((x) => x.date !== date));
    if (edit?.originalDate === date) resetForm();
  }

  function onEdit(entry: TrainingEntry) {
    setEdit({ originalDate: entry.date });
    setFormDate(entry.date);
    setFormKm(String(entry.km));
  }

  return (
    <div className="page">
      <div className="card">
        <form className="form" onSubmit={onSubmit}>
          <div className="field">
            <label className="label">Дата (ДД.ММ.ГГ)</label>
            <input
              className="control"
              type="date"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="label">Пройдено км</label>
            <input
              className="control"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={formKm}
              onChange={(e) => setFormKm(e.target.value)}
              required
            />
          </div>

          <button className="btn" type="submit">
            OK
          </button>
        </form>

        <div className="tableHead">
          <div className="th">Дата (ДД.ММ.ГГ)</div>
          <div className="th">Пройдено км</div>
          <div className="th thRight">Действия</div>
        </div>

        <div className="tableBox">
          {sortedItems.length === 0 ? (
            <div className="empty">Записей пока нет</div>
          ) : (
            sortedItems.map((x) => (
              <div className="row" key={x.date}>
                <div className="cell">{formatRuDate(x.date)}</div>
                <div className="cell">{x.km}</div>
                <div className="cell actions">
                  <button
                    type="button"
                    className="iconBtn"
                    aria-label="Редактировать"
                    title="Редактировать"
                    onClick={() => onEdit(x)}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="iconBtn"
                    aria-label="Удалить"
                    title="Удалить"
                    onClick={() => onDelete(x.date)}
                  >
                    ✘
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {edit && (
          <div className="editHint">
            Редактирование: {formatRuDate(edit.originalDate)}. Нажмите OK для
            сохранения.
          </div>
        )}
      </div>
    </div>
  );
}
