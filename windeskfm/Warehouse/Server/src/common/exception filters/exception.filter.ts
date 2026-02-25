import { I18nContext } from 'nestjs-i18n';
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { KafkaConfig } from 'kafkajs';
import { getI18nContextFromArgumentsHost } from 'nestjs-i18n';
import { PostKafka, KafkaService, I18NEnums } from '@signumtte/ifmcommon/dist';
import { GqlExecutionContext } from '@nestjs/graphql';
import * as Sentry from '@sentry/nestjs';

/**
 * Catch HttpExceptions and send this exception to messagebroker to save in the database
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  postKafka: PostKafka;
  exceptionTopic;

  constructor(kafkaConfig: KafkaConfig, exceptionTopic) {
    // this.postKafka = new PostKafka(new KafkaService(kafkaConfig));
    // this.exceptionTopic = exceptionTopic;
  }

  private logger = new Logger('HTTP');

  async catch(exception: HttpException, host) {
    const isHttp = host.getType() === 'http';
    const httpContext = isHttp ? host.switchToHttp() : null;
    const gqlContext = isHttp ? null : GqlExecutionContext.create(host);
    const request = isHttp
      ? httpContext.getRequest()
      : gqlContext.getContext().req;
    const response = isHttp
      ? httpContext.getResponse()
      : gqlContext.getContext().res;
    console.error(exception);
    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      Sentry.captureException(exception);
    }

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const lang = request?.headers?.language?.toLowerCase() || 'en';

    let i18n;
    try {
      i18n = getI18nContextFromArgumentsHost(host);
    } catch (e) {
      // i18n context not available
    }

    try {
      switch (status) {
        case HttpStatus.BAD_REQUEST:
          await this.handleBadRequest(
            i18n,
            lang,
            exception,
            response,
            status,
            isHttp,
          );
          break;
        case HttpStatus.UNAUTHORIZED:
        case HttpStatus.FORBIDDEN:
          await this.handleUnauthorizedOrForbidden(
            i18n,
            lang,
            request,
            response,
            status,
            isHttp,
            exception,
          );
          break;
        case HttpStatus.NOT_FOUND:
          await this.handleNotFound(
            i18n,
            lang,
            exception,
            response,
            status,
            isHttp,
          );
          break;
        case HttpStatus.INTERNAL_SERVER_ERROR:
          await this.handleInternalServerError(
            i18n,
            lang,
            exception,
            response,
            status,
            isHttp,
          );
          break;
        default:
          await this.handleDefaultError(
            i18n,
            lang,
            exception,
            response,
            status,
            isHttp,
          );
      }
    } catch (error) {
      this.logger.error(`Error handling exception: ${JSON.stringify(error)}`);
      // Fallback: return basic error response
      if (isHttp && response && !response.headersSent) {
        return response.status(status).json({
          statusCode: status,
          message: exception?.message || 'An error occurred',
        });
      }
      if (!isHttp) throw exception;
    }
  }

  async handleBadRequest(i18n, lang, exception, response, status, isHttp) {
    const result: any = exception?.getResponse();
    const message = result?.key
      ? await i18n.translate(result.key, { lang, args: result?.args })
      : result?.message || '';
    const errorCode = result?.code;

    return this.formatClientResponse(
      isHttp,
      response,
      status,
      message,
      errorCode,
    );
  }

  async handleUnauthorizedOrForbidden(
    i18n,
    lang,
    request,
    response,
    status,
    isHttp,
    exception?,
  ) {
    let message = 'Unauthorized';
    try {
      if (i18n) {
        message = await getI18nNotAuthorizedMessage(i18n, request, lang);
      } else if (exception?.message) {
        message = exception.message;
      }
    } catch (e) {
      // Use default message
    }
    return this.formatClientResponse(isHttp, response, status, message, status);
  }

  async handleNotFound(i18n, lang, exception, response, status, isHttp) {
    const result: any = exception?.getResponse();
    const message = result?.key
      ? await i18n.translate(result.key, { lang, args: result?.args })
      : result?.message || '';
    const errorCode = result?.code;

    return this.formatClientResponse(
      isHttp,
      response,
      status,
      message,
      errorCode,
    );
  }

  async handleInternalServerError(
    i18n,
    lang,
    exception,
    response,
    status,
    isHttp,
  ) {
    const result: any = exception?.getResponse();
    if (result) {
      const message = result?.key
        ? await i18n.translate(result.key, { lang, args: result?.args })
        : 'something goes wrong';

      this.logger.error(
        `Internal Server Error: ${JSON.stringify(exception?.message)}`,
      );
      return this.formatClientResponse(isHttp, response, status, message);
    }
    return 'Internal Server Error';
  }

  async handleDefaultError(i18n, lang, exception, response, status, isHttp) {
    const message = 'something goes wrong';
    return this.formatClientResponse(isHttp, response, status, message);
  }

  formatClientResponse(isHttp, response, status, message, errorCode?) {
    const clientResponse = { statusCode: status, message, errorCode };
    if (isHttp) return response.status(status).json(clientResponse);
    throw new HttpException(clientResponse, status);
  }
}

/**
 * Get User not authorized message with i18n
 */
async function getI18nNotAuthorizedMessage(
  i18n: I18nContext,
  request,
  lang = 'en',
) {
  const username = request.user?.name || 'Guest';
  if (request.headers?.language) {
    lang = request.headers.language.toLowerCase();
  }
  return await i18n.translate(I18NEnums.USER_NOT_HAVE_PERMISSION, {
    lang,
    args: { username },
  });
}
