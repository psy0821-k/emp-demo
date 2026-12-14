package com.example.server;

import org.springframework.boot.SpringApplication;

/** 화면과 함께 확인할 때 쓴다: `./gradlew bootTestRun`. 임시 PostgreSQL로 서버를 띄운다 */
class LocalServerApplication {

    public static void main(String[] args) {
        SpringApplication.from(ServerApplication::main).with(EmbeddedDatabase.class).run(args);
    }
}
