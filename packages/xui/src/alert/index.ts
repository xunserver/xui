import { AlertAction, AlertDescription, AlertRoot, AlertTitle } from './alert.js'

export {
  AlertAction,
  AlertDescription,
  AlertRoot,
  AlertTitle,
  type AlertActionProps,
  type AlertDescriptionProps,
  type AlertRootProps,
  type AlertTitleProps,
  type AlertTone,
} from './alert.js'

export const Alert = {
  Root: AlertRoot,
  Title: AlertTitle,
  Description: AlertDescription,
  Action: AlertAction,
}
