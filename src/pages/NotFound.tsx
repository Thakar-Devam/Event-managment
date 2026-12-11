import { Compass } from 'lucide-react'
import { useRole } from '../components/layout/role'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/misc'

const HOME = { staff: '/', client: '/client', vendor: '/vendor' } as const

export default function NotFound() {
  const home = HOME[useRole()]
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-white">
        <EmptyState icon={Compass} title="Page not found" action={<ButtonLink to={home}>Back to home</ButtonLink>}>
          This link doesn’t lead anywhere in Event Manager.
        </EmptyState>
      </div>
    </div>
  )
}
