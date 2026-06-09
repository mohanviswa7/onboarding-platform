import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      service: 'Onboarding Platform Backend',
      version: '0.1.0',
      status: 'ready'
    };
  }
}
