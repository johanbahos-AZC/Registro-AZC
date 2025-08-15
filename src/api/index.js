// src/api/index.js

/**
 * @file Funciones para interactuar con el backend PHP.
 * @description Contiene las funciones para verificar empleados y registrar entradas/salidas,
 * incluyendo la subida de fotos (simuladas o reales).
 */

import { API_BASE_URL } from '../constants';

/**
 * Verifica si un empleado existe en la base de datos a través de la API.
 * @param {string} employeeId - El ID del empleado a verificar.
 * @returns {Promise<boolean>} - True si el empleado existe, false en caso contrario.
 */
export const checkEmployeeExists = async (employeeId) => {
  console.log(`[API] Intentando verificar empleado con ID: ${employeeId}`);
  const url = `${API_BASE_URL}check_employee.php`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ employeeId }),
    });

    console.log(`[API] checkEmployeeExists - HTTP STATUS: ${response.status}`);
    const responseText = await response.text();
    console.log("[API] checkEmployeeExists - Texto crudo de la respuesta:", responseText);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status} - ${responseText}`);
    }

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      throw new Error("Error al parsear JSON: " + parseError.message);
    }

    console.log("[API] checkEmployeeExists - Respuesta JSON parseada:", result);
    return result.success;
  } catch (error) {
    console.error("[API] Error al verificar empleado:", error);
    throw new Error(`Error de conexión al servidor al verificar empleado: ${error.message}`);
  }
};

/**
 * Envía el registro de entrada/salida y la foto (en Base64) al backend PHP.
 * @param {string} employeeId - El ID del empleado.
 * @param {string} logType - El tipo de registro ('Entrada' o 'Salida').
 * @param {string} photoBase64 - La cadena Base64 de la foto.
 * @returns {Promise<object>} - Objeto con el resultado de la operación (success, message, photoUrl).
 */
export const recordTimeLog = async (employeeId, logType, photoBase64) => {
  const url = `${API_BASE_URL}record_log.php`;
  console.log(`[API] Intentando registrar log para ID: ${employeeId}, Tipo: ${logType} en ${url}`);

  const payload = {
    employeeId,
    logType,
    photoBase64, // Ahora enviamos la cadena Base64 en el JSON
  };
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 segundos de timeout

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log(`[API] recordTimeLog - response.ok: ${response.ok}, response.status: ${response.status}`);

    if (!response.ok) {
      const responseText = await response.text();
      throw new Error(`Error HTTP: ${response.status} - ${responseText}`);
    }

    const responseText = await response.text();
    console.log(`[API] recordTimeLog - Raw response text: ${responseText}`);

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      throw new Error(`Error al parsear JSON de record_log: ${parseError.message}. Respuesta: "${responseText}"`);
    }

    return result;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('[API] Error al enviar registro:', error);
    if (error.name === 'AbortError') {
      throw new Error(`Error de conexión: La solicitud a record_log.php ha excedido el tiempo de espera (15s).`);
    }
    throw new Error(`Error de conexión al servidor al registrar el log: ${error.message}`);
  }
};
