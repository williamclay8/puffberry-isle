import { useRoute, type Route } from './route'
import { Bag } from './screens/Bag'
import { Boxes } from './screens/Boxes'
import { Explore } from './screens/Explore'
import { Fly } from './screens/Fly'
import { Focus } from './screens/Focus'
import { Giver } from './screens/Giver'
import { Mail } from './screens/Mail'
import { Onboarding } from './screens/Onboarding'
import { Outfits } from './screens/Outfits'
import { GiftOverlay, LoginOverlay, LootOverlay, RewardOverlay } from './screens/Overlays'
import { PlanDay } from './screens/PlanDay'
import { Quests } from './screens/Quests'
import { Recap } from './screens/Recap'
import { Settings } from './screens/Settings'
import { Stickers } from './screens/Stickers'
import { useGame } from './state/GameProvider'
import { Toasts } from './ui/Bits'

export function App() {
  const { save, toasts } = useGame()
  const route = useRoute()
  return (
    <div className="app">
      {route.path === '/giver' ? <Giver /> : save.onboarded ? <Routes route={route} /> : <Onboarding />}
      <RewardOverlay />
      <LootOverlay />
      <LoginOverlay />
      <GiftOverlay />
      <Toasts items={toasts} />
    </div>
  )
}

function Routes({ route }: { route: Route }) {
  switch (route.path) {
    case '/quests':
    case '/quests/new':
      return <Quests />
    case '/plan':
      return <PlanDay />
    case '/boxes':
      return <Boxes />
    case '/bag':
      return <Bag />
    case '/outfits':
      return <Outfits />
    case '/fly':
      return <Fly />
    case '/mail':
      return <Mail />
    case '/settings':
      return <Settings />
    case '/focus':
      return <Focus />
    case '/recap':
      return <Recap />
    case '/stickers':
      return <Stickers />
    default:
      return <Explore />
  }
}
