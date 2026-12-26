import { ENV } from 'varlock/env';

export const csr = ENV.APP_ENV === 'dev';
export const prerender = true;
