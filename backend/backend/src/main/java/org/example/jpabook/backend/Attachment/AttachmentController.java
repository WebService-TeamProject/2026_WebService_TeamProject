package org.example.jpabook.backend.Attachment;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
public class AttachmentController {
    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService){
        this.attachmentService = attachmentService;
    }
    @GetMapping("/api/posts/{postid}/attachments")
    public List<AttachmentResponse> list(@PathVariable("postid") Long postid){
        return attachmentService.list(postid);
    }

    @GetMapping("/api/attachments/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable("id") Long id){
        return response(attachmentService.find(id), false);
    }

    @GetMapping("/api/attachments/{id}/preview")
    public ResponseEntity<Resource> preview(@PathVariable("id") Long id){
        Attachment file = attachmentService.find(id);

        if (!"image/jpeg".equals(file.getContenttype()) && !"image/png".equals(file.getContenttype())){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미지만 미리 볼 수 있습니다.");
        }

        return response(file, true);
    }

    private ResponseEntity<Resource> response(Attachment file, boolean inline){
        ContentDisposition disposition = (inline ? ContentDisposition.inline() : ContentDisposition.attachment()).filename(file.getOriginalname(), StandardCharsets.UTF_8).build();

        return ResponseEntity.ok().contentType(inline ? MediaType.parseMediaType(file.getContenttype()) : MediaType.APPLICATION_OCTET_STREAM).header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString()).header(HttpHeaders.CACHE_CONTROL, "no-store").header("X-Content-Type-Options", "nosniff").body(attachmentService.load(file));
    }
}