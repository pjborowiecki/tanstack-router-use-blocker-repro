import { Link, Outlet, RouterProvider, createRootRoute, createRoute, createRouter, useBlocker } from '@tanstack/react-router'
import { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'

function Editor() {
  useBlocker({ enableBeforeUnload: true, shouldBlockFn: () => true })

  return <input aria-label="Title" />
}

const LazyEditor = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 50))

  return { default: Editor }
})

const rootRoute = createRootRoute({ component: Outlet })

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <Link to="/edit">Edit</Link>,
})

const editRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/edit',
  component: () => (
    <Suspense fallback={<p>Loading</p>}>
      <LazyEditor />
    </Suspense>
  ),
})

const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute, editRoute]) })

createRoot(document.querySelector('#app')!).render(<RouterProvider router={router} />)
