import type { Category, Quest } from './types'

const TEMPLATES: Record<Category, (title: string) => string[]> = {
  Life: (title) => [
    `Pick the smallest piece of “${title}”`,
    'Gather what you need within arm’s reach',
    'Do that piece, then notice what is left',
  ],
  Work: (title) => [
    `Open whatever “${title}” lives in`,
    'Work for one short, kind block',
    'Leave a note for your next self',
  ],
  Health: (title) => [
    'Set out what you will need',
    `Begin “${title}” for just a few minutes`,
    'Stop while it still feels doable',
  ],
  Home: (title) => [
    'Clear one tiny landing spot',
    `Start “${title}” in that spot only`,
    'Put the tools away when the spot is done',
  ],
  Errands: (title) => [
    `Check what “${title}” actually needs`,
    'Choose the time you will go',
    'Do the errand, then you are free',
  ],
  Social: (title) => [
    `Decide who “${title}” is for`,
    'Send the smallest honest version',
    'It does not have to be perfect',
  ],
  'Self-care': (title) => [
    'Make a little space around you',
    `Begin “${title}” slowly`,
    'Let that be enough for today',
  ],
}

export function suggestSteps(quest: Pick<Quest, 'title' | 'category'>): string[] {
  const title = quest.title.trim() || 'this'
  return TEMPLATES[quest.category](title)
}
