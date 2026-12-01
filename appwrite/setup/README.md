# Configuración de Appwrite

La variante Appwrite usa la tabla TablesDB existente en el proyecto configurado en `.env`. Conserva las conversaciones y Auth de Supabase.

## Tabla de mensajes

Activa la seguridad por fila y deja vacíos los permisos de tabla. La función de servidor escribe y concede lectura a los dos participantes de cada conversación. Comprueba el acceso con cliente, vendedor y una cuenta ajena antes de habilitar el proveedor.

| Columna | Tipo |
| --- | --- |
| `conversationId` | Texto de hasta 36 caracteres, obligatorio e indexado |
| `senderId` | Texto de hasta 36 caracteres, obligatorio |
| `content` | Texto de hasta 4000 caracteres, obligatorio |
| `originalCreatedAt` | Fecha y hora, opcional para importar el historial |

## Función de servidor

Configura en secretos del proyecto Supabase `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_DATABASE_ID`, `APPWRITE_MESSAGES_TABLE_ID` y `APPWRITE_API_KEY`. La clave de servidor requiere `users.read`, `users.write`, `sessions.write`, `rows.read` y `rows.write`. Usa `supabase functions deploy appwrite-chat --use-api` en el proyecto enlazado. La función valida el JWT de Supabase mediante Auth y aplica permisos por fila.

## Traslado y prueba

En el corte de migración, usa `migrate-messages.mjs` con `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y las variables Appwrite de servidor. La ejecución predeterminada comprueba el origen. `--apply` copia cada mensaje con ID, fecha, contenido y permisos. Si existe el mismo ID, comprueba que la fila coincide antes de seguir.

Activa `EXPO_PUBLIC_CHAT_PROVIDER=appwrite` y reinicia Metro únicamente después de configurar y verificar el servicio. Ejecuta `node --env-file=.env tests/verify-live-chat.mjs --appwrite` para comprobar sesiones, envío, recepción e historial privado, y luego confirma el mismo flujo en Expo.
