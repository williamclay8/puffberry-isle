import { useState } from 'react'
import { CATEGORIES, PACES, PRIORITIES, REPEATS, type Quest, type QuestDraft } from '../game/types'
import { Button, Chips } from '../ui/Bits'

export function emptyDraft(): QuestDraft {
  return { title: '', category: 'Life', priority: 'Normal', pace: 'Steady', repeat: 'none', subtasks: [] }
}

export function draftFromQuest(quest: Quest): QuestDraft {
  return {
    title: quest.title,
    category: quest.category,
    priority: quest.priority,
    pace: quest.pace,
    due: quest.due,
    dueTime: quest.dueTime,
    repeat: quest.repeat,
    subtasks: quest.subtasks.map((sub) => sub.title),
    notes: quest.notes,
    from: quest.from,
  }
}

export function QuestForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: QuestDraft
  submitLabel: string
  onSubmit: (draft: QuestDraft) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState(initial)
  const [step, setStep] = useState('')
  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault()
        if (!draft.title.trim()) return
        onSubmit(draft)
      }}
    >
      <label className="field">
        <span className="label">Quest</span>
        <input
          value={draft.title}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          placeholder="Drop off the package"
          maxLength={80}
          required
        />
      </label>
      <Chips label="Category" value={draft.category} options={CATEGORIES} onChange={(category) => setDraft({ ...draft, category })} />
      <Chips label="Priority" value={draft.priority} options={PRIORITIES} onChange={(priority) => setDraft({ ...draft, priority })} />
      <Chips label="Pace" value={draft.pace} options={PACES} onChange={(pace) => setDraft({ ...draft, pace })} />
      <div className="split">
        <label className="field">
          <span className="label">Due date</span>
          <input type="date" value={draft.due ?? ''} onChange={(event) => setDraft({ ...draft, due: event.target.value })} />
        </label>
        <label className="field">
          <span className="label">Time</span>
          <input type="time" value={draft.dueTime ?? ''} onChange={(event) => setDraft({ ...draft, dueTime: event.target.value })} />
        </label>
      </div>
      <Chips
        label="Repeat"
        value={draft.repeat}
        options={REPEATS}
        render={(value) => (value === 'none' ? 'Once' : value === 'daily' ? 'Daily' : 'Weekly')}
        onChange={(repeat) => setDraft({ ...draft, repeat })}
      />
      <div className="field">
        <span className="label">Steps, if it feels big</span>
        <ul className="mini-steps">
          {draft.subtasks.map((title, index) => (
            <li key={`${title}-${index}`}>
              <span>{title}</span>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, subtasks: draft.subtasks.filter((_, i) => i !== index) })}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="split">
          <input value={step} onChange={(event) => setStep(event.target.value)} placeholder="A tiny step" maxLength={80} />
          <Button
            type="button"
            tone="cream"
            onClick={() => {
              if (!step.trim() || draft.subtasks.length >= 8) return
              setDraft({ ...draft, subtasks: [...draft.subtasks, step.trim()] })
              setStep('')
            }}
          >
            Add
          </Button>
        </div>
      </div>
      <label className="field">
        <span className="label">Note</span>
        <textarea
          value={draft.notes ?? ''}
          maxLength={280}
          rows={2}
          onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
          placeholder="Optional"
        />
      </label>
      <div className="split">
        <Button type="button" tone="cream" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}
