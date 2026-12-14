package com.example.server;

import com.example.server.auth.TestAccountSeeder;
import java.util.Objects;
import org.springframework.boot.SpringApplication;

/** 화면과 함께 확인할 때 쓴다: `./gradlew bootTestRun`. 데이터는 `data/postgres`(LOCAL_DB_DIR로 변경)에 남는다 */
class LocalServerApplication {

    public static void main(String[] args) {
        System.setProperty("local.db-dir", Objects.requireNonNullElse(System.getenv("LOCAL_DB_DIR"), "data/postgres"));
        SpringApplication.from(ServerApplication::main).with(EmbeddedDatabase.class, TestAccountSeeder.class).run(args);
    }
}
