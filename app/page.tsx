import { AppShell } from '@/components/teamflow/app-shell'
import { TeamFlowProvider } from '@/lib/teamflow/store'

export default function Page() {
  return (
    <TeamFlowProvider>
      <AppShell />
    </TeamFlowProvider>
  )
}
