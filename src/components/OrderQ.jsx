import React, { useState } from 'react';
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RotateCcw } from 'lucide-react';
import Feedback from './Feedback.jsx';
import useKeyboard from '../hooks/useKeyboard.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function SortableItem({ id, label, index, checked, isCorrect }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: checked });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  let bg = 'var(--paper)', color = 'var(--ink)', borderColor = 'var(--ink)';
  if (checked) {
    if (isCorrect) { bg = 'var(--green)'; color = '#fff'; borderColor = 'var(--green)'; }
    else           { bg = 'var(--red)';   color = '#fff'; borderColor = 'var(--red)'; }
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <div className={`sort-item${isDragging ? ' dragging' : ''}`}
        style={{ background: bg, color, borderColor, marginBottom: 10, boxShadow: isDragging ? 'none' : '2px 2px 0 var(--ink)', opacity: isDragging ? 0.4 : 1 }}>
        {!checked && (
          <span {...listeners} className="drag-handle" title="Sleep om te sorteren">⠿</span>
        )}
        <span style={{ fontWeight: 700, minWidth: 22, opacity: checked ? 1 : 0.5 }}>{index + 1}.</span>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default function OrderQ({ q, onAnswer }) {
  const [items, setItems] = useState(() =>
    shuffle(q.items.map((label, origIdx) => ({ id: `item-${origIdx}`, label, origIdx })))
  );
  const [checked, setChecked] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const ok = q.anyOrder
    ? true
    : items.every((item, pos) => item.origIdx === q.correct[pos]);

  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex(i => i.id === active.id);
    const newIndex = items.findIndex(i => i.id === over.id);
    setItems(arrayMove(items, oldIndex, newIndex));
  }

  useKeyboard({
    'Enter':      () => { if (!checked) setChecked(true); else onAnswer(ok); },
    'ArrowRight': () => checked && onAnswer(ok),
  });

  return (
    <div>
      <div className="box" style={{ padding: 18, marginBottom: 14 }}>
        <div style={{ fontSize: 17, fontWeight: 600 }}>{q.q}</div>
        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>
          {q.anyOrder ? 'Zet alle items neer (volgorde maakt niet uit)' : 'Sleep naar de juiste volgorde'}
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
          {items.map((item, index) => (
            <SortableItem
              key={item.id}
              id={item.id}
              label={item.label}
              index={index}
              checked={checked}
              isCorrect={q.anyOrder || item.origIdx === q.correct[index]}
            />
          ))}
        </SortableContext>
      </DndContext>

      {!checked && (
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button className="btn" style={{ flex: 0 }} onClick={() => setItems(shuffle(items))} title="Schud opnieuw">
            <RotateCcw size={14} />
          </button>
          <button className="btn" style={{ flex: 1 }} onClick={() => setChecked(true)}>
            Controleer <span style={{ opacity: .5, fontSize: 12 }}>Enter</span>
          </button>
        </div>
      )}

      {checked && <Feedback ok={ok} exp={q.exp} onNext={() => onAnswer(ok)} />}
    </div>
  );
}
