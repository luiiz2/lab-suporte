import { AlertTriangle } from 'lucide-react'
import type { CommandSafetyAlert } from '../beginnerGuides'

export default function CommandWarningBanner({
  alert,
  role,
}: {
  alert: CommandSafetyAlert
  role?: 'alert' | 'note'
}) {
  return (
    <div
      className={
        alert.severity === 'danger' ? 'command-warning command-warning-danger' : 'command-warning'
      }
      role={role ?? (alert.severity === 'danger' ? 'alert' : 'note')}
    >
      <AlertTriangle aria-hidden="true" />
      <div>
        <b>{alert.title}</b>
        <p>{alert.message}</p>
      </div>
    </div>
  )
}
