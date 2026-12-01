# CYBERTEL - Gestion de documentacion

Aplicacion web para gestionar proyectos, usuarios, documentos y revisiones. El proyecto consta de un frontend Angular y un backend Spring Boot con SQLite.

## Requisitos

- Node.js 20 LTS recomendado y npm.
- Java 25 (indicado por el proyecto en `backend/pom.xml`).
- Google Chrome para ejecutar las pruebas del frontend.

## Ejecutar en Windows

Abre dos terminales de PowerShell desde la carpeta raiz del proyecto.

### 1. Backend

En la primera terminal:

```powershell
Set-Location .\backend
.\mvnw.cmd spring-boot:run
```

El API queda disponible en `http://localhost:8080/api`. La primera ejecucion descarga las dependencias de Maven y prepara la base SQLite `backend\intranet_doc.db`; no hace falta instalar un servidor de base de datos.

### 2. Frontend

En la segunda terminal, desde la carpeta raiz:

```powershell
Set-Location .\frontend
npm ci
npm start
```

Abre `http://localhost:4200`. `npm ci` instala las dependencias fijadas en `frontend\package-lock.json`; ejecutalo tambien si eliminaste `node_modules`.

## Acceso de demostracion

En una base de datos nueva se crean estas cuentas de prueba:

| Rol | Usuario | Contrasena |
| --- | --- | --- |
| Administrador | `admin` | `admin` |
| Tecnico | `tecnico` | `tecnico` |

Son credenciales exclusivamente para desarrollo local. Cambialas y configura secretos seguros antes de cualquier despliegue.

## Pruebas y compilacion

### Frontend

Desde `frontend`:

```powershell
npm run build
npm run test:ci
```

### Backend

Desde `backend`:

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

## Configuracion local

- El frontend apunta por defecto a `http://localhost:8080/api`; la URL se configura en `frontend\src\environments\environment.ts`.
- El backend escucha en el puerto `8080`. La configuracion de SQLite, JWT, carga de archivos y CORS esta en `backend\src\main\resources\application.properties`.
- Los archivos cargados se guardan en `backend\almacen_documentos`.
- La base SQLite y los archivos cargados son datos locales; haz copias de seguridad antes de eliminarlos o cambiar de entorno.

## Estructura

```text
frontend/   Aplicacion Angular, estilos y pruebas unitarias
backend/    API Spring Boot, pruebas, base SQLite y archivos cargados
db/         Esquema SQL de referencia
```
