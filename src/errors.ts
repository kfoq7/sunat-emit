/**
 * Clases de error personalizadas para el sistema de facturación
 */

export class NubefactError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'NubefactError';
    Object.setPrototypeOf(this, NubefactError.prototype);
  }
}

export class ValidationError extends NubefactError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class AuthenticationError extends NubefactError {
  constructor(message: string = 'Error de autenticación con NubeFact') {
    super(message, 'AUTHENTICATION_ERROR', 401);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

export class APIError extends NubefactError {
  constructor(
    message: string,
    statusCode?: number,
    details?: any
  ) {
    super(message, 'API_ERROR', statusCode, details);
    this.name = 'APIError';
    Object.setPrototypeOf(this, APIError.prototype);
  }
}

export class NetworkError extends NubefactError {
  constructor(message: string = 'Error de conexión con NubeFact') {
    super(message, 'NETWORK_ERROR', 0);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

export class SunatError extends NubefactError {
  constructor(
    message: string,
    public sunatCode?: string,
    details?: any
  ) {
    super(message, 'SUNAT_ERROR', 422, details);
    this.name = 'SunatError';
    Object.setPrototypeOf(this, SunatError.prototype);
  }
}

export class DocumentValidationError extends ValidationError {
  constructor(
    public documentType: string,
    public documentNumber: string,
    message: string
  ) {
    super(message, { documentType, documentNumber });
    this.name = 'DocumentValidationError';
    Object.setPrototypeOf(this, DocumentValidationError.prototype);
  }
}

/**
 * Manejo de errores centralizado
 */
export class ErrorHandler {
  static handle(error: unknown): NubefactError {
    // Si ya es un NubefactError, devolverlo
    if (error instanceof NubefactError) {
      return error;
    }

    // Si es un error de Axios
    if (this.isAxiosError(error)) {
      return this.handleAxiosError(error);
    }

    // Si es un error de Zod
    if (this.isZodError(error)) {
      return this.handleZodError(error);
    }

    // Error genérico
    if (error instanceof Error) {
      return new NubefactError(error.message);
    }

    return new NubefactError('Error desconocido', 'UNKNOWN_ERROR');
  }

  private static isAxiosError(error: any): boolean {
    return error?.isAxiosError === true;
  }

  private static isZodError(error: any): boolean {
    return error?.name === 'ZodError';
  }

  private static handleAxiosError(error: any): NubefactError {
    const response = error.response;
    const request = error.request;

    if (response) {
      const status = response.status;
      const data = response.data;

      // Error de autenticación
      if (status === 401 || status === 403) {
        return new AuthenticationError(
          data?.message || 'Token inválido o expirado'
        );
      }

      // Error de validación de SUNAT
      if (status === 422 || (data?.errors && !data?.aceptada_por_sunat)) {
        return new SunatError(
          data?.errors || data?.sunat_description || 'Error de SUNAT',
          data?.sunat_responsecode,
          data
        );
      }

      // Otros errores de API
      return new APIError(
        data?.message || data?.errors || 'Error en la API de NubeFact',
        status,
        data
      );
    } else if (request) {
      return new NetworkError('No se pudo conectar con NubeFact');
    }

    return new NubefactError(error.message || 'Error en la petición');
  }

  private static handleZodError(error: any): ValidationError {
    const issues = error.issues || [];
    const messages = issues.map((issue: any) => {
      const path = issue.path.join('.');
      return `${path}: ${issue.message}`;
    });

    return new ValidationError(
      'Error de validación: ' + messages.join(', '),
      { issues }
    );
  }
}
