import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import type { RouterHistory } from '@tanstack/react-router'
import { Shell } from './components/Shell'
import { PlanProvider } from './lib/plan-store'
import { Dream } from './routes/dream'
import { Home } from './routes/home'
import { MyMoneyPlan } from './routes/my-money-plan'
import { YourJourney } from './routes/your-journey'

function Root() {
  return (
    <PlanProvider>
      <Shell />
    </PlanProvider>
  )
}

const rootRoute = createRootRoute({ component: Root })

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Home,
})

const dreamRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dream',
  component: Dream,
})

const moneyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/my-money-plan',
  component: MyMoneyPlan,
})

const journeyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/your-journey',
  component: YourJourney,
})

const routeTree = rootRoute.addChildren([homeRoute, dreamRoute, moneyRoute, journeyRoute])

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, history })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
