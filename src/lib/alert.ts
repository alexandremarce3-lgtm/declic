import { Alert as NativeAlert, Platform, type AlertButton } from 'react-native';

/**
 * Même usage que `Alert` de React Native, qui n'affiche rien en version web.
 * Dans un navigateur : message simple, ou confirmation s'il y a un bouton d'annulation.
 */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    if (Platform.OS !== 'web') {
      NativeAlert.alert(title, message, buttons);
      return;
    }
    const text = [title, message].filter(Boolean).join('\n\n');
    const cancel = buttons?.find((x) => x.style === 'cancel');
    const action = buttons?.find((x) => x.style !== 'cancel');
    if (!cancel) {
      window.alert(text);
      action?.onPress?.();
    } else if (window.confirm(text)) action?.onPress?.();
    else cancel.onPress?.();
  },
};
