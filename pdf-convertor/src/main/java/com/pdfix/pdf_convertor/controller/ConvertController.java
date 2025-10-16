package com.pdfix.pdf_convertor.controller;

import com.pdfix.pdf_convertor.service.PdfToDocxService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileInputStream;

@RestController
@RequestMapping("/api/convert")
@RequiredArgsConstructor
public class ConvertController {

    private final PdfToDocxService service;



    @PostMapping(value = "/pdf-to-docx" , consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<InputStreamResource> convertPdfToDocx(@RequestParam("file") MultipartFile file) throws Exception{
        File convertedDocx = service.convertPdfToDocx(file);

        InputStreamResource resource = new InputStreamResource(new FileInputStream(convertedDocx));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + convertedDocx.getName() + "\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
                .body(resource);

    }

}
