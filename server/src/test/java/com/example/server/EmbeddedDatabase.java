package com.example.server;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.sql.DataSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;

/**
 * 설치된 DB 없이 쓰는 PostgreSQL. `local.db-dir`이 있으면 그 폴더에 데이터를 남기고,
 * 없으면(테스트) 임시로 띄워 끝나면 데이터도 사라진다.
 */
@TestConfiguration(proxyBeanMethods = false)
class EmbeddedDatabase {

    @Bean(destroyMethod = "close")
    EmbeddedPostgres postgres() throws IOException, InterruptedException {
        EmbeddedPostgres.Builder builder = EmbeddedPostgres.builder();
        String directory = System.getProperty("local.db-dir", "");
        if (!directory.isBlank()) {
            Path path = Files.createDirectories(Path.of(directory).toAbsolutePath());
            stopLeftover(path);
            // 내장 PostgreSQL은 속도를 위해 디스크 동기화를 끄므로, 데이터를 남길 때는 켠다
            builder.setDataDirectory(path)
                    .setCleanDataDirectory(false)
                    .setServerConfig("fsync", "on")
                    .setServerConfig("synchronous_commit", "on");
        }
        return builder.start();
    }

    @Bean
    DataSource dataSource(EmbeddedPostgres postgres) {
        return postgres.getPostgresDatabase();
    }

    /** 서버가 강제로 끝나면 PostgreSQL이 남아 같은 폴더를 잡고 있으므로 정상 종료한다 */
    private static void stopLeftover(Path dataDirectory) throws IOException, InterruptedException {
        Path pidFile = dataDirectory.resolve("postmaster.pid");
        if (!Files.exists(pidFile)) {
            return;
        }
        long pid = Long.parseLong(Files.readAllLines(pidFile).getFirst().strip());
        // 번호가 다른 프로그램에 다시 쓰였을 수 있으므로 postgres일 때만 종료한다
        Path postgres = ProcessHandle.of(pid)
                .flatMap(process -> process.info().command())
                .map(Path::of)
                .filter(command -> command.getFileName().toString().startsWith("postgres"))
                .orElse(null);
        if (postgres == null) {
            return;
        }
        String pgCtl = postgres.getFileName().toString().replace("postgres", "pg_ctl");
        new ProcessBuilder(postgres.resolveSibling(pgCtl).toString(), "stop", "-D", dataDirectory.toString(), "-m", "fast", "-w")
                .inheritIO()
                .start()
                .waitFor();
    }
}
