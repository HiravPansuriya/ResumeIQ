package com.resumeiq.backend.service;

import com.resumeiq.backend.exception.EmptyFileException;
import com.resumeiq.backend.exception.ResumeExtractionException;
import com.resumeiq.backend.exception.UnsupportedFileException;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.io.RandomAccessReadBuffer;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
@Slf4j
public class ResumeTextExtractionService {

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new EmptyFileException("File is empty or not provided.");
        }

        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new UnsupportedFileException("Filename is missing.");
        }

        try (InputStream inputStream = file.getInputStream()) {
            if (filename.toLowerCase().endsWith(".pdf")) {
                return extractPdfText(inputStream);
            } else if (filename.toLowerCase().endsWith(".docx")) {
                return extractDocxText(inputStream);
            } else {
                throw new UnsupportedFileException("Unsupported file type. Only PDF and DOCX are supported.");
            }
        } catch (UnsupportedFileException | EmptyFileException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to extract text from file: {}", filename, e);
            throw new ResumeExtractionException("Failed to extract text from file: " + e.getMessage());
        }
    }

    private String extractPdfText(InputStream inputStream) throws Exception {
        try (PDDocument document = Loader.loadPDF(new RandomAccessReadBuffer(inputStream))) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private String extractDocxText(InputStream inputStream) throws Exception {
        try (XWPFDocument document = new XWPFDocument(inputStream);
             XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {
            return extractor.getText();
        }
    }
}
