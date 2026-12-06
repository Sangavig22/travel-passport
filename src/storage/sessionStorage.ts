import * as Keychain from 'react-native-keychain';

const sessionService = 'travel-passport.session';

export async function saveSessionToken(token: string): Promise<void> {
  await Keychain.setGenericPassword('session', token, {
    service: sessionService,
  });
}

export async function getSessionToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: sessionService,
  });
  return credentials ? credentials.password : null;
}

export async function clearSessionToken(): Promise<void> {
  await Keychain.resetGenericPassword({ service: sessionService });
}
