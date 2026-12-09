import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Confere o X-Hub-Signature-256 dos webhooks da Meta.
 * META_APP_SECRET aceita mais de um segredo, separados por vírgula (um por app).
 * Sem segredo configurado não há como conferir: só passa fora de produção.
 * Depende de `rawBody: true` em main.ts.
 */
@Injectable()
export class MetaSignatureGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const secrets = String(process.env.META_APP_SECRET || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

    if (!secrets.length) {
      if (process.env.NODE_ENV !== 'production') return true;
      throw new ForbiddenException('Assinatura do webhook não configurada');
    }

    const received = Buffer.from(
      String(request.headers['x-hub-signature-256'] || ''),
    );
    const valid =
      Buffer.isBuffer(request.rawBody) &&
      secrets.some((secret) => {
        const expected = Buffer.from(
          `sha256=${createHmac('sha256', secret).update(request.rawBody).digest('hex')}`,
        );
        return (
          expected.length === received.length &&
          timingSafeEqual(expected, received)
        );
      });

    if (!valid) throw new ForbiddenException('Assinatura inválida');
    return true;
  }
}
