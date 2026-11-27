import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Redis } from 'ioredis';
import { ioRedis } from '@gitroom/nestjs-libraries/redis/redis.service';

export interface PlatformFieldDefinition {
  key: string;
  label: string;
  secret: boolean;
}

export interface PlatformCredentialDefinition {
  id: string;
  name: string;
  providers: string[];
  redirectPaths: string[];
  notes: string;
  fields: PlatformFieldDefinition[];
}

export interface PlatformCredentialStatus {
  id: string;
  name: string;
  providers: string[];
  redirectUris: string[];
  notes: string;
  configured: boolean;
  source: 'ui' | 'env' | 'none';
  fields: Array<{
    key: string;
    label: string;
    secret: boolean;
    hasValue: boolean;
    maskedPreview: string;
    source: 'ui' | 'env' | 'none';
  }>;
}

const REDIS_SYNC_CHANNEL = 'postr:platform-credentials:updated';

export const PLATFORM_CREDENTIAL_DEFINITIONS: PlatformCredentialDefinition[] = [
  {
    id: 'linkedin',
    name: 'LinkedIn (Personal & Company Pages)',
    providers: ['linkedin', 'linkedin-page'],
    redirectPaths: [
      '/integrations/social/linkedin',
      '/integrations/social/linkedin-page',
    ],
    notes:
      'Enable "Sign In with LinkedIn using OpenID Connect" and "Share on LinkedIn" (plus Community Management API for Company Pages).',
    fields: [
      { key: 'LINKEDIN_CLIENT_ID', label: 'Client ID', secret: false },
      { key: 'LINKEDIN_CLIENT_SECRET', label: 'Client Secret', secret: true },
    ],
  },
  {
    id: 'meta_fb_ig',
    name: 'Facebook Pages & Instagram (Business)',
    providers: ['facebook', 'instagram'],
    redirectPaths: [
      '/integrations/social/facebook',
      '/integrations/social/instagram',
    ],
    notes:
      'Meta Developer App ID & Secret used for Facebook Pages and Instagram via Facebook Business.',
    fields: [
      { key: 'FACEBOOK_APP_ID', label: 'App ID', secret: false },
      { key: 'FACEBOOK_APP_SECRET', label: 'App Secret', secret: true },
    ],
  },
  {
    id: 'instagram_standalone',
    name: 'Instagram (Standalone)',
    providers: ['instagram-standalone'],
    redirectPaths: ['/integrations/social/instagram-standalone'],
    notes: 'Meta Instagram API with Instagram Login app credentials.',
    fields: [
      { key: 'INSTAGRAM_APP_ID', label: 'Instagram App ID', secret: false },
      {
        key: 'INSTAGRAM_APP_SECRET',
        label: 'Instagram App Secret',
        secret: true,
      },
    ],
  },
  {
    id: 'threads',
    name: 'Threads',
    providers: ['threads'],
    redirectPaths: ['/integrations/social/threads'],
    notes: 'Meta Developer App credentials with Threads API enabled.',
    fields: [
      { key: 'THREADS_APP_ID', label: 'Threads App ID', secret: false },
      { key: 'THREADS_APP_SECRET', label: 'Threads App Secret', secret: true },
    ],
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    providers: ['x'],
    redirectPaths: ['/integrations/social/x'],
    notes: 'X Developer Portal Consumer API Key & Secret (OAuth 1.0a).',
    fields: [
      { key: 'X_API_KEY', label: 'API Key', secret: false },
      { key: 'X_API_SECRET', label: 'API Secret', secret: true },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    providers: ['youtube'],
    redirectPaths: ['/integrations/social/youtube'],
    notes:
      'Google Cloud OAuth 2.0 Client ID & Secret with YouTube Data API v3 enabled.',
    fields: [
      { key: 'YOUTUBE_CLIENT_ID', label: 'Google Client ID', secret: false },
      {
        key: 'YOUTUBE_CLIENT_SECRET',
        label: 'Google Client Secret',
        secret: true,
      },
    ],
  },
];

const ALLOWED_KEYS = new Set(
  PLATFORM_CREDENTIAL_DEFINITIONS.flatMap((d) => d.fields.map((f) => f.key))
);

/**
 * Manages admin-configured OAuth app credentials encrypted on disk and synced
 * into process.env across backend and orchestrator processes via Redis pub/sub.
 */
@Injectable()
export class PlatformCredentialsService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PlatformCredentialsService.name);
  private static readonly baselineEnv: Record<string, string> = {};
  private static baselineCaptured = false;
  private subscriber?: Redis;

  constructor() {
    PlatformCredentialsService.captureBaseline();
  }

  private static captureBaseline() {
    if (PlatformCredentialsService.baselineCaptured) {
      return;
    }
    for (const key of ALLOWED_KEYS) {
      PlatformCredentialsService.baselineEnv[key] = process.env[key] || '';
    }
    PlatformCredentialsService.baselineCaptured = true;
  }

  private getStorePath(): string {
    if (process.env.PLATFORM_CREDENTIALS_PATH) {
      return process.env.PLATFORM_CREDENTIALS_PATH;
    }
    if (fs.existsSync('/config')) {
      return '/config/platform-credentials.enc.json';
    }
    return path.join(process.cwd(), 'config', 'platform-credentials.enc.json');
  }

  private deriveKey(): Buffer {
    const secret = process.env.JWT_SECRET || 'postr-default-secret';
    return crypto.scryptSync(secret, 'postr-platform-credentials-v1', 32);
  }

  private encryptMap(values: Record<string, string>): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.deriveKey(), iv);
    const plaintext = Buffer.from(JSON.stringify(values), 'utf8');
    const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const tag = cipher.getAuthTag();
    return JSON.stringify(
      {
        v: 1,
        iv: iv.toString('base64'),
        tag: tag.toString('base64'),
        data: encrypted.toString('base64'),
      },
      null,
      2
    );
  }

  private decryptMap(raw: string): Record<string, string> {
    const parsed = JSON.parse(raw);
    const iv = Buffer.from(parsed.iv, 'base64');
    const tag = Buffer.from(parsed.tag, 'base64');
    const data = Buffer.from(parsed.data, 'base64');
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      this.deriveKey(),
      iv
    );
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(data),
      decipher.final(),
    ]);
    const obj = JSON.parse(decrypted.toString('utf8'));
    const sanitized: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj || {})) {
      if (ALLOWED_KEYS.has(k) && typeof v === 'string' && v.trim()) {
        sanitized[k] = v.trim();
      }
    }
    return sanitized;
  }

  private readStoredOverrides(): Record<string, string> {
    const filePath = this.getStorePath();
    if (!fs.existsSync(filePath)) {
      return {};
    }
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      return this.decryptMap(raw);
    } catch (err: any) {
      this.logger.warn(
        `Unable to read platform credentials store: ${err?.message || err}`
      );
      return {};
    }
  }

  private writeStoredOverrides(values: Record<string, string>) {
    const filePath = this.getStorePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, this.encryptMap(values), {
      encoding: 'utf8',
      mode: 0o600,
    });
  }

  private applyToProcessEnv(overrides: Record<string, string>) {
    PlatformCredentialsService.captureBaseline();
    for (const key of ALLOWED_KEYS) {
      if (overrides[key]) {
        process.env[key] = overrides[key];
      } else {
        process.env[key] = PlatformCredentialsService.baselineEnv[key] || '';
      }
    }
  }

  async onModuleInit() {
    this.reloadFromDisk();
    if (process.env.REDIS_URL && typeof ioRedis.duplicate === 'function') {
      try {
        this.subscriber = ioRedis.duplicate();
        await this.subscriber.subscribe(REDIS_SYNC_CHANNEL);
        this.subscriber.on('message', (channel: string) => {
          if (channel === REDIS_SYNC_CHANNEL) {
            this.reloadFromDisk();
          }
        });
      } catch (err: any) {
        this.logger.warn(
          `Redis sync subscription skipped: ${err?.message || err}`
        );
      }
    }
  }

  async onModuleDestroy() {
    if (this.subscriber) {
      await this.subscriber.quit().catch(() => {});
    }
  }

  reloadFromDisk() {
    const overrides = this.readStoredOverrides();
    this.applyToProcessEnv(overrides);
  }

  private async notifyWorkers() {
    if (process.env.REDIS_URL && typeof ioRedis.publish === 'function') {
      await ioRedis
        .publish(REDIS_SYNC_CHANNEL, Date.now().toString())
        .catch(() => {});
    }
  }

  private maskValue(value: string, isSecret: boolean): string {
    if (!value) {
      return '';
    }
    if (!isSecret && value.length <= 10) {
      return `${value.slice(0, 2)}••••${value.slice(-2)}`;
    }
    const visible = value.slice(-4);
    return `••••••••${visible}`;
  }

  static isProviderConfigured(providerIdentifier: string): boolean {
    const def = PLATFORM_CREDENTIAL_DEFINITIONS.find((d) =>
      d.providers.includes(providerIdentifier)
    );
    if (!def) {
      return true;
    }
    return def.fields.every((f) => Boolean((process.env[f.key] || '').trim()));
  }

  getStatuses(): PlatformCredentialStatus[] {
    const overrides = this.readStoredOverrides();
    const frontendUrl = (
      process.env.FRONTEND_URL || 'http://localhost:4007'
    ).replace(/\/+$/, '');

    return PLATFORM_CREDENTIAL_DEFINITIONS.map((def) => {
      const fields = def.fields.map((f) => {
        const uiVal = overrides[f.key] || '';
        const envVal = PlatformCredentialsService.baselineEnv[f.key] || '';
        const effective = uiVal || envVal || (process.env[f.key] || '');
        const source: 'ui' | 'env' | 'none' = uiVal
          ? 'ui'
          : envVal
          ? 'env'
          : 'none';
        return {
          key: f.key,
          label: f.label,
          secret: f.secret,
          hasValue: Boolean(effective.trim()),
          maskedPreview: this.maskValue(effective.trim(), f.secret),
          source,
        };
      });

      const configured = fields.every((f) => f.hasValue);
      const source: 'ui' | 'env' | 'none' = fields.some(
        (f) => f.source === 'ui'
      )
        ? 'ui'
        : configured
        ? 'env'
        : 'none';

      return {
        id: def.id,
        name: def.name,
        providers: def.providers,
        redirectUris: def.redirectPaths.map((p) => `${frontendUrl}${p}`),
        notes: def.notes,
        configured,
        source,
        fields,
      };
    });
  }

  async updatePlatformCredentials(
    platformId: string,
    values: Record<string, string>
  ): Promise<PlatformCredentialStatus[]> {
    const def = PLATFORM_CREDENTIAL_DEFINITIONS.find((d) => d.id === platformId);
    if (!def) {
      throw new Error(`Unknown platform: ${platformId}`);
    }

    const current = this.readStoredOverrides();
    for (const field of def.fields) {
      if (Object.prototype.hasOwnProperty.call(values || {}, field.key)) {
        const incoming = (values[field.key] || '').trim();
        if (incoming) {
          current[field.key] = incoming;
        }
      }
    }

    this.writeStoredOverrides(current);
    this.applyToProcessEnv(current);
    await this.notifyWorkers();
    return this.getStatuses();
  }

  async clearPlatformCredentials(
    platformId: string
  ): Promise<PlatformCredentialStatus[]> {
    const def = PLATFORM_CREDENTIAL_DEFINITIONS.find((d) => d.id === platformId);
    if (!def) {
      throw new Error(`Unknown platform: ${platformId}`);
    }

    const current = this.readStoredOverrides();
    for (const field of def.fields) {
      delete current[field.key];
    }

    this.writeStoredOverrides(current);
    this.applyToProcessEnv(current);
    await this.notifyWorkers();
    return this.getStatuses();
  }
}
