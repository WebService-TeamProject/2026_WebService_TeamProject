package org.example.jpabook.backend.Attachment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import org.springframework.web.multipart.MultipartFile;

import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@Service
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final Path upload;

    public AttachmentService(
            AttachmentRepository attachmentRepository,
            @Value("${app.upload-dir}") String upload
    ) {
        this.attachmentRepository = attachmentRepository;
        this.upload = Path.of(upload).toAbsolutePath().normalize();
    }

    public void save(Long postid, List<MultipartFile> files) {
        if (files == null || files.isEmpty()){
            return;
        }

        for (MultipartFile file : files){
            validate(file);
        }

        try {
            Files.createDirectories(upload);

            for (MultipartFile file : files){
                String originalname = file.getOriginalFilename();
                String storedname = UUID.randomUUID().toString();

                Path path = upload.resolve(storedname);

                try (var input = file.getInputStream()){
                    Files.copy(input, path);
                }

                Attachment attachment = new Attachment(postid, originalname, storedname, file.getContentType(), file.getSize());
                attachmentRepository.save(attachment);
            }

        }
        catch(IOException error) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "첨부파일을 저장하지 못했습니다.", error);
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "첨부파일이 비어 있습니다.");
        }

        String contenttype = file.getContentType();

        boolean allowed = "image/jpeg".equals(contenttype) || "image/png".equals(contenttype) || "application/pdf".equals(contenttype);
        if (!allowed){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "JPG, PNG, PDF 파일만 등록할 수 있습니다.");
        }
    }
    public void delete(Long postid){
        try {
            for(Attachment file : attachmentRepository.findByPostidOrderByIdAsc(postid)){
                Files.deleteIfExists(upload.resolve(file.getStoredname()));
            }
        }
        catch(IOException error) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "첨부파일을 삭제하지 못했습니다.", error);
        }
        attachmentRepository.deleteByPostid(postid);
    }

    public List<AttachmentResponse> list(Long postid){
        return attachmentRepository.findByPostidOrderByIdAsc(postid).stream().map(AttachmentResponse::from).toList();
    }

    public Attachment find(Long id){
        return attachmentRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "첨부파일을 찾을 수 없습니다."));
    }

    public Resource load(Attachment file){
        Path path = upload.resolve(file.getStoredname()).normalize();

        if (!upload.equals(path.getParent()) || !Files.isRegularFile(path)){
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "파일을 찾을 수 없습니다.");
        }
        try {
            return new UrlResource(path.toUri());

        } catch (IOException error){
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "파일을 읽지 못했습니다.", error);
        }
    }
}