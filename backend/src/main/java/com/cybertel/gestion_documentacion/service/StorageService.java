package com.cybertel.gestion_documentacion.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Almacena los archivos de las versiones de documento en disco.
 * Cada version se guarda de forma inmutable bajo la ruta
 * base/proyecto_{id}/documento_{id}/ con un nombre unico, de modo que
 * subir una nueva version nunca sobrescribe una anterior.
 */
@Service
public class StorageService {

    private final Path basePath;

    public StorageService(@Value("${app.storage.base-path}") String base) {
        this.basePath = Paths.get(base).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.basePath);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo crear el directorio de almacenamiento", e);
        }
    }

    /**
     * Guarda el archivo y devuelve la ruta relativa (respecto a la base)
     * donde quedo almacenado.
     */
    public String guardar(MultipartFile archivo, Integer proyectoId, Integer documentoId) {
        try {
            Path dir = basePath.resolve("proyecto_" + proyectoId)
                                .resolve("documento_" + documentoId);
            Files.createDirectories(dir);

            String original = archivo.getOriginalFilename() == null ? "archivo" : archivo.getOriginalFilename();
            String limpio = original.replaceAll("[^a-zA-Z0-9._-]", "_");
            String unico = UUID.randomUUID().toString().substring(0, 8) + "_" + limpio;

            Path destino = dir.resolve(unico);
            try (InputStream in = archivo.getInputStream()) {
                Files.copy(in, destino, StandardCopyOption.REPLACE_EXISTING);
            }
            return basePath.relativize(destino).toString().replace(java.io.File.separatorChar, '/');
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo guardar el archivo: " + e.getMessage(), e);
        }
    }

    public Resource cargar(String rutaRelativa) {
        try {
            Path archivo = basePath.resolve(rutaRelativa).normalize();
            Resource resource = new UrlResource(archivo.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new IllegalStateException("Archivo no encontrado: " + rutaRelativa);
        } catch (MalformedURLException e) {
            throw new IllegalStateException("Ruta de archivo invalida: " + rutaRelativa, e);
        }
    }
}
