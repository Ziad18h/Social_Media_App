import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { initializeApp, cert, App } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

class NotificationService {

  private readonly client: App;

  constructor() {
    const serviceAccount = JSON.parse(
      readFileSync(
        resolve(
            process.cwd(),
            'src/config/social-media-app-3e28c-firebase-adminsdk-fbsvc-f42c37e3b6.json'
         ),
        'utf8'
      )
    );

    this.client = initializeApp({
      credential: cert(serviceAccount),
    });
  }

  async sendNotification({
    token,
    data,
  }: {
    token: string;
    data: { title: string; body: string };
  }) {

    const message = {
      token,
      data,
    };

    return await getMessaging(this.client).send(message);
  }





    async sendNotifications({
    tokens,
    data,
  }: {
    tokens: string[];
    data: { title: string; body: string };
  }) {
    const message = {
      tokens,
      data,
    };

    return await getMessaging(this.client).sendEachForMulticast(message);
  }
}

export default new NotificationService();