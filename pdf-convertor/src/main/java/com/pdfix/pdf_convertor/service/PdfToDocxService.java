package com.pdfix.pdf_convertor.service;

import org.apache.commons.io.FileUtils;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.poi.util.Units;
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PdfToDocxService {

    @Value("${app.max-file-size-bytes}")
    private long maxFileSizeBytes;

    @Value("${app.max-pages}")
    private int maxPages;

    private static final float RENDER_DPI = 300f;

    public File convertPdfToDocx(MultipartFile multipartFile) throws Exception {

        if (multipartFile == null || multipartFile.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        if (!"application/pdf".equalsIgnoreCase(multipartFile.getContentType()) &&
                !multipartFile.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Uploaded file is not a PDF");
        }

        if (multipartFile.getSize() > maxFileSizeBytes) {
            throw new IllegalArgumentException("File too large. Max allowed: " + maxFileSizeBytes + " bytes");
        }

        File workspace = Files.createTempDirectory("pdf2docx-" + UUID.randomUUID()).toFile();
        workspace.deleteOnExit();

        File pdfFile = new File(workspace, "input.pdf");
        multipartFile.transferTo(pdfFile);

        try (PDDocument pdfDoc = PDDocument.load(pdfFile)){
            int pages = pdfDoc.getNumberOfPages();
            if (pages > maxPages) {
                throw new IllegalArgumentException("PDF has too many pages (" + pages + "). Max allowed: " + maxPages);
            }

            PDFRenderer pdfRenderer = new PDFRenderer(pdfDoc);
            List<File> pdfPageImages = new ArrayList<>();

            for (int i = 0; i < pages; i++) {
                BufferedImage bim = pdfRenderer.renderImageWithDPI(i, RENDER_DPI);
                File imgFile = new File(workspace, String.format("page-%02d.png", i + 1));
                ImageIO.write(bim, "png", imgFile);
                pdfPageImages.add(imgFile);
            }

            XWPFDocument doc = new XWPFDocument();

            final int EMU_PER_INCH = 914400;
            final double A4_WIDTH_INCH = 8.27;
            final double A4_HEIGHT_INCH = 11.69;
            final int MAX_WIDTH = (int) (A4_WIDTH_INCH * EMU_PER_INCH);
            final int MAX_HEIGHT = (int) (A4_HEIGHT_INCH * EMU_PER_INCH);

            for(int i=0;i<pdfPageImages.size();++i){
                File img = pdfPageImages.get(i);
                BufferedImage bimg = ImageIO.read(img);

                //add to Docx
                XWPFParagraph imgParagraph = doc.createParagraph();
                imgParagraph.setAlignment(ParagraphAlignment.CENTER);

                XWPFRun imgRun = imgParagraph.createRun();
                try (InputStream picIs = new FileInputStream(img)) {
                    int pictureType = XWPFDocument.PICTURE_TYPE_PNG;
                    int widthPx = bimg.getWidth();
                    int heightPx = bimg.getHeight();

                    // Convert pixel → EMUs (at 96 DPI)
                    double widthEmu = widthPx * (EMU_PER_INCH / 96.0);
                    double heightEmu = heightPx * (EMU_PER_INCH / 96.0);

                    // Scale if image exceeds A4

                    double scale = Math.min((double) MAX_WIDTH / widthEmu, (double) MAX_HEIGHT / heightEmu);

                    double marginFactor = 0.85;
                    scale *= marginFactor;

                    int finalWidthEmu = (int) (widthEmu * scale);
                    int finalHeightEmu = (int) (heightEmu * scale);

                    imgRun.addPicture(picIs, pictureType, img.getName(),
                            finalWidthEmu, finalHeightEmu);
                }

                // Adding page break (except last page)
//                if (i < pdfPageImages.size() - 1) {
//                    imgRun.addBreak(org.apache.poi.xwpf.usermodel.BreakType.PAGE);
//                }
            }
            File outDocx = new File(workspace, "converted-" + System.currentTimeMillis() + ".docx");
            try (FileOutputStream fos = new FileOutputStream(outDocx)) {
                doc.write(fos);
            } finally {
                doc.close();
            }

            for (File f : pdfPageImages) {
                FileUtils.deleteQuietly(f);
            }

            return outDocx;
        }
        finally {
            // Delete All Resources And Files
        }
    }
}
