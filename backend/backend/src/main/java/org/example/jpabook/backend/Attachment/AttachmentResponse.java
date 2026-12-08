package org.example.jpabook.backend.Attachment;

public record AttachmentResponse(Long id, Long postid, String originalname, String contenttype, Long size, String downloadurl, String preview){
    public static AttachmentResponse from(Attachment file){
        String base = "/api/attachments/" + file.getId();
        boolean image = "image/jpeg".equals(file.getContenttype()) || "image/png".equals(file.getContenttype());

        return new AttachmentResponse(file.getId(), file.getPostid(), file.getOriginalname(), file.getContenttype(), file.getSize(), base + "/download", image ? base + "/preview" : null);
    }
}
