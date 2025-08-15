// App.js

/**
 * @file Componente principal de la aplicación de registro horario.
 * @description Permite a los empleados registrar su entrada y salida
 * ingresando su ID y tomando una foto para auditoría.
 * La toma de fotos está simulada para evitar problemas con el módulo de cámara.
 */

import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {checkEmployeeExists, recordTimeLog} from './src/api'; // Importar funciones de la API

export default function App() {
  const [employeeId, setEmployeeId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showIdInput, setShowIdInput] = useState(false);
  const [actionType, setActionType] = useState(null); // 'checkIn' o 'checkOut'

  /**
   * Muestra un mensaje al usuario.
   * @param {string} msg - El mensaje a mostrar.
   */
  const displayMessage = msg => {
    setMessage(msg);
  };

  /**
   * Simula la toma de una foto silenciosa generando una cadena base64.
   * @returns {Promise<string>} - Una cadena base64 que representa la imagen simulada.
   */
  const takeSilentPhoto = async () => {
    console.log('App.js: Simulando toma de foto...');
    // URL de una imagen placeholder muy pequeña (1x1 píxel transparente)
    const placeholderUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    // Ahora, en lugar de un Blob, devolvemos la cadena base64 directamente
    // Eliminamos el prefijo 'data:image/png;base64,' para que el backend lo decodifique correctamente
    const base64Data = placeholderUrl.split(',')[1];
    return base64Data;
  };

  /**
   * Maneja la acción de entrada o salida del empleado.
   * @async
   */
  const handleAction = async () => {
    if (!employeeId) {
      displayMessage('Por favor, ingresa tu número de identificación.');
      return;
    }

    setLoading(true);
    displayMessage(''); // Limpiar mensajes previos

    try {
      // 1. Verificar si el empleado existe
      const exists = await checkEmployeeExists(employeeId);

      if (!exists) {
        displayMessage('Empleado no encontrado. Por favor, verifica tu ID.');
        setLoading(false);
        return;
      }

      // 2. Tomar foto de forma discreta (simulada) como Base64
      const photoBase64 = await takeSilentPhoto();

      // 3. Enviar registro y foto al backend PHP
      const logResult = await recordTimeLog(
        employeeId,
        actionType === 'checkIn' ? 'Entrada' : 'Salida',
        photoBase64, // La cadena base64 de la foto simulada
      );

      if (logResult.success) {
        displayMessage(
          `¡Registro de ${
            actionType === 'checkIn' ? 'entrada' : 'salida'
          } exitoso para el ID ${employeeId}!`,
        );
        console.log('App.js: URL de la foto guardada:', logResult.photoUrl);
        setEmployeeId('');
        setShowIdInput(false);
        setActionType(null);
      } else {
        displayMessage(`Error al registrar: ${logResult.message}`);
      }
    } catch (error) {
      console.error('App.js: Error durante el proceso:', error);
      displayMessage(
        `Ocurrió un error: ${error.message || 'Intenta de nuevo.'}`,
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Maneja la pulsación de los botones de Entrada/Salida.
   * @param {string} type - El tipo de acción ('checkIn' o 'checkOut').
   */
  const handleButtonPress = type => {
    setActionType(type);
    setShowIdInput(true);
    setEmployeeId(''); // Limpiar ID previo
    displayMessage(''); // Limpiar mensajes previos
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingContainer}>
        <Text style={styles.title}>Registro de Horario Laboral</Text>

        {!showIdInput ? (
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.checkInButton]}
              onPress={() => handleButtonPress('checkIn')}>
              <Text style={styles.buttonText}>Entrada</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.checkOutButton]}
              onPress={() => handleButtonPress('checkOut')}>
              <Text style={styles.buttonText}>Salida</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>
              Ingresa tu ID de Empleado para
              {actionType === 'checkIn' ? 'Entrada' : 'Salida'}:
            </Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Número de Identificación"
              value={employeeId}
              onChangeText={setEmployeeId}
              maxLength={10} // Limita la longitud del ID
              autoFocus={true} // Enfocar el input automáticamente
            />
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleAction}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Confirmar</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowIdInput(false);
                setEmployeeId('');
                displayMessage('');
                setActionType(null);
              }}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        {message ? <Text style={styles.message}>{message}</Text> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    width: '100%',
  },
  keyboardAvoidingContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 40,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    justifyContent: 'space-around',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  button: {
    width: '45%',
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  checkInButton: {
    backgroundColor: '#28a745',
  },
  checkOutButton: {
    backgroundColor: '#dc3545',
  },
  buttonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  inputContainer: {
    width: '100%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 18,
    color: '#34495e',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    width: '90%',
    height: 55,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 20,
    backgroundColor: '#ecf0f1',
  },
  confirmButton: {
    backgroundColor: '#007bff',
    width: '90%',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  cancelButton: {
    marginTop: 15,
    paddingVertical: 10,
  },
  cancelButtonText: {
    color: '#6c757d',
    fontSize: 16,
  },
  message: {
    marginTop: 20,
    fontSize: 18,
    color: '#d35400',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
