package com.example.server.auth;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * 메일 서버가 없을 때 서버 운영자만 읽을 수 있는 폴더에 계정별 파일로 남긴다. 로그에는 남기지 않는다.
 * 파일은 비밀번호를 전달한 뒤 지운다.
 */
@Component
class FilePasswordDelivery implements PasswordDelivery {

    private final Path directory;

    FilePasswordDelivery(@Value("${app.outbox-dir}") String directory) {
        this.directory = Path.of(directory);
    }

    @Override
    public void deliver(String loginId, String email, String temporaryPassword) {
        try {
            Files.createDirectories(directory);
            // 아이디는 등록할 때 허용한 문자만 남아 있어 파일 이름으로 쓸 수 있다
            Files.writeString(directory.resolve(loginId + ".txt"),
                    "받는 사람: %s%n임시 비밀번호: %s%n".formatted(email, temporaryPassword), StandardCharsets.UTF_8);
        } catch (IOException error) {
            throw new UncheckedIOException(error);
        }
    }
}
