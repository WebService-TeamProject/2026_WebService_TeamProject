package org.example.jpabook.backend.post;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public record PostRequest(
        @NotNull @Pattern(regexp = "진로|학업|관계|일상") String category,
        @NotBlank @Size(max = 80) String title,
        @NotBlank @Size(max = 3000) String body,

        List<MultipartFile> files
) {
    public PostRequest(String category, String title, String body){
        this(category, title, body, null);
    }
}