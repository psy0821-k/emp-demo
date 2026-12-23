package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.server.common.DatabaseUrl;
import org.junit.jupiter.api.Test;

class DatabaseUrlTests {

    @Test
    void convertsConnectionStringForJdbc() {
        DatabaseUrl url = DatabaseUrl.parse(
                "postgresql://owner:p%40ss+word@ep-x-pooler.example.test/neondb?sslmode=require&channel_binding=require");

        assertThat(url.jdbcUrl()).isEqualTo(
                "jdbc:postgresql://ep-x-pooler.example.test/neondb?sslmode=require&channelBinding=require");
        assertThat(url.username()).isEqualTo("owner");
        assertThat(url.password()).isEqualTo("p@ss+word");
    }

    @Test
    void stripsQuotesAndKeepsPort() {
        DatabaseUrl url = DatabaseUrl.parse("'postgres://owner:secret@localhost:6543/app'");

        assertThat(url.jdbcUrl()).isEqualTo("jdbc:postgresql://localhost:6543/app");
        assertThat(url.password()).isEqualTo("secret");
    }
}
